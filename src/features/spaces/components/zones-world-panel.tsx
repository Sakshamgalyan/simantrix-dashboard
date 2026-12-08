"use client";

import React, { useReducer } from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Typography,
  useToast,
} from "@galyan/ui";
import { Layers, Plus, Rocket, RotateCcw, Trash2 } from "lucide-react";
import { queryErrorMessage } from "@/store";
import {
  useCreateOrgZoneMutation,
  useDeleteOrgZoneMutation,
  useDiscardWorldDraftMutation,
  useGetOrgOfficeWorldQuery,
  usePublishWorldMutation,
} from "@/features/spaces/context/api";

interface ZoneDraftState {
  name: string;
  zoneType: string;
  capacity: string;
  isRestricted: boolean;
  publishNotes: string;
}

const initialZoneDraft: ZoneDraftState = {
  name: "",
  zoneType: "MEETING_HUB",
  capacity: "16",
  isRestricted: false,
  publishNotes: "",
};

const zoneDraftReducer = (
  s: ZoneDraftState,
  a: { type: "PATCH"; payload: Partial<ZoneDraftState> },
): ZoneDraftState => ({ ...s, ...a.payload });

export interface ZonesWorldPanelProps {
  canEdit: boolean;
}

export const ZonesWorldPanel: React.FC<ZonesWorldPanelProps> = ({
  canEdit,
}) => {
  const [draft, dispatch] = useReducer(zoneDraftReducer, initialZoneDraft);
  const { toast } = useToast();

  const { data: world } = useGetOrgOfficeWorldQuery();
  const [createZone, { isLoading: creatingZone }] = useCreateOrgZoneMutation();
  const [deleteZone] = useDeleteOrgZoneMutation();
  const [publishWorld, { isLoading: publishing }] = usePublishWorldMutation();
  const [discardDraft, { isLoading: discarding }] =
    useDiscardWorldDraftMutation();

  const zones = world?.zones ?? [];
  const hasDraft = Boolean(world?.draftLayoutSettings);

  const handleCreateZone = async () => {
    if (!draft.name.trim()) {
      toast.warning("Zone name is required.");
      return;
    }
    try {
      await createZone({
        name: draft.name.trim(),
        zoneType: draft.zoneType,
        capacity: Math.max(1, Number(draft.capacity) || 12),
        isRestricted: draft.isRestricted,
      }).unwrap();
      dispatch({ type: "PATCH", payload: { name: "" } });
      toast.success("Zone added and synced with the 3D virtual office.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to create spatial zone."));
    }
  };

  const handlePublish = async () => {
    try {
      await publishWorld({
        notes: draft.publishNotes.trim() || "Published via Spaces & Zones UI",
      }).unwrap();
      dispatch({ type: "PATCH", payload: { publishNotes: "" } });
      toast.success(
        "3D World configuration published live across all connected avatars.",
      );
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to publish 3D world layout."));
    }
  };

  return (
    <div className="space-y-4">
      {/* Live 3D Synchronization & Version Control Banner */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Typography variant="h6" weight="semibold">
                3D World Synchronization
              </Typography>
              <Chip size="xs" variant="success">
                Live v{world?.publishedVersion ?? 1}
              </Chip>
              {hasDraft && (
                <Chip size="xs" variant="warning">
                  Pending Draft Changes
                </Chip>
              )}
            </div>
            <Typography
              variant="small"
              className="text-xs text-[var(--gy-text-secondary)]"
            >
              Changes to rooms, capacity, privacy locks, themes, or spatial
              zones broadcast immediately via WebSockets
              (`office:world_updated`) to all active 3D/2D clients.
            </Typography>
          </div>

          {canEdit && (
            <div className="flex flex-wrap items-center gap-2">
              <Input
                size="sm"
                placeholder="Release note (optional)"
                value={draft.publishNotes}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { publishNotes: e.target.value },
                  })
                }
              />
              {hasDraft && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<RotateCcw className="size-3.5" />}
                  loading={discarding}
                  onClick={() => void discardDraft()}
                >
                  Discard Draft
                </Button>
              )}
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Rocket className="size-3.5" />}
                loading={publishing}
                onClick={() => void handlePublish()}
              >
                Publish 3D World Live
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Spatial Zones Directory */}
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-[var(--gy-primary)]" />
            <Typography variant="h6" weight="semibold">
              Spatial Floor Zones ({zones.length})
            </Typography>
          </div>
        </CardHeader>
        <CardBody className="pt-4 space-y-4">
          {!canEdit && (
            <Banner
              variant="info"
              title="Read-Only Spatial Configuration"
              description="Only Organization Owners and Admins can modify spatial zones or publish 3D layout revisions."
            />
          )}

          {canEdit && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 items-end rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3">
              <Input
                size="sm"
                label="Zone Name"
                placeholder="e.g. Engineering Hub"
                value={draft.name}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { name: e.target.value },
                  })
                }
              />
              <Dropdown
                label="Zone Archetype"
                options={[
                  { value: "WORKSPACE", label: "Workspace Wing" },
                  { value: "MEETING_HUB", label: "Meeting Hub" },
                  { value: "CONFERENCE", label: "Conference Arena" },
                  { value: "EXECUTIVE", label: "Executive Suite" },
                  { value: "FOCUS", label: "Deep Focus Wing" },
                  { value: "LOUNGE", label: "Social Lounge" },
                  { value: "RECEPTION", label: "Main Reception" },
                ]}
                value={draft.zoneType}
                onChange={(v) =>
                  dispatch({
                    type: "PATCH",
                    payload: { zoneType: String(v) },
                  })
                }
              />
              <Input
                size="sm"
                type="number"
                label="Seat Capacity"
                value={draft.capacity}
                onChange={(e) =>
                  dispatch({
                    type: "PATCH",
                    payload: { capacity: e.target.value },
                  })
                }
              />
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={draft.isRestricted}
                    onChange={(e) =>
                      dispatch({
                        type: "PATCH",
                        payload: { isRestricted: e.target.checked },
                      })
                    }
                  />
                  Restricted
                </label>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Plus className="size-3.5" />}
                  loading={creatingZone}
                  onClick={() => void handleCreateZone()}
                >
                  Add Zone
                </Button>
              </div>
            </div>
          )}

          {zones.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {zones.map((z) => (
                <div
                  key={z.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 text-xs"
                >
                  <div>
                    <Typography variant="span" weight="semibold">
                      {z.name}
                    </Typography>
                    <div className="text-[11px] text-[var(--gy-text-subtle)]">
                      {z.zoneType} · {z.capacity} seats · {z._count?.rooms ?? 0}{" "}
                      linked rooms
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {z.isRestricted && (
                      <Chip size="xs" variant="warning">
                        Restricted
                      </Chip>
                    )}
                    {canEdit && (
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => void deleteZone(z.id)}
                      >
                        <Trash2 className="size-3 text-[var(--gy-danger)]" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
