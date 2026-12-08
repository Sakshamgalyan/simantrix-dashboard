export interface HolidayLocation {
  id: string;
  name: string;
  city?: string | null;
  country?: string | null;
  isHeadquarters: boolean;
}

export interface OrganizationHoliday {
  id: string;
  organizationId: string;
  locationId?: string | null;
  name: string;
  date: string;
  isOptional: boolean;
  description?: string | null;
  createdAt: string;
  location?: {
    id: string;
    name: string;
    city?: string | null;
    isHeadquarters: boolean;
  } | null;
}

export interface CreateHolidayRequest {
  name: string;
  date: string;
  locationId?: string;
  isOptional?: boolean;
  description?: string;
  notifyOrganization?: boolean;
}

export interface UpdateHolidayRequest {
  id: string;
  name?: string;
  date?: string;
  locationId?: string | null;
  isOptional?: boolean;
  description?: string | null;
}

export interface BulkPresetHolidaysRequest {
  holidays: Array<{
    name: string;
    date: string;
    isOptional?: boolean;
    description?: string;
  }>;
  notifyOrganization?: boolean;
}

export interface BulkPresetHolidaysResult {
  createdCount: number;
  skippedCount: number;
  holidays: OrganizationHoliday[];
}

export interface BroadcastNotificationRequest {
  title: string;
  body: string;
  type?: "ORG_ANNOUNCEMENT" | "HOLIDAY_NOTICE";
  channel?: "IN_APP" | "EMAIL" | "PUSH";
  targetRoles?: string[];
  department?: string;
  category?: string;
  priority?: "normal" | "important" | "urgent";
  actionLabel?: string;
  actionUrl?: string;
}

export interface OrganizationBroadcastRecord {
  broadcastId: string;
  title: string;
  body: string;
  type: string;
  channel: string;
  recipientCount: number;
  readCount?: number;
  createdAt: string;
  data?: {
    category?: string;
    priority?: "normal" | "important" | "urgent";
    senderName?: string;
    targetRoles?: string[];
    department?: string;
    actionLabel?: string;
    actionUrl?: string;
  };
}
