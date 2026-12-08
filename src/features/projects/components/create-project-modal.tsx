"use client";

import React from "react";
import { Banner, Dropdown, Input, Modal, Textarea, useToast } from "@galyan/ui";
import { FolderKanban } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useProjects } from "@/features/projects/context";
import {
  closeProjectsModalAction,
  patchProjectFormAction,
  selectProjectAction,
  setProjectsFormErrorAction,
} from "@/features/projects/context/action";
import { useCreateProjectMutation } from "@/features/projects/context/api";
import type { ProjectTemplate } from "@/features/projects/types";

const TEMPLATE_OPTIONS = [
  { value: "SCRUM", label: "Scrum (Sprints & Velocity)" },
  { value: "KANBAN", label: "Kanban (Continuous Flow)" },
];

export const CreateProjectModal: React.FC = () => {
  const { state, dispatch } = useProjects();
  const { toast } = useToast();
  const [createProject, { isLoading }] = useCreateProjectMutation();

  const isOpen = state.activeModal === "project";
  if (!isOpen) return null;

  const form = state.projectForm;

  const handleConfirm = async () => {
    const cleanKey = form.key.trim().toUpperCase();
    if (!form.name.trim() || !/^[A-Z0-9]{2,10}$/.test(cleanKey)) {
      dispatch(
        setProjectsFormErrorAction(
          "Provide a project name and an uppercase alphanumeric key (2–10 characters, e.g. SIM).",
        ),
      );
      return;
    }

    try {
      dispatch(setProjectsFormErrorAction(null));
      const created = await createProject({
        name: form.name.trim(),
        key: cleanKey,
        description: form.description.trim() || undefined,
        category: form.category.trim() || undefined,
        template: form.template,
      }).unwrap();
      toast.success(`Project ${created.key} created.`);
      dispatch(selectProjectAction(created.id));
      dispatch(closeProjectsModalAction());
    } catch (err) {
      dispatch(
        setProjectsFormErrorAction(
          queryErrorMessage(err, "Failed to create project."),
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
      confirmText="Create Project"
      cancelText="Cancel"
      size="lg"
      icon={<FolderKanban className="size-4" />}
      title="Create Workspace Project"
      subtitle="Initialize a Scrum or Kanban project board for your organization."
    >
      <div className="space-y-4">
        {state.formError && (
          <Banner
            variant="danger"
            title="Validation error"
            description={state.formError}
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Project Name"
              required
              value={form.name}
              onChange={(e) =>
                dispatch(patchProjectFormAction({ name: e.target.value }))
              }
              placeholder="Core Platform Engineering"
            />
          </div>
          <Input
            label="Project Key"
            required
            value={form.key}
            onChange={(e) =>
              dispatch(
                patchProjectFormAction({ key: e.target.value.toUpperCase() }),
              )
            }
            placeholder="SIM"
            maxLength={10}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            label="Template"
            options={TEMPLATE_OPTIONS}
            value={form.template}
            onChange={(val) =>
              dispatch(
                patchProjectFormAction({
                  template: String(val) as ProjectTemplate,
                }),
              )
            }
          />
          <Input
            label="Category"
            value={form.category}
            onChange={(e) =>
              dispatch(patchProjectFormAction({ category: e.target.value }))
            }
            placeholder="Product Engineering"
          />
        </div>

        <Textarea
          label="Description"
          value={form.description}
          onChange={(e) =>
            dispatch(patchProjectFormAction({ description: e.target.value }))
          }
          placeholder="Goals, scope, and delivery ownership..."
          rows={3}
        />
      </div>
    </Modal>
  );
};
