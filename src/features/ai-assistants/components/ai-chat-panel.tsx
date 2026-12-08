"use client";

import React, { useCallback, useMemo } from "react";
import {
  Banner,
  Button,
  Card,
  Chip,
  EmptyState,
  ProgressBar,
  Skeleton,
  Typography,
  useToast,
} from "@galyan/ui";
import {
  Bot,
  Cpu,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { queryErrorMessage } from "@/store";
import { useAiAssistants } from "@/features/ai-assistants/context";
import {
  setChatErrorAction,
  setDraftPromptAction,
  setPendingUserPromptAction,
  setSelectedAssistantAction,
  setSelectedConversationAction,
  setSelectedProviderAction,
  toggleContextScopeAction,
} from "@/features/ai-assistants/context/action";
import {
  useDeleteAiConversationMutation,
  useGetAiConversationQuery,
  useGetAiConversationsQuery,
  useGetAiStatusQuery,
  useSendAiChatMutation,
} from "@/features/ai-assistants/context/chat-api";
import type {
  AiContextScope,
  AiProviderType,
} from "@/features/ai-assistants/types/chat";

const CONTEXT_SCOPE_OPTIONS: Array<{
  key: AiContextScope;
  label: string;
  requiresAnalyticsRole?: boolean;
}> = [
  { key: "projects", label: "Projects" },
  { key: "hrms", label: "HRMS" },
  { key: "spaces", label: "Spaces & Meetings" },
  { key: "analytics", label: "Org Analytics", requiresAnalyticsRole: true },
];

const SUGGESTED_PROMPTS = [
  "Summarize my active tasks, blockers, and upcoming holidays.",
  "Which rooms or meetings are happening over the next 24 hours?",
  "Give me a snapshot of my attendance and leave balances.",
];

export const AiChatPanel = () => {
  const { user, isOwner, isAdmin, isManagerOrHigher } = useAuth();
  const { toast } = useToast();
  const { state, dispatch } = useAiAssistants();
  const {
    selectedConversationId,
    selectedAssistantId,
    selectedProvider,
    selectedScopes,
    draftPrompt,
    pendingUserPrompt,
    chatError,
  } = state;

  const canUseAnalyticsScope =
    isOwner ||
    isAdmin ||
    isManagerOrHigher ||
    user?.platformRole === "SUPERADMIN";

  const statusQuery = useGetAiStatusQuery();
  const conversationsQuery = useGetAiConversationsQuery();
  const detailQuery = useGetAiConversationQuery(selectedConversationId ?? "", {
    skip: !selectedConversationId,
  });
  const [sendChat, { isLoading: isSending }] = useSendAiChatMutation();
  const [deleteConversation] = useDeleteAiConversationMutation();

  const status = statusQuery.data;
  const conversations = useMemo(
    () => conversationsQuery.data ?? [],
    [conversationsQuery.data],
  );
  const enabledAssistants = useMemo(
    () => (status?.assistants ?? []).filter((a) => a.isEnabled),
    [status?.assistants],
  );

  const activeAssistantId =
    selectedAssistantId &&
    enabledAssistants.some((a) => a.id === selectedAssistantId)
      ? selectedAssistantId
      : (enabledAssistants[0]?.id ?? "");

  const messages = useMemo(
    () => detailQuery.data?.messages ?? [],
    [detailQuery.data?.messages],
  );

  const quotaUsedPercent = status?.quota?.monthlyLimit
    ? Math.min(
        100,
        Math.round((status.quota.usedTokens / status.quota.monthlyLimit) * 100),
      )
    : 0;

  const handleSend = useCallback(
    async (overridePrompt?: string) => {
      const promptText = (overridePrompt ?? draftPrompt).trim();
      if (!promptText || isSending) return;

      dispatch(setChatErrorAction(null));
      dispatch(setPendingUserPromptAction(promptText));
      if (!overridePrompt) {
        dispatch(setDraftPromptAction(""));
      }

      const scopesToSend = selectedScopes.filter(
        (s) => s !== "analytics" || canUseAnalyticsScope,
      );

      try {
        const res = await sendChat({
          conversationId: selectedConversationId ?? undefined,
          assistantId: activeAssistantId || undefined,
          provider: (selectedProvider || undefined) as
            AiProviderType | undefined,
          scopes: scopesToSend.length > 0 ? scopesToSend : undefined,
          message: promptText,
        }).unwrap();

        dispatch(setPendingUserPromptAction(null));
        dispatch(setSelectedConversationAction(res.conversationId));
      } catch (err) {
        const msg = queryErrorMessage(err, "Unable to complete AI request.");
        dispatch(setPendingUserPromptAction(null));
        if (!overridePrompt) {
          dispatch(setDraftPromptAction(promptText));
        }
        dispatch(setChatErrorAction(msg));
        toast.error(msg);
      }
    },
    [
      draftPrompt,
      isSending,
      dispatch,
      selectedScopes,
      canUseAnalyticsScope,
      sendChat,
      selectedConversationId,
      activeAssistantId,
      selectedProvider,
      toast,
    ],
  );

  const handleDeleteThread = useCallback(
    async (id: string) => {
      try {
        await deleteConversation(id).unwrap();
        if (selectedConversationId === id) {
          dispatch(setSelectedConversationAction(null));
        }
        toast.success("Conversation deleted.");
      } catch (err) {
        toast.error(queryErrorMessage(err, "Failed to delete conversation."));
      }
    },
    [deleteConversation, selectedConversationId, dispatch, toast],
  );

  if (statusQuery.isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Skeleton height="420px" className="lg:col-span-4 rounded-xl" />
        <Skeleton height="420px" className="lg:col-span-8 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {status && !status.configured && (
        <Banner
          variant="warning"
          size="sm"
          bannerStyle="subtle"
          title="AI Provider API Key Not Configured"
          description="No live AI provider key (OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY) is configured on the server. Ask a Platform Superadmin to add a provider key in Platform Settings or environment configuration."
        />
      )}

      {chatError && (
        <Banner
          variant="danger"
          size="sm"
          bannerStyle="subtle"
          title="AI Inference Error"
          description={chatError}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sidebar: Config, Quota, and Conversation Threads */}
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="lg:col-span-4 border border-[var(--gy-border)] bg-[var(--gy-surface)] flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
            >
              Workspace AI Threads
            </Typography>
            <Button
              variant="primary"
              size="xs"
              leftIcon={<Plus className="size-3.5" />}
              onClick={() => dispatch(setSelectedConversationAction(null))}
            >
              New Chat
            </Button>
          </div>

          {/* Monthly Quota Box */}
          {status?.quota && (
            <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <Typography
                  variant="small"
                  weight="medium"
                  textColor="var(--gy-text)"
                >
                  Monthly Token Quota
                </Typography>
                <Typography
                  variant="small"
                  textColor="var(--gy-text-secondary)"
                >
                  {status.quota.usedTokens.toLocaleString()} /{" "}
                  {status.quota.monthlyLimit.toLocaleString()}
                </Typography>
              </div>
              <ProgressBar
                progress={quotaUsedPercent}
                variant="primary"
                size="sm"
                showLabel={false}
              />
              <div className="flex flex-wrap gap-1.5">
                {status.availableProviders.length > 0 ? (
                  status.availableProviders.map((prov) => (
                    <Chip
                      key={prov}
                      size="xs"
                      variant="success"
                      icon={<Cpu className="size-2.5" />}
                    >
                      {prov} Ready
                    </Chip>
                  ))
                ) : (
                  <Chip size="xs" variant="warning">
                    No Provider Configured
                  </Chip>
                )}
              </div>
            </div>
          )}

          {/* Assistant & Provider Controls */}
          <div className="space-y-2.5">
            <div>
              <Typography
                variant="label"
                textColor="var(--gy-text-secondary)"
                className="text-xs block mb-1"
              >
                Assistant Persona
              </Typography>
              <select
                value={activeAssistantId}
                onChange={(e) =>
                  dispatch(setSelectedAssistantAction(e.target.value))
                }
                className="w-full rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-2.5 py-1.5 text-xs text-[var(--gy-text)]"
              >
                {enabledAssistants.length === 0 ? (
                  <option value="">No enabled assistants</option>
                ) : (
                  enabledAssistants.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.model})
                    </option>
                  ))
                )}
              </select>
            </div>

            {status && status.availableProviders.length > 1 && (
              <div>
                <Typography
                  variant="label"
                  textColor="var(--gy-text-secondary)"
                  className="text-xs block mb-1"
                >
                  Provider Routing
                </Typography>
                <select
                  value={selectedProvider}
                  onChange={(e) =>
                    dispatch(
                      setSelectedProviderAction(
                        e.target.value as AiProviderType | "",
                      ),
                    )
                  }
                  className="w-full rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-2.5 py-1.5 text-xs text-[var(--gy-text)]"
                >
                  <option value="">Auto (match assistant model)</option>
                  {status.availableProviders.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <Typography
                variant="label"
                textColor="var(--gy-text-secondary)"
                className="text-xs block mb-1.5"
              >
                Live RBAC Data Context
              </Typography>
              <div className="flex flex-wrap gap-1.5">
                {CONTEXT_SCOPE_OPTIONS.filter(
                  (opt) => !opt.requiresAnalyticsRole || canUseAnalyticsScope,
                ).map((opt) => {
                  const active = selectedScopes.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        dispatch(toggleContextScopeAction(opt.key))
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                        active
                          ? "border-[var(--gy-primary)] bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]"
                          : "border-[var(--gy-border)] bg-[var(--gy-surface)] text-[var(--gy-text-secondary)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Saved Conversation Threads */}
          <div className="space-y-1.5 border-t border-[var(--gy-border)] pt-3 max-h-64 overflow-y-auto">
            <Typography
              variant="label"
              textColor="var(--gy-text-secondary)"
              className="text-xs block mb-1"
            >
              Recent Conversations ({conversations.length})
            </Typography>
            {conversations.length === 0 ? (
              <Typography
                variant="small"
                textColor="var(--gy-text-subtle)"
                className="text-xs"
              >
                No previous AI threads yet.
              </Typography>
            ) : (
              conversations.map((conv) => {
                const isSelected = conv.id === selectedConversationId;
                return (
                  <div
                    key={conv.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                      isSelected
                        ? "border-[var(--gy-primary)] bg-[var(--gy-primary)]/5"
                        : "border-[var(--gy-border)] hover:bg-[var(--gy-surface-hover)]"
                    }`}
                  >
                    <button
                      type="button"
                      className="flex-1 text-left truncate"
                      onClick={() =>
                        dispatch(setSelectedConversationAction(conv.id))
                      }
                    >
                      <span className="font-medium text-[var(--gy-text)] block truncate">
                        {conv.title}
                      </span>
                      <span className="text-[11px] text-[var(--gy-text-subtle)]">
                        {conv.provider} • {conv.totalTokens} tokens
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteThread(conv.id)}
                      aria-label={`Delete conversation ${conv.title}`}
                      className="text-[var(--gy-text-subtle)] hover:text-[var(--gy-danger)] p-1"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Main Chat Transcript & Prompt Composer */}
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="lg:col-span-8 border border-[var(--gy-border)] bg-[var(--gy-surface)] flex flex-col justify-between min-h-[500px]"
        >
          <div className="flex items-center justify-between border-b border-[var(--gy-border)] pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Bot className="size-4 text-[var(--gy-primary)]" />
              <Typography
                variant="h4"
                weight="semibold"
                textColor="var(--gy-text)"
              >
                {detailQuery.data?.conversation.title ??
                  "New Workspace AI Session"}
              </Typography>
            </div>
            <Chip
              size="xs"
              variant="neutral"
              icon={<ShieldCheck className="size-3 text-emerald-500" />}
            >
              RBAC Scoped ({selectedScopes.length})
            </Chip>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[380px]">
            {messages.length === 0 && !pendingUserPrompt ? (
              <EmptyState
                variant="glass"
                size="sm"
                title="Ask Simantrix AI about your live workplace"
                description="Responses are grounded strictly in real tenant data filtered to your role permissions."
                icon={<Sparkles className="size-6" />}
              />
            ) : (
              <>
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                          isUser
                            ? "bg-[var(--gy-primary)] text-[var(--gy-primary-fg)]"
                            : "border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] text-[var(--gy-text)]"
                        }`}
                      >
                        {msg.content}
                      </div>
                      {!isUser && msg.metadata?.model && (
                        <Typography
                          variant="small"
                          textColor="var(--gy-text-subtle)"
                          className="text-[11px] mt-1 px-1"
                        >
                          {msg.metadata.assistantName ?? "AI"} (
                          {msg.metadata.provider}/{msg.metadata.model}) •{" "}
                          {msg.promptTokens + msg.completionTokens} tokens
                          {msg.metadata.latencyMs
                            ? ` • ${msg.metadata.latencyMs}ms`
                            : ""}
                        </Typography>
                      )}
                    </div>
                  );
                })}

                {pendingUserPrompt && (
                  <>
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm bg-[var(--gy-primary)] text-[var(--gy-primary-fg)]">
                        {pendingUserPrompt}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[var(--gy-text-secondary)]">
                      <MessageSquare className="size-3.5 animate-pulse" />
                      Generating response from live workspace context...
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {messages.length === 0 &&
            !pendingUserPrompt &&
            status?.configured && (
              <div className="flex flex-wrap gap-1.5 my-3">
                {SUGGESTED_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={isSending}
                    onClick={() => void handleSend(sample)}
                    className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-2.5 py-1.5 text-[11px] text-[var(--gy-text-secondary)] hover:border-[var(--gy-primary)] hover:text-[var(--gy-text)] text-left"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}

          <div className="mt-3 pt-3 border-t border-[var(--gy-border)] flex items-end gap-2">
            <textarea
              rows={2}
              value={draftPrompt}
              disabled={!status?.configured || isSending}
              onChange={(e) => dispatch(setDraftPromptAction(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                status?.configured
                  ? "Ask a question about projects, HRMS attendance/leaves, rooms, or workspace ops..."
                  : "Configure an AI provider key in Platform Settings to enable live chat..."
              }
              className="flex-1 resize-none rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs sm:text-sm text-[var(--gy-text)] focus:outline-none focus:ring-2 focus:ring-[var(--gy-primary)]/40"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={!status?.configured || isSending || !draftPrompt.trim()}
              onClick={() => void handleSend()}
              leftIcon={<Send className="size-3.5" />}
            >
              {isSending ? "Sending..." : "Send"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
