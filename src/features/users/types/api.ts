import type { DropdownOption } from "@galyan/ui";
import type { OrgRole } from "@/types/dashboard";

/** One row of `GET /organizations/current/members` (only the fields the console shows). */
export interface TeamMemberRecord {
  /** Membership id (used by the role / status / remove actions). */
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: OrgRole;
  department: string | null;
  status: string;
  customRoleId?: string | null;
  customRoleName?: string | null;
  customRoleSlot?: number | null;
  joinedAt: string;
}

export interface OrgInvitationRecord {
  id: string;
  email: string;
  role: OrgRole;
  department: string | null;
  status: "PENDING" | "ACCEPTED" | "REVOKED" | "EXPIRED";
  expiresAt: string;
  createdAt: string;
}

export interface OrgCustomRoleRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  slotNumber: number;
  permissions: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
  };
}

export interface CreateCustomRoleRequest {
  name: string;
  description?: string;
  slotNumber: number;
  permissions: string[];
  isDefault?: boolean;
}

export interface UpdateCustomRoleRequest {
  name?: string;
  description?: string;
  permissions?: string[];
  isDefault?: boolean;
}

export const WORKSPACE_PERMISSION_GROUPS = [
  {
    group: "Offices & Spaces",
    permissions: [
      { key: "workspace:read", label: "Enter virtual office" },
      { key: "room:create", label: "Create & configure rooms" },
      { key: "room:lock", label: "Lock private rooms" },
    ],
  },
  {
    group: "Meetings & Spatial Audio",
    permissions: [
      { key: "meetings:host", label: "Host video meetings" },
      { key: "meetings:record", label: "Record & archive sessions" },
      { key: "ai:assist", label: "Trigger AI meeting scribes" },
    ],
  },
  {
    group: "Projects & Delivery",
    permissions: [
      { key: "projects:read", label: "View boards & issues" },
      { key: "projects:write", label: "Create & transition issues" },
      { key: "sprints:manage", label: "Start & complete sprints" },
    ],
  },
  {
    group: "Administration & HRMS",
    permissions: [
      { key: "members:invite", label: "Invite teammates" },
      { key: "hrms:view", label: "View HRMS attendance & leave" },
    ],
  },
] as const;

export interface InviteMemberRequest {
  email: string;
  role: OrgRole;
  department: string;
}

export interface InviteMemberResponse {
  inviteUrl?: string;
}

export interface AddMemberRequest {
  email: string;
  fullName: string;
  password?: string;
  role: OrgRole;
  department: string;
}

export interface AddMemberResponse {
  member: TeamMemberRecord;
  temporaryPassword?: string;
}

export const ROLE_OPTIONS: DropdownOption[] = [
  { value: "ADMIN", label: "Admin" },
  { value: "MANAGER", label: "Manager" },
  { value: "HR", label: "HR" },
  { value: "MEMBER", label: "Member" },
  { value: "VIEWER", label: "Viewer" },
];

export const ROLE_FILTER_OPTIONS: DropdownOption[] = [
  { value: "ALL", label: "All roles" },
  { value: "OWNER", label: "Owner" },
  { value: "ADMIN", label: "Admin" },
  { value: "MANAGER", label: "Manager" },
  { value: "HR", label: "HR" },
  { value: "MEMBER", label: "Member" },
  { value: "VIEWER", label: "Viewer" },
];

export const STATUS_FILTER_OPTIONS: DropdownOption[] = [
  { value: "ALL", label: "All statuses" },
  { value: "ACTIVE", label: "Active only" },
  { value: "SUSPENDED", label: "Suspended only" },
];

export const INVITE_ROLE_OPTIONS: DropdownOption[] = [
  { value: "MEMBER", label: "Member" },
  { value: "MANAGER", label: "Manager" },
  { value: "HR", label: "HR" },
  { value: "ADMIN", label: "Admin" },
  { value: "VIEWER", label: "Viewer" },
];

export const DEPARTMENT_OPTIONS: DropdownOption[] = [
  { value: "Engineering", label: "Engineering" },
  { value: "Product", label: "Product" },
  { value: "Design", label: "Design" },
  { value: "Sales", label: "Sales" },
  { value: "Operations", label: "Operations" },
];
