"use client";

import React, { useMemo } from "react";
import {
  Avatar,
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Input,
  Table,
  Typography,
  useToast,
  type ChipVariant,
  type Column,
} from "@galyan/ui";
import { Calendar, Check, Clock, MoonStar, RotateCw, X } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import { WorkingDaysPicker } from "@/components/common/working-days-picker";
import { usePeopleAdmin } from "@/features/people/context";
import { setAttendanceDateAction } from "@/features/people/context/action";
import {
  useGetHrmsMonthlyAttendanceReportQuery,
  useGetHrmsOrgAttendanceQuery,
  useGetHrmsScheduleQuery,
  useListAttendanceCorrectionsQuery,
  useReviewAttendanceCorrectionMutation,
  useTriggerHrmsEodResetMutation,
  useUpdateHrmsScheduleMutation,
} from "@/features/people/context/api";
import type { HrmsAttendanceRecord } from "@/features/people/types";

const statusVariant = (status: string): ChipVariant => {
  switch (status.toUpperCase()) {
    case "PRESENT":
      return "success";
    case "ABSENT":
      return "danger";
    case "LATE":
    case "HALF_DAY":
      return "warning";
    case "ON_LEAVE":
      return "soft";
    default:
      return "neutral";
  }
};

const formatTime = (iso?: string | null): string => {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const AttendanceTab: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { user, isManagerOrHigher } = useAuth();
  const { toast } = useToast();

  const canManageSchedule = isManagerOrHigher || user?.role === "HR";

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetHrmsOrgAttendanceQuery(state.attendanceDate);
  const { data: schedule } = useGetHrmsScheduleQuery();
  const [updateSchedule, { isLoading: isUpdatingSchedule }] =
    useUpdateHrmsScheduleMutation();
  const [triggerEodReset, { isLoading: isRunningEod }] =
    useTriggerHrmsEodResetMutation();
  const { data: corrections = [] } =
    useListAttendanceCorrectionsQuery("PENDING");
  const [reviewCorrection, { isLoading: reviewingCorrection }] =
    useReviewAttendanceCorrectionMutation();
  const selectedYear = state.attendanceDate
    ? parseInt(state.attendanceDate.slice(0, 4), 10)
    : undefined;
  const selectedMonth = state.attendanceDate
    ? parseInt(state.attendanceDate.slice(5, 7), 10)
    : undefined;
  const { data: monthlyReport } = useGetHrmsMonthlyAttendanceReportQuery({
    month: selectedMonth,
    year: selectedYear,
  });

  const records = useMemo(() => data ?? [], [data]);
  const workingDays = useMemo(
    () => schedule?.workingDays ?? [1, 2, 3, 4, 5],
    [schedule?.workingDays],
  );

  const selectedIsWorkingDay = useMemo(() => {
    if (!state.attendanceDate) return true;
    const day = new Date(`${state.attendanceDate}T00:00:00.000Z`).getUTCDay();
    return workingDays.includes(day);
  }, [state.attendanceDate, workingDays]);

  const stats = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let onLeave = 0;
    records.forEach((r) => {
      if (r.status === "PRESENT") present++;
      else if (r.status === "LATE") late++;
      else if (r.status === "ABSENT") absent++;
      else if (r.status === "ON_LEAVE") onLeave++;
    });
    return { present, late, absent, onLeave, total: records.length };
  }, [records]);

  const handleWorkingDaysChange = async (nextDays: number[]) => {
    try {
      await updateSchedule({
        workingDays: nextDays,
        timezone: schedule?.timezone,
      }).unwrap();
      toast.success(
        "Working days saved and synced live with the Virtual Office.",
      );
    } catch (err) {
      toast.error(
        queryErrorMessage(err, "Could not update working days schedule."),
      );
    }
  };

  const handleRunEodReset = async () => {
    try {
      const res = await triggerEodReset({
        date: state.attendanceDate || undefined,
      }).unwrap();
      toast.success(
        `Reset complete (${res.dateStr}): ${res.kickedUsers} exited office, ${res.closedCount} checked out, ${res.markedAbsentCount} marked absent.`,
      );
      void refetch();
    } catch (err) {
      toast.error(
        queryErrorMessage(err, "Failed to run 11:59 PM virtual office reset."),
      );
    }
  };

  const columns: Column<HrmsAttendanceRecord>[] = useMemo(
    () => [
      {
        key: "employee",
        header: "Employee",
        accessor: (rec) => {
          const profile = rec.employee?.profile;
          const name = profile
            ? `${profile.firstName} ${profile.lastName}`.trim()
            : rec.employee?.employeeCode || "Staff";
          return (
            <div className="flex items-center gap-2.5">
              <Avatar
                size="sm"
                src={profile?.avatarUrl ?? undefined}
                name={name}
                fallback={name.slice(0, 2).toUpperCase()}
              />
              <div className="min-w-0">
                <Typography
                  variant="span"
                  weight="semibold"
                  className="block truncate text-sm text-[var(--gy-text)]"
                >
                  {name}
                </Typography>
                <Typography
                  variant="small"
                  className="block truncate font-mono text-xs text-[var(--gy-text-subtle)]"
                >
                  {rec.employee?.employeeCode ?? "—"}
                </Typography>
              </div>
            </div>
          );
        },
      },
      {
        key: "department",
        header: "Department",
        accessor: (rec) => (
          <Typography
            variant="small"
            className="text-xs text-[var(--gy-text-secondary)]"
          >
            {rec.employee?.department?.name ?? "General"}
          </Typography>
        ),
      },
      {
        key: "checkIn",
        header: "Check In",
        accessor: (rec) => (
          <Typography
            variant="small"
            className="font-mono text-xs text-[var(--gy-text)]"
          >
            {formatTime(rec.checkInTime)}
          </Typography>
        ),
      },
      {
        key: "checkOut",
        header: "Check Out",
        accessor: (rec) => (
          <Typography
            variant="small"
            className="font-mono text-xs text-[var(--gy-text-secondary)]"
          >
            {formatTime(rec.checkOutTime)}
          </Typography>
        ),
      },
      {
        key: "hours",
        header: "Hours",
        accessor: (rec) => {
          const hoursLabel = rec.workedHours
            ? `${Number(rec.workedHours).toFixed(1)}h`
            : rec.totalWorkMinutes
              ? `${(rec.totalWorkMinutes / 60).toFixed(1)}h`
              : "—";
          return (
            <Typography
              variant="small"
              weight="medium"
              className="font-mono text-xs text-[var(--gy-text)]"
            >
              {hoursLabel}
            </Typography>
          );
        },
      },
      {
        key: "source",
        header: "Client",
        accessor: (rec) => (
          <Chip size="xs" variant="soft">
            {rec.checkInMethod || rec.source || "WEB"}
          </Chip>
        ),
      },
      {
        key: "status",
        header: "Status",
        accessor: (rec) => (
          <Chip size="sm" variant={statusVariant(rec.status)}>
            {rec.status}
          </Chip>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      {isError && (
        <Banner
          variant="danger"
          title="Couldn't load attendance sheet"
          description={queryErrorMessage(
            error,
            "Ensure HRMS attendance permissions are enabled for your role.",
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
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <WorkingDaysPicker
          value={workingDays}
          timezone={schedule?.timezone}
          disabled={!canManageSchedule || isUpdatingSchedule}
          onChange={(nextDays) => void handleWorkingDaysChange(nextDays)}
        />
      </Card>

      {!selectedIsWorkingDay && (
        <Banner
          variant="warning"
          size="sm"
          bannerStyle="subtle"
          title="Selected date is a non-working day"
          description="Virtual office stays accessible, while automatic punch-in and 11:59 PM absent marking are disabled on off days."
        />
      )}

      {selectedIsWorkingDay &&
        schedule?.isHoliday &&
        state.attendanceDate === schedule.dateStr && (
          <Banner
            variant="info"
            size="sm"
            bannerStyle="subtle"
            title={`Organization Holiday${schedule.holidayName ? `: ${schedule.holidayName}` : ""}`}
            description="Daily attendance tracking and absent marking are paused for today."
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
            <div className="flex flex-wrap items-center gap-2">
              <Typography
                variant="h5"
                weight="semibold"
                className="text-base text-[var(--gy-text)]"
              >
                Daily Organization Attendance
              </Typography>
              <Chip size="sm" variant="success">
                {stats.present} present
              </Chip>
              {stats.late > 0 && (
                <Chip size="sm" variant="warning">
                  {stats.late} late
                </Chip>
              )}
              {stats.absent > 0 && (
                <Chip size="sm" variant="danger">
                  {stats.absent} absent
                </Chip>
              )}
              {stats.onLeave > 0 && (
                <Chip size="sm" variant="soft">
                  {stats.onLeave} on leave
                </Chip>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="date"
                size="sm"
                leftIcon={<Calendar className="size-3.5" />}
                value={state.attendanceDate}
                onChange={(e) =>
                  dispatch(setAttendanceDateAction(e.target.value))
                }
              />
              {isManagerOrHigher && (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MoonStar className="size-3.5" />}
                  isLoading={isRunningEod}
                  disabled={isRunningEod}
                  onClick={() => void handleRunEodReset()}
                >
                  Run 11:59 PM Reset
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                leftIcon={
                  <RotateCw
                    className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
                  />
                }
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <Table<HrmsAttendanceRecord>
              columns={columns}
              data={records}
              rowKey={(row) => row.id}
              hoverable
              size="md"
              isLoading={isLoading || isFetching}
              skeletonRows={5}
              emptyStateLabel={
                selectedIsWorkingDay
                  ? "No attendance check-ins found"
                  : "Non-working day"
              }
              emptyStateMessage={
                selectedIsWorkingDay
                  ? `No punch-in records or absent entries logged on ${state.attendanceDate}.`
                  : `${state.attendanceDate} is configured as an off day — only configured working days track attendance.`
              }
              emptyStateIcon={
                <Clock className="size-8 text-[var(--gy-text-subtle)]" />
              }
            />
          </div>
        </CardBody>
      </Card>

      {/* Attendance Regularization Approvals */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
          <Typography variant="h6" weight="semibold">
            Pending Regularization Requests ({corrections.length})
          </Typography>
        </CardHeader>
        <CardBody className="pt-4 space-y-2.5">
          {corrections.length === 0 ? (
            <Typography
              variant="small"
              className="text-xs text-[var(--gy-text-subtle)]"
            >
              No pending attendance regularization requests.
            </Typography>
          ) : (
            corrections.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 sm:flex-row sm:items-center"
              >
                <div>
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs"
                  >
                    {c.employee?.profile
                      ? `${c.employee.profile.firstName} ${c.employee.profile.lastName}`
                      : c.employee?.employeeCode || "Employee"}
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-[11px] text-[var(--gy-text-secondary)]"
                  >
                    Requested Check-in:{" "}
                    {c.requestedCheckIn
                      ? new Date(c.requestedCheckIn).toLocaleString()
                      : "N/A"}{" "}
                    · {c.reason}
                  </Typography>
                </div>
                {canManageSchedule && (
                  <div className="flex gap-2">
                    <Button
                      size="xs"
                      variant="success"
                      disabled={reviewingCorrection}
                      leftIcon={<Check className="size-3" />}
                      onClick={() =>
                        void reviewCorrection({
                          id: c.id,
                          status: "APPROVED",
                          reviewerRemarks: "Verified and approved",
                        })
                      }
                    >
                      Approve
                    </Button>
                    <Button
                      size="xs"
                      variant="danger-soft"
                      disabled={reviewingCorrection}
                      leftIcon={<X className="size-3" />}
                      onClick={() =>
                        void reviewCorrection({
                          id: c.id,
                          status: "REJECTED",
                          reviewerRemarks: "Insufficient details",
                        })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      {/* Monthly Attendance Rollup */}
      {monthlyReport && (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="pb-3 border-b border-[var(--gy-border)]">
            <Typography variant="h6" weight="semibold">
              Monthly Attendance Summary ({monthlyReport.year}-
              {String(monthlyReport.month).padStart(2, "0")})
            </Typography>
          </CardHeader>
          <CardBody className="pt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--gy-border)] text-[var(--gy-text-subtle)]">
                  <th className="py-2 pr-4">Employee</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2 pr-4">Present</th>
                  <th className="py-2 pr-4">Absent</th>
                  <th className="py-2 pr-4">On Leave</th>
                  <th className="py-2 pr-4">Half Day</th>
                  <th className="py-2">Worked Hours</th>
                </tr>
              </thead>
              <tbody>
                {monthlyReport.employees.map((row) => (
                  <tr
                    key={row.employeeId}
                    className="border-b border-[var(--gy-border-subtle)]"
                  >
                    <td className="py-2 pr-4 font-medium">{row.name}</td>
                    <td className="py-2 pr-4">{row.department}</td>
                    <td className="py-2 pr-4">{row.presentDays}</td>
                    <td className="py-2 pr-4">{row.absentDays}</td>
                    <td className="py-2 pr-4">{row.onLeaveDays}</td>
                    <td className="py-2 pr-4">{row.halfDays}</td>
                    <td className="py-2 font-mono">{row.totalWorkHours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
