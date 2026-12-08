"use client";

import dynamic from "next/dynamic";
import { Banner, Skeleton, Tabs } from "@galyan/ui";
import { Mail, Network, ShieldCheck, Users } from "lucide-react";
import { useUsersContext } from "@/features/users/context";
import { UsersHeader } from "@/features/users/components/users-header";
import { UsersKpis } from "@/features/users/components/users-kpis";
import { UsersTable } from "@/features/users/components/users-table";
import type { UsersHubTab } from "@/features/users/types/state";

const InviteMemberModal = dynamic(
  () =>
    import("@/features/users/components/invite-member-modal").then(
      (m) => m.InviteMemberModal,
    ),
  { ssr: false },
);

const MemberSettingsModal = dynamic(
  () =>
    import("@/features/users/components/member-settings-modal").then(
      (m) => m.MemberSettingsModal,
    ),
  { ssr: false },
);

const RemoveMemberModal = dynamic(
  () =>
    import("@/features/users/components/remove-member-modal").then(
      (m) => m.RemoveMemberModal,
    ),
  { ssr: false },
);

const InvitationsPanel = dynamic(
  () =>
    import("@/features/users/components/invitations-panel").then(
      (m) => m.InvitationsPanel,
    ),
  { ssr: false, loading: () => <Skeleton height="280px" /> },
);

const DepartmentsPanel = dynamic(
  () => import("@/features/departments/page").then((m) => m.DepartmentsPage),
  { ssr: false, loading: () => <Skeleton height="340px" /> },
);

const CustomRolesPanel = dynamic(
  () =>
    import("@/features/users/components/custom-roles-panel").then(
      (m) => m.CustomRolesPanel,
    ),
  { ssr: false, loading: () => <Skeleton height="280px" /> },
);

export const UsersContent = () => {
  const { state, setActiveTab, dismissError } = useUsersContext();
  const { error, activeTab, pendingInvites, customRoles } = state;

  return (
    <div className="space-y-6">
      <UsersHeader />

      {error && (
        <Banner
          variant="danger"
          title="Something went wrong"
          description={error}
          dismissible
          onDismiss={dismissError}
        />
      )}

      <UsersKpis />

      <div className="w-full overflow-x-auto pb-1 sm:pb-0">
        <Tabs
          items={[
            {
              id: "members",
              label: "Team Members",
              icon: <Users className="size-3.5" />,
            },
            {
              id: "invitations",
              label: "Invitations",
              icon: <Mail className="size-3.5" />,
              badge: pendingInvites > 0 ? pendingInvites : undefined,
            },
            {
              id: "departments",
              label: "Departments",
              icon: <Network className="size-3.5" />,
            },
            {
              id: "roles",
              label: "Custom Roles",
              icon: <ShieldCheck className="size-3.5" />,
              badge: `${customRoles.length}/5`,
            },
          ]}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as UsersHubTab)}
          variant="card"
          size="sm"
        />
      </div>

      {activeTab === "members" && <UsersTable />}
      {activeTab === "invitations" && <InvitationsPanel />}
      {activeTab === "departments" && <DepartmentsPanel embedded />}
      {activeTab === "roles" && <CustomRolesPanel />}

      <InviteMemberModal />
      <MemberSettingsModal />
      <RemoveMemberModal />
    </div>
  );
};
