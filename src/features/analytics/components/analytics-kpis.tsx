"use client";

import React from "react";
import {
  AnimatedNumber,
  Card,
  ProgressBar,
  Skeleton,
  Typography,
} from "@galyan/ui";
import { Users, Activity, MailPlus, Cpu } from "lucide-react";
import type {
  AnalyticsOverview,
  OrgUsageAnalytics,
} from "@/features/analytics/types/api";

export interface AnalyticsKpisProps {
  data?: AnalyticsOverview | null;
  usage?: OrgUsageAnalytics | null;
  loading: boolean;
}

const ICON_TILE =
  "grid size-8 sm:size-9 place-items-center rounded-xl shrink-0";

export function AnalyticsKpis({ data, usage, loading }: AnalyticsKpisProps) {
  const seatPercent = data?.seatUtilizationPercent ?? 0;
  const pendingInvitations = data?.pendingInvitations ?? 0;
  const aiPercent = usage?.quotas.aiTokens.percent ?? 0;
  const dau = usage?.activeUsers.dau ?? 0;
  const wau = usage?.activeUsers.wau ?? 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Metric 1: Active members */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <Typography
            variant="label"
            weight="medium"
            textColor="var(--gy-text-secondary)"
            className="text-xs uppercase tracking-wider truncate"
          >
            Active members
          </Typography>
          <div
            className={`${ICON_TILE} bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]`}
          >
            <Users className="size-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 sm:gap-2">
          {loading ? (
            <Skeleton width="4rem" height="2rem" />
          ) : (
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--gy-text)]">
              <AnimatedNumber value={data?.activeMembers ?? 0} />
            </div>
          )}
          <Typography
            variant="small"
            textColor="var(--gy-text-subtle)"
            className="text-xs"
          >
            users
          </Typography>
        </div>
        <Typography
          variant="small"
          textColor="var(--gy-text-subtle)"
          className="mt-2 text-xs block truncate"
        >
          {data?.totalMembers ?? 0} total provisioned accounts
        </Typography>
      </Card>

      {/* Metric 2: Seat utilization */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <Typography
            variant="label"
            weight="medium"
            textColor="var(--gy-text-secondary)"
            className="text-xs uppercase tracking-wider truncate"
          >
            Seat utilization
          </Typography>
          <div className={`${ICON_TILE} bg-emerald-500/10 text-emerald-500`}>
            <Activity className="size-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 sm:gap-2">
          {loading ? (
            <Skeleton width="4rem" height="2rem" />
          ) : (
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-600">
              <AnimatedNumber value={seatPercent} />%
            </div>
          )}
        </div>
        <div className="mt-2.5">
          <ProgressBar
            progress={seatPercent}
            size="sm"
            variant="success"
            showLabel={false}
          />
        </div>
        <Typography
          variant="small"
          textColor="var(--gy-text-subtle)"
          className="mt-2 text-xs block"
        >
          Current license usage ratio
        </Typography>
      </Card>

      {/* Metric 3: Pending invitations */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <Typography
            variant="label"
            weight="medium"
            textColor="var(--gy-text-secondary)"
            className="text-xs uppercase tracking-wider truncate"
          >
            Pending Invites
          </Typography>
          <div className={`${ICON_TILE} bg-amber-500/10 text-amber-500`}>
            <MailPlus className="size-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 sm:gap-2">
          {loading ? (
            <Skeleton width="4rem" height="2rem" />
          ) : (
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-amber-600">
              <AnimatedNumber value={pendingInvitations} />
            </div>
          )}
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--gy-surface-sunken)] overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(5, pendingInvitations * 10))}%`,
            }}
          />
        </div>
        <Typography
          variant="small"
          textColor="var(--gy-text-subtle)"
          className="mt-2 text-xs block truncate"
        >
          Open workspace invitations
        </Typography>
      </Card>

      {/* Metric 4: Real AI Token Quota & Engagement */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <Typography
            variant="label"
            weight="medium"
            textColor="var(--gy-text-secondary)"
            className="text-xs uppercase tracking-wider truncate"
          >
            {usage ? "AI Token Quota" : "Daily Active Users"}
          </Typography>
          <div className={`${ICON_TILE} bg-indigo-500/10 text-indigo-500`}>
            <Cpu className="size-4" />
          </div>
        </div>
        {loading ? (
          <Skeleton height="44px" className="mt-2 rounded-lg" />
        ) : usage ? (
          <>
            <div className="mt-2 flex items-baseline gap-1.5 sm:gap-2">
              <div className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--gy-text)]">
                <AnimatedNumber value={usage.quotas.aiTokens.usedThisMonth} />
              </div>
              <Typography
                variant="small"
                textColor="var(--gy-text-subtle)"
                className="text-xs"
              >
                / {usage.quotas.aiTokens.limit.toLocaleString()}
              </Typography>
            </div>
            <div className="mt-2.5">
              <ProgressBar
                progress={aiPercent}
                variant="primary"
                size="sm"
                showLabel={false}
              />
            </div>
            <Typography
              variant="small"
              textColor="var(--gy-text-subtle)"
              className="mt-2 text-xs block truncate"
            >
              {dau} DAU · {wau} WAU · {usage.quotas.rooms.used}/
              {usage.quotas.rooms.limit} rooms
            </Typography>
          </>
        ) : (
          <>
            <div className="mt-2 flex items-baseline gap-1.5 sm:gap-2">
              <div className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--gy-text)]">
                <AnimatedNumber value={data?.activeMembers ?? 0} />
              </div>
              <Typography
                variant="small"
                textColor="var(--gy-text-subtle)"
                className="text-xs"
              >
                active accounts
              </Typography>
            </div>
            <div className="mt-2.5">
              <ProgressBar
                progress={seatPercent}
                variant="primary"
                size="sm"
                showLabel={false}
              />
            </div>
            <Typography
              variant="small"
              textColor="var(--gy-text-subtle)"
              className="mt-2 text-xs block truncate"
            >
              {data?.featuresEnabledCount ?? 0} /{" "}
              {data?.totalEntitledFeatures ?? 0} features active
            </Typography>
          </>
        )}
      </Card>
    </div>
  );
}
