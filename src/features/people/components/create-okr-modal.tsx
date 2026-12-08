"use client";

import React from "react";
import { Banner, Dropdown, Input, Modal, Textarea, useToast } from "@galyan/ui";
import { Target } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import {
  closeModalAction,
  patchOkrFormAction,
  setFormErrorAction,
} from "@/features/people/context/action";
import { useCreateHrmsOkrMutation } from "@/features/people/context/api";

const LEVEL_OPTIONS = [
  { value: "COMPANY", label: "Company" },
  { value: "DEPARTMENT", label: "Department" },
  { value: "TEAM", label: "Team" },
  { value: "INDIVIDUAL", label: "Individual" },
];

const METRIC_OPTIONS = [
  { value: "PERCENTAGE", label: "Percentage (%)" },
  { value: "NUMERIC", label: "Numeric Count" },
  { value: "CURRENCY", label: "Currency" },
  { value: "BOOLEAN", label: "Boolean Milestone" },
];

export const CreateOkrModal: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const [createOkr, { isLoading }] = useCreateHrmsOkrMutation();

  const isOpen = state.activeModal === "okr";
  if (!isOpen) return null;

  const form = state.okrForm;

  const handleConfirm = async () => {
    if (!form.objective.trim() || !form.krTitle.trim()) {
      dispatch(
        setFormErrorAction(
          "Objective title and an initial key result are required.",
        ),
      );
      return;
    }

    try {
      dispatch(setFormErrorAction(null));
      await createOkr({
        cycleId: form.cycleId.trim() || "2026-Q4",
        level: form.level,
        objective: form.objective.trim(),
        description: form.description.trim() || undefined,
        keyResults: [
          {
            title: form.krTitle.trim(),
            metricType: form.krMetricType,
            targetValue: Math.max(1, Number(form.krTargetValue) || 100),
            unit: form.krUnit.trim() || undefined,
          },
        ],
      }).unwrap();
      toast.success("Objective created successfully.");
      dispatch(closeModalAction());
    } catch (err) {
      dispatch(
        setFormErrorAction(
          queryErrorMessage(err, "Failed to create objective."),
        ),
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => dispatch(closeModalAction())}
      onCancel={() => dispatch(closeModalAction())}
      onConfirm={handleConfirm}
      isConfirmLoading={isLoading}
      confirmText="Create Objective"
      cancelText="Cancel"
      size="lg"
      icon={<Target className="size-4" />}
      title="New Performance Objective (OKR)"
      subtitle="Define an objective and a measurable key result for the active cycle."
    >
      <div className="space-y-4">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Cycle ID"
            value={form.cycleId}
            onChange={(e) =>
              dispatch(patchOkrFormAction({ cycleId: e.target.value }))
            }
            placeholder="2026-Q4"
          />
          <div>
            <Dropdown
              label="Scope Level"
              options={LEVEL_OPTIONS}
              value={form.level}
              onChange={(val) =>
                dispatch(
                  patchOkrFormAction({
                    level: String(val) as
                      "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL",
                  }),
                )
              }
            />
          </div>
        </div>

        <Input
          label="Objective"
          required
          value={form.objective}
          onChange={(e) =>
            dispatch(patchOkrFormAction({ objective: e.target.value }))
          }
          placeholder="Reduce P1 incident response time across engineering"
        />

        <Textarea
          label="Context / Notes"
          value={form.description}
          onChange={(e) =>
            dispatch(patchOkrFormAction({ description: e.target.value }))
          }
          rows={2}
        />

        <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3.5 space-y-3">
          <Input
            label="Primary Key Result"
            required
            value={form.krTitle}
            onChange={(e) =>
              dispatch(patchOkrFormAction({ krTitle: e.target.value }))
            }
            placeholder="Achieve 99.9% SLA uptime"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Dropdown
              label="Metric Type"
              options={METRIC_OPTIONS}
              value={form.krMetricType}
              onChange={(val) =>
                dispatch(
                  patchOkrFormAction({
                    krMetricType: String(val) as
                      "PERCENTAGE" | "NUMERIC" | "CURRENCY" | "BOOLEAN",
                  }),
                )
              }
            />
            <Input
              label="Target Value"
              type="number"
              value={form.krTargetValue}
              onChange={(e) =>
                dispatch(patchOkrFormAction({ krTargetValue: e.target.value }))
              }
            />
            <Input
              label="Unit"
              value={form.krUnit}
              onChange={(e) =>
                dispatch(patchOkrFormAction({ krUnit: e.target.value }))
              }
              placeholder="%"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};
