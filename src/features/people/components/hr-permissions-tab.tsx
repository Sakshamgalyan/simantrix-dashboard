"use client";

import React, { useReducer } from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Input,
  Skeleton,
  Typography,
  useToast,
} from "@galyan/ui";
import { Lock, Save } from "lucide-react";
import { queryErrorMessage } from "@/store";
import {
  useGetHrmsConfigQuery,
  useUpdateHrmsConfigMutation,
} from "@/features/people/context/api";
import type { OrgHrmsConfig } from "@/features/people/types";

interface HrPermDraft {
  noteOverride: string | null;
}

const permReducer = (
  state: HrPermDraft,
  action: { type: "SET_NOTE"; payload: string | null },
): HrPermDraft => {
  switch (action.type) {
    case "SET_NOTE":
      return { noteOverride: action.payload };
    default:
      return state;
  }
};

const POLICY_FLAGS: Array<{
  key: keyof Pick<
    OrgHrmsConfig,
    | "hrCanViewPayroll"
    | "hrCanProcessPayroll"
    | "hrCanManageComplaints"
    | "hrCanManagePolicies"
    | "hrCanManageDocuments"
    | "hrCanConfigureHolidays"
  >;
  title: string;
  description: string;
}> = [
  {
    key: "hrCanViewPayroll",
    title: "Allow HR to View Compensation & Payroll",
    description:
      "When disabled, salary structures, annual CTC, and payroll runs remain hidden from HR.",
  },
  {
    key: "hrCanProcessPayroll",
    title: "Allow HR to Process / Calculate Payroll Runs",
    description:
      "Lets HR draft payroll runs and create salary structures (requires View Payroll enabled).",
  },
  {
    key: "hrCanManageComplaints",
    title: "Allow HR to Manage Employee Complaints & Grievances",
    description:
      "Permits HR to investigate tickets, post internal notes, and resolve employee grievances.",
  },
  {
    key: "hrCanManagePolicies",
    title: "Allow HR to Publish Company Policies",
    description:
      "Permits HR to publish handbooks and track acknowledgement compliance.",
  },
  {
    key: "hrCanManageDocuments",
    title: "Allow HR to Manage Private Employee Documents",
    description:
      "Permits HR to upload confidential employee HR records (private per employee).",
  },
  {
    key: "hrCanConfigureHolidays",
    title: "Allow HR to Configure Holidays & Work Calendar",
    description:
      "When disabled, only Owner/Admin/Manager can create or delete company holidays.",
  },
];

export const HrPermissionsTab: React.FC = () => {
  const [draft, dispatch] = useReducer(permReducer, { noteOverride: null });
  const { toast } = useToast();
  const { data: config, isLoading } = useGetHrmsConfigQuery();
  const [updateConfig, { isLoading: saving }] = useUpdateHrmsConfigMutation();

  const handleToggle = async (key: keyof OrgHrmsConfig, nextValue: boolean) => {
    try {
      await updateConfig({ [key]: nextValue }).unwrap();
      toast.success(
        "Permission boundary applied immediately across backend APIs.",
      );
    } catch (err) {
      toast.error(
        queryErrorMessage(err, "Only Owner or Admin can edit HR rules"),
      );
    }
  };

  const handleSaveNote = async () => {
    if (draft.noteOverride === null) return;
    try {
      await updateConfig({
        payrollDisbursementNote: draft.noteOverride.trim() || null,
      }).unwrap();
      dispatch({ type: "SET_NOTE", payload: null });
      toast.success("Payroll disbursement note saved");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to update disbursement note"));
    }
  };

  if (isLoading || !config) {
    return <Skeleton className="h-64 w-full rounded-2xl" />;
  }

  return (
    <div className="space-y-4">
      <Banner
        variant="info"
        title="Strict HR Governance Boundary"
        description="HR users can only access People/HRMS modules configured below. Organization Billing, Subscriptions, Plan Upgrades, Feature Flags, Integrations/API Keys, Settings, and Ownership Transfer are permanently restricted to Owner & Admin."
      />

      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
      >
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-[var(--gy-primary)]" />
            <Typography variant="h6" weight="semibold">
              HR Access Controls (Owner &amp; Admin Only)
            </Typography>
          </div>
          <Chip size="sm" variant="soft">
            Server-Enforced RBAC
          </Chip>
        </CardHeader>
        <CardBody className="pt-4 space-y-3">
          {POLICY_FLAGS.map((item) => {
            const enabled = Boolean(config[item.key]);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-4"
              >
                <div>
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-sm"
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-xs text-[var(--gy-text-secondary)]"
                  >
                    {item.description}
                  </Typography>
                </div>
                <Button
                  size="sm"
                  variant={enabled ? "success" : "secondary"}
                  disabled={saving}
                  onClick={() => void handleToggle(item.key, !enabled)}
                >
                  {enabled ? "Enabled" : "Restricted"}
                </Button>
              </div>
            );
          })}

          <div className="pt-3 border-t border-[var(--gy-border)] flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Payroll Disbursement / Payslip Footer Note"
                value={
                  draft.noteOverride !== null
                    ? draft.noteOverride
                    : (config.payrollDisbursementNote ?? "")
                }
                onChange={(e) =>
                  dispatch({ type: "SET_NOTE", payload: e.target.value })
                }
              />
            </div>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Save className="size-3.5" />}
              loading={saving}
              onClick={() => void handleSaveNote()}
            >
              Save Note
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
