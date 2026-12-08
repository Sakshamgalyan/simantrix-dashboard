"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Badge,
  Chip,
  Menu,
  Typography,
  type MenuItem,
} from "@galyan/ui";
import {
  ArrowRight,
  Bell,
  Building2,
  CheckCheck,
  CheckCircle2,
  Shield,
} from "lucide-react";
import { POLL_INTERVAL_MS } from "@/store";
import { useAuth } from "@/features/auth";
import {
  useGetHeaderNotificationsQuery,
  useMarkAllHeaderNotificationsReadMutation,
  useMarkHeaderNotificationReadMutation,
} from "@/features/notifications/context/rtkApi";
import type { NotificationItem } from "@/features/notifications/types/api";
import { useConsoleScope } from "@/components/layout/scope-context";

const categoryIcon = (item: NotificationItem): React.ReactNode => {
  if (item.category === "security") {
    return (
      <span className="mt-0.5 flex shrink-0 text-amber-500">
        <Shield className="size-4" />
      </span>
    );
  }
  if (item.category === "workspace") {
    return (
      <span className="mt-0.5 flex shrink-0 text-[var(--gy-primary)]">
        <Building2 className="size-4" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 flex shrink-0 text-emerald-500">
      <CheckCircle2 className="size-4" />
    </span>
  );
};

export const Notifications: React.FC = () => {
  const router = useRouter();
  const scope = useConsoleScope();
  const { user, organization } = useAuth();
  const orgName =
    organization?.name || user?.organization?.name || "Your organization";
  const needs2FA = Boolean(user && !user.twoFactorEnabled);

  const { data } = useGetHeaderNotificationsQuery(undefined, {
    skip: !user,
    pollingInterval: POLL_INTERVAL_MS,
  });
  const [markRead] = useMarkHeaderNotificationReadMutation();
  const [markAllRead] = useMarkAllHeaderNotificationsReadMutation();

  const liveNotifications = useMemo(
    () => (data?.notifications ?? []).slice(0, 5),
    [data?.notifications],
  );
  const unreadCount = data?.unreadCount ?? 0;
  const badgeCount = unreadCount + (needs2FA ? 1 : 0);

  const items: MenuItem[] = useMemo(() => {
    const liveItems: MenuItem[] = liveNotifications.map((item) => ({
      id: `notif:${item.id}`,
      icon: categoryIcon(item),
      label: (
        <div className="flex flex-col gap-0.5 text-left">
          <div className="flex items-center justify-between gap-2">
            <Typography
              variant="span"
              weight="medium"
              className="block truncate text-xs text-[var(--gy-text)]"
            >
              {item.title}
            </Typography>
            {!item.read && (
              <span className="size-1.5 shrink-0 rounded-full bg-[var(--gy-primary)]" />
            )}
          </div>
          <Typography
            variant="span"
            className="line-clamp-2 block text-xs text-[var(--gy-text-secondary)]"
          >
            {item.description}
          </Typography>
        </div>
      ),
    }));

    const fallbackWorkspaceItem: MenuItem[] =
      liveItems.length === 0
        ? [
            {
              id: "workspace",
              icon: (
                <span className="mt-0.5 flex shrink-0 text-emerald-500">
                  <CheckCircle2 className="size-4" />
                </span>
              ),
              label: (
                <div className="flex flex-col gap-0.5 text-left">
                  <Typography
                    variant="span"
                    weight="medium"
                    className="block text-xs text-[var(--gy-text)]"
                  >
                    Workspace active
                  </Typography>
                  <Typography
                    variant="span"
                    className="block text-xs text-[var(--gy-text-secondary)]"
                  >
                    {orgName} realtime gateway and roles synced.
                  </Typography>
                </div>
              ),
            },
          ]
        : [];

    const securityAdvisory: MenuItem[] = needs2FA
      ? [
          {
            id: "security",
            icon: (
              <span className="mt-0.5 flex shrink-0 text-amber-500">
                <Shield className="size-4" />
              </span>
            ),
            label: (
              <div className="flex flex-col gap-0.5 text-left">
                <Typography
                  variant="span"
                  weight="medium"
                  className="block text-xs text-[var(--gy-text)]"
                >
                  Enable two-factor authentication
                </Typography>
                <Typography
                  variant="span"
                  className="block text-xs text-[var(--gy-text-secondary)]"
                >
                  Secure your account with an authenticator app.
                </Typography>
              </div>
            ),
          },
        ]
      : [];

    const markAllItem: MenuItem[] =
      unreadCount > 0
        ? [
            {
              id: "mark-all-read",
              icon: (
                <span className="flex shrink-0 text-emerald-500">
                  <CheckCheck className="size-4" />
                </span>
              ),
              label: (
                <span className="text-xs font-medium text-[var(--gy-text-secondary)]">
                  Mark all as read ({unreadCount})
                </span>
              ),
            },
          ]
        : [];

    return [
      ...liveItems,
      ...fallbackWorkspaceItem,
      ...securityAdvisory,
      { id: "divider", label: "", divider: true },
      ...markAllItem,
      {
        id: "show-all",
        icon: (
          <span className="flex shrink-0 text-[var(--gy-primary)]">
            <ArrowRight className="size-4" />
          </span>
        ),
        label: (
          <span className="text-xs font-semibold text-[var(--gy-primary)]">
            Show all alerts
          </span>
        ),
      },
    ];
  }, [liveNotifications, needs2FA, orgName, unreadCount]);

  const onSelect = (id: string) => {
    const notificationsHome =
      scope === "admin"
        ? "/admin/notifications"
        : "/organization/notifications";

    if (id === "show-all") {
      router.push(notificationsHome);
      return;
    }
    if (id === "mark-all-read") {
      void markAllRead();
      return;
    }
    if (id === "security") {
      router.push("/organization/security");
      return;
    }
    if (id === "workspace") {
      router.push(scope === "admin" ? "/admin" : "/organization");
      return;
    }
    if (id.startsWith("notif:")) {
      const targetId = id.slice("notif:".length);
      const found = liveNotifications.find((item) => item.id === targetId);
      if (found && !found.read) {
        void markRead(found.id);
      }
      if (found?.actionUrl && found.actionUrl.startsWith("/")) {
        router.push(found.actionUrl);
      } else {
        router.push(notificationsHome);
      }
    }
  };

  return (
    <Menu
      trigger={
        <Badge
          content={badgeCount > 0 ? badgeCount : undefined}
          max={99}
          variant={needs2FA ? "warning" : "primary"}
          ping={unreadCount > 0}
          invisible={badgeCount === 0}
          placement="top-right"
          className="cursor-pointer"
        >
          <Avatar
            fallback={<Bell className="size-4 text-[var(--gy-text)]" />}
            size="md"
            variant="default"
            glow={badgeCount > 0}
            interactive
            aria-label="Notifications"
          />
        </Badge>
      }
      placement="bottom-end"
      width={340}
      size="sm"
      variant="bordered"
      className="shadow-2xl !max-w-[calc(100vw-24px)] overflow-hidden"
      items={items}
      onItemClick={onSelect}
      header={
        <div className="flex items-center justify-between pb-1 text-left">
          <Typography
            variant="span"
            weight="semibold"
            className="text-sm text-[var(--gy-text)]"
          >
            Notifications
          </Typography>
          <Chip
            size="sm"
            variant={
              unreadCount > 0 ? "primary" : needs2FA ? "warning" : "soft"
            }
          >
            {unreadCount > 0
              ? `${unreadCount} unread`
              : needs2FA
                ? "Action required"
                : "Caught up"}
          </Chip>
        </div>
      }
    />
  );
};

export default Notifications;
