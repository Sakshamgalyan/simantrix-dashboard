"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Chip } from "@galyan/ui";
import { CalendarHeart, RotateCw, UserPlus } from "lucide-react";
import { PageHero } from "@/components/layout/common/hero";
import { usePeopleAdmin } from "@/features/people/context";
import { openModalAction } from "@/features/people/context/action";
import {
  useGetHrmsEmployeesQuery,
  useGetHrmsSummaryQuery,
} from "@/features/people/context/api";

export const PeopleHeader: React.FC = () => {
  const router = useRouter();
  const { state, dispatch } = usePeopleAdmin();
  const {
    data: summary,
    refetch: refetchSummary,
    isFetching: fetchingSummary,
  } = useGetHrmsSummaryQuery();
  const { refetch: refetchEmployees, isFetching: fetchingEmployees } =
    useGetHrmsEmployeesQuery({
      search: state.searchQuery || undefined,
      departmentId: state.departmentFilter || undefined,
      status: state.statusFilter || undefined,
      page: state.page,
      limit: state.limit,
    });

  const isRefreshing = fetchingSummary || fetchingEmployees;

  const handleRefresh = () => {
    void refetchSummary();
    void refetchEmployees();
  };

  const totalHeadcount = summary?.headcount?.total ?? 0;
  const presentToday = summary?.todayAttendance?.present ?? 0;
  const pendingLeaves = summary?.todayAttendance?.pendingLeaveRequests ?? 0;

  return (
    <PageHero
      title="People & Workforce Management"
      description="Enterprise HRMS directory, daily check-in attendance, leave approvals, India-compliant payroll, OKRs, and talent pipeline."
      chips={
        <>
          <Chip variant="soft" size="sm">
            Enterprise HRMS
          </Chip>
          <Chip variant="neutral" size="sm">
            {totalHeadcount} licensed staff
          </Chip>
          <Chip variant="success" size="sm">
            {presentToday} present today
          </Chip>
          {pendingLeaves > 0 && (
            <Chip variant="warning" size="sm">
              {pendingLeaves} pending leaves
            </Chip>
          )}
        </>
      }
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CalendarHeart className="size-3.5" />}
            onClick={() => router.push("/organization/holidays")}
          >
            Holidays &amp; Broadcasts
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              <RotateCw
                className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            }
            disabled={isRefreshing}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<UserPlus className="size-3.5" />}
            onClick={() => dispatch(openModalAction("employee"))}
          >
            Add Employee
          </Button>
        </>
      }
    />
  );
};
