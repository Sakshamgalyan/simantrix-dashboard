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
  type ChipVariant,
} from "@galyan/ui";
import { MessageSquareWarning, Send, ShieldAlert } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import {
  useAddHrmsComplaintCommentMutation,
  useGetHrmsComplaintsQuery,
  useGetHrmsConfigQuery,
  useSubmitHrmsComplaintMutation,
  useUpdateHrmsComplaintStatusMutation,
} from "@/features/people/context/api";

interface ComplaintsUiState {
  statusFilter: string;
  selectedId: string | null;
  commentText: string;
  isInternalNote: boolean;
  resolutionText: string;
  subject: string;
  category: string;
  severity: string;
  description: string;
  isAnonymous: boolean;
}

const initialComplaintsState: ComplaintsUiState = {
  statusFilter: "ALL",
  selectedId: null,
  commentText: "",
  isInternalNote: false,
  resolutionText: "",
  subject: "",
  category: "WORKPLACE",
  severity: "MEDIUM",
  description: "",
  isAnonymous: false,
};

const complaintsReducer = (
  state: ComplaintsUiState,
  action: { type: "PATCH"; payload: Partial<ComplaintsUiState> },
): ComplaintsUiState => ({ ...state, ...action.payload });

const statusTone = (status: string): ChipVariant => {
  if (status === "RESOLVED" || status === "CLOSED") return "success";
  if (status === "ESCALATED") return "danger";
  if (status === "IN_REVIEW" || status === "INVESTIGATING") return "warning";
  return "soft";
};

export const ComplaintsTab: React.FC = () => {
  const [state, dispatch] = useReducer(
    complaintsReducer,
    initialComplaintsState,
  );
  const { user, isOwner, isAdmin } = useAuth();
  const isOrgAdmin = isOwner || isAdmin;
  const { toast } = useToast();

  const { data: hrmsConfig } = useGetHrmsConfigQuery();
  const canInvestigate =
    isOrgAdmin ||
    (user?.role === "HR" && hrmsConfig?.hrCanManageComplaints !== false);

  const {
    data: complaints = [],
    isError,
    error,
  } = useGetHrmsComplaintsQuery({
    status: state.statusFilter,
  });
  const [submitComplaint, { isLoading: submitting }] =
    useSubmitHrmsComplaintMutation();
  const [updateStatus, { isLoading: updating }] =
    useUpdateHrmsComplaintStatusMutation();
  const [addComment, { isLoading: commenting }] =
    useAddHrmsComplaintCommentMutation();

  const activeComplaint =
    complaints.find((c) => c.id === state.selectedId) || complaints[0] || null;

  const handleCreate = async () => {
    if (!state.subject.trim() || !state.description.trim()) {
      toast.warning("Subject and description are required.");
      return;
    }
    try {
      const created = await submitComplaint({
        subject: state.subject.trim(),
        category: state.category,
        severity: state.severity,
        description: state.description.trim(),
        isAnonymous: state.isAnonymous,
      }).unwrap();
      dispatch({
        type: "PATCH",
        payload: {
          subject: "",
          description: "",
          isAnonymous: false,
          selectedId: created.id,
        },
      });
      toast.success(`Ticket ${created.ticketCode} has been logged.`);
    } catch (err) {
      toast.error(queryErrorMessage(err, "Unable to file grievance"));
    }
  };

  const handleStatusChange = async (nextStatus: string) => {
    if (!activeComplaint) return;
    try {
      await updateStatus({
        id: activeComplaint.id,
        status: nextStatus,
        resolutionSummary: state.resolutionText.trim() || undefined,
      }).unwrap();
      toast.success(`Ticket moved to ${nextStatus}.`);
    } catch (err) {
      toast.error(queryErrorMessage(err, "Unable to update status"));
    }
  };

  const handleAddComment = async () => {
    if (!activeComplaint || !state.commentText.trim()) return;
    try {
      await addComment({
        id: activeComplaint.id,
        body: state.commentText.trim(),
        isInternalNote: canInvestigate ? state.isInternalNote : false,
      }).unwrap();
      dispatch({ type: "PATCH", payload: { commentText: "" } });
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not post comment"));
    }
  };

  return (
    <div className="space-y-4">
      {isError && (
        <Banner
          variant="danger"
          title="Unable to load complaints"
          description={queryErrorMessage(error, "Access check failed")}
        />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left column: Queue + Quick Form */}
        <div className="space-y-4 lg:col-span-1">
          <Card
            variant="elevated"
            radius="xl"
            padding="md"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
              <Typography variant="h6" weight="semibold">
                Grievance Queue ({complaints.length})
              </Typography>
              <Dropdown
                options={[
                  { value: "ALL", label: "All" },
                  { value: "OPEN", label: "Open" },
                  { value: "IN_REVIEW", label: "In Review" },
                  { value: "INVESTIGATING", label: "Investigating" },
                  { value: "ESCALATED", label: "Escalated" },
                  { value: "RESOLVED", label: "Resolved" },
                ]}
                value={state.statusFilter}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { statusFilter: String(v) },
                  })
                }
              />
            </CardHeader>
            <CardBody className="pt-3 space-y-2 max-h-96 overflow-y-auto">
              {complaints.length === 0 ? (
                <EmptyState
                  size="sm"
                  icon={<MessageSquareWarning className="size-6" />}
                  title="No tickets found"
                  description="Complaints are confidential and strictly scoped."
                />
              ) : (
                complaints.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: "PATCH",
                        payload: {
                          selectedId: c.id,
                          resolutionText: c.resolutionSummary || "",
                        },
                      })
                    }
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      activeComplaint?.id === c.id
                        ? "border-[var(--gy-primary)] bg-[var(--gy-primary-subtle)]"
                        : "border-[var(--gy-border)] bg-[var(--gy-surface-subtle)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Typography
                        variant="span"
                        weight="semibold"
                        className="text-xs font-mono"
                      >
                        {c.ticketCode}
                      </Typography>
                      <Chip size="xs" variant={statusTone(c.status)}>
                        {c.status}
                      </Chip>
                    </div>
                    <Typography
                      variant="small"
                      weight="medium"
                      className="mt-1 block truncate text-xs"
                    >
                      {c.subject}
                    </Typography>
                    <Typography
                      variant="small"
                      className="text-[11px] text-[var(--gy-text-subtle)]"
                    >
                      {c.category} · {c.severity}
                      {c.isAnonymous ? " · Anonymous" : ""}
                    </Typography>
                  </button>
                ))
              )}
            </CardBody>
          </Card>

          <Card
            variant="elevated"
            radius="xl"
            padding="md"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-2.5"
          >
            <Typography variant="h6" weight="semibold" className="text-sm">
              Submit Confidential Ticket
            </Typography>
            <Input
              size="sm"
              placeholder="Subject"
              value={state.subject}
              onChange={(e) =>
                dispatch({
                  type: "PATCH",
                  payload: { subject: e.target.value },
                })
              }
            />
            <div className="grid grid-cols-2 gap-2">
              <Dropdown
                options={[
                  { value: "WORKPLACE", label: "Workplace" },
                  { value: "HARASSMENT", label: "Harassment" },
                  { value: "PAYROLL", label: "Payroll" },
                  { value: "POLICY", label: "Policy" },
                  { value: "INFRASTRUCTURE", label: "Infrastructure" },
                  { value: "OTHER", label: "Other" },
                ]}
                value={state.category}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { category: String(v) },
                  })
                }
              />
              <Dropdown
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                  { value: "CRITICAL", label: "Critical" },
                ]}
                value={state.severity}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { severity: String(v) },
                  })
                }
              />
            </div>
            <Textarea
              rows={3}
              placeholder="Detailed incident or grievance description..."
              value={state.description}
              onChange={(e) =>
                dispatch({
                  type: "PATCH",
                  payload: { description: e.target.value },
                })
              }
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={state.isAnonymous}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { isAnonymous: e.target.checked },
                    })
                  }
                />
                Anonymous
              </label>
              <Button
                size="sm"
                variant="primary"
                loading={submitting}
                onClick={() => void handleCreate()}
              >
                Submit
              </Button>
            </div>
          </Card>
        </div>

        {/* Right column: Ticket Investigation & Thread */}
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] lg:col-span-2"
        >
          {!activeComplaint ? (
            <EmptyState
              icon={<ShieldAlert className="size-8" />}
              title="Select a ticket to inspect"
              description="Confidential grievance threads and investigation controls appear here."
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--gy-border)] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Chip size="xs" variant="neutral">
                      {activeComplaint.ticketCode}
                    </Chip>
                    <Chip
                      size="xs"
                      variant={statusTone(activeComplaint.status)}
                    >
                      {activeComplaint.status}
                    </Chip>
                    <Chip size="xs" variant="soft">
                      {activeComplaint.severity}
                    </Chip>
                  </div>
                  <Typography variant="h5" weight="bold" className="mt-1">
                    {activeComplaint.subject}
                  </Typography>
                </div>
                {canInvestigate && (
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "IN_REVIEW",
                      "INVESTIGATING",
                      "ESCALATED",
                      "RESOLVED",
                    ].map((st) => (
                      <Button
                        key={st}
                        size="xs"
                        variant={
                          st === "RESOLVED"
                            ? "success"
                            : st === "ESCALATED"
                              ? "danger-soft"
                              : "secondary"
                        }
                        disabled={updating}
                        onClick={() => void handleStatusChange(st)}
                      >
                        {st.replace("_", " ")}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[var(--gy-surface-subtle)] p-3 text-sm">
                {activeComplaint.description}
              </div>

              {canInvestigate && (
                <Input
                  size="sm"
                  label="Resolution Summary (visible upon closing)"
                  value={state.resolutionText}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { resolutionText: e.target.value },
                    })
                  }
                />
              )}

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activeComplaint.comments.map((cm) => (
                  <div
                    key={cm.id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      cm.isInternalNote
                        ? "border-[var(--gy-warning)] bg-[var(--gy-warning-subtle)]"
                        : "border-[var(--gy-border)] bg-[var(--gy-surface-subtle)]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>
                        {cm.authorRoleLabel}
                        {cm.isInternalNote ? " · Internal Note" : ""}
                      </span>
                      <span className="text-[10px] text-[var(--gy-text-subtle)]">
                        {new Date(cm.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1">{cm.body}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--gy-border)]">
                <Textarea
                  rows={2}
                  placeholder="Write an update or response..."
                  value={state.commentText}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { commentText: e.target.value },
                    })
                  }
                />
                <div className="flex items-center justify-between">
                  {canInvestigate ? (
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={state.isInternalNote}
                        onChange={(e) =>
                          dispatch({
                            type: "PATCH",
                            payload: { isInternalNote: e.target.checked },
                          })
                        }
                      />
                      Internal investigator note (hidden from reporter)
                    </label>
                  ) : (
                    <span />
                  )}
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<Send className="size-3.5" />}
                    loading={commenting}
                    onClick={() => void handleAddComment()}
                  >
                    Post
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
