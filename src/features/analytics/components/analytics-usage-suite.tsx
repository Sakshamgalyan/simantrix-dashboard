"use client";

import React from "react";
import Link from "next/link";
import {
  AreaChart,
  Banner,
  BarChart,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  DonutChart,
  EmptyState,
  ProgressBar,
  Skeleton,
  Typography,
} from "@galyan/ui";
import {
  Bot,
  Building2,
  DoorOpen,
  FolderKanban,
  Gauge,
  Users,
} from "lucide-react";
import type { OrgUsageAnalytics } from "@/features/analytics/types/api";

export interface AnalyticsUsageSuiteProps {
  usage?: OrgUsageAnalytics | null;
  loading: boolean;
  error?: string | null;
}

const DONUT_COLORS: Record<string, string> = {
  BACKLOG: "#94a3b8",
  TODO: "#38bdf8",
  IN_PROGRESS: "#6366f1",
  IN_REVIEW: "#f59e0b",
  DONE: "#10b981",
};

export const AnalyticsUsageSuite = ({
  usage,
  loading,
  error,
}: AnalyticsUsageSuiteProps) => {
  if (error && !usage) {
    return (
      <Banner
        variant="warning"
        size="sm"
        bannerStyle="subtle"
        title="Advanced Usage Telemetry Requires Entitlement"
        description={error}
        button={
          <Button
            variant="secondary"
            size="xs"
            href="/organization/features"
            as={Link}
          >
            Manage Features &amp; Add-ons
          </Button>
        }
      />
    );
  }

  if (loading && !usage) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton height="280px" className="rounded-xl" />
        <Skeleton height="280px" className="rounded-xl" />
      </div>
    );
  }

  if (!usage) return null;

  const projectDonutData = usage.projectDelivery.statusBreakdown.map(
    (item) => ({
      name: item.status.replace(/_/g, " "),
      value: item.count,
      color: DONUT_COLORS[item.status] ?? "#6366f1",
    }),
  );

  const deptAttendanceBars = usage.departmentAttendance.map((dept) => ({
    label: dept.departmentName,
    value: dept.attendanceRatePercent,
    color:
      dept.attendanceRatePercent >= 80
        ? "var(--gy-success)"
        : dept.attendanceRatePercent >= 50
          ? "var(--gy-primary)"
          : "var(--gy-warning)",
  }));

  return (
    <div className="space-y-6">
      {/* Active Engagement + Plan Quotas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3">
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
                <Users className="size-4" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                >
                  Active User Engagement
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  Authenticated portal sessions (DAU / WAU / MAU)
                </Typography>
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4 space-y-3">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5">
                <div className="text-lg font-bold text-[var(--gy-text)]">
                  {usage.activeUsers.dau}
                </div>
                <div className="text-[11px] text-[var(--gy-text-subtle)]">
                  DAU (24h)
                </div>
              </div>
              <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5">
                <div className="text-lg font-bold text-[var(--gy-text)]">
                  {usage.activeUsers.wau}
                </div>
                <div className="text-[11px] text-[var(--gy-text-subtle)]">
                  WAU (7d)
                </div>
              </div>
              <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5">
                <div className="text-lg font-bold text-[var(--gy-text)]">
                  {usage.activeUsers.mau}
                </div>
                <div className="text-[11px] text-[var(--gy-text-subtle)]">
                  MAU (30d)
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[var(--gy-text-secondary)]">
                Current Plan Tier
              </span>
              <Chip size="xs" variant="primary">
                {usage.planTier}
              </Chip>
            </div>
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs lg:col-span-2"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3">
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <Gauge className="size-4" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                >
                  Plan Resource &amp; Quota Utilization
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  Real capacity consumed against {usage.planTier} limits
                </Typography>
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--gy-text-secondary)]">
                  Member Seats
                </span>
                <span className="font-semibold text-[var(--gy-text)]">
                  {usage.quotas.seats.used}/{usage.quotas.seats.limit}
                </span>
              </div>
              <ProgressBar
                progress={usage.quotas.seats.percent}
                variant={
                  usage.quotas.seats.percent >= 90 ? "warning" : "primary"
                }
                size="sm"
                showLabel={false}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--gy-text-secondary)]">
                  Virtual Rooms
                </span>
                <span className="font-semibold text-[var(--gy-text)]">
                  {usage.quotas.rooms.used}/{usage.quotas.rooms.limit}
                </span>
              </div>
              <ProgressBar
                progress={usage.quotas.rooms.percent}
                variant="success"
                size="sm"
                showLabel={false}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--gy-text-secondary)]">
                  AI Monthly Tokens
                </span>
                <span className="font-semibold text-[var(--gy-text)]">
                  {usage.quotas.aiTokens.usedThisMonth.toLocaleString()}/
                  {usage.quotas.aiTokens.limit.toLocaleString()}
                </span>
              </div>
              <ProgressBar
                progress={usage.quotas.aiTokens.percent}
                variant={
                  usage.quotas.aiTokens.percent >= 85 ? "danger" : "primary"
                }
                size="sm"
                showLabel={false}
              />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* AI Token Burn Chart & Project Delivery Health Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs lg:col-span-2"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="flex items-center gap-2">
                <div className="grid size-8 place-items-center rounded-xl bg-purple-500/10 text-purple-500">
                  <Bot className="size-4" />
                </div>
                <div>
                  <Typography
                    variant="h4"
                    weight="semibold"
                    textColor="var(--gy-text)"
                  >
                    AI Token Consumption Trend
                  </Typography>
                  <Typography
                    variant="small"
                    textColor="var(--gy-text-subtle)"
                    className="text-xs"
                  >
                    {usage.aiUsage.windowRequests} AI requests totaling{" "}
                    {usage.aiUsage.windowTokens.toLocaleString()} tokens in
                    window
                  </Typography>
                </div>
              </div>
              <Chip size="xs" variant="soft">
                {usage.days}D Window
              </Chip>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4">
            <div className="h-[240px] w-full">
              <AreaChart
                data={usage.dailySeries}
                xAxisKey="day"
                height={230}
                series={[
                  {
                    key: "aiTokens",
                    name: "AI Tokens Consumed",
                    color: "#8b5cf6",
                  },
                ]}
              />
            </div>
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-amber-500/10 text-amber-500">
                <FolderKanban className="size-4" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                >
                  Project Delivery Breakdown
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  Overdue: {usage.projectDelivery.overdueIssues} · Blocked:{" "}
                  {usage.projectDelivery.blockedIssues}
                </Typography>
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4">
            {projectDonutData.length === 0 ? (
              <EmptyState
                size="sm"
                variant="glass"
                icon={<FolderKanban className="size-6" />}
                title="No project issues"
                description="Issues matching the current filter appear here."
              />
            ) : (
              <DonutChart
                data={projectDonutData}
                height={230}
                showLegend={true}
                showCenterMetric={true}
                centerMetric={{
                  label: "Issues",
                  value: usage.projectDelivery.totalIssues,
                }}
              />
            )}
          </CardBody>
        </Card>
      </div>

      {/* Department Attendance Rates & Room Occupancy */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-sky-500/10 text-sky-500">
                <Building2 className="size-4" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                >
                  Department Attendance Rate (%)
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  Checked-in / WFH consistency per department in window
                </Typography>
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4">
            {deptAttendanceBars.length === 0 ? (
              <EmptyState
                size="sm"
                variant="glass"
                icon={<Building2 className="size-6" />}
                title="No HRMS departments found"
                description="Department attendance rates compute once employees check in."
              />
            ) : (
              <div className="h-[240px] w-full">
                <BarChart
                  variant="filled"
                  data={deptAttendanceBars}
                  height={230}
                  showValues={true}
                />
              </div>
            )}
          </CardBody>
        </Card>

        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-indigo-500/10 text-indigo-500">
                <DoorOpen className="size-4" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                >
                  Virtual Room &amp; Space Occupancy
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  Active spaces, live presence, and hosted meetings
                </Typography>
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0 pt-4">
            {usage.roomOccupancy.length === 0 ? (
              <EmptyState
                size="sm"
                variant="glass"
                icon={<DoorOpen className="size-6" />}
                title="No virtual rooms configured"
                description="Configure zones and meeting rooms in Spaces & Zones."
              />
            ) : (
              <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                {usage.roomOccupancy.map((room) => (
                  <div
                    key={room.roomId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--gy-text)] truncate">
                        {room.name}
                      </div>
                      <div className="text-[11px] text-[var(--gy-text-subtle)]">
                        {room.type.replace(/_/g, " ")} · Cap {room.capacity}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Chip
                        size="xs"
                        variant={room.currentUsers > 0 ? "success" : "neutral"}
                      >
                        {room.currentUsers} live
                      </Chip>
                      <Chip size="xs" variant="soft">
                        {room.meetingsCount} meetings
                      </Chip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
