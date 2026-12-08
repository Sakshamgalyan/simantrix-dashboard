"use client";

import React from "react";
import { Chip, Skeleton } from "@galyan/ui";
import { CalendarCheck, Clock, TrendingUp, Users } from "lucide-react";
import { KpiCard } from "@/components/layout/common/kpi-card";
import { useGetHrmsSummaryQuery } from "@/features/people/context/api";

export const PeopleKpis: React.FC = () => {
  const { data: summary, isLoading } = useGetHrmsSummaryQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const totalHeadcount = summary?.headcount?.total ?? 0;
  const activeCount = summary?.headcount?.active ?? totalHeadcount;
  const probationCount = summary?.headcount?.probation ?? 0;
  const presentToday = summary?.todayAttendance?.present ?? 0;
  const attendanceRate = summary?.todayAttendance?.attendanceRate ?? 0;
  const pendingLeaves = summary?.todayAttendance?.pendingLeaveRequests ?? 0;
  const retentionRate = summary?.headcount?.retentionRate ?? 100;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <KpiCard
        label="Total Headcount"
        icon={<Users />}
        value={totalHeadcount}
        caption={`${activeCount} confirmed · ${probationCount} probation`}
        tone="primary"
      />
      <KpiCard
        label="Present Today"
        icon={<Clock />}
        value={presentToday}
        badge={
          <Chip size="xs" variant={attendanceRate >= 80 ? "success" : "soft"}>
            {attendanceRate}%
          </Chip>
        }
        caption="Checked in via web or desktop"
        tone="success"
      />
      <KpiCard
        label="Pending Leave Requests"
        icon={<CalendarCheck />}
        value={pendingLeaves}
        badge={
          pendingLeaves > 0 ? (
            <Chip size="xs" variant="warning">
              Needs review
            </Chip>
          ) : undefined
        }
        caption="Awaiting manager or HR approval"
        tone="warning"
      />
      <KpiCard
        label="Retention Index"
        icon={<TrendingUp />}
        value={`${retentionRate}%`}
        caption={`${summary?.departments?.length ?? 0} HRMS departments tracked`}
        tone="info"
      />
    </div>
  );
};
