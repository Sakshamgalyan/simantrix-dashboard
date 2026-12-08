"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Typography,
} from "@galyan/ui";
import { ExternalLink, Lock, Map as MapIcon, Users } from "lucide-react";
import { ROOM_TYPE_META } from "@/features/spaces/common/constants";
import type { OrgRoomItem } from "@/features/spaces/types/api";

export interface SpaceFloorPreviewProps {
  rooms: OrgRoomItem[];
  officeName?: string;
  canEdit: boolean;
  onEdit: (room: OrgRoomItem) => void;
}

const APP_OFFICE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:4200";

export const SpaceFloorPreview: React.FC<SpaceFloorPreviewProps> = ({
  rooms,
  officeName = "Virtual Campus",
  canEdit,
  onEdit,
}) => {
  const hasExplicitBounds = rooms.some(
    (room) =>
      room.zoneBounds &&
      typeof room.zoneBounds.width === "number" &&
      typeof room.zoneBounds.height === "number",
  );

  const normalizedBoxes = rooms.map((room, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bounds = room.zoneBounds;
    const x =
      typeof bounds?.x === "number"
        ? Math.min(82, Math.max(2, bounds.x))
        : 3 + col * 32;
    const y =
      typeof bounds?.y === "number"
        ? Math.min(78, Math.max(4, bounds.y))
        : 6 + row * 32;
    const width =
      typeof bounds?.width === "number"
        ? Math.min(48, Math.max(18, bounds.width))
        : 29;
    const height =
      typeof bounds?.height === "number"
        ? Math.min(44, Math.max(18, bounds.height))
        : 26;
    return { room, x, y, width, height };
  });

  if (rooms.length === 0) {
    return (
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <EmptyState
          size="sm"
          variant="glass"
          icon={<MapIcon className="size-8" />}
          title="No zones placed on floor map"
          description="Create virtual rooms to visualize spatial bounds and live occupancy."
        />
      </Card>
    );
  }

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="md"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
    >
      <CardHeader className="flex flex-col gap-3 border-b border-[var(--gy-border)] p-0 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
            <MapIcon className="size-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Typography
                variant="h4"
                weight="semibold"
                className="text-sm sm:text-base text-[var(--gy-text)]"
              >
                {officeName} — 2D Spatial Zone Map
              </Typography>
              <Chip size="xs" variant="soft">
                {hasExplicitBounds ? "Custom Zone Bounds" : "Auto Blueprint"}
              </Chip>
            </div>
            <Typography
              variant="small"
              className="text-xs text-[var(--gy-text-secondary)]"
            >
              {canEdit
                ? "Click any zone tile to configure room type, capacity, or access locks."
                : "Inspect live room occupancy across your virtual office campus."}
            </Typography>
          </div>
        </div>

        <Button
          as="a"
          href={APP_OFFICE_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          size="sm"
          rightIcon={<ExternalLink className="size-3.5" />}
        >
          Open Live Office
        </Button>
      </CardHeader>

      <CardBody className="p-0 pt-4">
        {hasExplicitBounds ? (
          <div className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-[var(--gy-border)] bg-[radial-gradient(circle_at_1px_1px,var(--gy-border)_1px,transparent_0)] [background-size:24px_24px] bg-[var(--gy-surface-sunken)]">
            {normalizedBoxes.map(({ room, x, y, width, height }) => {
              const meta = ROOM_TYPE_META[room.type] ?? ROOM_TYPE_META.MEETING;
              const IconComp = meta.icon;
              const active = room.occupantCount > 0;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => canEdit && onEdit(room)}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${width}%`,
                    height: `${height}%`,
                  }}
                  className={`absolute flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? "border-[var(--gy-success)]/60 bg-[var(--gy-surface)] shadow-sm ring-1 ring-[var(--gy-success)]/20"
                      : "border-[var(--gy-border)] bg-[var(--gy-surface)]/90 hover:border-[var(--gy-primary)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <IconComp className="size-3.5 shrink-0 text-[var(--gy-primary)]" />
                      <Typography
                        variant="span"
                        weight="semibold"
                        className="truncate text-xs text-[var(--gy-text)]"
                      >
                        {room.name}
                      </Typography>
                    </div>
                    {room.isPrivate && (
                      <Lock className="size-3 shrink-0 text-amber-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <Chip size="xs" variant={active ? "success" : "soft"}>
                      <Users className="mr-1 inline size-2.5" />
                      {room.occupantCount}/{room.capacity}
                    </Chip>
                    <Typography
                      variant="small"
                      className="truncate text-[10px] text-[var(--gy-text-subtle)]"
                    >
                      {meta.label}
                    </Typography>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--gy-border)] bg-[radial-gradient(circle_at_1px_1px,var(--gy-border)_1px,transparent_0)] [background-size:20px_20px] bg-[var(--gy-surface-sunken)] p-4 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => {
              const meta = ROOM_TYPE_META[room.type] ?? ROOM_TYPE_META.MEETING;
              const IconComp = meta.icon;
              const active = room.occupantCount > 0;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => canEdit && onEdit(room)}
                  className={`flex min-h-[116px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? "border-[var(--gy-success)]/60 bg-[var(--gy-surface)] shadow-xs ring-1 ring-[var(--gy-success)]/20"
                      : "border-[var(--gy-border)] bg-[var(--gy-surface)]/95 hover:border-[var(--gy-primary)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
                        <IconComp className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <Typography
                          variant="span"
                          weight="semibold"
                          className="block truncate text-sm text-[var(--gy-text)]"
                        >
                          {room.name}
                        </Typography>
                        <Typography
                          variant="small"
                          className="block truncate text-[11px] text-[var(--gy-text-subtle)]"
                        >
                          {meta.label}
                        </Typography>
                      </div>
                    </div>
                    {room.isPrivate && (
                      <Lock className="size-3.5 shrink-0 text-amber-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <Chip size="xs" variant={active ? "success" : "soft"}>
                      {room.occupantCount}/{room.capacity} active
                    </Chip>
                    <Typography
                      variant="small"
                      className="text-[11px] text-[var(--gy-text-subtle)]"
                    >
                      {canEdit ? "Edit zone →" : "Live"}
                    </Typography>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
};
