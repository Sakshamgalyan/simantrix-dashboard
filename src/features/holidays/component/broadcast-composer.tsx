"use client";

import React from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Toggle,
  Typography,
  useToast,
} from "@galyan/ui";
import {
  BellRing,
  Megaphone,
  Radio,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useAuth } from "@/features/auth";
import {
  BROADCAST_CATEGORY_OPTIONS,
  BROADCAST_CHANNEL_OPTIONS,
  BROADCAST_PRIORITY_OPTIONS,
  BROADCAST_TEMPLATES,
  BROADCAST_TYPE_OPTIONS,
  TARGET_ROLE_ITEMS,
} from "@/features/holidays/common/constants";
import { useHolidays } from "@/features/holidays/context";
import {
  patchBroadcastFormAction,
  resetBroadcastFormAction,
  setHolidaysFormErrorAction,
  setLastBroadcastAction,
} from "@/features/holidays/context/action";
import { useSendOrgBroadcastMutation } from "@/features/holidays/context/api";

export const BroadcastComposer: React.FC = () => {
  const { state, dispatch } = useHolidays();
  const { user, organization, isManagerOrHigher } = useAuth();
  const { toast } = useToast();
  const [sendBroadcast, { isLoading }] = useSendOrgBroadcastMutation();

  const canManage = isManagerOrHigher || user?.role === "HR";
  const form = state.broadcastForm;

  const handleToggleRole = (role: string) => {
    const exists = form.targetRoles.includes(role);
    const next = exists
      ? form.targetRoles.filter((r) => r !== role)
      : [...form.targetRoles, role];
    dispatch(patchBroadcastFormAction({ targetRoles: next }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;

    if (!form.title.trim() || !form.body.trim()) {
      dispatch(
        setHolidaysFormErrorAction(
          "Notification title and message body are required.",
        ),
      );
      return;
    }

    if (!form.targetAll && form.targetRoles.length === 0) {
      dispatch(
        setHolidaysFormErrorAction(
          "Select at least one role or enable Send to All Active Members.",
        ),
      );
      return;
    }

    try {
      dispatch(setHolidaysFormErrorAction(null));
      const res = await sendBroadcast({
        title: form.title.trim(),
        body: form.body.trim(),
        type: form.type,
        channel: form.channel,
        category: form.category,
        priority: form.priority,
        targetRoles: form.targetAll ? undefined : form.targetRoles,
        department: form.department.trim() || undefined,
        actionLabel: form.actionLabel.trim() || undefined,
        actionUrl: form.actionUrl.trim() || undefined,
      }).unwrap();

      dispatch(setLastBroadcastAction(res));
      dispatch(resetBroadcastFormAction());
      toast.success(
        `Notification dispatched to ${res.recipientCount} ${res.recipientCount === 1 ? "member" : "members"} in ${organization?.name ?? "your organization"}.`,
      );
    } catch (err) {
      dispatch(
        setHolidaysFormErrorAction(
          queryErrorMessage(err, "Failed to dispatch organization broadcast."),
        ),
      );
    }
  };

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="lg"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
    >
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-[var(--gy-primary)]/12 text-[var(--gy-primary)] shrink-0">
              <Megaphone className="size-4.5" />
            </div>
            <div>
              <Typography
                variant="h3"
                weight="bold"
                className="text-base text-[var(--gy-text)]"
              >
                Send Notification to Organization
              </Typography>
              <Typography
                variant="p"
                className="text-xs text-[var(--gy-text-secondary)] mt-0.5"
              >
                Instantly notify everyone across Web, Virtual Office, Desktop
                app, and optional email.
              </Typography>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {BROADCAST_TEMPLATES.map((tpl) => (
              <Button
                key={tpl.label}
                type="button"
                size="xs"
                variant="secondary"
                leftIcon={<Sparkles className="size-3" />}
                disabled={!canManage}
                onClick={() =>
                  dispatch(
                    patchBroadcastFormAction({
                      title: tpl.title,
                      body: tpl.body,
                      type: tpl.type,
                      priority: tpl.priority,
                    }),
                  )
                }
              >
                {tpl.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardBody className="mt-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {state.formError && (
            <Banner
              variant="danger"
              title="Could not send notification"
              description={state.formError}
            />
          )}

          {state.lastBroadcastResult && (
            <Banner
              variant="success"
              size="sm"
              bannerStyle="subtle"
              title={`Sent "${state.lastBroadcastResult.title}"`}
              description={`Delivered to ${state.lastBroadcastResult.recipientCount} active organization members over WebSocket & notification ledger.`}
              dismissible
              onDismiss={() => dispatch(setLastBroadcastAction(null))}
            />
          )}

          <Input
            label="Announcement Title"
            required
            disabled={!canManage}
            placeholder="e.g. Friday Virtual Townhall & New Holiday Policy"
            value={form.title}
            onChange={(e) =>
              dispatch(patchBroadcastFormAction({ title: e.target.value }))
            }
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--gy-text)]">
              Message Body <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              disabled={!canManage}
              value={form.body}
              onChange={(e) =>
                dispatch(patchBroadcastFormAction({ body: e.target.value }))
              }
              placeholder="Write the announcement, holiday instruction, maintenance window, or policy update for your team..."
              className="w-full rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface)] px-3 py-2.5 text-sm text-[var(--gy-text)] placeholder:text-[var(--gy-text-subtle)] focus:border-[var(--gy-primary)] focus:outline-none transition-colors disabled:opacity-60"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Dropdown
              label="Notification Type"
              size="sm"
              options={BROADCAST_TYPE_OPTIONS}
              value={form.type}
              disabled={!canManage}
              onChange={(val) =>
                dispatch(
                  patchBroadcastFormAction({
                    type: val as "ORG_ANNOUNCEMENT" | "HOLIDAY_NOTICE",
                  }),
                )
              }
            />
            <Dropdown
              label="Delivery Channel"
              size="sm"
              options={BROADCAST_CHANNEL_OPTIONS}
              value={form.channel}
              disabled={!canManage}
              onChange={(val) =>
                dispatch(
                  patchBroadcastFormAction({
                    channel: val as "IN_APP" | "EMAIL" | "PUSH",
                  }),
                )
              }
            />
            <Dropdown
              label="Category"
              size="sm"
              options={BROADCAST_CATEGORY_OPTIONS}
              value={form.category}
              disabled={!canManage}
              onChange={(val) =>
                dispatch(patchBroadcastFormAction({ category: String(val) }))
              }
            />
            <Dropdown
              label="Priority"
              size="sm"
              options={BROADCAST_PRIORITY_OPTIONS}
              value={form.priority}
              disabled={!canManage}
              onChange={(val) =>
                dispatch(
                  patchBroadcastFormAction({
                    priority: val as "normal" | "important" | "urgent",
                  }),
                )
              }
            />
          </div>

          {/* Audience Targeting */}
          <div className="rounded-xl border border-[var(--gy-border)] p-4 space-y-3 bg-[var(--gy-surface-muted,var(--gy-surface))]/30">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-[var(--gy-primary)] shrink-0" />
                <div>
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="block text-xs text-[var(--gy-text)]"
                  >
                    Target All Active Organization Users
                  </Typography>
                  <Typography
                    variant="small"
                    className="block text-[11px] text-[var(--gy-text-secondary)]"
                  >
                    {form.targetAll
                      ? "Every active member in your organization receives this alert."
                      : "Only users holding the selected organization roles below receive this alert."}
                  </Typography>
                </div>
              </div>
              <Toggle
                checked={form.targetAll}
                disabled={!canManage}
                onChange={(e) =>
                  dispatch(
                    patchBroadcastFormAction({ targetAll: e.target.checked }),
                  )
                }
                size="sm"
              />
            </div>

            {!form.targetAll && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {TARGET_ROLE_ITEMS.map((item) => {
                  const selected = form.targetRoles.includes(item.value);
                  return (
                    <Chip
                      key={item.value}
                      size="sm"
                      variant={selected ? "primary" : "neutral"}
                      clickable
                      selected={selected}
                      onClick={() => handleToggleRole(item.value)}
                    >
                      {item.label}
                    </Chip>
                  );
                })}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3 pt-1">
              <Input
                label="Filter Department (Optional)"
                size="sm"
                disabled={!canManage}
                placeholder="e.g. Engineering"
                value={form.department}
                onChange={(e) =>
                  dispatch(
                    patchBroadcastFormAction({ department: e.target.value }),
                  )
                }
              />
              <Input
                label="Action Button Label (Optional)"
                size="sm"
                disabled={!canManage}
                placeholder="e.g. Open Virtual Office"
                value={form.actionLabel}
                onChange={(e) =>
                  dispatch(
                    patchBroadcastFormAction({ actionLabel: e.target.value }),
                  )
                }
              />
              <Input
                label="Action Link URL (Optional)"
                size="sm"
                disabled={!canManage}
                placeholder="e.g. /office or /people"
                value={form.actionUrl}
                onChange={(e) =>
                  dispatch(
                    patchBroadcastFormAction({ actionUrl: e.target.value }),
                  )
                }
              />
            </div>
          </div>

          {/* Live Preview */}
          {(form.title.trim() || form.body.trim()) && (
            <div className="rounded-xl border border-dashed border-[var(--gy-primary)]/35 bg-[var(--gy-primary)]/5 p-3.5 flex items-start gap-3">
              <BellRing className="size-4 text-[var(--gy-primary)] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Typography
                    variant="span"
                    weight="semibold"
                    className="text-xs text-[var(--gy-text)]"
                  >
                    {form.title || "Notification Preview"}
                  </Typography>
                  <Chip
                    size="xs"
                    variant={
                      form.priority === "urgent"
                        ? "danger"
                        : form.priority === "important"
                          ? "warning"
                          : "soft"
                    }
                  >
                    {form.priority.toUpperCase()}
                  </Chip>
                </div>
                <Typography
                  variant="p"
                  className="text-xs text-[var(--gy-text-secondary)]"
                >
                  {form.body}
                </Typography>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--gy-text-subtle)]">
              <Radio className="size-3.5 text-emerald-500" />
              <span>
                Pushes instantly via Socket.IO to Virtual Office &amp; Desktop
                notifications.
              </span>
            </div>

            {canManage && (
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Send className="size-3.5" />}
                isLoading={isLoading}
                disabled={isLoading}
              >
                {form.targetAll
                  ? "Broadcast to All Members"
                  : "Send to Selected Roles"}
              </Button>
            )}
          </div>
        </form>
      </CardBody>
    </Card>
  );
};
