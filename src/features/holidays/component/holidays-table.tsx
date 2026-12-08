"use client";

import React, { useMemo } from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Table,
  Typography,
  useToast,
  type Column,
} from "@galyan/ui";
import {
  CalendarDays,
  Edit3,
  Globe,
  MapPin,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import { HOLIDAY_YEAR_OPTIONS } from "@/features/holidays/common/constants";
import { buildYearHolidayPresets } from "@/features/holidays/common/presets";
import { useHolidays } from "@/features/holidays/context";
import {
  openHolidayModalAction,
  setDeleteTargetAction,
  setHolidayFilterTypeAction,
  setHolidaySearchAction,
  setSelectedYearAction,
} from "@/features/holidays/context/action";
import {
  useGetOrgHolidaysQuery,
  useImportPresetHolidaysMutation,
} from "@/features/holidays/context/api";
import type {
  HolidayFilterType,
  OrganizationHoliday,
} from "@/features/holidays/types";

const FILTER_TYPE_OPTIONS = [
  { label: "All Holiday Types", value: "all" },
  { label: "Mandatory Only", value: "mandatory" },
  { label: "Optional / Floater Only", value: "optional" },
];

export const HolidaysTable: React.FC = () => {
  const { state, dispatch } = useHolidays();
  const { user, isManagerOrHigher } = useAuth();
  const { toast } = useToast();
  const canManage = isManagerOrHigher || user?.role === "HR";

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetOrgHolidaysQuery(state.selectedYear);
  const [importPresets, { isLoading: isImporting }] =
    useImportPresetHolidaysMutation();

  const filteredHolidays = useMemo(() => {
    const query = state.searchQuery.trim().toLowerCase();
    return (data ?? []).filter((holiday) => {
      if (state.filterType === "mandatory" && holiday.isOptional) return false;
      if (state.filterType === "optional" && !holiday.isOptional) return false;
      if (!query) return true;
      return (
        holiday.name.toLowerCase().includes(query) ||
        (holiday.description ?? "").toLowerCase().includes(query) ||
        (holiday.location?.name ?? "").toLowerCase().includes(query)
      );
    });
  }, [data, state.filterType, state.searchQuery]);

  const handleImportPresets = async () => {
    try {
      const result = await importPresets({
        holidays: buildYearHolidayPresets(state.selectedYear),
        notifyOrganization: false,
      }).unwrap();
      toast.success(
        `Imported ${result.createdCount} ${state.selectedYear} holidays (${result.skippedCount} already present).`,
      );
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to import preset holidays."));
    }
  };

  const columns: Column<OrganizationHoliday>[] = useMemo(
    () => [
      {
        key: "date",
        header: "Date",
        width: "145px",
        accessor: (item) => {
          const ymd = String(item.date).slice(0, 10);
          const parsed = new Date(`${ymd}T00:00:00.000Z`);
          const formatted = Number.isNaN(parsed.getTime())
            ? ymd
            : parsed.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
              });
          const weekday = Number.isNaN(parsed.getTime())
            ? ""
            : parsed.toLocaleDateString("en-US", {
                weekday: "long",
                timeZone: "UTC",
              });
          return (
            <div className="min-w-0">
              <Typography
                variant="span"
                weight="semibold"
                className="block font-mono text-xs text-[var(--gy-text)] whitespace-nowrap"
              >
                {formatted}
              </Typography>
              {weekday && (
                <Typography
                  variant="small"
                  className="block text-[11px] text-[var(--gy-text-subtle)]"
                >
                  {weekday}
                </Typography>
              )}
            </div>
          );
        },
      },
      {
        key: "name",
        header: "Holiday",
        width: "24%",
        accessor: (item) => (
          <div className="min-w-0 pr-2">
            <Typography
              variant="span"
              weight="semibold"
              className="block truncate text-sm text-[var(--gy-text)]"
              title={item.name}
            >
              {item.name}
            </Typography>
            {item.description && (
              <Typography
                variant="small"
                className="block truncate text-xs text-[var(--gy-text-secondary)]"
                title={item.description}
              >
                {item.description}
              </Typography>
            )}
          </div>
        ),
      },
      {
        key: "scope",
        header: "Scope",
        width: "24%",
        accessor: (item) => (
          <div className="flex items-start gap-2 min-w-0 pr-2">
            <div className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
              {item.location ? (
                <MapPin className="size-3.5" />
              ) : (
                <Globe className="size-3.5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Typography
                variant="span"
                weight="medium"
                className="block truncate text-xs text-[var(--gy-text)]"
                title={item.location?.name ?? "All Offices"}
              >
                {item.location ? item.location.name : "All Offices"}
              </Typography>
              <Typography
                variant="small"
                className="block truncate text-[11px] text-[var(--gy-text-subtle)]"
              >
                {item.location?.city ||
                  (item.location ? "Branch Specific" : "Organization-Wide")}
              </Typography>
            </div>
          </div>
        ),
      },
      {
        key: "type",
        header: "Attendance Effect",
        width: "185px",
        accessor: (item) => (
          <div className="min-w-0 space-y-0.5">
            <Chip size="xs" variant={item.isOptional ? "warning" : "success"}>
              {item.isOptional ? "Optional Floater" : "Mandatory Closure"}
            </Chip>
            <Typography
              variant="small"
              className="block text-[11px] text-[var(--gy-text-subtle)] pl-0.5"
            >
              {item.isOptional ? "Attendance active" : "Attendance paused"}
            </Typography>
          </div>
        ),
      },
      ...(canManage
        ? [
            {
              key: "actions",
              header: "Actions",
              width: "160px",
              align: "right" as const,
              headerAlign: "right" as const,
              accessor: (item: OrganizationHoliday) => (
                <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
                  <Button
                    variant="ghost"
                    size="xs"
                    leftIcon={<Edit3 className="size-3.5" />}
                    onClick={() => dispatch(openHolidayModalAction(item))}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="xs"
                    leftIcon={<Trash2 className="size-3.5" />}
                    onClick={() => dispatch(setDeleteTargetAction(item))}
                  >
                    Delete
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ],
    [canManage, dispatch],
  );

  return (
    <div className="space-y-4">
      {isError && (
        <Banner
          variant="danger"
          title="Could not load organization holidays"
          description={queryErrorMessage(
            error,
            "Verify your session and try refreshing.",
          )}
          button={
            <Button
              variant="danger-soft"
              size="sm"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          }
        />
      )}

      <Card
        variant="elevated"
        radius="xl"
        padding="none"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs overflow-hidden"
      >
        <CardHeader className="p-4 sm:p-5 border-b border-[var(--gy-border)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
              <Input
                size="sm"
                placeholder="Search holidays..."
                leftIcon={<Search className="size-3.5" />}
                value={state.searchQuery}
                onChange={(e) =>
                  dispatch(setHolidaySearchAction(e.target.value))
                }
              />
              <Dropdown
                size="sm"
                options={HOLIDAY_YEAR_OPTIONS}
                value={String(state.selectedYear)}
                onChange={(val) =>
                  dispatch(setSelectedYearAction(Number(val) || 2026))
                }
              />
              <Dropdown
                size="sm"
                options={FILTER_TYPE_OPTIONS}
                value={state.filterType}
                onChange={(val) =>
                  dispatch(setHolidayFilterTypeAction(val as HolidayFilterType))
                }
              />
            </div>

            {canManage && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Sparkles className="size-3.5" />}
                isLoading={isImporting}
                disabled={isImporting}
                onClick={() => void handleImportPresets()}
              >
                Import {state.selectedYear} Presets
              </Button>
            )}
          </div>
        </CardHeader>

        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <Table<OrganizationHoliday>
              columns={columns}
              data={filteredHolidays}
              rowKey={(row) => row.id}
              hoverable
              size="md"
              isLoading={isLoading || isFetching}
              skeletonRows={5}
              emptyStateLabel={`No ${state.selectedYear} holidays found`}
              emptyStateMessage="Add custom organization holidays or import common public holidays to sync with Virtual Office attendance."
              emptyStateIcon={
                <CalendarDays className="size-8 text-[var(--gy-text-subtle)]" />
              }
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
