"use client";

import React, { useReducer } from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  EmptyState,
  Input,
  Skeleton,
  Typography,
  useToast,
  type ChipVariant,
} from "@galyan/ui";
import { CalendarCheck, Check, Filter, Plus, X } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import { usePeopleAdmin } from "@/features/people/context";
import {
  openLeaveReviewAction,
  setLeaveStatusFilterAction,
} from "@/features/people/context/action";
import {
  useAdjustHrmsLeaveBalanceMutation,
  useCreateHrmsLeaveTypeMutation,
  useGetHrmsEmployeesQuery,
  useGetHrmsLeaveCalendarQuery,
  useGetHrmsLeaveTypesQuery,
  useGetHrmsOrgLeaveRequestsQuery,
} from "@/features/people/context/api";

interface LeavePolicyDraft {
  name: string;
  code: string;
  quota: string;
  isPaid: boolean;
  adjEmployeeId: string;
  adjLeaveTypeId: string;
  adjDays: string;
  adjReason: string;
}

const initialLeavePolicyDraft: LeavePolicyDraft = {
  name: "",
  code: "",
  quota: "12",
  isPaid: true,
  adjEmployeeId: "",
  adjLeaveTypeId: "",
  adjDays: "1",
  adjReason: "",
};

const leavePolicyReducer = (
  s: LeavePolicyDraft,
  a: { type: "PATCH"; payload: Partial<LeavePolicyDraft> },
): LeavePolicyDraft => ({ ...s, ...a.payload });

const STATUS_FILTER_OPTIONS = [
  { value: "PENDING", label: "Pending Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ALL", label: "All Requests" },
];

const leaveVariant = (status: string): ChipVariant => {
  if (status === "APPROVED") return "success";
  if (status === "REJECTED" || status === "CANCELLED") return "danger";
  return "warning";
};

export const LeaveTab: React.FC = () => {
  const [draft, localDispatch] = useReducer(
    leavePolicyReducer,
    initialLeavePolicyDraft,
  );
  const { user, isOwner, isAdmin } = useAuth();
  const isOrgAdmin = isOwner || isAdmin;
  const { toast } = useToast();
  const canManageLeaveConfig = isOrgAdmin || user?.role === "HR";
  const { state, dispatch } = usePeopleAdmin();
  const { data: leaveTypes } = useGetHrmsLeaveTypesQuery();
  const { data: calendar } = useGetHrmsLeaveCalendarQuery();
  const { data: employeesResp } = useGetHrmsEmployeesQuery(
    { page: 1, limit: 100 },
    { skip: !canManageLeaveConfig },
  );
  const [createLeaveType, { isLoading: creatingType }] =
    useCreateHrmsLeaveTypeMutation();
  const [adjustBalance, { isLoading: adjustingBalance }] =
    useAdjustHrmsLeaveBalanceMutation();
  const {
    data: requests,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetHrmsOrgLeaveRequestsQuery(state.leaveStatusFilter);

  const items = requests ?? [];

  return (
    <div className="space-y-4">
      {isError && (
        <Banner
          variant="danger"
          title="Couldn't load leave requests"
          description={queryErrorMessage(
            error,
            "Verify leave management permissions for your account.",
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

      {leaveTypes && leaveTypes.length > 0 && (
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Typography
              variant="small"
              weight="semibold"
              className="text-xs uppercase tracking-wider text-[var(--gy-text-secondary)]"
            >
              Active Leave Policies
            </Typography>
            <div className="flex flex-wrap gap-2">
              {leaveTypes.map((lt) => (
                <Chip key={lt.id} size="sm" variant="soft">
                  {lt.name} ({lt.annualQuotaDays}d ·{" "}
                  {lt.isPaid ? "Paid" : "Unpaid"})
                </Chip>
              ))}
            </div>
          </div>
        </Card>
      )}

      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <CardHeader className="flex flex-col gap-3 border-b border-[var(--gy-border)] p-0 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Typography
              variant="h5"
              weight="semibold"
              className="text-base text-[var(--gy-text)]"
            >
              Organization Leave Queue
            </Typography>
            <Typography
              variant="small"
              className="text-xs text-[var(--gy-text-secondary)]"
            >
              Approve requests or reject to automatically restore employee leave
              balance
            </Typography>
          </div>

          <Dropdown
            size="sm"
            options={STATUS_FILTER_OPTIONS}
            value={state.leaveStatusFilter}
            onChange={(val) =>
              dispatch(setLeaveStatusFilterAction(String(val)))
            }
            leftIcon={<Filter className="size-3.5" />}
            className="w-44"
          />
        </CardHeader>

        <CardBody className="p-0 pt-4">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              size="sm"
              variant="glass"
              icon={<CalendarCheck className="size-8" />}
              title="No leave requests in queue"
              description={`No ${state.leaveStatusFilter.toLowerCase()} leave requests found.`}
            />
          ) : (
            <div className="space-y-3">
              {items.map((req) => {
                const profile = req.employee?.profile;
                const fullName = profile
                  ? `${profile.firstName} ${profile.lastName}`.trim()
                  : req.employee?.employeeCode || "Staff Member";
                return (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Typography
                          variant="span"
                          weight="semibold"
                          className="text-sm text-[var(--gy-text)]"
                        >
                          {fullName}
                        </Typography>
                        <Chip size="xs" variant="neutral">
                          {req.leaveType?.name || "Leave"} · {req.totalDays}{" "}
                          days
                        </Chip>
                        <Chip size="xs" variant={leaveVariant(req.status)}>
                          {req.status}
                        </Chip>
                      </div>
                      <Typography
                        variant="small"
                        className="block text-xs text-[var(--gy-text-secondary)]"
                      >
                        {new Date(req.startDate).toLocaleDateString()} →{" "}
                        {new Date(req.endDate).toLocaleDateString()} ·{" "}
                        {req.reason}
                      </Typography>
                      {req.reviewerRemarks && (
                        <Typography
                          variant="small"
                          className="block text-[11px] italic text-[var(--gy-text-subtle)]"
                        >
                          Reviewer note: {req.reviewerRemarks}
                        </Typography>
                      )}
                    </div>

                    {req.status === "PENDING" && (
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="sm"
                          variant="success"
                          leftIcon={<Check className="size-3.5" />}
                          onClick={() =>
                            dispatch(openLeaveReviewAction(req, "APPROVED"))
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger-soft"
                          leftIcon={<X className="size-3.5" />}
                          onClick={() =>
                            dispatch(openLeaveReviewAction(req, "REJECTED"))
                          }
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Team Leave Calendar */}
      {calendar && calendar.entries.length > 0 && (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="pb-2 border-b border-[var(--gy-border)]">
            <Typography variant="h6" weight="semibold">
              Team Leave Calendar ({calendar.year}-
              {String(calendar.month).padStart(2, "0")})
            </Typography>
          </CardHeader>
          <CardBody className="pt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {calendar.entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5 text-xs"
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>
                    {entry.employee?.profile
                      ? `${entry.employee.profile.firstName} ${entry.employee.profile.lastName}`
                      : entry.employee?.employeeCode}
                  </span>
                  <Chip size="xs" variant={leaveVariant(entry.status)}>
                    {entry.status}
                  </Chip>
                </div>
                <div className="mt-1 text-[11px] text-[var(--gy-text-secondary)]">
                  {entry.leaveType?.name} ·{" "}
                  {new Date(entry.startDate).toLocaleDateString()} →{" "}
                  {new Date(entry.endDate).toLocaleDateString()}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Owner/Admin/HR Leave Policy & Balance Controls */}
      {canManageLeaveConfig && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card
            variant="elevated"
            radius="xl"
            padding="lg"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
          >
            <Typography variant="h6" weight="semibold" className="text-sm">
              Add Leave Type Policy
            </Typography>
            <div className="grid grid-cols-3 gap-2">
              <Input
                size="sm"
                placeholder="Name (e.g. Paternity)"
                value={draft.name}
                onChange={(e) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { name: e.target.value },
                  })
                }
              />
              <Input
                size="sm"
                placeholder="Code (PL)"
                value={draft.code}
                onChange={(e) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { code: e.target.value },
                  })
                }
              />
              <Input
                size="sm"
                type="number"
                placeholder="Days/yr"
                value={draft.quota}
                onChange={(e) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { quota: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={draft.isPaid}
                  onChange={(e) =>
                    localDispatch({
                      type: "PATCH",
                      payload: { isPaid: e.target.checked },
                    })
                  }
                />
                Paid Leave
              </label>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="size-3.5" />}
                loading={creatingType}
                onClick={async () => {
                  if (!draft.name.trim() || !draft.code.trim()) return;
                  try {
                    await createLeaveType({
                      name: draft.name.trim(),
                      code: draft.code.trim().toUpperCase(),
                      annualQuotaDays: Math.max(0, Number(draft.quota) || 12),
                      isPaid: draft.isPaid,
                    }).unwrap();
                    localDispatch({
                      type: "PATCH",
                      payload: { name: "", code: "" },
                    });
                    toast.success("Leave type created.");
                  } catch (err) {
                    toast.error(
                      queryErrorMessage(err, "Failed to create leave type."),
                    );
                  }
                }}
              >
                Create Type
              </Button>
            </div>
          </Card>

          <Card
            variant="elevated"
            radius="xl"
            padding="lg"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
          >
            <Typography variant="h6" weight="semibold" className="text-sm">
              Adjust Employee Leave Balance
            </Typography>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Dropdown
                options={(employeesResp?.items ?? []).map((e) => ({
                  value: e.id,
                  label: e.profile
                    ? `${e.profile.firstName} ${e.profile.lastName}`
                    : e.employeeCode,
                }))}
                value={
                  draft.adjEmployeeId || employeesResp?.items?.[0]?.id || ""
                }
                onChange={(v) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { adjEmployeeId: String(v) },
                  })
                }
              />
              <Dropdown
                options={(leaveTypes ?? []).map((lt) => ({
                  value: lt.id,
                  label: `${lt.name} (${lt.code})`,
                }))}
                value={draft.adjLeaveTypeId || leaveTypes?.[0]?.id || ""}
                onChange={(v) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { adjLeaveTypeId: String(v) },
                  })
                }
              />
              <Input
                size="sm"
                type="number"
                step="0.5"
                placeholder="Delta (+/- days)"
                value={draft.adjDays}
                onChange={(e) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { adjDays: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex gap-2">
              <Input
                size="sm"
                placeholder="Adjustment audit reason..."
                value={draft.adjReason}
                onChange={(e) =>
                  localDispatch({
                    type: "PATCH",
                    payload: { adjReason: e.target.value },
                  })
                }
              />
              <Button
                size="sm"
                variant="secondary"
                loading={adjustingBalance}
                onClick={async () => {
                  const empId =
                    draft.adjEmployeeId || employeesResp?.items?.[0]?.id;
                  const ltId = draft.adjLeaveTypeId || leaveTypes?.[0]?.id;
                  if (!empId || !ltId || !draft.adjReason.trim()) return;
                  try {
                    await adjustBalance({
                      employeeId: empId,
                      leaveTypeId: ltId,
                      adjustmentDays: Number(draft.adjDays) || 0,
                      reason: draft.adjReason.trim(),
                    }).unwrap();
                    localDispatch({
                      type: "PATCH",
                      payload: { adjReason: "" },
                    });
                    toast.success("Leave balance adjusted.");
                  } catch (err) {
                    toast.error(queryErrorMessage(err, "Adjustment failed."));
                  }
                }}
              >
                Apply Adjustment
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
