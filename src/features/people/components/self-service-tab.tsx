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
  Textarea,
  Typography,
  useToast,
} from "@galyan/ui";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareWarning,
  ShieldCheck,
} from "lucide-react";
import { queryErrorMessage } from "@/store";
import {
  useAcknowledgeHrmsPolicyMutation,
  useApplyHrmsLeaveMutation,
  useCancelHrmsLeaveMutation,
  useGetHrmsAnnouncementsQuery,
  useGetHrmsComplaintsQuery,
  useGetHrmsLeaveTypesQuery,
  useGetHrmsMyAttendanceHistoryQuery,
  useGetHrmsMyDocumentsQuery,
  useGetHrmsMyLeaveBalancesQuery,
  useGetHrmsMyLeaveRequestsQuery,
  useGetHrmsMyPayslipsQuery,
  useGetHrmsOnboardingTasksQuery,
  useGetHrmsPoliciesQuery,
  useGetHrmsSelfServiceOverviewQuery,
  usePunchHrmsClockInMutation,
  usePunchHrmsClockOutMutation,
  useRequestAttendanceCorrectionMutation,
  useSubmitHrmsComplaintMutation,
  useUpdateHrmsOnboardingTaskMutation,
} from "@/features/people/context/api";

interface SelfServiceFormState {
  correctionDate: string;
  correctionCheckIn: string;
  correctionCheckOut: string;
  correctionReason: string;
  leaveTypeId: string;
  leaveStart: string;
  leaveEnd: string;
  leaveDays: string;
  leaveReason: string;
  complaintCategory: string;
  complaintSeverity: string;
  complaintSubject: string;
  complaintDescription: string;
  complaintAnonymous: boolean;
}

type SelfServiceAction =
  | { type: "PATCH"; payload: Partial<SelfServiceFormState> }
  | { type: "RESET_LEAVE" }
  | { type: "RESET_CORRECTION" }
  | { type: "RESET_COMPLAINT" };

const todayYmd = (): string => new Date().toISOString().slice(0, 10);

const initialSelfServiceState: SelfServiceFormState = {
  correctionDate: todayYmd(),
  correctionCheckIn: "09:30",
  correctionCheckOut: "18:30",
  correctionReason: "",
  leaveTypeId: "",
  leaveStart: todayYmd(),
  leaveEnd: todayYmd(),
  leaveDays: "1",
  leaveReason: "",
  complaintCategory: "WORKPLACE",
  complaintSeverity: "MEDIUM",
  complaintSubject: "",
  complaintDescription: "",
  complaintAnonymous: false,
};

const selfServiceReducer = (
  state: SelfServiceFormState,
  action: SelfServiceAction,
): SelfServiceFormState => {
  switch (action.type) {
    case "PATCH":
      return { ...state, ...action.payload };
    case "RESET_LEAVE":
      return { ...state, leaveReason: "", leaveDays: "1" };
    case "RESET_CORRECTION":
      return { ...state, correctionReason: "" };
    case "RESET_COMPLAINT":
      return {
        ...state,
        complaintSubject: "",
        complaintDescription: "",
        complaintAnonymous: false,
      };
    default:
      return state;
  }
};

export const SelfServiceTab: React.FC = () => {
  const [form, dispatch] = useReducer(
    selfServiceReducer,
    initialSelfServiceState,
  );
  const { toast } = useToast();

  const { data: overview, isLoading } = useGetHrmsSelfServiceOverviewQuery();
  const { data: leaveTypes = [] } = useGetHrmsLeaveTypesQuery();
  const { data: leaveBalances = [] } = useGetHrmsMyLeaveBalancesQuery();
  const { data: myLeaves = [] } = useGetHrmsMyLeaveRequestsQuery();
  const { data: myHistory = [] } = useGetHrmsMyAttendanceHistoryQuery();
  const { data: myPayslips = [] } = useGetHrmsMyPayslipsQuery();
  const { data: policies = [] } = useGetHrmsPoliciesQuery();
  const { data: announcements = [] } = useGetHrmsAnnouncementsQuery();
  const { data: myComplaints = [] } = useGetHrmsComplaintsQuery();
  const { data: myDocs = [] } = useGetHrmsMyDocumentsQuery();
  const { data: myTasks = [] } = useGetHrmsOnboardingTasksQuery({
    mineOnly: true,
  });

  const [punchIn, { isLoading: punchingIn }] = usePunchHrmsClockInMutation();
  const [punchOut, { isLoading: punchingOut }] = usePunchHrmsClockOutMutation();
  const [requestCorrection, { isLoading: requestingCorrection }] =
    useRequestAttendanceCorrectionMutation();
  const [applyLeave, { isLoading: applyingLeave }] =
    useApplyHrmsLeaveMutation();
  const [cancelLeave] = useCancelHrmsLeaveMutation();
  const [acknowledgePolicy] = useAcknowledgeHrmsPolicyMutation();
  const [submitComplaint, { isLoading: submittingComplaint }] =
    useSubmitHrmsComplaintMutation();
  const [updateOnboardingTask] = useUpdateHrmsOnboardingTaskMutation();

  const handleDownloadPayslip = async (
    year: number,
    month: number,
    payslipNumber: string,
  ) => {
    try {
      const res = await fetch(
        `/api/v1/hrms/payroll/my-payslips/${year}/${month}/pdf`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to download payslip PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${payslipNumber || `payslip-${year}-${month}`}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not download PDF",
      );
    }
  };

  const handlePunchIn = async () => {
    try {
      await punchIn({ source: "WEB_PORTAL" }).unwrap();
      toast.success("Today's attendance punch has been recorded.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Unable to clock in"));
    }
  };

  const handlePunchOut = async () => {
    try {
      await punchOut({ source: "WEB_PORTAL" }).unwrap();
      toast.success("End-of-shift punch out saved.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Unable to clock out"));
    }
  };

  const handleSubmitCorrection = async () => {
    if (!form.correctionDate || !form.correctionReason.trim()) {
      toast.warning("Enter the date and reason for attendance regularization.");
      return;
    }
    try {
      await requestCorrection({
        date: form.correctionDate,
        requestedCheckIn: `${form.correctionDate}T${form.correctionCheckIn}:00.000Z`,
        requestedCheckOut: form.correctionCheckOut
          ? `${form.correctionDate}T${form.correctionCheckOut}:00.000Z`
          : undefined,
        reason: form.correctionReason.trim(),
      }).unwrap();
      dispatch({ type: "RESET_CORRECTION" });
      toast.success("Your attendance correction is queued for review.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to submit correction"));
    }
  };

  const handleApplyLeave = async () => {
    const selectedType = form.leaveTypeId || leaveTypes[0]?.id;
    if (!selectedType || !form.leaveReason.trim()) {
      toast.warning("Select a leave type and provide a reason.");
      return;
    }
    try {
      await applyLeave({
        leaveTypeId: selectedType,
        startDate: form.leaveStart,
        endDate: form.leaveEnd,
        daysCount: Math.max(0.5, Number(form.leaveDays) || 1),
        reason: form.leaveReason.trim(),
      }).unwrap();
      dispatch({ type: "RESET_LEAVE" });
      toast.success("Your leave request is now pending approval.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not apply for leave"));
    }
  };

  const handleSubmitComplaint = async () => {
    if (!form.complaintSubject.trim() || !form.complaintDescription.trim()) {
      toast.warning("Subject and description are required.");
      return;
    }
    try {
      await submitComplaint({
        category: form.complaintCategory,
        severity: form.complaintSeverity,
        subject: form.complaintSubject.trim(),
        description: form.complaintDescription.trim(),
        isAnonymous: form.complaintAnonymous,
      }).unwrap();
      dispatch({ type: "RESET_COMPLAINT" });
      toast.success(
        "Your ticket has been logged privately for HR/Admin review.",
      );
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not file complaint"));
    }
  };

  const todayRec = overview?.todayAttendance;
  const isCheckedIn = Boolean(todayRec?.checkInTime);
  const isCheckedOut = Boolean(todayRec?.checkOutTime);

  return (
    <div className="space-y-6">
      {!overview?.employee && !isLoading && (
        <Banner
          variant="info"
          title="HRMS Profile Pending Onboarding"
          description="Your user account is active in this organization. Ask HR or an Owner/Admin to link your HRMS Employee record to unlock payslips and leave balances."
        />
      )}

      {/* Top Row: Clock In/Out & Announcements */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-[var(--gy-primary)]" />
              <Typography variant="h6" weight="semibold">
                My Daily Attendance ({todayYmd()})
              </Typography>
            </div>
            <Chip
              size="sm"
              variant={
                isCheckedOut ? "success" : isCheckedIn ? "warning" : "neutral"
              }
            >
              {isCheckedOut
                ? "Shift Completed"
                : isCheckedIn
                  ? "Clocked In"
                  : "Not Checked In"}
            </Chip>
          </CardHeader>
          <CardBody className="pt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<LogIn className="size-3.5" />}
                loading={punchingIn}
                disabled={isCheckedIn || punchingIn}
                onClick={() => void handlePunchIn()}
              >
                {todayRec?.checkInTime
                  ? `Checked In (${new Date(todayRec.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`
                  : "Clock In"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<LogOut className="size-3.5" />}
                loading={punchingOut}
                disabled={!isCheckedIn || isCheckedOut || punchingOut}
                onClick={() => void handlePunchOut()}
              >
                {todayRec?.checkOutTime
                  ? `Checked Out (${new Date(todayRec.checkOutTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`
                  : "Clock Out"}
              </Button>
            </div>

            <div className="border-t border-[var(--gy-border)] pt-3 space-y-2.5">
              <Typography
                variant="small"
                weight="semibold"
                className="text-xs uppercase tracking-wider text-[var(--gy-text-secondary)]"
              >
                Request Attendance Regularization ({myHistory.length} records
                this month)
              </Typography>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Input
                  type="date"
                  size="sm"
                  label="Date"
                  value={form.correctionDate}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { correctionDate: e.target.value },
                    })
                  }
                />
                <Input
                  type="time"
                  size="sm"
                  label="Check-in"
                  value={form.correctionCheckIn}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { correctionCheckIn: e.target.value },
                    })
                  }
                />
                <Input
                  type="time"
                  size="sm"
                  label="Check-out"
                  value={form.correctionCheckOut}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { correctionCheckOut: e.target.value },
                    })
                  }
                />
              </div>
              <div className="flex gap-2">
                <Input
                  size="sm"
                  placeholder="Reason for regularization..."
                  value={form.correctionReason}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { correctionReason: e.target.value },
                    })
                  }
                />
                <Button
                  size="sm"
                  variant="secondary"
                  loading={requestingCorrection}
                  onClick={() => void handleSubmitCorrection()}
                >
                  Request
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="flex items-center gap-2 pb-3 border-b border-[var(--gy-border)]">
            <Megaphone className="size-4 text-[var(--gy-warning)]" />
            <Typography variant="h6" weight="semibold">
              Company Announcements
            </Typography>
          </CardHeader>
          <CardBody className="pt-4 space-y-2.5 max-h-72 overflow-y-auto">
            {announcements.length === 0 ? (
              <EmptyState
                size="sm"
                title="No announcements yet"
                description="Organization updates and HR notices appear here."
              />
            ) : (
              announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Typography
                      variant="span"
                      weight="semibold"
                      className="text-sm"
                    >
                      {a.title}
                    </Typography>
                    <Chip
                      size="xs"
                      variant={
                        a.priority === "URGENT"
                          ? "danger"
                          : a.priority === "HIGH"
                            ? "warning"
                            : "soft"
                      }
                    >
                      {a.category}
                    </Chip>
                  </div>
                  <Typography
                    variant="small"
                    className="mt-1 block text-xs text-[var(--gy-text-secondary)]"
                  >
                    {a.body}
                  </Typography>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* Second Row: Leave Balances + Apply Leave */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
      >
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--gy-border)]">
          <div className="flex items-center gap-2">
            <CalendarCheck className="size-4 text-[var(--gy-success)]" />
            <Typography variant="h6" weight="semibold">
              My Leave Balances &amp; Requests
            </Typography>
          </div>
          <div className="flex flex-wrap gap-2">
            {leaveBalances.map((b) => (
              <Chip key={b.id} size="sm" variant="soft">
                {b.leaveType?.code || "LV"}: {Number(b.closingBalance)}d avail (
                {Number(b.pendingApprovalDays ?? 0)}d pending)
              </Chip>
            ))}
          </div>
        </CardHeader>
        <CardBody className="pt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <Typography variant="small" weight="semibold" className="text-xs">
              Apply for Leave
            </Typography>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Dropdown
                label="Leave Type"
                options={leaveTypes.map((lt) => ({
                  value: lt.id,
                  label: `${lt.name} (${lt.annualQuotaDays}d)`,
                }))}
                value={form.leaveTypeId || leaveTypes[0]?.id || ""}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { leaveTypeId: String(v) },
                  })
                }
              />
              <Input
                type="number"
                step="0.5"
                min="0.5"
                label="Days Count"
                value={form.leaveDays}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { leaveDays: e.target.value },
                  })
                }
              />
              <Input
                type="date"
                label="Start Date"
                value={form.leaveStart}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { leaveStart: e.target.value },
                  })
                }
              />
              <Input
                type="date"
                label="End Date"
                value={form.leaveEnd}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { leaveEnd: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Reason for leave..."
                value={form.leaveReason}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { leaveReason: e.target.value },
                  })
                }
              />
              <Button
                variant="primary"
                size="sm"
                loading={applyingLeave}
                onClick={() => void handleApplyLeave()}
              >
                Submit
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            <Typography variant="small" weight="semibold" className="text-xs">
              Recent Leave Requests
            </Typography>
            {myLeaves.length === 0 ? (
              <Typography
                variant="small"
                className="text-xs text-[var(--gy-text-subtle)]"
              >
                No leave requests submitted yet.
              </Typography>
            ) : (
              myLeaves.slice(0, 6).map((lr) => (
                <div
                  key={lr.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] px-3 py-2"
                >
                  <div>
                    <Typography
                      variant="span"
                      weight="medium"
                      className="text-xs"
                    >
                      {lr.leaveType?.name || "Leave"} · {lr.totalDays}d
                    </Typography>
                    <Typography
                      variant="small"
                      className="block text-[11px] text-[var(--gy-text-subtle)]"
                    >
                      {new Date(lr.startDate).toLocaleDateString()} –{" "}
                      {new Date(lr.endDate).toLocaleDateString()}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-2">
                    <Chip
                      size="xs"
                      variant={
                        lr.status === "APPROVED"
                          ? "success"
                          : lr.status === "REJECTED" ||
                              lr.status === "CANCELLED"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {lr.status}
                    </Chip>
                    {lr.status === "PENDING" && (
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          void cancelLeave({
                            id: lr.id,
                            reason: "Self-cancelled",
                          })
                        }
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardBody>
      </Card>

      {/* Third Row: My Payslips + Policies + Complaints */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="flex items-center gap-2 pb-3 border-b border-[var(--gy-border)]">
            <FileText className="size-4 text-[var(--gy-primary)]" />
            <Typography variant="h6" weight="semibold">
              My Payslips
            </Typography>
          </CardHeader>
          <CardBody className="pt-4 space-y-2.5">
            {myPayslips.length === 0 ? (
              <Typography
                variant="small"
                className="text-xs text-[var(--gy-text-subtle)]"
              >
                No payslips generated yet.
              </Typography>
            ) : (
              myPayslips.slice(0, 6).map((slip) => (
                <div
                  key={slip.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] p-2.5"
                >
                  <div>
                    <Typography
                      variant="span"
                      weight="semibold"
                      className="text-xs"
                    >
                      {slip.payrollRun.year}-
                      {String(slip.payrollRun.month).padStart(2, "0")} · ₹
                      {Number(slip.netPayable).toLocaleString("en-IN")}
                    </Typography>
                    <Typography
                      variant="small"
                      className="block text-[11px] text-[var(--gy-text-subtle)]"
                    >
                      {slip.payslipNumber} ·{" "}
                      {slip.isDisbursed ? "Paid" : "Pending"}
                    </Typography>
                  </div>
                  <Button
                    size="xs"
                    variant="secondary"
                    leftIcon={<Download className="size-3" />}
                    onClick={() =>
                      void handleDownloadPayslip(
                        slip.payrollRun.year,
                        slip.payrollRun.month,
                        slip.payslipNumber,
                      )
                    }
                  >
                    PDF
                  </Button>
                </div>
              ))
            )}

            {myDocs.length > 0 && (
              <div className="pt-2 border-t border-[var(--gy-border)] space-y-1.5">
                <Typography
                  variant="small"
                  weight="semibold"
                  className="text-xs"
                >
                  My Private HR Documents ({myDocs.length})
                </Typography>
                {myDocs.slice(0, 4).map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="truncate">{doc.title}</span>
                    <Chip size="xs" variant="soft">
                      {doc.category}
                    </Chip>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="flex items-center gap-2 pb-3 border-b border-[var(--gy-border)]">
            <ShieldCheck className="size-4 text-[var(--gy-success)]" />
            <Typography variant="h6" weight="semibold">
              Policies &amp; My Tasks
            </Typography>
          </CardHeader>
          <CardBody className="pt-4 space-y-3">
            {policies.slice(0, 4).map((pol) => (
              <div
                key={pol.id}
                className="rounded-lg border border-[var(--gy-border)] p-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs"
                  >
                    {pol.title} (v{pol.version})
                  </Typography>
                  {pol.acknowledgedByMe ? (
                    <Chip size="xs" variant="success">
                      Acknowledged
                    </Chip>
                  ) : (
                    <Button
                      size="xs"
                      variant="primary"
                      onClick={() => void acknowledgePolicy(pol.id)}
                    >
                      Acknowledge
                    </Button>
                  )}
                </div>
                <Typography
                  variant="small"
                  className="text-[11px] text-[var(--gy-text-secondary)] line-clamp-2"
                >
                  {pol.content}
                </Typography>
              </div>
            ))}

            {myTasks.length > 0 && (
              <div className="pt-2 border-t border-[var(--gy-border)] space-y-1.5">
                <Typography
                  variant="small"
                  weight="semibold"
                  className="text-xs"
                >
                  Onboarding / Checklist Tasks
                </Typography>
                {myTasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate">{task.title}</span>
                    {task.status !== "COMPLETED" ? (
                      <Button
                        size="xs"
                        variant="success"
                        leftIcon={<CheckCircle2 className="size-3" />}
                        onClick={() =>
                          void updateOnboardingTask({
                            id: task.id,
                            status: "COMPLETED",
                          })
                        }
                      >
                        Done
                      </Button>
                    ) : (
                      <Chip size="xs" variant="success">
                        Done
                      </Chip>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="flex items-center gap-2 pb-3 border-b border-[var(--gy-border)]">
            <MessageSquareWarning className="size-4 text-[var(--gy-danger)]" />
            <Typography variant="h6" weight="semibold">
              Raise Complaint / Grievance (
              {myComplaints.filter((c) => c.isMine).length})
            </Typography>
          </CardHeader>
          <CardBody className="pt-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Dropdown
                label="Category"
                options={[
                  { value: "WORKPLACE", label: "Workplace" },
                  { value: "HARASSMENT", label: "Harassment" },
                  { value: "PAYROLL", label: "Payroll" },
                  { value: "POLICY", label: "Policy" },
                  { value: "INFRASTRUCTURE", label: "Infrastructure" },
                  { value: "OTHER", label: "Other" },
                ]}
                value={form.complaintCategory}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { complaintCategory: String(v) },
                  })
                }
              />
              <Dropdown
                label="Severity"
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                  { value: "CRITICAL", label: "Critical" },
                ]}
                value={form.complaintSeverity}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { complaintSeverity: String(v) },
                  })
                }
              />
            </div>
            <Input
              size="sm"
              placeholder="Subject"
              value={form.complaintSubject}
              onChange={(e) =>
                dispatch({
                  type: "PATCH",
                  payload: { complaintSubject: e.target.value },
                })
              }
            />
            <Textarea
              rows={2}
              placeholder="Describe the issue..."
              value={form.complaintDescription}
              onChange={(e) =>
                dispatch({
                  type: "PATCH",
                  payload: { complaintDescription: e.target.value },
                })
              }
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-[var(--gy-text-secondary)]">
                <input
                  type="checkbox"
                  checked={form.complaintAnonymous}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { complaintAnonymous: e.target.checked },
                    })
                  }
                />
                Submit anonymously
              </label>
              <Button
                size="sm"
                variant="danger"
                loading={submittingComplaint}
                onClick={() => void handleSubmitComplaint()}
              >
                File Ticket
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
