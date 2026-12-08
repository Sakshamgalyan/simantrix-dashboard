"use client";

import React from "react";
import {
  AreaChart,
  BarChart,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Skeleton,
  Typography,
} from "@galyan/ui";
import { Activity, FolderKanban } from "lucide-react";
import type { OrgActivityAnalytics } from "@/features/analytics/types/api";

export interface AnalyticsActivityChartsProps {
  activity?: OrgActivityAnalytics | null;
  loading: boolean;
  days: number;
}

const STATUS_COLORS: Record<string, string> = {
  BACKLOG: "var(--gy-text-subtle)",
  TODO: "var(--gy-info)",
  IN_PROGRESS: "var(--gy-primary)",
  IN_REVIEW: "var(--gy-warning)",
  DONE: "var(--gy-success)",
};

export const AnalyticsActivityCharts: React.FC<
  AnalyticsActivityChartsProps
> = ({ activity, loading, days }) => {
  const dailySeries = activity?.dailySeries ?? [];
  const issueBars = (activity?.issueSummary ?? []).map((item) => ({
    label: item.status.replace(/_/g, " "),
    value: item.count,
    color: STATUS_COLORS[item.status] ?? "var(--gy-primary)",
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs lg:col-span-2"
      >
        <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="grid size-9 place-items-center rounded-xl bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
                <Activity className="size-4.5" />
              </div>
              <div>
                <Typography
                  variant="h4"
                  weight="semibold"
                  textColor="var(--gy-text)"
                  className="text-base tracking-tight"
                >
                  Attendance &amp; Meetings Trend
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-secondary)"
                  className="text-xs"
                >
                  Daily HRMS check-ins paired with scheduled office huddles
                </Typography>
              </div>
            </div>
            <Chip variant="soft" size="sm">
              {days}D window
            </Chip>
          </div>
        </CardHeader>
        <CardBody className="p-0 pt-4">
          {loading ? (
            <Skeleton height="260px" className="w-full rounded-xl" />
          ) : dailySeries.length === 0 ? (
            <EmptyState
              size="sm"
              variant="glass"
              icon={<Activity className="size-6" />}
              title="No activity in selected window"
              description="Attendance and meeting logs appear here as teammates collaborate."
            />
          ) : (
            <div className="h-[260px] w-full">
              <AreaChart
                data={dailySeries}
                xAxisKey="day"
                height={250}
                series={[
                  {
                    key: "attendance",
                    name: "Checked-in teammates",
                    color: "var(--gy-info)",
                  },
                  {
                    key: "meetings",
                    name: "Office meetings",
                    color: "var(--gy-primary)",
                  },
                ]}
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
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <FolderKanban className="size-4.5" />
            </div>
            <div>
              <Typography
                variant="h4"
                weight="semibold"
                textColor="var(--gy-text)"
                className="text-base tracking-tight"
              >
                Sprint Issue Distribution
              </Typography>
              <Typography
                variant="small"
                textColor="var(--gy-text-secondary)"
                className="text-xs"
              >
                Active work items across board states
              </Typography>
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0 pt-4">
          {loading ? (
            <Skeleton height="260px" className="w-full rounded-xl" />
          ) : issueBars.length === 0 ? (
            <EmptyState
              size="sm"
              variant="glass"
              icon={<FolderKanban className="size-6" />}
              title="No project issues logged"
              description="Create projects and sprint issues in Projects & Sprints."
            />
          ) : (
            <div className="h-[260px] w-full">
              <BarChart
                variant="filled"
                data={issueBars}
                height={240}
                showValues={true}
              />
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
