"use client";

import React from "react";
import { Banner, Input, Modal, Textarea, useToast } from "@galyan/ui";
import { Calendar } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useProjects } from "@/features/projects/context";
import {
  closeProjectsModalAction,
  patchSprintFormAction,
  setProjectsFormErrorAction,
} from "@/features/projects/context/action";
import { useCreateSprintMutation } from "@/features/projects/context/api";

export interface CreateSprintModalProps {
  projectId: string;
}

export const CreateSprintModal: React.FC<CreateSprintModalProps> = ({
  projectId,
}) => {
  const { state, dispatch } = useProjects();
  const { toast } = useToast();
  const [createSprint, { isLoading }] = useCreateSprintMutation();

  const isOpen = state.activeModal === "sprint";
  if (!isOpen) return null;

  const form = state.sprintForm;

  const handleConfirm = async () => {
    if (!form.name.trim()) {
      dispatch(setProjectsFormErrorAction("Sprint name is required."));
      return;
    }

    try {
      dispatch(setProjectsFormErrorAction(null));
      await createSprint({
        projectId,
        name: form.name.trim(),
        goal: form.goal.trim() || undefined,
        startDate: form.startDate
          ? new Date(form.startDate).toISOString()
          : undefined,
        endDate: form.endDate
          ? new Date(form.endDate).toISOString()
          : undefined,
      }).unwrap();
      toast.success("Sprint scheduled.");
      dispatch(closeProjectsModalAction());
    } catch (err) {
      dispatch(
        setProjectsFormErrorAction(
          queryErrorMessage(err, "Failed to create sprint."),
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
      confirmText="Create Sprint"
      cancelText="Cancel"
      size="md"
      icon={<Calendar className="size-4" />}
      title="Plan Delivery Sprint"
      subtitle="Group issues into a time-boxed iteration for tracking velocity."
    >
      <div className="space-y-3.5">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}
        <Input
          label="Sprint Name"
          required
          value={form.name}
          onChange={(e) =>
            dispatch(patchSprintFormAction({ name: e.target.value }))
          }
          placeholder="Sprint 1 - Foundation"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Start Date"
            type="date"
            value={form.startDate}
            onChange={(e) =>
              dispatch(patchSprintFormAction({ startDate: e.target.value }))
            }
          />
          <Input
            label="End Date"
            type="date"
            value={form.endDate}
            onChange={(e) =>
              dispatch(patchSprintFormAction({ endDate: e.target.value }))
            }
          />
        </div>
        <Textarea
          label="Sprint Goal"
          value={form.goal}
          onChange={(e) =>
            dispatch(patchSprintFormAction({ goal: e.target.value }))
          }
          rows={2}
        />
      </div>
    </Modal>
  );
};
