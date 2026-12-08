"use client";

import React from "react";
import {
  Banner,
  Button,
  Checkbox,
  Dropdown,
  Input,
  Modal,
  Toggle,
  Typography,
} from "@galyan/ui";
import { ShieldCheck } from "lucide-react";
import { useUsersContext } from "@/features/users/context";
import { WORKSPACE_PERMISSION_GROUPS } from "@/features/users/types/api";

export const CustomRoleModal = () => {
  const {
    state,
    closeCustomRoleModal,
    setCustomRoleName,
    setCustomRoleDescription,
    setCustomRoleSlot,
    toggleCustomRolePermission,
    setCustomRoleDefault,
    dismissCustomRoleError,
    saveCustomRole,
  } = useUsersContext();

  const { customRoleDialog, customRoles } = state;
  const {
    isOpen,
    editing,
    name,
    description,
    slotNumber,
    permissions,
    isDefault,
    isSaving,
    error,
  } = customRoleDialog;

  if (!isOpen) return null;

  const usedSlots = new Set(customRoles.map((r) => r.slotNumber));
  const slotOptions = [1, 2, 3, 4, 5].map((n) => ({
    value: String(n),
    label: `Slot ${n}${usedSlots.has(n) && editing?.slotNumber !== n ? " (Occupied)" : ""}`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeCustomRoleModal}
      onCancel={closeCustomRoleModal}
      size="lg"
      icon={<ShieldCheck className="size-4" />}
      title={
        editing
          ? `Edit Custom Role · Slot ${editing.slotNumber}`
          : "Create Workspace Custom Role"
      }
      subtitle="Organizations support up to 5 configurable RBAC slots mapped to 3D workplace & room permissions."
      footer={
        <div className="flex flex-col-reverse sm:flex-row w-full items-stretch sm:items-center justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={closeCustomRoleModal}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            form="custom-role-form"
            isLoading={isSaving}
            loadingText="Saving role..."
            disabled={isSaving}
          >
            {editing ? "Save Role Changes" : "Create Role"}
          </Button>
        </div>
      }
    >
      <form
        id="custom-role-form"
        onSubmit={(e) => void saveCustomRole(e)}
        className="space-y-4"
      >
        {error && (
          <Banner
            variant="danger"
            size="sm"
            description={error}
            dismissible
            onDismiss={dismissCustomRoleError}
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <Typography
              variant="label"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-xs block"
            >
              Role Name
            </Typography>
            <Input
              size="sm"
              placeholder="e.g. Product Lead, Guest Contractor"
              value={name}
              onChange={(e) => setCustomRoleName(e.target.value)}
              required
              fullWidth
            />
          </div>

          <div className="space-y-1.5">
            <Typography
              variant="label"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-xs block"
            >
              RBAC Slot (1–5)
            </Typography>
            <Dropdown
              size="sm"
              options={slotOptions}
              value={String(slotNumber)}
              disabled={Boolean(editing)}
              onChange={(v) => setCustomRoleSlot(Number(v))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Typography
            variant="label"
            weight="semibold"
            textColor="var(--gy-text)"
            className="text-xs block"
          >
            Description
          </Typography>
          <Input
            size="sm"
            placeholder="Summarize who receives this role and their access boundary"
            value={description}
            onChange={(e) => setCustomRoleDescription(e.target.value)}
            fullWidth
          />
        </div>

        <div className="space-y-2.5">
          <Typography
            variant="label"
            weight="semibold"
            textColor="var(--gy-text)"
            className="text-xs uppercase tracking-wider block"
          >
            Permission Matrix ({permissions.length} selected)
          </Typography>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WORKSPACE_PERMISSION_GROUPS.map((grp) => (
              <div
                key={grp.group}
                className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 space-y-2"
              >
                <Typography
                  variant="span"
                  weight="semibold"
                  textColor="var(--gy-text)"
                  className="text-xs block"
                >
                  {grp.group}
                </Typography>
                <div className="space-y-1.5">
                  {grp.permissions.map((perm) => (
                    <Checkbox
                      key={perm.key}
                      checked={permissions.includes(perm.key)}
                      onChange={() => toggleCustomRolePermission(perm.key)}
                      label={perm.label}
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3">
          <div>
            <Typography
              variant="span"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-xs block"
            >
              Default Role for New Workspace Entrants
            </Typography>
            <Typography
              variant="small"
              textColor="var(--gy-text-secondary)"
              className="text-[11px]"
            >
              Automatically applies when members join the virtual office without
              an override.
            </Typography>
          </div>
          <Toggle
            checked={isDefault}
            onChange={(e) => setCustomRoleDefault(e.target.checked)}
            aria-label="Default role toggle"
          />
        </div>
      </form>
    </Modal>
  );
};
