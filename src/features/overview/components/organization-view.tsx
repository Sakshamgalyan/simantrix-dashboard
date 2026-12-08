"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth";
import { useRealtime } from "@/features/realtime";
import { pageParams } from "@/features/common/pagination";
import { useDebounce } from "@/hooks/use-debounce";
import { useGetOrgMembersQuery } from "@/features/users/context/api";
import type { TeamMemberRecord } from "@/features/users/types/api";
import {
  useGetOrgActivityAnalyticsQuery,
  useGetOrgAnalyticsOverviewQuery,
} from "@/features/analytics/context/api";
import { useGetOrgDepartmentsQuery } from "@/features/departments/context/api";
import { useGetOrgRoomsQuery } from "@/features/spaces/context/api";
import { useOverview } from "@/features/overview/context";
import {
  setPage,
  setSearchTerm,
  setSelectedMember,
} from "@/features/overview/context/action";
import { DEPARTMENT_CHART_COLORS } from "@/features/overview/common/constants";
import type { TeamMember } from "@/features/overview/types";
import { OrganizationKpis } from "@/features/overview/components/organization-kpis";
import { OrganizationCollaborationCharts } from "@/features/overview/components/organization-collaboration-charts";
import { OrganizationDepartmentOffice } from "@/features/overview/components/organization-department-office";
import { OrganizationMembersTable } from "@/features/overview/components/organization-members-table";
import { MemberDetailModal } from "@/features/overview/components/member-detail-modal";

const toTeamMember = (member: TeamMemberRecord): TeamMember => ({
  id: member.id,
  userId: member.userId,
  fullName: member.fullName || "Team Member",
  email: member.email,
  role: member.role || "MEMBER",
  department: member.department || undefined,
  status: (member.status as TeamMember["status"]) || "ACTIVE",
  presenceStatus: "OFFLINE",
});

export const OrganizationView: React.FC = () => {
  const router = useRouter();
  const { user, isOwner, isAdmin } = useAuth();
  const { presenceMap, onlineUserIds } = useRealtime();
  const { state, dispatch } = useOverview();
  const { searchTerm, page, selectedMember } = state;

  const debouncedSearch = useDebounce(searchTerm, 300);

  const membersQueryArgs = useMemo(
    () => pageParams(page, { search: debouncedSearch }),
    [page, debouncedSearch],
  );

  const analyticsQuery = useGetOrgAnalyticsOverviewQuery(undefined, {
    skip: !user,
  });
  const activityQuery = useGetOrgActivityAnalyticsQuery(7, { skip: !user });
  const departmentsQuery = useGetOrgDepartmentsQuery(undefined, {
    skip: !user,
  });
  const roomsQuery = useGetOrgRoomsQuery(undefined, { skip: !user });
  const membersQuery = useGetOrgMembersQuery(membersQueryArgs, {
    skip: !user,
  });

  const analytics = analyticsQuery.data;
  const totalMembers = analytics?.totalMembers ?? 0;
  const activeMembers = analytics?.activeMembers ?? 0;
  const membersData = membersQuery.data;
  const members = useMemo<TeamMember[]>(
    () => (membersData?.data ?? []).map(toTeamMember),
    [membersData],
  );
  const loading = membersQuery.isLoading;
  const canInvite = isOwner || isAdmin;

  const departmentChartData = useMemo(() => {
    const depts = departmentsQuery.data ?? [];
    return depts.slice(0, 6).map((dept, index) => ({
      label: dept.name,
      value: dept.memberCount,
      color: DEPARTMENT_CHART_COLORS[index % DEPARTMENT_CHART_COLORS.length],
    }));
  }, [departmentsQuery.data]);

  const enhancedMembers = useMemo(() => {
    return members.map((member) => {
      const live = presenceMap[member.userId];
      if (live) {
        return {
          ...member,
          presenceStatus: live.status,
          lastActive: "Active now",
        };
      }
      if (onlineUserIds.includes(member.userId)) {
        return {
          ...member,
          presenceStatus: "ONLINE" as const,
          lastActive: "Active now",
        };
      }
      return member;
    });
  }, [members, presenceMap, onlineUserIds]);

  const presenceBreakdown = useMemo(() => {
    let onlineCount = 0;
    let inMeetingCount = 0;
    let awayCount = 0;
    const seen = new Set<string>();

    Object.values(presenceMap).forEach((presence) => {
      seen.add(presence.userId);
      switch (presence.status) {
        case "ONLINE":
          onlineCount++;
          break;
        case "IN_MEETING":
        case "BUSY":
          inMeetingCount++;
          break;
        case "AWAY":
          awayCount++;
          break;
      }
    });
    onlineUserIds.forEach((id) => {
      if (!seen.has(id)) onlineCount++;
    });

    const offlineCount = Math.max(
      totalMembers - onlineCount - inMeetingCount - awayCount,
      0,
    );

    return [
      {
        name: "Online now",
        value: onlineCount,
        color: "var(--gy-success)",
        dot: "bg-[var(--gy-success)]",
      },
      {
        name: "In meeting",
        value: inMeetingCount,
        color: "var(--gy-primary)",
        dot: "bg-[var(--gy-primary)]",
      },
      {
        name: "Away",
        value: awayCount,
        color: "var(--gy-warning)",
        dot: "bg-[var(--gy-warning)]",
      },
      {
        name: "Offline",
        value: offlineCount,
        color: "var(--gy-text-subtle)",
        dot: "bg-[var(--gy-text-subtle)]",
      },
    ];
  }, [presenceMap, onlineUserIds, totalMembers]);

  return (
    <div className="space-y-4 sm:space-y-5 w-full">
      <OrganizationKpis
        analytics={analytics}
        onlineCount={onlineUserIds.length}
        loading={analyticsQuery.isLoading}
      />

      <OrganizationCollaborationCharts
        weeklyAttendanceData={activityQuery.data?.dailySeries ?? []}
        presenceBreakdown={presenceBreakdown}
        loading={activityQuery.isLoading}
        rangeLabel="Last 7 days"
      />

      <OrganizationDepartmentOffice
        departmentData={departmentChartData}
        rooms={roomsQuery.data ?? []}
        activeMembers={activeMembers}
        onlineCount={onlineUserIds.length}
        departmentLoading={departmentsQuery.isLoading}
        roomsLoading={roomsQuery.isLoading}
      />

      <OrganizationMembersTable
        members={enhancedMembers}
        loading={loading}
        searchTerm={searchTerm}
        meta={membersData?.meta}
        canInvite={canInvite}
        onSearchChange={(val) => dispatch(setSearchTerm(val))}
        onPageChange={(nextPage) => dispatch(setPage(nextPage))}
        onSelectMember={(member) => dispatch(setSelectedMember(member))}
      />

      <MemberDetailModal
        member={selectedMember}
        canInvite={canInvite}
        onClose={() => dispatch(setSelectedMember(null))}
        onManage={() => router.push("/organization/users")}
      />
    </div>
  );
};
