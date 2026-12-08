export interface AnalyticsOverview {
  totalMembers: number;
  activeMembers: number;
  suspendedMembers: number;
  /** Pending, unexpired invitations. */
  pendingInvitations: number;
  /** Seat limit of the organization. */
  maxMembers: number;
  seatUtilizationPercent: number;
  featuresEnabledCount: number;
  totalEntitledFeatures: number;
  storageUsedMb: number;
}

export type OrgAnalyticsOverview = AnalyticsOverview;

export interface DailyActivityPoint {
  date: string;
  day: string;
  attendance: number;
  meetings: number;
}

export interface StorageBreakdownItem {
  mediaType: string;
  count: number;
  bytes: number;
}

export interface IssueStatusSummaryItem {
  status: string;
  count: number;
}

export interface OrgActivityAnalytics {
  days: number;
  dailySeries: DailyActivityPoint[];
  storageByType: StorageBreakdownItem[];
  issueSummary: IssueStatusSummaryItem[];
}

export interface UsageDailySeriesPoint {
  date: string;
  day: string;
  attendance: number;
  meetings: number;
  aiTokens: number;
  aiRequests: number;
}

export interface UsageDepartmentAttendance {
  departmentId: string;
  departmentName: string;
  headcount: number;
  presentRecords: number;
  attendanceRatePercent: number;
}

export interface UsageRoomOccupancy {
  roomId: string;
  name: string;
  type: string;
  capacity: number;
  currentUsers: number;
  meetingsCount: number;
}

export interface OrgUsageAnalytics {
  organizationName: string;
  planTier: string;
  days: number;
  filters: {
    departmentId: string | null;
    projectId: string | null;
  };
  activeUsers: {
    dau: number;
    wau: number;
    mau: number;
    totalActiveMembers: number;
  };
  quotas: {
    seats: { used: number; limit: number; percent: number };
    aiTokens: { usedThisMonth: number; limit: number; percent: number };
    rooms: { used: number; limit: number; percent: number };
    spaces: { used: number; limit: number };
    workspaces: { used: number; limit: number };
  };
  dailySeries: UsageDailySeriesPoint[];
  departmentAttendance: UsageDepartmentAttendance[];
  roomOccupancy: UsageRoomOccupancy[];
  projectDelivery: {
    totalIssues: number;
    completedIssues: number;
    overdueIssues: number;
    blockedIssues: number;
    statusBreakdown: Array<{ status: string; count: number }>;
  };
  aiUsage: {
    usedThisMonth: number;
    monthlyLimit: number;
    windowTokens: number;
    windowRequests: number;
    byProviderModel: Array<{
      provider: string;
      model: string;
      requests: number;
      totalTokens: number;
    }>;
  };
  availableFilters: {
    departments: Array<{ id: string; name: string }>;
    projects: Array<{ id: string; key: string; name: string }>;
  };
}

export interface OrgUsageQueryArgs {
  days?: number;
  departmentId?: string;
  projectId?: string;
}

export type { ShortcutItem } from "@/features/analytics/common/constants";
