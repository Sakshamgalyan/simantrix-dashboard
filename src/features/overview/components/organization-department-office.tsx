"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Skeleton,
  Typography,
  type BarChartItem,
  type ChipVariant,
} from "@galyan/ui";
import { Building2, DoorOpen } from "lucide-react";
import type { OrgRoomItem } from "@/features/spaces/types/api";

export type DepartmentItem = BarChartItem;

export interface OrganizationDepartmentOfficeProps {
  departmentData: DepartmentItem[];
  rooms: OrgRoomItem[];
  activeMembers: number;
  onlineCount: number;
  departmentLoading?: boolean;
  roomsLoading?: boolean;
}

const roomBadge = (
  room: OrgRoomItem,
): { label: string; variant: ChipVariant } => {
  if (room.occupantCount > 0) {
    return {
      label: `${room.occupantCount}/${room.capacity} active`,
      variant: "success",
    };
  }
  if (room.isPrivate) {
    return { label: "Restricted", variant: "warning" };
  }
  return { label: "Available", variant: "soft" };
};

export const OrganizationDepartmentOffice: React.FC<
  OrganizationDepartmentOfficeProps
> = ({
  departmentData,
  rooms,
  activeMembers,
  onlineCount,
  departmentLoading = false,
  roomsLoading = false,
}) => {
  const topRooms = [...rooms]
    .sort((a, b) => b.occupantCount - a.occupantCount)
    .slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
      <Card
        variant="elevated"
        radius="lg"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs lg:col-span-2"
      >
        <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Typography
                variant="h4"
                weight="semibold"
                textColor="var(--gy-text)"
                className="text-base tracking-tight"
              >
                Department headcount
              </Typography>
              <Typography
                variant="small"
                textColor="var(--gy-text-secondary)"
                className="text-xs sm:text-sm"
              >
                Seat allocation by functional unit
              </Typography>
            </div>
            <div className="self-start sm:self-auto rounded-full bg-[var(--gy-primary)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--gy-primary)]">
              {activeMembers} active accounts
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0 pt-4 overflow-hidden">
          {departmentLoading ? (
            <Skeleton height="250px" className="w-full rounded-xl" />
          ) : departmentData.length === 0 ? (
            <EmptyState
              size="sm"
              variant="glass"
              icon={<Building2 className="size-6" />}
              title="No departments configured yet"
              description="Assign departments to teammates under Team & Access to populate headcount metrics."
            />
          ) : (
            <div className="h-[260px] sm:h-[280px] w-full">
              <BarChart
                variant="filled"
                data={departmentData}
                height={250}
                showValues={true}
              />
            </div>
          )}
        </CardBody>
      </Card>

      <Card
        variant="elevated"
        radius="lg"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
          <div className="flex w-full items-center justify-between gap-2">
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-base tracking-tight"
            >
              Office zone status
            </Typography>
            <Chip variant={onlineCount > 0 ? "success" : "soft"} size="sm">
              {onlineCount} online
            </Chip>
          </div>
          <Typography
            variant="small"
            textColor="var(--gy-text-secondary)"
            className="text-xs sm:text-sm"
          >
            Live rooms &amp; meeting hubs
          </Typography>
        </CardHeader>
        <CardBody className="p-0 pt-4">
          {roomsLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} height="3.75rem" className="rounded-xl" />
              ))}
            </div>
          ) : topRooms.length === 0 ? (
            <EmptyState
              size="sm"
              variant="glass"
              icon={<DoorOpen className="size-6" />}
              title="No virtual rooms yet"
              description="Provision rooms in Virtual Spaces & Rooms to track floor capacity."
              action={
                <Link
                  href="/organization/spaces"
                  className="text-xs font-semibold text-[var(--gy-primary)] underline underline-offset-2"
                >
                  Configure spaces
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {topRooms.map((room) => {
                const badge = roomBadge(room);
                return (
                  <div
                    key={room.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-sunken)] p-3 transition-colors hover:border-[var(--gy-border-strong)]"
                  >
                    <div className="min-w-0 flex-1">
                      <Typography
                        variant="span"
                        weight="semibold"
                        textColor="var(--gy-text)"
                        className="block text-sm truncate"
                      >
                        {room.name}
                      </Typography>
                      <Typography
                        variant="small"
                        textColor="var(--gy-text-subtle)"
                        className="block text-xs truncate capitalize"
                      >
                        {room.type.replace(/_/g, " ").toLowerCase()} · cap{" "}
                        {room.capacity}
                      </Typography>
                    </div>
                    <Chip
                      variant={badge.variant}
                      size="sm"
                      className="shrink-0"
                    >
                      {badge.label}
                    </Chip>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
