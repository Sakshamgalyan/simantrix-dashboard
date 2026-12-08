"use client";

import React from "react";
import { Chip, Skeleton } from "@galyan/ui";
import {
  CalendarCheck2,
  CalendarHeart,
  CalendarOff,
  Megaphone,
} from "lucide-react";
import { KpiCard } from "@/components/layout/common/kpi-card";
import { useHolidays } from "@/features/holidays/context";
import {
  useGetOrgBroadcastsQuery,
  useGetOrgHolidaysQuery,
} from "@/features/holidays/context/api";

export const HolidaysKpis: React.FC = () => {
  const { state } = useHolidays();
  const { data: holidays, isLoading: loadingHolidays } = useGetOrgHolidaysQuery(
    state.selectedYear,
  );
  const { data: broadcasts, isLoading: loadingBroadcasts } =
    useGetOrgBroadcastsQuery(25);

  if (loadingHolidays || loadingBroadcasts) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const allHolidays = holidays ?? [];
  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingCount = allHolidays.filter(
    (h) => String(h.date).slice(0, 10) >= todayIso,
  ).length;
  const mandatoryCount = allHolidays.filter((h) => !h.isOptional).length;
  const optionalCount = allHolidays.filter((h) => h.isOptional).length;
  const broadcastList = broadcasts ?? [];
  const totalRecipients = broadcastList.reduce(
    (acc, item) => acc + (item.recipientCount || 0),
    0,
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <KpiCard
        label="Upcoming Holidays"
        icon={<CalendarCheck2 />}
        value={upcomingCount}
        badge={
          <Chip size="xs" variant="primary">
            {state.selectedYear}
          </Chip>
        }
        caption={`${allHolidays.length} total on calendar`}
        tone="primary"
      />
      <KpiCard
        label="Mandatory Closures"
        icon={<CalendarOff />}
        value={mandatoryCount}
        badge={
          <Chip size="xs" variant="success">
            Synced
          </Chip>
        }
        caption="Attendance & EOD check paused"
        tone="success"
      />
      <KpiCard
        label="Optional Floaters"
        icon={<CalendarHeart />}
        value={optionalCount}
        caption="Floater days (attendance active)"
        tone="warning"
      />
      <KpiCard
        label="Org Broadcasts Sent"
        icon={<Megaphone />}
        value={broadcastList.length}
        caption={`${totalRecipients} member deliveries logged`}
        tone="info"
      />
    </div>
  );
};
