"use client";

import React from "react";
import {
  Banner,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Skeleton,
  Typography,
  type ChipVariant,
} from "@galyan/ui";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { KpiCard } from "@/components/layout/common/kpi-card";
import { useGetProjectPerformanceAnalyticsQuery } from "@/features/projects/context/api";

const statusVariant = (status: string): ChipVariant => {
  if (status === "COMPLETED" || status === "ON_TRACK") return "success";
  if (status === "DELAYED") return "danger";
  return "warning";
};

export interface ProjectPerformanceTabProps {
  projectId?: string;
}

export const ProjectPerformanceTab: React.FC<ProjectPerformanceTabProps> = ({
  projectId,
}) => {
  const { data, isLoading, isError } = useGetProjectPerformanceAnalyticsQuery(
    projectId ? { projectId } : undefined,
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Banner
        variant="danger"
        title="Could not load project performance analytics"
        description="Verify project workspace permissions or try refreshing."
      />
    );
  }

  const { portfolio, projects, employees, departments, taskTimelines } = data;

  return (
    <div className="space-y-6">
      <Banner
        variant="info"
        title="Calculated Read-Only Project Tracking & Delivery Analytics"
        description="Metrics below are computed live by the server from estimated vs. server-stamped actual completion dates, blocked dependencies, and approved HR leave records. No user can alter or override calculated performance metrics."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Portfolio Completion"
          icon={<CheckCircle2 />}
          value={`${portfolio.overallCompletionPct}%`}
          caption={`${portfolio.completedTasks} of ${portfolio.totalTasks} tasks done`}
          tone="success"
        />
        <KpiCard
          label="On-Time Delivery Rate"
          icon={<BarChart3 />}
          value={`${portfolio.onTimeCompletionRate}%`}
          caption="Server-stamped DONE vs estimated date"
          tone={portfolio.onTimeCompletionRate >= 80 ? "primary" : "warning"}
        />
        <KpiCard
          label="Overdue Tasks"
          icon={<Clock />}
          value={portfolio.overdueTasks}
          caption={`${portfolio.activeProjects} active projects tracked`}
          tone={portfolio.overdueTasks > 0 ? "danger" : "success"}
        />
        <KpiCard
          label="Blocked Tasks"
          icon={<ShieldAlert />}
          value={portfolio.blockedTasks}
          caption="Flagged with dependencies/blockers"
          tone={portfolio.blockedTasks > 0 ? "warning" : "info"}
        />
      </div>

      {/* Employee Calculated Delivery Performance */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-[var(--gy-primary)]" />
            <Typography variant="h6" weight="semibold">
              Employee Timeliness &amp; Delay Attribution ({employees.length})
            </Typography>
          </div>
          <Chip size="sm" variant="soft">
            Read-Only System Calculation
          </Chip>
        </CardHeader>
        <CardBody className="pt-4 overflow-x-auto">
          {employees.length === 0 ? (
            <EmptyState
              size="sm"
              icon={<BarChart3 className="size-7" />}
              title="No assigned tasks recorded yet"
              description="Assign tasks with estimated completion dates to generate timeliness metrics."
            />
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--gy-border)] text-[var(--gy-text-subtle)]">
                  <th className="py-2 pr-4">Team Member</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2 pr-4">Assigned / Done</th>
                  <th className="py-2 pr-4">Overdue</th>
                  <th className="py-2 pr-4">Blocked</th>
                  <th className="py-2 pr-4">On-Time %</th>
                  <th className="py-2 pr-4">Avg Delay</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">System Insight</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr
                    key={emp.userId}
                    className="border-b border-[var(--gy-border-subtle)]"
                  >
                    <td className="py-2.5 pr-4 font-medium">
                      {emp.employeeName}
                      <span className="ml-1.5 text-[10px] text-[var(--gy-text-subtle)]">
                        {emp.employeeCode}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">{emp.department}</td>
                    <td className="py-2.5 pr-4 font-mono">
                      {emp.completedCount}/{emp.totalAssigned}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[var(--gy-danger)]">
                      {emp.overdueCount}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {emp.blockedCount}
                    </td>
                    <td className="py-2.5 pr-4 font-mono font-semibold">
                      {emp.onTimePct}%
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {emp.avgDelayDays > 0 ? `+${emp.avgDelayDays}d` : "0d"}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Chip
                        size="xs"
                        variant={statusVariant(emp.deliveryStatus)}
                      >
                        {emp.deliveryStatus.replace("_", " ")}
                      </Chip>
                    </td>
                    <td className="py-2.5 space-y-1">
                      {emp.insights.length === 0 ? (
                        <span className="text-[11px] text-[var(--gy-text-subtle)]">
                          Within schedule
                        </span>
                      ) : (
                        emp.insights.map((ins, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1 text-[11px]"
                          >
                            {ins.includes("Not working on time") && (
                              <AlertTriangle className="size-3 text-[var(--gy-danger)] shrink-0" />
                            )}
                            <span>{ins}</span>
                          </div>
                        ))
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>

      {/* Project & Department Rollup */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="pb-2 border-b border-[var(--gy-border)]">
            <Typography variant="h6" weight="semibold">
              Project Health &amp; Milestones ({projects.length})
            </Typography>
          </CardHeader>
          <CardBody className="pt-3 space-y-2.5">
            {projects.map((p) => (
              <div
                key={p.projectId}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 text-xs"
              >
                <div>
                  <Typography variant="span" weight="semibold">
                    {p.key} — {p.name}
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-[11px] text-[var(--gy-text-subtle)]"
                  >
                    {p.completedTasks}/{p.totalTasks} tasks · {p.completionPct}%
                    · {p.overdueTasks} overdue · {p.milestones.length}{" "}
                    milestones
                  </Typography>
                </div>
                <Chip size="xs" variant={statusVariant(p.calculatedStatus)}>
                  {p.calculatedStatus}
                </Chip>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)]"
        >
          <CardHeader className="pb-2 border-b border-[var(--gy-border)]">
            <Typography variant="h6" weight="semibold">
              Department Delivery &amp; Timeline Variance
            </Typography>
          </CardHeader>
          <CardBody className="pt-3 space-y-3">
            {departments.map((d) => (
              <div
                key={d.department}
                className="flex items-center justify-between rounded-lg border border-[var(--gy-border)] px-3 py-2 text-xs"
              >
                <span className="font-semibold">{d.department}</span>
                <span className="font-mono">
                  {d.completedTasks}/{d.totalTasks} done · {d.overdueTasks}{" "}
                  overdue
                </span>
              </div>
            ))}

            {taskTimelines.slice(0, 6).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 border-b border-[var(--gy-border-subtle)] py-1.5 text-xs"
              >
                <div className="truncate">
                  <span className="font-mono font-semibold mr-1.5">
                    {t.key}
                  </span>
                  <span>{t.title}</span>
                  <div className="text-[10px] text-[var(--gy-text-subtle)]">
                    {t.assigneeName} · Est:{" "}
                    {t.estimatedCompletionDate
                      ? new Date(t.estimatedCompletionDate).toLocaleDateString()
                      : "N/A"}{" "}
                    {t.actualCompletionDate
                      ? `· Done: ${new Date(t.actualCompletionDate).toLocaleDateString()}`
                      : ""}
                  </div>
                </div>
                <Chip
                  size="xs"
                  variant={
                    t.isOverdue || t.delayDays > 0
                      ? "danger"
                      : t.isBlocked
                        ? "warning"
                        : "soft"
                  }
                >
                  {t.isOverdue || t.delayDays > 0
                    ? `+${t.delayDays}d late`
                    : t.isBlocked
                      ? "Blocked"
                      : t.status}
                </Chip>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
