import type { EcosystemTool } from "@/features/integrations/common/constants";

export type { EcosystemTool };

/** One row of `GET /organizations/current/api-keys` (the secret and hash are never listed). */
export interface OrgApiKeyRow {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
}

/** `POST /organizations/current/api-keys`: the raw `secretKey` is only in this response. */
export interface CreateApiKeyResponse {
  apiKey?: { id: string; name: string; keyPrefix: string };
  secretKey?: string;
}

/** Organization GitHub Multi-Repo Integration response */
export interface GitHubOrgIntegrationResponse {
  id: string;
  organizationId: string;
  allowedRepoUrls: string[];
  webhookSecretConfigured?: boolean;
  webhookSecretLast4?: string | null;
  webhookSecret: string;
  isActive: boolean;
  createdAt: string;
}

export interface OrgWebhookItem {
  id: string;
  name: string;
  targetUrl: string;
  secretMask: string;
  events: string[];
  isActive: boolean;
  lastTriggeredAt: string | null;
  lastStatusCode: number | null;
  failureCount: number;
  deliveriesCount?: number;
  createdAt: string;
}

export interface CreateWebhookResponse {
  webhook: OrgWebhookItem;
  signingSecret?: string;
}

export interface WebhookDeliveryLogItem {
  id: string;
  webhookId: string;
  event: string;
  responseStatus: number | null;
  responseBody: string | null;
  durationMs: number | null;
  success: boolean;
  errorMessage: string | null;
  createdAt: string;
}

export interface OrgIntegrationConnectionItem {
  provider: string;
  displayName: string;
  description: string;
  status: "CONNECTED" | "CONFIGURED" | "DISCONNECTED" | "ERROR" | string;
  isEnabled: boolean;
  config: Record<string, string>;
  hasCredentials: boolean;
  lastHealthCheckAt: string | null;
  lastError: string | null;
  updatedAt: string | null;
}
