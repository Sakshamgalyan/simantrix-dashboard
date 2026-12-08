export interface ShortcutItem {
  title: string;
  description: string;
  href: string;
}

export const ANALYTICS_SHORTCUTS: ShortcutItem[] = [
  {
    title: "Projects & Sprints",
    description: "Inspect epics, sprint velocity, and Kanban delivery health",
    href: "/organization/projects",
  },
  {
    title: "Spaces & Zones",
    description: "Manage virtual rooms, spatial wings, and 3D campus layouts",
    href: "/organization/spaces",
  },
  {
    title: "Audit Trail",
    description: "Review system activities and admin operations",
    href: "/organization/audit-logs",
  },
];
