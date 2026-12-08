export const HOLIDAY_YEAR_OPTIONS = [
  { label: "2025 Calendar", value: "2025" },
  { label: "2026 Calendar", value: "2026" },
  { label: "2027 Calendar", value: "2027" },
];

export const BROADCAST_TYPE_OPTIONS = [
  { label: "Organization Announcement", value: "ORG_ANNOUNCEMENT" },
  { label: "Holiday / Schedule Notice", value: "HOLIDAY_NOTICE" },
];

export const BROADCAST_CHANNEL_OPTIONS = [
  { label: "In-App Real-Time (Virtual Office + Dashboard)", value: "IN_APP" },
  { label: "Email Delivery + In-App Alert", value: "EMAIL" },
  { label: "Push Notification + In-App Alert", value: "PUSH" },
];

export const BROADCAST_CATEGORY_OPTIONS = [
  { label: "General Workplace", value: "workspace" },
  { label: "Holiday Schedule", value: "holiday" },
  { label: "Policy & HR", value: "system" },
  { label: "Security & Access", value: "security" },
];

export const BROADCAST_PRIORITY_OPTIONS = [
  { label: "Normal", value: "normal" },
  { label: "Important", value: "important" },
  { label: "Urgent", value: "urgent" },
];

export const TARGET_ROLE_ITEMS: ReadonlyArray<{
  label: string;
  value: string;
}> = [
  { label: "Members", value: "MEMBER" },
  { label: "Managers", value: "MANAGER" },
  { label: "HR", value: "HR" },
  { label: "Admins", value: "ADMIN" },
  { label: "Owners", value: "OWNER" },
];

export const BROADCAST_TEMPLATES: ReadonlyArray<{
  label: string;
  title: string;
  body: string;
  type: "ORG_ANNOUNCEMENT" | "HOLIDAY_NOTICE";
  priority: "normal" | "important" | "urgent";
}> = [
  {
    label: "Office Closed Notice",
    title: "Upcoming Organization Holiday — Virtual Office Attendance Paused",
    body: "Please note the upcoming organization holiday on our shared calendar. Virtual office auto-attendance and 11:59 PM absent marking will be paused for this date.",
    type: "HOLIDAY_NOTICE",
    priority: "important",
  },
  {
    label: "All-Hands Townhall",
    title: "All-Hands Meeting in Digital HQ Townhall Arena",
    body: "Everyone in the organization is invited to join our monthly all-hands huddle inside the Virtual Office Townhall room.",
    type: "ORG_ANNOUNCEMENT",
    priority: "important",
  },
  {
    label: "Policy Reminder",
    title: "Daily Virtual Office Check-In & 11:59 PM Reset Reminder",
    body: "Remember to enter the virtual office on configured working days to record attendance. Open sessions close automatically at 11:59 PM each night.",
    type: "ORG_ANNOUNCEMENT",
    priority: "normal",
  },
];
