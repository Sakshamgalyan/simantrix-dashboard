"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Skeleton, Tabs, type TabItem } from "@galyan/ui";
import { CalendarDays, Megaphone } from "lucide-react";
import { useHolidays } from "@/features/holidays/context";
import { setHolidaysTabAction } from "@/features/holidays/context/action";
import { HolidaysHeader } from "@/features/holidays/component/holidays-header";
import { HolidaysKpis } from "@/features/holidays/component/holidays-kpis";
import { HolidaysTable } from "@/features/holidays/component/holidays-table";
import type { HolidaysTab } from "@/features/holidays/types";

const SectionFallback = () => <Skeleton className="h-64 w-full rounded-2xl" />;

const BroadcastComposer = dynamic(
  () =>
    import("@/features/holidays/component/broadcast-composer").then(
      (m) => m.BroadcastComposer,
    ),
  { loading: SectionFallback, ssr: false },
);

const BroadcastHistory = dynamic(
  () =>
    import("@/features/holidays/component/broadcast-history").then(
      (m) => m.BroadcastHistory,
    ),
  { loading: SectionFallback, ssr: false },
);

const HolidayFormModal = dynamic(
  () =>
    import("@/features/holidays/component/holiday-form-modal").then(
      (m) => m.HolidayFormModal,
    ),
  { ssr: false },
);

const HolidayDeleteModal = dynamic(
  () =>
    import("@/features/holidays/component/holiday-delete-modal").then(
      (m) => m.HolidayDeleteModal,
    ),
  { ssr: false },
);

const TAB_ITEMS: TabItem[] = [
  {
    id: "holidays",
    label: "Organization Holidays",
    icon: <CalendarDays className="size-3.5" />,
  },
  {
    id: "broadcasts",
    label: "Broadcast Notifications",
    icon: <Megaphone className="size-3.5" />,
  },
];

export const HolidaysContent: React.FC = () => {
  const { state, dispatch } = useHolidays();

  return (
    <div className="space-y-6">
      <HolidaysHeader />

      <HolidaysKpis />

      <Tabs
        items={TAB_ITEMS}
        activeTab={state.activeTab}
        variant="button"
        size="sm"
        onTabChange={(id) => dispatch(setHolidaysTabAction(id as HolidaysTab))}
      />

      {state.activeTab === "holidays" ? (
        <HolidaysTable />
      ) : (
        <div className="space-y-6">
          <BroadcastComposer />
          <BroadcastHistory />
        </div>
      )}

      {state.isHolidayModalOpen && <HolidayFormModal />}
      {state.deleteTarget && <HolidayDeleteModal />}
    </div>
  );
};
