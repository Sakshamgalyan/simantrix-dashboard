"use client";

import React from "react";
import { Button, Card, Chip, Skeleton, Typography } from "@galyan/ui";
import { Activity, RotateCw, ShieldCheck } from "lucide-react";
import { useGetPlatformDiagnosticsHealthQuery } from "@/features/admin-settings/context/api";

const statusVariant = (status?: string) =>
  status === "up" ? "success" : status === "down" ? "danger" : "neutral";

export const PlatformHealthPanel = () => {
  const healthQuery = useGetPlatformDiagnosticsHealthQuery();
  const data = healthQuery.data;

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="md"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-xl bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
            <Activity className="size-4" />
          </div>
          <div>
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
            >
              Live Infrastructure &amp; Provider Diagnostics
            </Typography>
            <Typography
              variant="small"
              textColor="var(--gy-text-subtle)"
              className="text-xs"
            >
              Real-time database, cache, email, payment, media, and AI key
              readiness (secrets encrypted at rest)
            </Typography>
          </div>
        </div>

        <Button
          variant="secondary"
          size="xs"
          disabled={healthQuery.isFetching}
          leftIcon={
            <RotateCw
              className={`size-3 ${healthQuery.isFetching ? "animate-spin" : ""}`}
            />
          }
          onClick={() => void healthQuery.refetch()}
        >
          Probe Health
        </Button>
      </div>

      {healthQuery.isLoading && !data ? (
        <Skeleton height="64px" className="rounded-xl" />
      ) : data ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5 flex items-center justify-between">
              <span className="font-medium text-[var(--gy-text)]">
                Platform DB1
              </span>
              <Chip
                size="xs"
                variant={statusVariant(data.services.platformPostgres.status)}
              >
                {data.services.platformPostgres.status.toUpperCase()}
                {data.services.platformPostgres.latencyMs !== undefined
                  ? ` (${data.services.platformPostgres.latencyMs}ms)`
                  : ""}
              </Chip>
            </div>
            <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5 flex items-center justify-between">
              <span className="font-medium text-[var(--gy-text)]">
                Workspace DB2
              </span>
              <Chip
                size="xs"
                variant={statusVariant(data.services.workspacePostgres.status)}
              >
                {data.services.workspacePostgres.status.toUpperCase()}
                {data.services.workspacePostgres.latencyMs !== undefined
                  ? ` (${data.services.workspacePostgres.latencyMs}ms)`
                  : ""}
              </Chip>
            </div>
            <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5 flex items-center justify-between">
              <span className="font-medium text-[var(--gy-text)]">Redis</span>
              <Chip
                size="xs"
                variant={statusVariant(data.services.redis.status)}
              >
                {data.services.redis.status.toUpperCase()}
              </Chip>
            </div>
            <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5 flex items-center justify-between">
              <span className="font-medium text-[var(--gy-text)]">MongoDB</span>
              <Chip
                size="xs"
                variant={statusVariant(data.services.mongodb.status)}
              >
                {data.services.mongodb.status.toUpperCase()}
              </Chip>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <Chip
              size="xs"
              variant={data.integrations.smtpConfigured ? "success" : "warning"}
            >
              SMTP:{" "}
              {data.integrations.smtpConfigured ? "Configured" : "Missing"}
            </Chip>
            <Chip
              size="xs"
              variant={
                data.integrations.razorpayConfigured ? "success" : "warning"
              }
            >
              Razorpay:{" "}
              {data.integrations.razorpayConfigured ? "Configured" : "Missing"}
            </Chip>
            <Chip
              size="xs"
              variant={
                data.integrations.livekitConfigured ? "success" : "warning"
              }
            >
              LiveKit:{" "}
              {data.integrations.livekitConfigured ? "Configured" : "Missing"}
            </Chip>
            <Chip
              size="xs"
              variant={
                data.integrations.aiProviders.openai ||
                data.integrations.aiProviders.anthropic ||
                data.integrations.aiProviders.gemini
                  ? "success"
                  : "warning"
              }
            >
              AI Keys:{" "}
              {[
                data.integrations.aiProviders.openai ? "OpenAI" : null,
                data.integrations.aiProviders.anthropic ? "Anthropic" : null,
                data.integrations.aiProviders.gemini ? "Gemini" : null,
              ]
                .filter(Boolean)
                .join(", ") || "None"}
            </Chip>
            <Chip
              size="xs"
              variant={data.flags.maintenanceMode ? "danger" : "neutral"}
              icon={<ShieldCheck className="size-3" />}
            >
              Maintenance Mode: {data.flags.maintenanceMode ? "ACTIVE" : "Off"}
            </Chip>
            <Chip
              size="xs"
              variant={data.flags.signupEnabled ? "success" : "warning"}
            >
              Public Signups:{" "}
              {data.flags.signupEnabled ? "Enabled" : "Disabled"}
            </Chip>
          </div>
        </div>
      ) : null}
    </Card>
  );
};
