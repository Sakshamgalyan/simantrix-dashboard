"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Banner, Button } from "@galyan/ui";
import { Megaphone } from "lucide-react";
import { useRealtimeMonitor } from "@/features/realtime-monitor/context";
import { openBroadcastModalAction } from "@/features/realtime-monitor/context/action";
import { useGetRealtimeGatewayStatsQuery } from "@/features/realtime-monitor/context/api";
import { RealtimeHeader } from "@/features/realtime-monitor/components/realtime-header";
import { RealtimeKPIs } from "@/features/realtime-monitor/components/realtime-kpis";
import { TopRoomsPanel } from "@/features/realtime-monitor/components/top-rooms-panel";
import { ConnectedSocketsTable } from "@/features/realtime-monitor/components/connected-sockets-table";

const BroadcastModal = dynamic(
  () =>
    import("@/features/realtime-monitor/components/broadcast-modal").then(
      (m) => m.BroadcastModal,
    ),
  { ssr: false },
);

export const RealtimeContent = ({
  embedded = false,
}: {
  embedded?: boolean;
}) => {
  const { state, dispatch } = useRealtimeMonitor();
  const { autoRefresh } = state;

  const {
    data: stats,
    isLoading,
    error,
  } = useGetRealtimeGatewayStatsQuery(undefined, {
    pollingInterval: autoRefresh ? 10_000 : 0,
  });

  return (
    <div className="space-y-4">
      {!embedded ? (
        <RealtimeHeader />
      ) : (
        <div className="flex items-center justify-end">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              <Megaphone className="size-3.5 text-[var(--gy-warning)]" />
            }
            onClick={() => dispatch(openBroadcastModalAction())}
          >
            Broadcast Alert
          </Button>
        </div>
      )}

      {/* Disconnection Warning */}
      {error && (
        <Banner
          variant="danger"
          title="Realtime Gateway Unreachable"
          description="Could not query WebSocket server statistics from simantrix-backend. Ensure the NestJS server is running."
        />
      )}

      {/* Real-time KPIs */}
      <RealtimeKPIs stats={stats} isLoading={isLoading} />

      {/* Top Active Rooms Distribution */}
      <TopRoomsPanel stats={stats} />

      {/* Connected Sockets Table */}
      <ConnectedSocketsTable
        sockets={stats?.connectedSockets ?? []}
        isLoading={isLoading}
      />

      {/* Broadcast Announcement Modal */}
      <BroadcastModal />
    </div>
  );
};
