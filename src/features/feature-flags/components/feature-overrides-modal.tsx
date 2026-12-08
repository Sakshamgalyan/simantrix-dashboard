"use client";

import React, { useCallback } from "react";
import { Button, Chip, Input, Modal, Typography, useToast } from "@galyan/ui";
import { Building2, ShieldAlert, Trash2 } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useFeatureFlagsContext } from "@/features/feature-flags/context";
import {
  resetOverrideForm,
  setOverrideCustomLimit,
  setOverrideExpiresAt,
  setOverrideMode,
  setOverrideNotes,
  setOverrideOrgId,
} from "@/features/feature-flags/context/action";
import {
  useDeleteOrgFeatureOverrideMutation,
  useGetFeatureOverridesQuery,
  useGetOverrideOrgsQuery,
  useUpsertOrgFeatureOverrideMutation,
} from "@/features/feature-flags/context/api";
import type { OverrideAccessMode } from "@/features/feature-flags/types";

export const FeatureOverridesModal = () => {
  const { toast } = useToast();
  const { state, dispatch, dialog, canManage, closeDialog } =
    useFeatureFlagsContext();
  const open = dialog?.kind === "overrides";
  const feature = dialog?.kind === "overrides" ? dialog.feature : null;

  const orgsQuery = useGetOverrideOrgsQuery(undefined, { skip: !open });
  const overridesQuery = useGetFeatureOverridesQuery(
    feature?.featureKey ?? "",
    { skip: !open || !feature },
  );
  const [upsertOverride, { isLoading: isSaving }] =
    useUpsertOrgFeatureOverrideMutation();
  const [deleteOverride, { isLoading: isRemoving }] =
    useDeleteOrgFeatureOverrideMutation();

  const handleSave = useCallback(async () => {
    if (!feature || !state.overrideOrgId) {
      toast.error("Select an organization first.");
      return;
    }

    const parsedLimit = state.overrideCustomLimit.trim()
      ? Number(state.overrideCustomLimit.trim())
      : null;
    if (
      parsedLimit !== null &&
      (!Number.isFinite(parsedLimit) || parsedLimit < 0)
    ) {
      toast.error("Custom limit must be a non-negative number.");
      return;
    }

    try {
      await upsertOverride({
        featureKey: feature.featureKey,
        orgId: state.overrideOrgId,
        body: {
          isGranted:
            state.overrideMode === "GRANT"
              ? true
              : state.overrideMode === "BLOCK"
                ? false
                : null,
          isBlocked: state.overrideMode === "BLOCK",
          customLimit: parsedLimit,
          notes: state.overrideNotes.trim() || undefined,
          expiresAt: state.overrideExpiresAt.trim()
            ? new Date(state.overrideExpiresAt.trim()).toISOString()
            : null,
        },
      }).unwrap();

      toast.success("Organization feature override saved.");
      dispatch(resetOverrideForm());
    } catch (err) {
      toast.error(
        queryErrorMessage(err, "Failed to save organization override."),
      );
    }
  }, [
    feature,
    state.overrideOrgId,
    state.overrideMode,
    state.overrideCustomLimit,
    state.overrideNotes,
    state.overrideExpiresAt,
    upsertOverride,
    dispatch,
    toast,
  ]);

  const handleRemove = useCallback(
    async (orgId: string) => {
      if (!feature) return;
      try {
        await deleteOverride({
          featureKey: feature.featureKey,
          orgId,
        }).unwrap();
        toast.success("Organization override removed.");
      } catch (err) {
        toast.error(queryErrorMessage(err, "Failed to remove override."));
      }
    },
    [feature, deleteOverride, toast],
  );

  const overrides = overridesQuery.data?.overrides ?? [];
  const activeAddons = overridesQuery.data?.activeAddons ?? [];
  const orgs = orgsQuery.data ?? [];

  return (
    <Modal
      size="lg"
      isOpen={open}
      onClose={closeDialog}
      icon={<Building2 className="size-5" />}
      title={
        feature ? `Org Overrides: ${feature.name}` : "Organization Overrides"
      }
      subtitle={
        feature
          ? `Grant beyond plan, restrict per client, or set custom limits for ${feature.featureKey}`
          : undefined
      }
      footer={
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={closeDialog}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {canManage && (
          <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-4 space-y-3">
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
            >
              Assign Tenant Override
            </Typography>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--gy-text-secondary)] mb-1">
                  Organization
                </label>
                <select
                  value={state.overrideOrgId}
                  onChange={(e) => dispatch(setOverrideOrgId(e.target.value))}
                  className="w-full rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-3 py-2 text-xs text-[var(--gy-text)]"
                >
                  <option value="">Select organization...</option>
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.planTier})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--gy-text-secondary)] mb-1">
                  Override Rule
                </label>
                <select
                  value={state.overrideMode}
                  onChange={(e) =>
                    dispatch(
                      setOverrideMode(e.target.value as OverrideAccessMode),
                    )
                  }
                  className="w-full rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)] px-3 py-2 text-xs text-[var(--gy-text)]"
                >
                  <option value="GRANT">Grant Beyond Plan</option>
                  <option value="BLOCK">Restrict / Block Client</option>
                  <option value="DEFAULT">Follow Plan + Custom Limit</option>
                </select>
              </div>

              <Input
                label="Custom Limit (optional)"
                placeholder="e.g. 500000"
                inputMode="numeric"
                value={state.overrideCustomLimit}
                onChange={(e) =>
                  dispatch(setOverrideCustomLimit(e.target.value))
                }
                fullWidth
              />

              <Input
                label="Expires At (optional)"
                type="date"
                value={state.overrideExpiresAt}
                onChange={(e) => dispatch(setOverrideExpiresAt(e.target.value))}
                fullWidth
              />
            </div>

            <Input
              label="Notes (optional)"
              placeholder="Contract clause, beta approval, or restriction reason"
              value={state.overrideNotes}
              onChange={(e) => dispatch(setOverrideNotes(e.target.value))}
              fullWidth
            />

            <div className="flex justify-end">
              <Button
                variant="primary"
                size="sm"
                isLoading={isSaving}
                disabled={!state.overrideOrgId || isSaving}
                onClick={() => void handleSave()}
              >
                Save Override
              </Button>
            </div>
          </div>
        )}

        {/* Active Overrides Table */}
        <div className="space-y-2">
          <Typography variant="h4" weight="semibold" textColor="var(--gy-text)">
            Active Platform Overrides ({overrides.length})
          </Typography>
          {overrides.length === 0 ? (
            <Typography variant="small" textColor="var(--gy-text-subtle)">
              No per-organization overrides set for this feature.
            </Typography>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {overrides.map((ov) => (
                <div
                  key={ov.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gy-border)] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[var(--gy-text)]">
                        {ov.organizationName}
                      </span>
                      <Chip size="xs" variant="neutral">
                        {ov.planTier}
                      </Chip>
                      {ov.isBlocked ? (
                        <Chip
                          size="xs"
                          variant="danger"
                          icon={<ShieldAlert className="size-2.5" />}
                        >
                          Blocked
                        </Chip>
                      ) : ov.isGranted ? (
                        <Chip size="xs" variant="success">
                          Granted
                        </Chip>
                      ) : (
                        <Chip size="xs" variant="soft">
                          Plan + Limit
                        </Chip>
                      )}
                      {ov.customLimit !== null && (
                        <Chip size="xs" variant="primary">
                          Limit: {ov.customLimit}
                        </Chip>
                      )}
                    </div>
                    {ov.notes && (
                      <p className="text-[11px] text-[var(--gy-text-secondary)] mt-0.5 truncate">
                        {ov.notes}
                      </p>
                    )}
                  </div>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={isRemoving}
                      onClick={() => void handleRemove(ov.organizationId)}
                      aria-label={`Remove override for ${ov.organizationName}`}
                      leftIcon={
                        <Trash2 className="size-3.5 text-[var(--gy-danger)]" />
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Paid Add-On Subscribers */}
        {activeAddons.length > 0 && (
          <div className="space-y-2">
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
            >
              Paid Add-On Subscribers ({activeAddons.length})
            </Typography>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {activeAddons.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--gy-border)] px-3 py-1.5 text-xs"
                >
                  <span className="font-medium text-[var(--gy-text)]">
                    {sub.organizationName} ({sub.planTier})
                  </span>
                  <span className="text-[var(--gy-text-secondary)]">
                    ₹{sub.monthlyPrice}/mo until{" "}
                    {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
