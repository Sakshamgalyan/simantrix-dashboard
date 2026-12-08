"use client";

import React from "react";
import Link from "next/link";
import { Banner, Button, Chip, useToast } from "@galyan/ui";
import { ArrowRight, Download, RotateCw } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { PageHero } from "@/components/layout/common/hero";
import { pageParams } from "@/features/common/pagination";
import { useGetOrgAuditLogsQuery } from "@/features/audit-logs/context/api";
import { useAnalytics } from "@/features/analytics/context";
import {
  setDepartmentFilterAction,
  setExportingFormatAction,
  setProjectFilterAction,
  setTimeRangeAction,
} from "@/features/analytics/context/action";
import {
  useGetOrgActivityAnalyticsQuery,
  useGetOrgAnalyticsOverviewQuery,
  useGetOrgUsageAnalyticsQuery,
} from "@/features/analytics/context/api";
import { AnalyticsKpis } from "@/features/analytics/components/analytics-kpis";
import { AnalyticsActivityCharts } from "@/features/analytics/components/analytics-activity-charts";
import { AnalyticsUsageSuite } from "@/features/analytics/components/analytics-usage-suite";
import { AnalyticsModuleAdoption } from "@/features/analytics/components/analytics-module-adoption";
import { AnalyticsRecentActivity } from "@/features/analytics/components/analytics-recent-activity";
import { AnalyticsShortcuts } from "@/features/analytics/components/analytics-shortcuts";

export const AnalyticsContent: React.FC = () => {
  const { toast } = useToast();
  const { state, dispatch } = useAnalytics();
  const days =
    state.timeRange === "7d" ? 7 : state.timeRange === "90d" ? 90 : 30;

  const query = useGetOrgAnalyticsOverviewQuery();
  const activityStatsQuery = useGetOrgActivityAnalyticsQuery(
    Math.min(days, 30),
  );
  const usageQuery = useGetOrgUsageAnalyticsQuery({
    days,
    departmentId: state.departmentId || undefined,
    projectId: state.projectId || undefined,
  });
  const activityQuery = useGetOrgAuditLogsQuery(pageParams(1));

  const data = query.data ?? null;
  const usage = usageQuery.data ?? null;
  const loading = query.isLoading;
  const error = query.isError
    ? queryErrorMessage(query.error, "Failed to load analytics telemetry.")
    : null;
  const usageError = usageQuery.isError
    ? queryErrorMessage(
        usageQuery.error,
        "Advanced usage analytics is unavailable on your current plan.",
      )
    : null;

  const recentActivity = activityQuery.data?.data ?? [];
  const isRefreshing =
    query.isFetching ||
    activityStatsQuery.isFetching ||
    usageQuery.isFetching ||
    activityQuery.isFetching;

  const fetchAnalytics = () => {
    void query.refetch();
    void activityStatsQuery.refetch();
    void usageQuery.refetch();
    void activityQuery.refetch();
  };

  const handleExport = async (format: "csv" | "pdf") => {
    dispatch(setExportingFormatAction(format));
    try {
      const params = new URLSearchParams({
        format,
        days: String(days),
      });
      if (state.departmentId) params.set("departmentId", state.departmentId);
      if (state.projectId) params.set("projectId", state.projectId);

      const res = await fetch(
        `/api/v1/organizations/current/analytics/export?${params.toString()}`,
        { credentials: "include" },
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(
          body?.message ||
            `Export failed (HTTP ${res.status}). Ensure Custom Reports feature is enabled.`,
        );
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `simantrix-usage-${new Date().toISOString().slice(0, 10)}.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported analytics report as ${format.toUpperCase()}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export usage report.",
      );
    } finally {
      dispatch(setExportingFormatAction(null));
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <Banner
          variant="danger"
          title="Couldn't load analytics"
          description={error}
          button={
            <Button variant="danger-soft" size="sm" onClick={fetchAnalytics}>
              Retry
            </Button>
          }
        />
      )}

      <PageHero
        title="Workspace Usage & Analytics"
        description="Real-time seat utilization, DAU/WAU/MAU engagement, AI token quotas, department attendance rates, room occupancy, and project delivery health."
        chips={
          <>
            <Chip variant="soft" size="sm">
              Telemetry Stream
            </Chip>
            <Chip variant="primary" size="sm">
              Live Data
            </Chip>
            <Chip variant="neutral" size="sm">
              {data?.activeMembers ?? 0} active members
            </Chip>
          </>
        }
        actions={
          <>
            <Button
              variant={days === 7 ? "primary" : "secondary"}
              size="sm"
              onClick={() => dispatch(setTimeRangeAction("7d"))}
            >
              7D
            </Button>
            <Button
              variant={days === 30 ? "primary" : "secondary"}
              size="sm"
              onClick={() => dispatch(setTimeRangeAction("30d"))}
            >
              30D
            </Button>
            <Button
              variant={days === 90 ? "primary" : "secondary"}
              size="sm"
              onClick={() => dispatch(setTimeRangeAction("90d"))}
            >
              90D
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="size-3.5" />}
              disabled={state.exportingFormat !== null}
              onClick={() => void handleExport("csv")}
            >
              {state.exportingFormat === "csv" ? "Exporting..." : "CSV"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="size-3.5" />}
              disabled={state.exportingFormat !== null}
              onClick={() => void handleExport("pdf")}
            >
              {state.exportingFormat === "pdf" ? "Exporting..." : "PDF"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                <RotateCw
                  className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              }
              disabled={isRefreshing}
              onClick={fetchAnalytics}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              href="/organization/audit-logs"
              as={Link}
              rightIcon={<ArrowRight className="size-3.5" />}
            >
              Audit Stream
            </Button>
          </>
        }
      />

      {usage?.availableFilters && (
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={state.departmentId}
            onChange={(e) =>
              dispatch(setDepartmentFilterAction(e.target.value))
            }
            aria-label="Filter analytics by department"
            className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-3 py-1.5 text-xs text-[var(--gy-text)]"
          >
            <option value="">All Departments</option>
            {usage.availableFilters.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={state.projectId}
            onChange={(e) => dispatch(setProjectFilterAction(e.target.value))}
            aria-label="Filter analytics by project"
            className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-3 py-1.5 text-xs text-[var(--gy-text)]"
          >
            <option value="">All Projects</option>
            {usage.availableFilters.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.key} — {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <AnalyticsKpis data={data} usage={usage} loading={loading} />

      <AnalyticsUsageSuite
        usage={usage}
        loading={usageQuery.isLoading}
        error={usageError}
      />

      <AnalyticsActivityCharts
        activity={activityStatsQuery.data}
        loading={activityStatsQuery.isLoading}
        days={Math.min(days, 30)}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AnalyticsModuleAdoption data={data} />
        <AnalyticsRecentActivity
          activity={recentActivity}
          loading={activityQuery.isLoading}
        />
      </div>

      <AnalyticsShortcuts />
    </div>
  );
};
