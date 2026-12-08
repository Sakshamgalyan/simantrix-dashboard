"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Banner, Button, Card, Chip, EmptyState, Typography } from "@galyan/ui";
import { Pencil, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { useUsersContext } from "@/features/users/context";

const CustomRoleModal = dynamic(
  () =>
    import("@/features/users/components/custom-role-modal").then(
      (m) => m.CustomRoleModal,
    ),
  { ssr: false },
);

export const CustomRolesPanel = () => {
  const { state, openCustomRoleModal, deleteCustomRole } = useUsersContext();

  const { customRoles, canManageTeam } = state;
  const maxSlots = 5;
  const slotsRemaining = Math.max(0, maxSlots - customRoles.length);

  return (
    <div className="space-y-4">
      <Banner
        variant="info"
        size="sm"
        bannerStyle="subtle"
        title={`5-Slot Workspace RBAC Architecture (${customRoles.length}/${maxSlots} slots active)`}
        description="Simantrix enforces a predictable 5-slot custom role budget per tenant so room access rules and 3D office permissions remain fast and auditable."
      />

      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--gy-border)] pb-3.5">
          <div>
            <Typography
              variant="h4"
              weight="semibold"
              textColor="var(--gy-text)"
              className="text-base tracking-tight"
            >
              Configured Custom Roles
            </Typography>
            <Typography
              variant="small"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Assign custom roles to team members via Member Settings or gate
              private 3D meeting rooms.
            </Typography>
          </div>

          {canManageTeam && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="size-3.5" />}
              disabled={slotsRemaining === 0}
              onClick={() => openCustomRoleModal(null)}
            >
              {slotsRemaining === 0
                ? "All 5 Slots Filled"
                : `Create Role (${slotsRemaining} left)`}
            </Button>
          )}
        </div>

        {customRoles.length === 0 ? (
          <EmptyState
            variant="glass"
            size="sm"
            icon={<ShieldCheck className="size-8" />}
            title="No custom workspace roles defined"
            description="Create up to 5 tailored roles (such as Engineering Lead, Client Observer, or Moderator) with granular virtual office permissions."
            action={
              canManageTeam ? (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="size-3.5" />}
                  onClick={() => openCustomRoleModal(null)}
                >
                  Create First Custom Role
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {customRoles.map((role) => (
              <Card
                key={role.id}
                variant="elevated"
                radius="xl"
                padding="md"
                className="flex flex-col justify-between border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Chip size="xs" variant="primary">
                        Slot {role.slotNumber}
                      </Chip>
                      {role.isDefault && (
                        <Chip size="xs" variant="success">
                          Default
                        </Chip>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[var(--gy-text-subtle)] shrink-0">
                      <Users className="size-3.5" />
                      <Typography
                        variant="span"
                        textColor="var(--gy-text-secondary)"
                        className="text-xs font-mono"
                      >
                        {role._count?.members ?? 0}
                      </Typography>
                    </div>
                  </div>

                  <div>
                    <Typography
                      variant="h4"
                      weight="semibold"
                      textColor="var(--gy-text)"
                      className="text-sm sm:text-base truncate"
                    >
                      {role.name}
                    </Typography>
                    <Typography
                      variant="p"
                      textColor="var(--gy-text-secondary)"
                      className="text-xs mt-1 line-clamp-2"
                    >
                      {role.description ||
                        "Custom organization permission policy."}
                    </Typography>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(role.permissions ?? []).slice(0, 6).map((perm) => (
                      <Chip key={perm} size="xs" variant="neutral">
                        {perm}
                      </Chip>
                    ))}
                    {(role.permissions ?? []).length > 6 && (
                      <Chip size="xs" variant="soft">
                        +{(role.permissions ?? []).length - 6} more
                      </Chip>
                    )}
                  </div>
                </div>

                {canManageTeam && (
                  <div className="mt-4 pt-3 border-t border-[var(--gy-border)] flex items-center justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="xs"
                      leftIcon={<Pencil className="size-3" />}
                      onClick={() => openCustomRoleModal(role)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger-soft"
                      size="xs"
                      leftIcon={<Trash2 className="size-3" />}
                      onClick={() => void deleteCustomRole(role.id, role.name)}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </Card>

      <CustomRoleModal />
    </div>
  );
};
