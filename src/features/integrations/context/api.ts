import { dashboardApi } from "@/store";
import type { PageQueryParams, Paginated } from "@/features/common/pagination";
import type {
  OrgApiKeyRow,
  CreateApiKeyResponse,
  CreateWebhookResponse,
  GitHubOrgIntegrationResponse,
  OrgIntegrationConnectionItem,
  OrgWebhookItem,
  WebhookDeliveryLogItem,
} from "@/features/integrations/types/api";

/** The signed-in organization's API keys and GitHub sync settings. */
export const integrationsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getOrgApiKeys: build.query<Paginated<OrgApiKeyRow>, PageQueryParams>({
      query: (params) => ({ url: "/organizations/current/api-keys", params }),
      providesTags: ["Integrations"],
    }),

    createOrgApiKey: build.mutation<
      CreateApiKeyResponse | null,
      { name: string; permissions: string[] }
    >({
      query: (body) => ({
        url: "/organizations/current/api-keys",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Integrations"],
    }),

    revokeOrgApiKey: build.mutation<void, string>({
      query: (keyId) => ({
        url: `/organizations/current/api-keys/${encodeURIComponent(keyId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Integrations"],
    }),

    getGitHubOrgIntegration: build.query<
      GitHubOrgIntegrationResponse,
      string | void
    >({
      query: (orgId) => ({
        url: "/github/org-integration",
        params: orgId ? { organizationId: orgId } : undefined,
      }),
      providesTags: ["Integrations"],
    }),

    updateGitHubOrgIntegration: build.mutation<
      GitHubOrgIntegrationResponse,
      {
        allowedRepoUrls: string[];
        rotateSecret?: boolean;
        organizationId?: string;
      }
    >({
      query: (body) => ({
        url: "/github/org-integration",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Integrations"],
    }),

    getOrgWebhooks: build.query<OrgWebhookItem[], void>({
      query: () => "/organizations/current/webhooks",
      providesTags: ["Webhooks", "Integrations"],
    }),

    createOrgWebhook: build.mutation<
      CreateWebhookResponse,
      { name: string; targetUrl: string; events: string[] }
    >({
      query: (body) => ({
        url: "/organizations/current/webhooks",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Webhooks", "Integrations"],
    }),

    updateOrgWebhook: build.mutation<
      CreateWebhookResponse,
      {
        webhookId: string;
        body: { isActive?: boolean; rotateSecret?: boolean };
      }
    >({
      query: ({ webhookId, body }) => ({
        url: `/organizations/current/webhooks/${encodeURIComponent(webhookId)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Webhooks", "Integrations"],
    }),

    deleteOrgWebhook: build.mutation<{ success: boolean; id: string }, string>({
      query: (webhookId) => ({
        url: `/organizations/current/webhooks/${encodeURIComponent(webhookId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Webhooks", "Integrations"],
    }),

    getWebhookDeliveryLogs: build.query<WebhookDeliveryLogItem[], string>({
      query: (webhookId) =>
        `/organizations/current/webhooks/${encodeURIComponent(webhookId)}/logs`,
      providesTags: (_res, _err, id) => [{ type: "Webhooks", id }],
    }),

    testOrgWebhook: build.mutation<WebhookDeliveryLogItem, string>({
      query: (webhookId) => ({
        url: `/organizations/current/webhooks/${encodeURIComponent(webhookId)}/test`,
        method: "POST",
      }),
      invalidatesTags: (_res, _err, webhookId) => [
        "Webhooks",
        { type: "Webhooks", id: webhookId },
      ],
    }),

    getIntegrationConnections: build.query<
      OrgIntegrationConnectionItem[],
      void
    >({
      query: () => "/organizations/current/integrations/connections",
      providesTags: ["Integrations"],
    }),

    updateIntegrationConnection: build.mutation<
      OrgIntegrationConnectionItem,
      {
        provider: string;
        body: {
          isEnabled: boolean;
          config?: Record<string, string>;
          secretToken?: string;
        };
      }
    >({
      query: ({ provider, body }) => ({
        url: `/organizations/current/integrations/connections/${encodeURIComponent(provider)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Integrations"],
    }),
  }),
});

export const {
  useGetOrgApiKeysQuery,
  useCreateOrgApiKeyMutation,
  useRevokeOrgApiKeyMutation,
  useGetGitHubOrgIntegrationQuery,
  useUpdateGitHubOrgIntegrationMutation,
  useGetOrgWebhooksQuery,
  useCreateOrgWebhookMutation,
  useUpdateOrgWebhookMutation,
  useDeleteOrgWebhookMutation,
  useGetWebhookDeliveryLogsQuery,
  useTestOrgWebhookMutation,
  useGetIntegrationConnectionsQuery,
  useUpdateIntegrationConnectionMutation,
} = integrationsApi;
