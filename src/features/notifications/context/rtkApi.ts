import { dashboardApi } from "@/store";
import { mapBackendNotification } from "@/features/notifications/context/api";
import type {
  BackendNotificationDto,
  NotificationItem,
} from "@/features/notifications/types/api";

interface NotificationsApiPayload {
  notifications?: BackendNotificationDto[];
  unreadCount?: number;
}

export interface HeaderNotificationsResult {
  notifications: NotificationItem[];
  unreadCount: number;
}

export const notificationsRtkApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getHeaderNotifications: build.query<HeaderNotificationsResult, void>({
      query: () => ({
        url: "/notifications",
        params: { limit: 8 },
      }),
      transformResponse: (
        res: NotificationsApiPayload | null,
      ): HeaderNotificationsResult => {
        const notifications = (res?.notifications ?? []).map(
          mapBackendNotification,
        );
        const unreadCount =
          typeof res?.unreadCount === "number"
            ? res.unreadCount
            : notifications.filter((item) => !item.read).length;
        return { notifications, unreadCount };
      },
      providesTags: ["Notifications"],
    }),

    markHeaderNotificationRead: build.mutation<void, string>({
      query: (id) => ({
        url: `/notifications/${encodeURIComponent(id)}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),

    markAllHeaderNotificationsRead: build.mutation<void, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
  }),
});

export const {
  useGetHeaderNotificationsQuery,
  useMarkHeaderNotificationReadMutation,
  useMarkAllHeaderNotificationsReadMutation,
} = notificationsRtkApi;
