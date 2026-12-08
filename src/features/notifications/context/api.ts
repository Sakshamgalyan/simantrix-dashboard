import { apiClient } from "@/lib/api-client/apiClient";
import type {
  BackendNotificationDto,
  CreateNotificationDto,
  NotificationItem,
} from "@/features/notifications/types/api";

interface NotificationsResponseData {
  notifications: BackendNotificationDto[];
  unreadCount: number;
}

export const mapBackendNotification = (
  dto: BackendNotificationDto,
): NotificationItem => {
  const category =
    (dto.data?.category as NotificationItem["category"]) || "system";

  return {
    id: dto.id,
    title: dto.title,
    description: dto.body,
    category,
    type: dto.type,
    createdAt: dto.createdAt,
    read: dto.isRead,
    readAt: dto.readAt,
    actionLabel: dto.data?.actionLabel,
    actionUrl: dto.data?.actionUrl,
  };
};

export const fetchNotificationsApi = async (): Promise<{
  notifications: NotificationItem[];
  unreadCount: number;
}> => {
  const data = (await apiClient.get(
    "/notifications",
  )) as NotificationsResponseData;

  const notifications = (data?.notifications || []).map(mapBackendNotification);
  const unreadCount =
    typeof data?.unreadCount === "number"
      ? data.unreadCount
      : notifications.filter((n) => !n.read).length;

  return { notifications, unreadCount };
};

export const markNotificationReadApi = async (id: string): Promise<void> => {
  await apiClient.patch(`/notifications/${id}/read`);
};

export const markAllNotificationsReadApi = async (): Promise<void> => {
  await apiClient.patch("/notifications/read-all");
};

export const deleteNotificationApi = async (id: string): Promise<void> => {
  await apiClient.delete(`/notifications/${id}`);
};

interface BroadcastResponseDto {
  broadcastId: string;
  title: string;
  body: string;
  type: string;
  channel: string;
  recipientCount: number;
  createdAt: string;
  data?: {
    category?: NotificationItem["category"];
    actionLabel?: string;
    actionUrl?: string;
  };
}

export const createNotificationApi = async (
  dto: CreateNotificationDto,
): Promise<NotificationItem> => {
  const notifType =
    dto.type === "HOLIDAY_NOTICE" ? "HOLIDAY_NOTICE" : "ORG_ANNOUNCEMENT";
  const payload = {
    title: dto.title,
    body: dto.body,
    type: notifType,
    channel: "IN_APP",
    category: dto.category || "workspace",
    ...(dto.actionLabel ? { actionLabel: dto.actionLabel } : {}),
    ...(dto.actionUrl ? { actionUrl: dto.actionUrl } : {}),
  };

  const created = (await apiClient.post(
    "/notifications/broadcast",
    payload,
  )) as BroadcastResponseDto;

  return {
    id: created.broadcastId || `broadcast-${Date.now()}`,
    title: created.title || dto.title,
    description: created.body || dto.body,
    category: created.data?.category || dto.category || "workspace",
    type: created.type || notifType,
    createdAt: created.createdAt || new Date().toISOString(),
    read: true,
    actionLabel: created.data?.actionLabel || dto.actionLabel,
    actionUrl: created.data?.actionUrl || dto.actionUrl,
  };
};
