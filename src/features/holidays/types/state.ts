import type {
  OrganizationHoliday,
  OrganizationBroadcastRecord,
} from "@/features/holidays/types/api";

export type HolidaysTab = "holidays" | "broadcasts";

export type HolidayFilterType = "all" | "mandatory" | "optional";

export interface HolidayFormState {
  id?: string;
  name: string;
  date: string;
  locationId: string;
  isOptional: boolean;
  description: string;
  notifyOrganization: boolean;
}

export interface BroadcastFormState {
  title: string;
  body: string;
  type: "ORG_ANNOUNCEMENT" | "HOLIDAY_NOTICE";
  channel: "IN_APP" | "EMAIL" | "PUSH";
  category: string;
  priority: "normal" | "important" | "urgent";
  targetAll: boolean;
  targetRoles: string[];
  department: string;
  actionLabel: string;
  actionUrl: string;
}

export interface HolidaysState {
  activeTab: HolidaysTab;
  selectedYear: number;
  filterType: HolidayFilterType;
  searchQuery: string;
  isHolidayModalOpen: boolean;
  holidayForm: HolidayFormState;
  deleteTarget: OrganizationHoliday | null;
  broadcastForm: BroadcastFormState;
  lastBroadcastResult: OrganizationBroadcastRecord | null;
  formError: string | null;
}
