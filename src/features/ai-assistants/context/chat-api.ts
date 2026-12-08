import { dashboardApi } from "@/store";
import type {
  AiChatRequest,
  AiChatResponse,
  AiConversationDetailResponse,
  AiConversationItem,
  AiStatusResponse,
  AiUsageResponse,
} from "@/features/ai-assistants/types/chat";

export const aiChatApi = dashboardApi.injectEndpoints({
  endpoints: (builder) => ({
    getAiStatus: builder.query<AiStatusResponse, void>({
      query: () => "/ai/status",
      providesTags: ["AiStatus"],
    }),

    getAiUsage: builder.query<AiUsageResponse, void>({
      query: () => "/ai/usage",
      providesTags: ["AiUsage"],
    }),

    getAiConversations: builder.query<AiConversationItem[], void>({
      query: () => "/ai/conversations",
      providesTags: ["AiConversations"],
    }),

    getAiConversation: builder.query<AiConversationDetailResponse, string>({
      query: (conversationId) =>
        `/ai/conversations/${encodeURIComponent(conversationId)}`,
      providesTags: (_result, _error, conversationId) => [
        { type: "AiConversations", id: conversationId },
      ],
    }),

    sendAiChat: builder.mutation<AiChatResponse, AiChatRequest>({
      query: (body) => ({
        url: "/ai/chat",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, arg) => [
        "AiStatus",
        "AiUsage",
        "AiConversations",
        ...(arg.conversationId
          ? [{ type: "AiConversations" as const, id: arg.conversationId }]
          : []),
      ],
    }),

    deleteAiConversation: builder.mutation<
      { success: boolean; id: string },
      string
    >({
      query: (conversationId) => ({
        url: `/ai/conversations/${encodeURIComponent(conversationId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AiConversations"],
    }),
  }),
});

export const {
  useGetAiStatusQuery,
  useGetAiUsageQuery,
  useGetAiConversationsQuery,
  useGetAiConversationQuery,
  useSendAiChatMutation,
  useDeleteAiConversationMutation,
} = aiChatApi;
