"use client";

import React from "react";
import {
  Banner,
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  Toggle,
  Typography,
  useToast,
} from "@galyan/ui";
import {
  Activity,
  Blocks,
  CheckCircle2,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Webhook,
} from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useIntegrations } from "@/features/integrations/context";
import {
  setActiveConnectionProviderAction,
  setConnectionConfigUrlAction,
  setConnectionSecretTokenAction,
  setNewWebhookSecretAction,
  setSelectedWebhookLogsAction,
  setWebhookNameAction,
  setWebhookTargetUrlAction,
  toggleWebhookEventAction,
} from "@/features/integrations/context/action";
import {
  useCreateOrgWebhookMutation,
  useDeleteOrgWebhookMutation,
  useGetIntegrationConnectionsQuery,
  useGetOrgWebhooksQuery,
  useGetWebhookDeliveryLogsQuery,
  useTestOrgWebhookMutation,
  useUpdateIntegrationConnectionMutation,
  useUpdateOrgWebhookMutation,
} from "@/features/integrations/context/api";

const WEBHOOK_EVENT_OPTIONS = [
  "MEMBER_ADDED",
  "MEMBER_REMOVED",
  "LEAVE_REQUEST_UPDATED",
  "COMPLAINT_CREATED",
  "ATTENDANCE_REGULARIZED",
  "AI_QUOTA_WARNING",
  "WORLD_PUBLISHED",
  "PROJECT_MILESTONE_COMPLETED",
  "PAYMENT_SUCCEEDED",
];

export const WebhooksConnectionsPanel = ({ canEdit }: { canEdit: boolean }) => {
  const { toast } = useToast();
  const { state, dispatch } = useIntegrations();
  const {
    webhookName,
    webhookTargetUrl,
    webhookEvents,
    newWebhookSecret,
    selectedWebhookLogsId,
    activeConnectionProvider,
    connectionWebhookUrl,
    connectionSecretToken,
  } = state;

  const webhooksQuery = useGetOrgWebhooksQuery();
  const connectionsQuery = useGetIntegrationConnectionsQuery();
  const logsQuery = useGetWebhookDeliveryLogsQuery(
    selectedWebhookLogsId ?? "",
    { skip: !selectedWebhookLogsId },
  );

  const [createWebhook, { isLoading: isCreatingWebhook }] =
    useCreateOrgWebhookMutation();
  const [updateWebhook] = useUpdateOrgWebhookMutation();
  const [deleteWebhook] = useDeleteOrgWebhookMutation();
  const [testWebhook, { isLoading: isTesting }] = useTestOrgWebhookMutation();
  const [updateConnection, { isLoading: isSavingConnection }] =
    useUpdateIntegrationConnectionMutation();

  const webhooks = webhooksQuery.data ?? [];
  const connections = connectionsQuery.data ?? [];

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookName.trim() || !webhookTargetUrl.trim()) return;
    try {
      const res = await createWebhook({
        name: webhookName.trim(),
        targetUrl: webhookTargetUrl.trim(),
        events: webhookEvents.length > 0 ? webhookEvents : ["MEMBER_ADDED"],
      }).unwrap();

      dispatch(setWebhookNameAction(""));
      dispatch(setWebhookTargetUrlAction(""));
      dispatch(setNewWebhookSecretAction(res.signingSecret ?? null));
      toast.success("Outbound HMAC webhook subscription created.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to create webhook."));
    }
  };

  const handleTestWebhook = async (webhookId: string) => {
    try {
      const log = await testWebhook(webhookId).unwrap();
      dispatch(setSelectedWebhookLogsAction(webhookId));
      if (log.success) {
        toast.success(
          `Test ping delivered (HTTP ${log.responseStatus ?? 200}, ${log.durationMs ?? 0}ms).`,
        );
      } else {
        toast.error(log.errorMessage || "Webhook test ping failed.");
      }
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to send webhook ping."));
    }
  };

  const handleSaveConnection = async (provider: string, isEnabled: boolean) => {
    try {
      await updateConnection({
        provider,
        body: {
          isEnabled,
          config: connectionWebhookUrl.trim()
            ? { endpoint: connectionWebhookUrl.trim() }
            : undefined,
          secretToken: connectionSecretToken.trim() || undefined,
        },
      }).unwrap();
      dispatch(setActiveConnectionProviderAction(null));
      toast.success(`${provider} integration updated.`);
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to update connection."));
    }
  };

  return (
    <div className="space-y-6">
      {/* Real Outbound HMAC Webhooks */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gy-border)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <Webhook className="size-4.5" />
            </div>
            <div>
              <Typography
                variant="h3"
                weight="bold"
                textColor="var(--gy-text)"
                className="text-base"
              >
                Outbound HMAC Webhooks
              </Typography>
              <Typography
                variant="small"
                textColor="var(--gy-text-secondary)"
                className="text-xs"
              >
                Real-time HTTP event delivery signed with HMAC-SHA256
                (`X-Simantrix-Signature`) &amp; SSRF target guard
              </Typography>
            </div>
          </div>
          <Chip
            size="xs"
            variant="neutral"
            icon={<ShieldCheck className="size-3 text-emerald-500" />}
          >
            {webhooks.filter((w) => w.isActive).length} active
          </Chip>
        </div>

        {webhooksQuery.isError && (
          <Banner
            variant="warning"
            size="sm"
            bannerStyle="subtle"
            title="Webhooks Feature Requires Plan Entitlement"
            description={queryErrorMessage(
              webhooksQuery.error,
              "Enable Developer API & Webhooks in Features or Billing to configure outbound webhooks.",
            )}
          />
        )}

        {newWebhookSecret && (
          <Banner
            variant="success"
            size="sm"
            title="Copy Your Webhook Signing Secret Now"
            description={`Signing secret (shown once): ${newWebhookSecret}`}
            dismissible
            onDismiss={() => dispatch(setNewWebhookSecretAction(null))}
          />
        )}

        {canEdit && !webhooksQuery.isError && (
          <form
            onSubmit={(e) => void handleCreateWebhook(e)}
            className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-4 space-y-3"
          >
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-sm"
            >
              Register New Webhook Endpoint
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Subscription Name"
                placeholder="e.g. Ops Slack Relay"
                value={webhookName}
                onChange={(e) => dispatch(setWebhookNameAction(e.target.value))}
                fullWidth
                size="sm"
              />
              <Input
                label="HTTPS Target URL"
                placeholder="https://hooks.example.com/simantrix"
                type="url"
                value={webhookTargetUrl}
                onChange={(e) =>
                  dispatch(setWebhookTargetUrlAction(e.target.value))
                }
                fullWidth
                size="sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--gy-text-secondary)]">
                Subscribed Events
              </label>
              <div className="flex flex-wrap gap-1.5">
                {WEBHOOK_EVENT_OPTIONS.map((ev) => {
                  const selected = webhookEvents.includes(ev);
                  return (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => dispatch(toggleWebhookEventAction(ev))}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                        selected
                          ? "border-[var(--gy-primary)] bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]"
                          : "border-[var(--gy-border)] text-[var(--gy-text-secondary)]"
                      }`}
                    >
                      {ev}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                size="sm"
                type="submit"
                isLoading={isCreatingWebhook}
                disabled={
                  !webhookName.trim() ||
                  !webhookTargetUrl.trim() ||
                  isCreatingWebhook
                }
                leftIcon={<Plus className="size-3.5" />}
              >
                Add Webhook
              </Button>
            </div>
          </form>
        )}

        {webhooks.length === 0 ? (
          <EmptyState
            variant="glass"
            size="sm"
            icon={<Webhook className="size-6" />}
            title="No outbound webhooks configured"
            description="Register an HTTPS endpoint above to receive cryptographically signed Simantrix workspace events."
          />
        ) : (
          <div className="space-y-2.5">
            {webhooks.map((hook) => (
              <div
                key={hook.id}
                className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-[var(--gy-text)]">
                        {hook.name}
                      </span>
                      <Chip size="xs" variant="neutral" className="font-mono">
                        {hook.secretMask}
                      </Chip>
                      {hook.lastStatusCode && (
                        <Chip
                          size="xs"
                          variant={
                            hook.lastStatusCode >= 200 &&
                            hook.lastStatusCode < 300
                              ? "success"
                              : "danger"
                          }
                        >
                          Last HTTP {hook.lastStatusCode}
                        </Chip>
                      )}
                    </div>
                    <div className="text-xs font-mono text-[var(--gy-text-secondary)] truncate mt-0.5">
                      {hook.targetUrl}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Toggle
                      size="sm"
                      checked={hook.isActive}
                      disabled={!canEdit}
                      onChange={(e) =>
                        void updateWebhook({
                          webhookId: hook.id,
                          body: { isActive: e.target.checked },
                        })
                      }
                      aria-label={`Toggle webhook ${hook.name}`}
                    />
                    <Button
                      variant="secondary"
                      size="xs"
                      disabled={isTesting}
                      leftIcon={<Send className="size-3" />}
                      onClick={() => void handleTestWebhook(hook.id)}
                    >
                      Test Ping
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      leftIcon={<Activity className="size-3" />}
                      onClick={() =>
                        dispatch(
                          setSelectedWebhookLogsAction(
                            selectedWebhookLogsId === hook.id ? null : hook.id,
                          ),
                        )
                      }
                    >
                      Logs ({hook.deliveriesCount ?? 0})
                    </Button>
                    {canEdit && (
                      <Button
                        variant="danger-soft"
                        size="xs"
                        leftIcon={<Trash2 className="size-3" />}
                        onClick={() => void deleteWebhook(hook.id)}
                        aria-label={`Delete webhook ${hook.name}`}
                      />
                    )}
                  </div>
                </div>

                {selectedWebhookLogsId === hook.id && (
                  <div className="border-t border-[var(--gy-border)] pt-2.5 space-y-1.5">
                    <Typography
                      variant="label"
                      textColor="var(--gy-text-secondary)"
                      className="text-[11px] uppercase"
                    >
                      Recent Delivery Logs
                    </Typography>
                    {(logsQuery.data ?? []).length === 0 ? (
                      <Typography
                        variant="small"
                        textColor="var(--gy-text-subtle)"
                        className="text-xs"
                      >
                        No delivery attempts logged yet. Click &quot;Test
                        Ping&quot; to test endpoint delivery.
                      </Typography>
                    ) : (
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {(logsQuery.data ?? []).map((log) => (
                          <div
                            key={log.id}
                            className="flex items-center justify-between gap-2 text-[11px] rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-2.5 py-1.5"
                          >
                            <span className="font-mono text-[var(--gy-text)]">
                              {log.event}
                            </span>
                            <span
                              className={
                                log.success
                                  ? "text-emerald-600 font-medium"
                                  : "text-[var(--gy-danger)] font-medium"
                              }
                            >
                              {log.success
                                ? `OK (HTTP ${log.responseStatus ?? 200})`
                                : log.errorMessage || "Failed"}
                              {log.durationMs !== null
                                ? ` · ${log.durationMs}ms`
                                : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Persisted Integration Connection Profiles */}
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--gy-border)] pb-3.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
            <Blocks className="size-4.5" />
          </div>
          <div>
            <Typography
              variant="h3"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-base"
            >
              External Service Connectors
            </Typography>
            <Typography
              variant="small"
              textColor="var(--gy-text-secondary)"
              className="text-xs"
            >
              Real tenant-scoped connector state persisted in database
              (credentials AES-256-GCM encrypted at rest)
            </Typography>
          </div>
        </div>

        {connectionsQuery.isError ? (
          <Banner
            variant="warning"
            size="sm"
            bannerStyle="subtle"
            title="Enterprise Integrations Module Not Entitled"
            description={queryErrorMessage(
              connectionsQuery.error,
              "Enable Integrations in Organization Features or upgrade your plan to configure external connectors.",
            )}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {connections.map((conn) => {
              const isEditing = activeConnectionProvider === conn.provider;
              return (
                <div
                  key={conn.provider}
                  className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--gy-text)]">
                        {conn.displayName}
                      </span>
                      <Chip
                        size="xs"
                        variant={
                          conn.status === "CONNECTED"
                            ? "success"
                            : conn.status === "CONFIGURED"
                              ? "soft"
                              : "neutral"
                        }
                        icon={
                          conn.status === "CONNECTED" ? (
                            <CheckCircle2 className="size-2.5" />
                          ) : undefined
                        }
                      >
                        {conn.status}
                      </Chip>
                    </div>
                    <Typography
                      variant="small"
                      textColor="var(--gy-text-secondary)"
                      className="text-xs"
                    >
                      {conn.description}
                    </Typography>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 border-t border-[var(--gy-border)] pt-2.5">
                      <Input
                        label="Endpoint / Workspace ID"
                        placeholder="https://... or workspace ID"
                        size="sm"
                        value={connectionWebhookUrl}
                        onChange={(e) =>
                          dispatch(setConnectionConfigUrlAction(e.target.value))
                        }
                        fullWidth
                      />
                      <Input
                        label="Secret Token / Webhook Key (write-only)"
                        placeholder="Encrypted at rest"
                        type="password"
                        size="sm"
                        value={connectionSecretToken}
                        onChange={(e) =>
                          dispatch(
                            setConnectionSecretTokenAction(e.target.value),
                          )
                        }
                        fullWidth
                      />
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            dispatch(setActiveConnectionProviderAction(null))
                          }
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          size="xs"
                          isLoading={isSavingConnection}
                          onClick={() =>
                            void handleSaveConnection(conn.provider, true)
                          }
                        >
                          Save &amp; Connect
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border-t border-[var(--gy-border)] pt-2.5">
                      <span className="text-[11px] text-[var(--gy-text-subtle)]">
                        {conn.hasCredentials
                          ? "Credentials encrypted"
                          : "No credentials saved"}
                      </span>
                      {canEdit && (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            dispatch(
                              setActiveConnectionProviderAction(conn.provider),
                            );
                            dispatch(
                              setConnectionConfigUrlAction(
                                conn.config?.endpoint ?? "",
                              ),
                            );
                          }}
                        >
                          {conn.isEnabled ? "Configure" : "Connect"}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
