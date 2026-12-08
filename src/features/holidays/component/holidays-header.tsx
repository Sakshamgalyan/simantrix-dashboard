"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Chip } from "@galyan/ui";
import { CalendarPlus, Clock, Megaphone, RotateCw } from "lucide-react";
import { PageHero } from "@/components/layout/common/hero";
import { useAuth } from "@/features/auth";
import { useHolidays } from "@/features/holidays/context";
import {
  openHolidayModalAction,
  setHolidaysTabAction,
} from "@/features/holidays/context/action";
import {
  useGetOrgBroadcastsQuery,
  useGetOrgHolidaysQuery,
} from "@/features/holidays/context/api";
import { useGetHrmsScheduleQuery } from "@/features/people/context/api";

export const HolidaysHeader: React.FC = () => {
  const router = useRouter();
  const { state, dispatch } = useHolidays();
  const { user, isManagerOrHigher } = useAuth();
  const canManage = isManagerOrHigher || user?.role === "HR";

  const {
    data: holidays,
    isFetching: fetchingHolidays,
    refetch: refetchHolidays,
  } = useGetOrgHolidaysQuery(state.selectedYear);
  const { isFetching: fetchingBroadcasts, refetch: refetchBroadcasts } =
    useGetOrgBroadcastsQuery(25);
  const { data: schedule } = useGetHrmsScheduleQuery();

  const isRefreshing = fetchingHolidays || fetchingBroadcasts;
  const holidayCount = holidays?.length ?? 0;

  const handleRefresh = () => {
    void refetchHolidays();
    void refetchBroadcasts();
  };

  return (
    <PageHero
      title="Holidays & Organization Broadcasts"
      description="Configure company holidays synced live with virtual office attendance, and send real-time announcements to everyone across the organization."
      chips={
        <>
          <Chip variant="soft" size="sm">
            {state.selectedYear} Holiday Calendar
          </Chip>
          <Chip variant="neutral" size="sm">
            {holidayCount} configured
          </Chip>
          {schedule && (
            <Chip
              variant={schedule.isHoliday ? "warning" : "success"}
              size="sm"
            >
              {schedule.isHoliday
                ? `Holiday Today: ${schedule.holidayName ?? "Closed"}`
                : `Timezone: ${schedule.timezone}`}
            </Chip>
          )}
        </>
      }
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Clock className="size-3.5" />}
            onClick={() => router.push("/organization/people?tab=attendance")}
          >
            Working Days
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
          {canManage && (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Megaphone className="size-3.5" />}
                onClick={() => dispatch(setHolidaysTabAction("broadcasts"))}
              >
                Send Notification
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<CalendarPlus className="size-3.5" />}
                onClick={() => dispatch(openHolidayModalAction(null))}
              >
                Add Holiday
              </Button>
            </>
          )}
        </>
      }
    />
  );
};
