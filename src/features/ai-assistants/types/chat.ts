export type AiProviderType = "OPENAI" | "ANTHROPIC" | "GEMINI";

export type AiContextScope = "projects" | "hrms" | "spaces" | "analytics";

export interface AiQuotaStats {
  planTier: string;
  monthlyLimit: number;
  usedTokens: number;
  remainingTokens: number;
  requestsThisMonth: number;
}

export interface AiStatusAssistantSummary {
  id: string;
  name: string;
  archetype: string;
  description: string;
  model: string;
  isEnabled: boolean;
  capabilities: string[];
}

export interface AiStatusResponse {
  configured: boolean;
  defaultProvider: AiProviderType | null;
  availableProviders: AiProviderType[];
  providers: Record<
    AiProviderType,
    { configured: boolean; defaultModel: string }
  >;
  quota: AiQuotaStats;
  assistants: AiStatusAssistantSummary[];
}

export interface AiConversationItem {
  id: string;
  title: string;
  assistantId: string | null;
  provider: string;
  model: string;
  totalTokens: number;
  lastMessageAt: string;
}

export interface AiConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  promptTokens: number;
  completionTokens: number;
  contextScopes: string[];
  metadata?: {
    assistantId?: string | null;
    assistantName?: string | null;
    provider?: string;
    model?: string;
    latencyMs?: number;
  };
  createdAt?: string;
}

export interface AiConversationDetailResponse {
  conversation: AiConversationItem;
  messages: AiConversationMessage[];
}

export interface AiChatRequest {
  conversationId?: string;
  assistantId?: string;
  message: string;
  scopes?: AiContextScope[];
  provider?: AiProviderType;
  model?: string;
}

export interface AiChatResponse {
  conversationId: string;
  conversationTitle: string;
  assistantId: string | null;
  assistantName: string;
  provider: AiProviderType;
  model: string;
  reply: string;
  assistantMessage: AiConversationMessage;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    latencyMs: number;
  };
  contextScopes: string[];
  deniedScopes: string[];
  quota: AiQuotaStats;
}

export interface AiUsageResponse {
  quota: AiQuotaStats;
  personalUsage: {
    requests: number;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  modelBreakdown: Array<{
    provider: string;
    model: string;
    requests: number;
    totalTokens: number;
  }>;
}
