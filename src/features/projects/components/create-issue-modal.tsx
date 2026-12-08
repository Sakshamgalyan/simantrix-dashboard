"use client";

import React from "react";
import { Banner, Dropdown, Input, Modal, Textarea, useToast } from "@galyan/ui";
import { ListTodo } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useProjects } from "@/features/projects/context";
import {
  closeProjectsModalAction,
  patchIssueFormAction,
  setProjectsFormErrorAction,
} from "@/features/projects/context/action";
import { useCreateIssueMutation } from "@/features/projects/context/api";
import type {
  IssuePriority,
  IssueStatus,
  IssueType,
  ProjectSprint,
} from "@/features/projects/types";

export interface CreateIssueModalProps {
  projectId: string;
  sprints: ProjectSprint[];
}

const TYPE_OPTIONS = [
  { value: "TASK", label: "Task" },
  { value: "STORY", label: "Story" },
  { value: "BUG", label: "Bug" },
  { value: "EPIC", label: "Epic" },
];

const STATUS_OPTIONS = [
  { value: "BACKLOG", label: "Backlog" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const PRIORITY_OPTIONS = [
  { value: "HIGHEST", label: "Highest" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
  { value: "LOWEST", label: "Lowest" },
];

export const CreateIssueModal: React.FC<CreateIssueModalProps> = ({
  projectId,
  sprints,
}) => {
  const { state, dispatch } = useProjects();
  const { toast } = useToast();
  const [createIssue, { isLoading }] = useCreateIssueMutation();

  const isOpen = state.activeModal === "issue";
  if (!isOpen) return null;

  const form = state.issueForm;
  const sprintOptions = [
    { value: "", label: "Unassigned / Backlog" },
    ...sprints.map((s) => ({ value: s.id, label: s.name })),
  ];

  const handleConfirm = async () => {
    if (!form.title.trim()) {
      dispatch(setProjectsFormErrorAction("Issue title is required."));
      return;
    }

    try {
      dispatch(setProjectsFormErrorAction(null));
      await createIssue({
        projectId,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        type: form.type,
        status: form.status,
        priority: form.priority,
        sprintId: form.sprintId || undefined,
        storyPoints: form.storyPoints ? Number(form.storyPoints) : undefined,
      }).unwrap();
      toast.success("Issue created on board.");
      dispatch(closeProjectsModalAction());
    } catch (err) {
      dispatch(
        setProjectsFormErrorAction(
          queryErrorMessage(err, "Failed to create issue."),
        ),
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => dispatch(closeProjectsModalAction())}
      onCancel={() => dispatch(closeProjectsModalAction())}
      onConfirm={handleConfirm}
      isConfirmLoading={isLoading}
      confirmText="Create Issue"
      cancelText="Cancel"
      size="lg"
      icon={<ListTodo className="size-4" />}
      title="Create Project Issue"
      subtitle="Add a work item to your sprint board or product backlog."
    >
      <div className="space-y-4">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}

        <Input
          label="Title"
          required
          value={form.title}
          onChange={(e) =>
            dispatch(patchIssueFormAction({ title: e.target.value }))
          }
          placeholder="Implement Spatial Audio Indicator"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Dropdown
            label="Type"
            options={TYPE_OPTIONS}
            value={form.type}
            onChange={(val) =>
              dispatch(patchIssueFormAction({ type: String(val) as IssueType }))
            }
          />
          <Dropdown
            label="Priority"
            options={PRIORITY_OPTIONS}
            value={form.priority}
            onChange={(val) =>
              dispatch(
                patchIssueFormAction({
                  priority: String(val) as IssuePriority,
                }),
              )
            }
          />
          <Dropdown
            label="Column"
            options={STATUS_OPTIONS}
            value={form.status}
            onChange={(val) =>
              dispatch(
                patchIssueFormAction({ status: String(val) as IssueStatus }),
              )
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            label="Sprint"
            options={sprintOptions}
            value={form.sprintId}
            onChange={(val) =>
              dispatch(patchIssueFormAction({ sprintId: String(val) }))
            }
          />
          <Input
            label="Story Points"
            type="number"
            value={form.storyPoints}
            onChange={(e) =>
              dispatch(patchIssueFormAction({ storyPoints: e.target.value }))
            }
          />
        </div>

        <Textarea
          label="Description"
          value={form.description}
          onChange={(e) =>
            dispatch(patchIssueFormAction({ description: e.target.value }))
          }
          rows={3}
        />
      </div>
    </Modal>
  );
};
