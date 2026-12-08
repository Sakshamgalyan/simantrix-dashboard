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
} from "@galyan/ui";
import { Check, Coins, CreditCard, Lock, Play, Send } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import {
  useApproveHrmsPayrollRunMutation,
  useCalculatePayrollRunMutation,
  useCreateHrmsSalaryStructureMutation,
  useDisburseHrmsPayrollRunMutation,
  useGetHrmsConfigQuery,
  useGetHrmsEmployeesQuery,
  useGetHrmsPayrollRunsQuery,
  useGetHrmsSalaryStructuresQuery,
  useSetHrmsCompensationMutation,
} from "@/features/people/context/api";
import type { HrmsPayrollRun } from "@/features/people/types";

interface PayrollDraftState {
  structureName: string;
  structureCode: string;
  compEmployeeId: string;
  compStructureId: string;
  annualCtc: string;
}

const payrollDraftReducer = (
  s: PayrollDraftState,
  a: { type: "PATCH"; payload: Partial<PayrollDraftState> },
): PayrollDraftState => ({ ...s, ...a.payload });

export const PayrollOverview: React.FC = () => {
  const [draft, dispatch] = useReducer(payrollDraftReducer, {
    structureName: "",
    structureCode: "",
    compEmployeeId: "",
    compStructureId: "",
    annualCtc: "1200000",
  });
  const { toast } = useToast();
  const { user, isOwner, isAdmin } = useAuth();
  const isOrgAdmin = isOwner || isAdmin;
  const { data: hrmsConfig } = useGetHrmsConfigQuery();
  const canViewPayroll =
    isOrgAdmin ||
    (user?.role === "HR" && Boolean(hrmsConfig?.hrCanViewPayroll));
  const canProcessPayroll =
    isOrgAdmin ||
    (user?.role === "HR" &&
      Boolean(hrmsConfig?.hrCanViewPayroll && hrmsConfig?.hrCanProcessPayroll));

  const { data: runs, isLoading } = useGetHrmsPayrollRunsQuery(undefined, {
    skip: !canViewPayroll,
  });
  const { data: structures = [] } = useGetHrmsSalaryStructuresQuery(undefined, {
    skip: !canViewPayroll,
  });
  const { data: employeesResp } = useGetHrmsEmployeesQuery(
    { page: 1, limit: 100 },
    { skip: !canProcessPayroll },
  );
  const [calculateRun, { isLoading: isCalculating }] =
    useCalculatePayrollRunMutation();
  const [createStructure, { isLoading: creatingStruct }] =
    useCreateHrmsSalaryStructureMutation();
  const [setCompensation, { isLoading: settingComp }] =
    useSetHrmsCompensationMutation();
  const [approveRun] = useApproveHrmsPayrollRunMutation();
  const [disburseRun] = useDisburseHrmsPayrollRunMutation();

  if (!canViewPayroll) {
    return (
      <Banner
        variant="warning"
        title="Payroll Access Restricted"
        description="Payroll and employee CTC records are restricted by Organization Owner/Admin policy. Enable HR Payroll Visibility under HR Permissions to grant access."
      />
    );
  }

  const handleRunPayroll = async () => {
    const now = new Date();
    try {
      await calculateRun({
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      }).unwrap();
      toast.success("Monthly payroll calculation queued/completed.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to run payroll calculation."));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Typography
              variant="h5"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-base sm:text-lg"
            >
              Payroll Processing Engine
            </Typography>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Statutory deductions (EPF 12%, Professional Tax, TDS) and direct
              disbursal batches.
            </Typography>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Play className="size-3.5" />}
            loading={isCalculating}
            onClick={handleRunPayroll}
            className="shrink-0"
          >
            Execute Current Month Payroll
          </Button>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : !runs || runs.length === 0 ? (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <EmptyState
            icon={
              <CreditCard className="size-10 text-[var(--gy-text-subtle)]" />
            }
            title="No payroll runs executed yet"
            description="Click 'Execute Current Month Payroll' to calculate payslips and statutory deductions for eligible employees."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {runs.map((run: HrmsPayrollRun) => (
            <Card
              key={run.id}
              variant="elevated"
              radius="xl"
              padding="md"
              className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
                <div>
                  <Typography
                    variant="h6"
                    weight="bold"
                    textColor="var(--gy-text)"
                    className="text-sm"
                  >
                    {new Date(run.year, run.month - 1).toLocaleString(
                      "default",
                      {
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </Typography>
                  <Typography
                    variant="small"
                    textColor="var(--gy-text-subtle)"
                    className="text-xs"
                  >
                    {run.totalEligibleEmployees} employees processed
                  </Typography>
                </div>
                <Chip
                  variant={
                    run.status === "DISBURSED" || run.status === "APPROVED"
                      ? "success"
                      : "warning"
                  }
                  size="sm"
                >
                  {run.status}
                </Chip>
              </CardHeader>
              <CardBody className="pt-3 flex flex-col gap-2">
                <div className="flex justify-between text-xs py-1 border-b border-[var(--gy-border-subtle)]">
                  <Typography
                    variant="span"
                    className="text-xs text-[var(--gy-text-secondary)]"
                  >
                    Gross Pay
                  </Typography>
                  <Typography
                    variant="span"
                    weight="medium"
                    className="font-mono text-xs text-[var(--gy-text)]"
                  >
                    ₹{Number(run.totalGrossPay).toLocaleString("en-IN")}
                  </Typography>
                </div>
                <div className="flex justify-between text-xs py-1 border-b border-[var(--gy-border-subtle)]">
                  <Typography
                    variant="span"
                    className="text-xs text-[var(--gy-text-secondary)]"
                  >
                    Deductions (PF+PT)
                  </Typography>
                  <Typography
                    variant="span"
                    className="font-mono text-xs text-[var(--gy-danger)]"
                  >
                    -₹{Number(run.totalDeductions).toLocaleString("en-IN")}
                  </Typography>
                </div>
                <div className="flex justify-between text-xs py-1.5 font-semibold">
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs text-[var(--gy-text)]"
                  >
                    Net Disbursal
                  </Typography>
                  <Typography
                    variant="span"
                    weight="bold"
                    className="font-mono text-sm text-[var(--gy-success)]"
                  >
                    ₹{Number(run.totalNetPay).toLocaleString("en-IN")}
                  </Typography>
                </div>

                {canProcessPayroll && (
                  <div className="flex gap-2 pt-2 border-t border-[var(--gy-border)]">
                    {(run.status === "DRAFT" ||
                      run.status === "PENDING_APPROVAL") && (
                      <Button
                        size="xs"
                        variant="success"
                        leftIcon={<Check className="size-3" />}
                        onClick={() => void approveRun(run.id)}
                      >
                        Approve Run
                      </Button>
                    )}
                    {run.status === "APPROVED" && (
                      <Button
                        size="xs"
                        variant="primary"
                        leftIcon={<Send className="size-3" />}
                        onClick={() => void disburseRun(run.id)}
                      >
                        Mark Disbursed
                      </Button>
                    )}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {canProcessPayroll && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card
            variant="elevated"
            radius="xl"
            padding="lg"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
          >
            <div className="flex items-center gap-2">
              <Coins className="size-4 text-[var(--gy-primary)]" />
              <Typography variant="h6" weight="semibold" className="text-sm">
                Salary Structures ({structures.length})
              </Typography>
            </div>
            <div className="flex gap-2">
              <Input
                size="sm"
                placeholder="Structure Name"
                value={draft.structureName}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { structureName: e.target.value },
                  })
                }
              />
              <Input
                size="sm"
                placeholder="Code (STR-STD)"
                value={draft.structureCode}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { structureCode: e.target.value },
                  })
                }
              />
              <Button
                size="sm"
                variant="secondary"
                loading={creatingStruct}
                onClick={async () => {
                  if (
                    !draft.structureName.trim() ||
                    !draft.structureCode.trim()
                  )
                    return;
                  try {
                    await createStructure({
                      name: draft.structureName.trim(),
                      code: draft.structureCode.trim().toUpperCase(),
                    }).unwrap();
                    dispatch({
                      type: "PATCH",
                      payload: { structureName: "", structureCode: "" },
                    });
                    toast.success("Salary structure created.");
                  } catch (err) {
                    toast.error(
                      queryErrorMessage(err, "Failed to create structure."),
                    );
                  }
                }}
              >
                Create
              </Button>
            </div>
          </Card>

          <Card
            variant="elevated"
            radius="xl"
            padding="lg"
            className="border border-[var(--gy-border)] bg-[var(--gy-surface)] space-y-3"
          >
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-[var(--gy-success)]" />
              <Typography variant="h6" weight="semibold" className="text-sm">
                Assign Employee Compensation (Annual CTC)
              </Typography>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Dropdown
                options={(employeesResp?.items ?? []).map((e) => ({
                  value: e.id,
                  label: e.profile
                    ? `${e.profile.firstName} ${e.profile.lastName}`
                    : e.employeeCode,
                }))}
                value={
                  draft.compEmployeeId || employeesResp?.items?.[0]?.id || ""
                }
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { compEmployeeId: String(v) },
                  })
                }
              />
              <Dropdown
                options={structures.map((s) => ({
                  value: s.id,
                  label: `${s.name} (${s.code})`,
                }))}
                value={draft.compStructureId || structures[0]?.id || ""}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { compStructureId: String(v) },
                  })
                }
              />
              <Input
                size="sm"
                type="number"
                placeholder="Annual CTC"
                value={draft.annualCtc}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { annualCtc: e.target.value },
                  })
                }
              />
            </div>
            <Button
              size="sm"
              variant="primary"
              loading={settingComp}
              onClick={async () => {
                const empId =
                  draft.compEmployeeId || employeesResp?.items?.[0]?.id;
                const strId = draft.compStructureId || structures[0]?.id;
                if (!empId || !strId) return;
                try {
                  await setCompensation({
                    employeeId: empId,
                    structureId: strId,
                    annualCtc: Number(draft.annualCtc) || 0,
                    effectiveDate: new Date().toISOString().slice(0, 10),
                  }).unwrap();
                  toast.success("Compensation configured.");
                } catch (err) {
                  toast.error(
                    queryErrorMessage(err, "Failed to save compensation."),
                  );
                }
              }}
            >
              Save CTC
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};
