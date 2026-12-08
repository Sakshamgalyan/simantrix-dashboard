"use client";

import React from "react";
import { RealtimeMonitorProvider } from "@/features/realtime-monitor/context";
import { RealtimeContent } from "@/features/realtime-monitor/components/realtime-content";

export const RealtimeMonitorPage = ({
  embedded = false,
}: {
  embedded?: boolean;
}) => {
  return (
    <RealtimeMonitorProvider>
      <RealtimeContent embedded={embedded} />
    </RealtimeMonitorProvider>
  );
};

export default RealtimeMonitorPage;
