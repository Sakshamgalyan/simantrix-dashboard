"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Skeleton, Tabs, type TabItem } from "@galyan/ui";
import {
  Briefcase,
  CalendarCheck,
  Clock,
  CreditCard,
  Target,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { usePeopleAdmin } from "@/features/people/context";
import { setTabAction } from "@/features/people/context/action";
import {
  useGetHrmsConfigQuery,
  useGetHrmsSummaryQuery,
} from "@/features/people/context/api";
import { PeopleHeader } from "@/features/people/components/people-header";
import { PeopleKpis } from "@/features/people/components/people-kpis";
import { EmployeeTable } from "@/features/people/components/employee-table";
import type { PeopleAdminTab } from "@/features/people/types";

const TabFallback = () => <Skeleton className="h-64 w-full rounded-2xl" />;

const SelfServiceTab = dynamic(
  () =>
    import("@/features/people/components/self-service-tab").then(
      (m) => m.SelfServiceTab,
    ),
  { loading: TabFallback, ssr: false },
);

const ComplaintsTab = dynamic(
  () =>
    import("@/features/people/components/complaints-tab").then(
      (m) => m.ComplaintsTab,
    ),
  { loading: TabFallback, ssr: false },
);

const GovernanceTab = dynamic(
  () =>
    import("@/features/people/components/governance-tab").then(
      (m) => m.GovernanceTab,
    ),
  { loading: TabFallback, ssr: false },
);

const HrPermissionsTab = dynamic(
  () =>
    import("@/features/people/components/hr-permissions-tab").then(
      (m) => m.HrPermissionsTab,
    ),
  { loading: TabFallback, ssr: false },
);

const AttendanceTab = dynamic(
  () =>
    import("@/features/people/components/attendance-tab").then(
      (m) => m.AttendanceTab,
    ),
  { loading: TabFallback, ssr: false },
);

const LeaveTab = dynamic(
  () =>
    import("@/features/people/components/leave-tab").then((m) => m.LeaveTab),
  { loading: TabFallback, ssr: false },
);

const PayrollOverview = dynamic(
  () =>
    import("@/features/people/components/payroll-overview").then(
      (m) => m.PayrollOverview,
    ),
  { loading: TabFallback, ssr: false },
);

const PerformanceTab = dynamic(
  () =>
    import("@/features/people/components/performance-tab").then(
      (m) => m.PerformanceTab,
    ),
  { loading: TabFallback, ssr: false },
);

const RecruitmentOverview = dynamic(
  () =>
    import("@/features/people/components/recruitment-overview").then(
      (m) => m.RecruitmentOverview,
    ),
  { loading: TabFallback, ssr: false },
);

const CreateEmployeeModal = dynamic(
  () =>
    import("@/features/people/components/create-employee-modal").then(
      (m) => m.CreateEmployeeModal,
    ),
  { ssr: false },
);

const SourceCandidateModal = dynamic(
  () =>
    import("@/features/people/components/source-candidate-modal").then(
      (m) => m.SourceCandidateModal,
    ),
  { ssr: false },
);

const CreateOkrModal = dynamic(
  () =>
    import("@/features/people/components/create-okr-modal").then(
      (m) => m.CreateOkrModal,
    ),
  { ssr: false },
);

const LeaveReviewModal = dynamic(
  () =>
    import("@/features/people/components/leave-review-modal").then(
      (m) => m.LeaveReviewModal,
    ),
  { ssr: false },
);

export const PeopleContent: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { user, isOwner, isAdmin, isManagerOrHigher } = useAuth();
  const isOrgAdmin = isOwner || isAdmin;
  const isHr = user?.role === "HR";
  const isStaffMember = !isOrgAdmin && !isHr && !isManagerOrHigher;

  const { data: summary } = useGetHrmsSummaryQuery(undefined, {
    skip: isStaffMember,
  });
  const { data: hrmsConfig } = useGetHrmsConfigQuery();

  const totalHeadcount = summary?.headcount?.total ?? 0;
  const pendingLeaves = summary?.todayAttendance?.pendingLeaveRequests ?? 0;
  const canViewPayroll =
    isOrgAdmin || (isHr && Boolean(hrmsConfig?.hrCanViewPayroll));

  const tabItems: TabItem[] = isStaffMember
    ? [
        {
          id: "self-service",
          label: "My Workspace",
          icon: <Users className="size-3.5" />,
        },
        {
          id: "complaints",
          label: "Complaints",
          icon: <Briefcase className="size-3.5" />,
        },
        {
          id: "governance",
          label: "Policies & Tasks",
          icon: <Target className="size-3.5" />,
        },
      ]
    : [
        {
          id: "self-service",
          label: "My Workspace",
          icon: <Users className="size-3.5" />,
        },
        {
          id: "employees",
          label: "Staff Directory",
          icon: <Users className="size-3.5" />,
          badge: totalHeadcount > 0 ? totalHeadcount : undefined,
        },
        {
          id: "attendance",
          label: "Attendance",
          icon: <Clock className="size-3.5" />,
        },
        {
          id: "leave",
          label: "Leave Requests",
          icon: <CalendarCheck className="size-3.5" />,
          badge: pendingLeaves > 0 ? pendingLeaves : undefined,
        },
        ...(canViewPayroll
          ? [
              {
                id: "payroll" as PeopleAdminTab,
                label: "Payroll",
                icon: <CreditCard className="size-3.5" />,
              },
            ]
          : []),
        {
          id: "complaints",
          label: "Complaints",
          icon: <Briefcase className="size-3.5" />,
        },
        {
          id: "governance",
          label: "Policies & Docs",
          icon: <Target className="size-3.5" />,
        },
        {
          id: "performance",
          label: "Performance & OKRs",
          icon: <Target className="size-3.5" />,
        },
        {
          id: "recruitment",
          label: "ATS & Candidates",
          icon: <Briefcase className="size-3.5" />,
        },
        ...(isOrgAdmin
          ? [
              {
                id: "hr-permissions" as PeopleAdminTab,
                label: "HR Permissions",
                icon: <Briefcase className="size-3.5" />,
              },
            ]
          : []),
      ];

  const effectiveTab: PeopleAdminTab = isStaffMember
    ? state.currentTab === "complaints" || state.currentTab === "governance"
      ? state.currentTab
      : "self-service"
    : state.currentTab === "hr-permissions" && !isOrgAdmin
      ? "employees"
      : state.currentTab === "payroll" && !canViewPayroll
        ? "employees"
        : state.currentTab;

  return (
    <div className="space-y-6">
      {!isStaffMember && <PeopleHeader />}

      {!isStaffMember && <PeopleKpis />}

      <Tabs
        items={tabItems}
        activeTab={effectiveTab}
        onTabChange={(id) => dispatch(setTabAction(id as PeopleAdminTab))}
        variant="button"
        size="sm"
      />

      {effectiveTab === "self-service" && <SelfServiceTab />}
      {effectiveTab === "employees" && <EmployeeTable />}
      {effectiveTab === "attendance" && <AttendanceTab />}
      {effectiveTab === "leave" && <LeaveTab />}
      {effectiveTab === "payroll" && <PayrollOverview />}
      {effectiveTab === "complaints" && <ComplaintsTab />}
      {effectiveTab === "governance" && <GovernanceTab />}
      {effectiveTab === "performance" && <PerformanceTab />}
      {effectiveTab === "recruitment" && <RecruitmentOverview />}
      {effectiveTab === "hr-permissions" && <HrPermissionsTab />}

      {!isStaffMember && (
        <>
          <CreateEmployeeModal />
          <SourceCandidateModal />
          <CreateOkrModal />
          <LeaveReviewModal />
        </>
      )}
    </div>
  );
};
