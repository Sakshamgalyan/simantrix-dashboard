"use client";

import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Skeleton,
  Typography,
} from "@galyan/ui";
import { CheckCheck, Clock, Mail, Megaphone, Radio } from "lucide-react";
import { useGetOrgBroadcastsQuery } from "@/features/holidays/context/api";

export const BroadcastHistory: React.FC = () => {
  const { data: broadcasts, isLoading } = useGetOrgBroadcastsQuery(25);
  const list = broadcasts ?? [];

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="md"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
    >
      <CardHeader className="pb-3 border-b border-[var(--gy-border)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <Typography
              variant="h4"
              weight="bold"
              className="text-sm text-[var(--gy-text)]"
            >
              Sent Broadcast Ledger
            </Typography>
            <Typography
              variant="small"
              className="block text-xs text-[var(--gy-text-secondary)]"
            >
              Real-time read &amp; delivery tracking across organization
              announcements.
            </Typography>
          </div>
          <Chip size="sm" variant="soft">
            {list.length} sent
          </Chip>
        </div>
      </CardHeader>

      <CardBody className="pt-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Megaphone className="size-8 text-[var(--gy-text-subtle)]" />}
            title="No organization broadcasts sent yet"
            description="Compose a message above to send a live notification across your organization."
          />
        ) : (
          <div className="space-y-3">
            {list.map((item) => {
              const priority = item.data?.priority ?? "normal";
              const roles = item.data?.targetRoles ?? [];
              const audience =
                roles.length > 0
                  ? roles.join(", ")
                  : "All Organization Members";
              const readCount = item.readCount ?? 0;

              return (
                <div
                  key={item.broadcastId}
                  className="rounded-xl border border-[var(--gy-border)] p-3.5 space-y-2 hover:border-[var(--gy-primary)]/40 transition-colors"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Typography
                          variant="span"
                          weight="semibold"
                          className="text-sm text-[var(--gy-text)]"
                        >
                          {item.title}
                        </Typography>
                        <Chip
                          size="xs"
                          variant={
                            item.type === "HOLIDAY_NOTICE"
                              ? "warning"
                              : "primary"
                          }
                        >
                          {item.type === "HOLIDAY_NOTICE"
                            ? "Holiday Notice"
                            : "Announcement"}
                        </Chip>
                        {priority !== "normal" && (
                          <Chip
                            size="xs"
                            variant={
                              priority === "urgent" ? "danger" : "warning"
                            }
                          >
                            {priority.toUpperCase()}
                          </Chip>
                        )}
                      </div>
                      <Typography
                        variant="p"
                        className="text-xs text-[var(--gy-text-secondary)]"
                      >
                        {item.body}
                      </Typography>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Chip
                        size="xs"
                        variant="soft"
                        icon={
                          item.channel === "EMAIL" ? (
                            <Mail className="size-3" />
                          ) : (
                            <Radio className="size-3" />
                          )
                        }
                      >
                        {item.channel}
                      </Chip>
                      <Chip
                        size="xs"
                        variant="success"
                        icon={<CheckCheck className="size-3" />}
                      >
                        {readCount}/{item.recipientCount} read
                      </Chip>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--gy-text-subtle)] pt-1 border-t border-[var(--gy-border)]/60">
                    <span>
                      Audience: <strong>{audience}</strong>
                      {item.data?.department
                        ? ` · Dept: ${item.data.department}`
                        : ""}
                      {item.data?.senderName
                        ? ` · By ${item.data.senderName}`
                        : ""}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="size-3" />
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
};
