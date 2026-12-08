"use client";

import React, { useReducer } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Textarea,
  Typography,
  useToast,
} from "@galyan/ui";
import {
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  FolderLock,
  Megaphone,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import {
  useAcknowledgeHrmsPolicyMutation,
  useCreateHrmsAnnouncementMutation,
  useCreateHrmsDocumentMutation,
  useCreateHrmsOnboardingTaskMutation,
  useCreateHrmsPolicyMutation,
  useDeleteHrmsAnnouncementMutation,
  useDeleteHrmsDocumentMutation,
  useGetHrmsAnnouncementsQuery,
  useGetHrmsConfigQuery,
  useGetHrmsDocumentsAdminQuery,
  useGetHrmsEmployeesQuery,
  useGetHrmsOnboardingTasksQuery,
  useGetHrmsPoliciesQuery,
  useUpdateHrmsOnboardingTaskMutation,
} from "@/features/people/context/api";

interface GovernanceState {
  policyTitle: string;
  policyCategory: string;
  policyContent: string;
  annTitle: string;
  annBody: string;
  annPriority: string;
  docEmployeeId: string;
  docTitle: string;
  docCategory: string;
  docUrl: string;
  taskEmployeeId: string;
  taskPhase: "ONBOARDING" | "OFFBOARDING";
  taskTitle: string;
}

const initialGovernanceState: GovernanceState = {
  policyTitle: "",
  policyCategory: "HR",
  policyContent: "",
  annTitle: "",
  annBody: "",
  annPriority: "NORMAL",
  docEmployeeId: "",
  docTitle: "",
  docCategory: "OFFER_LETTER",
  docUrl: "",
  taskEmployeeId: "",
  taskPhase: "ONBOARDING",
  taskTitle: "",
};

const governanceReducer = (
  state: GovernanceState,
  action: { type: "PATCH"; payload: Partial<GovernanceState> },
): GovernanceState => ({ ...state, ...action.payload });

export const GovernanceTab: React.FC = () => {
  const [state, dispatch] = useReducer(
    governanceReducer,
    initialGovernanceState,
  );
  const { user, isOwner, isAdmin, isManagerOrHigher } = useAuth();
  const isOrgAdmin = isOwner || isAdmin;
  const { toast } = useToast();

  const { data: hrmsConfig } = useGetHrmsConfigQuery();
  const isHr = user?.role === "HR";
  const canManagePolicies =
    isOrgAdmin || (isHr && hrmsConfig?.hrCanManagePolicies !== false);
  const canManageDocs =
    isOrgAdmin || (isHr && hrmsConfig?.hrCanManageDocuments !== false);
  const canManageOps = isOrgAdmin || isHr || isManagerOrHigher;

  const { data: employeesResp } = useGetHrmsEmployeesQuery(
    { page: 1, limit: 100 },
    { skip: !canManageOps },
  );
  const employees = employeesResp?.items ?? [];
  const employeeOptions = employees.map((e) => ({
    value: e.id,
    label: e.profile
      ? `${e.profile.firstName} ${e.profile.lastName} (${e.employeeCode})`
      : e.employeeCode,
  }));

  const { data: policies = [] } = useGetHrmsPoliciesQuery();
  const { data: announcements = [] } = useGetHrmsAnnouncementsQuery();
  const { data: adminDocs = [] } = useGetHrmsDocumentsAdminQuery(
    state.docEmployeeId || undefined,
    { skip: !canManageDocs },
  );
  const { data: tasks = [] } = useGetHrmsOnboardingTasksQuery(
    canManageOps
      ? { employeeId: state.taskEmployeeId || undefined }
      : { mineOnly: true },
  );

  const [createPolicy] = useCreateHrmsPolicyMutation();
  const [ackPolicy] = useAcknowledgeHrmsPolicyMutation();
  const [createAnnouncement] = useCreateHrmsAnnouncementMutation();
  const [deleteAnnouncement] = useDeleteHrmsAnnouncementMutation();
  const [createDocument] = useCreateHrmsDocumentMutation();
  const [deleteDocument] = useDeleteHrmsDocumentMutation();
  const [createTask] = useCreateHrmsOnboardingTaskMutation();
  const [updateTask] = useUpdateHrmsOnboardingTaskMutation();

  const handlePublishPolicy = async () => {
    if (!state.policyTitle.trim() || !state.policyContent.trim()) return;
    try {
      await createPolicy({
        title: state.policyTitle.trim(),
        category: state.policyCategory,
        content: state.policyContent.trim(),
        requiresAcknowledgement: true,
      }).unwrap();
      dispatch({
        type: "PATCH",
        payload: { policyTitle: "", policyContent: "" },
      });
      toast.success("Policy published.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not publish policy"));
    }
  };

  const handlePublishAnnouncement = async () => {
    if (!state.annTitle.trim() || !state.annBody.trim()) return;
    try {
      await createAnnouncement({
        title: state.annTitle.trim(),
        body: state.annBody.trim(),
        priority: state.annPriority,
        category: "GENERAL",
      }).unwrap();
      dispatch({ type: "PATCH", payload: { annTitle: "", annBody: "" } });
      toast.success("Announcement posted.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not post announcement"));
    }
  };

  const handleAddDocument = async () => {
    const empId = state.docEmployeeId || employeeOptions[0]?.value;
    if (!empId || !state.docTitle.trim()) return;
    try {
      await createDocument({
        employeeId: empId,
        title: state.docTitle.trim(),
        category: state.docCategory,
        fileUrl: state.docUrl.trim() || undefined,
        isConfidential: true,
      }).unwrap();
      dispatch({ type: "PATCH", payload: { docTitle: "", docUrl: "" } });
      toast.success("Private employee document saved.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not add document"));
    }
  };

  const handleCreateTask = async () => {
    const empId = state.taskEmployeeId || employeeOptions[0]?.value;
    if (!empId || !state.taskTitle.trim()) return;
    try {
      await createTask({
        employeeId: empId,
        phase: state.taskPhase,
        title: state.taskTitle.trim(),
      }).unwrap();
      dispatch({ type: "PATCH", payload: { taskTitle: "" } });
      toast.success("Checklist item added.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not add task"));
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Policies */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-4"
      >
        <CardHeader className="flex items-center gap-2 pb-2 border-b border-[var(--gy-border)]">
          <ShieldCheck className="size-4 text-[var(--gy-primary)]" />
          <Typography variant="h6" weight="semibold">
            Company Policies ({policies.length})
          </Typography>
        </CardHeader>
        <CardBody className="space-y-3">
          {canManagePolicies && (
            <div className="rounded-xl border border-[var(--gy-border)] p-3 space-y-2 bg-[var(--gy-surface-subtle)]">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  size="sm"
                  placeholder="Policy title"
                  value={state.policyTitle}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { policyTitle: e.target.value },
                    })
                  }
                />
                <Dropdown
                  options={[
                    { value: "HR", label: "HR" },
                    { value: "SECURITY", label: "Security" },
                    { value: "REMOTE_WORK", label: "Remote Work" },
                    { value: "CODE_OF_CONDUCT", label: "Code of Conduct" },
                    { value: "LEAVE", label: "Leave" },
                    { value: "BENEFITS", label: "Benefits" },
                  ]}
                  value={state.policyCategory}
                  onChange={(v) =>
                    dispatch({
                      type: "PATCH",
                      payload: { policyCategory: String(v) },
                    })
                  }
                />
              </div>
              <Textarea
                rows={2}
                placeholder="Policy text..."
                value={state.policyContent}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { policyContent: e.target.value },
                  })
                }
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => void handlePublishPolicy()}
              >
                Publish Policy
              </Button>
            </div>
          )}

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {policies.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] p-2.5"
              >
                <div>
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs"
                  >
                    {p.title} · v{p.version}
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-[11px] text-[var(--gy-text-subtle)]"
                  >
                    {p.category} · {p.acknowledgementCount} acknowledged
                  </Typography>
                </div>
                {p.acknowledgedByMe ? (
                  <Chip size="xs" variant="success">
                    Acknowledged
                  </Chip>
                ) : (
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => void ackPolicy(p.id)}
                  >
                    Acknowledge
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Announcements */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-4"
      >
        <CardHeader className="flex items-center gap-2 pb-2 border-b border-[var(--gy-border)]">
          <Megaphone className="size-4 text-[var(--gy-warning)]" />
          <Typography variant="h6" weight="semibold">
            Announcements ({announcements.length})
          </Typography>
        </CardHeader>
        <CardBody className="space-y-3">
          {(isOrgAdmin || isHr) && (
            <div className="rounded-xl border border-[var(--gy-border)] p-3 space-y-2 bg-[var(--gy-surface-subtle)]">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  size="sm"
                  placeholder="Title"
                  value={state.annTitle}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { annTitle: e.target.value },
                    })
                  }
                />
                <Dropdown
                  options={[
                    { value: "NORMAL", label: "Normal" },
                    { value: "HIGH", label: "High" },
                    { value: "URGENT", label: "Urgent" },
                  ]}
                  value={state.annPriority}
                  onChange={(v) =>
                    dispatch({
                      type: "PATCH",
                      payload: { annPriority: String(v) },
                    })
                  }
                />
              </div>
              <Textarea
                rows={2}
                placeholder="Announcement message..."
                value={state.annBody}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { annBody: e.target.value },
                  })
                }
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => void handlePublishAnnouncement()}
              >
                Post Announcement
              </Button>
            </div>
          )}

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-[var(--gy-border)] p-2.5"
              >
                <div>
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs"
                  >
                    {a.title}
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-xs text-[var(--gy-text-secondary)]"
                  >
                    {a.body}
                  </Typography>
                </div>
                {(isOrgAdmin || isHr) && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => void deleteAnnouncement(a.id)}
                  >
                    <Trash2 className="size-3.5 text-[var(--gy-danger)]" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Private HR Documents */}
      {canManageDocs && (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
        >
          <CardHeader className="flex items-center gap-2 pb-2 border-b border-[var(--gy-border)]">
            <FolderLock className="size-4 text-[var(--gy-info)]" />
            <Typography variant="h6" weight="semibold">
              Private Employee Document Vault ({adminDocs.length})
            </Typography>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Dropdown
                label="Employee"
                options={employeeOptions}
                value={state.docEmployeeId || employeeOptions[0]?.value || ""}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { docEmployeeId: String(v) },
                  })
                }
              />
              <Input
                size="sm"
                label="Category"
                value={state.docCategory}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { docCategory: e.target.value },
                  })
                }
              />
              <Input
                size="sm"
                label="Document Title"
                value={state.docTitle}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { docTitle: e.target.value },
                  })
                }
              />
              <Input
                size="sm"
                label="Private Document URL / Ref"
                value={state.docUrl}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { docUrl: e.target.value },
                  })
                }
              />
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FilePlus2 className="size-3.5" />}
              onClick={() => void handleAddDocument()}
            >
              Add Confidential Document
            </Button>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {adminDocs.map((d) => (
                <div
                  key={d._id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] px-3 py-1.5 text-xs"
                >
                  <span>
                    {d.title} ({d.category})
                  </span>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => void deleteDocument(d._id)}
                  >
                    <Trash2 className="size-3 text-[var(--gy-danger)]" />
                  </Button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Onboarding & Offboarding Checklists */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
      >
        <CardHeader className="flex items-center gap-2 pb-2 border-b border-[var(--gy-border)]">
          <ClipboardCheck className="size-4 text-[var(--gy-success)]" />
          <Typography variant="h6" weight="semibold">
            Onboarding &amp; Offboarding Checklists ({tasks.length})
          </Typography>
        </CardHeader>
        <CardBody className="space-y-3">
          {canManageOps && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Dropdown
                options={employeeOptions}
                value={state.taskEmployeeId || employeeOptions[0]?.value || ""}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { taskEmployeeId: String(v) },
                  })
                }
              />
              <Dropdown
                options={[
                  { value: "ONBOARDING", label: "Onboarding" },
                  { value: "OFFBOARDING", label: "Offboarding" },
                ]}
                value={state.taskPhase}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: {
                      taskPhase: String(v) as "ONBOARDING" | "OFFBOARDING",
                    },
                  })
                }
              />
              <div className="flex gap-2">
                <Input
                  size="sm"
                  placeholder="Checklist task..."
                  value={state.taskTitle}
                  onChange={(e) =>
                    dispatch({
                      type: "PATCH",
                      payload: { taskTitle: e.target.value },
                    })
                  }
                />
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => void handleCreateTask()}
                >
                  Add
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] px-3 py-2 text-xs"
              >
                <div>
                  <Chip size="xs" variant="soft" className="mr-2">
                    {t.phase}
                  </Chip>
                  <span className="font-medium">{t.title}</span>
                </div>
                {t.status !== "COMPLETED" ? (
                  <Button
                    size="xs"
                    variant="success"
                    leftIcon={<CheckCircle2 className="size-3" />}
                    onClick={() =>
                      void updateTask({ id: t.id, status: "COMPLETED" })
                    }
                  >
                    Mark Done
                  </Button>
                ) : (
                  <Chip size="xs" variant="success">
                    Completed
                  </Chip>
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
