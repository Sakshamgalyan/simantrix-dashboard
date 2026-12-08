"use client";

import React, { useMemo, useReducer } from "react";
import dynamic from "next/dynamic";
import { Menu, Typography, useToast, type MenuItem } from "@galyan/ui";
import { Building2, Check, ChevronsUpDown, PlusCircle } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useDashboardScope } from "@/components/layout/scope-context";

const CreateOrgModal = dynamic(
  () =>
    import("@/components/layout/header/create-org-modal").then(
      (m) => m.CreateOrgModal,
    ),
  { ssr: false },
);

interface SwitcherState {
  isCreateOpen: boolean;
  switchingId: string | null;
}

type SwitcherAction =
  | { type: "OPEN_CREATE" }
  | { type: "CLOSE_CREATE" }
  | { type: "SWITCHING"; orgId: string | null };

const reducer = (
  state: SwitcherState,
  action: SwitcherAction,
): SwitcherState => {
  switch (action.type) {
    case "OPEN_CREATE":
      return { ...state, isCreateOpen: true };
    case "CLOSE_CREATE":
      return { ...state, isCreateOpen: false };
    case "SWITCHING":
      return { ...state, switchingId: action.orgId };
    default:
      return state;
  }
};

export const OrgSwitcher: React.FC = () => {
  const { scope } = useDashboardScope();
  const { user, organization, organizations, switchOrganization } = useAuth();
  const { toast } = useToast();
  const [state, dispatch] = useReducer(reducer, {
    isCreateOpen: false,
    switchingId: null,
  });

  const activeOrgId = organization?.id ?? user?.organization?.id ?? "";
  const activeOrgName =
    organization?.name ?? user?.organization?.name ?? "Select Workspace";

  const menuItems = useMemo<MenuItem[]>(() => {
    const items: MenuItem[] = organizations.map((org) => {
      const isCurrent = org.id === activeOrgId;
      return {
        id: `org:${org.id}`,
        icon: isCurrent ? (
          <Check className="size-4 text-emerald-500" />
        ) : (
          <Building2 className="size-4 text-[var(--gy-text-secondary)]" />
        ),
        label: (
          <div className="flex w-full items-center justify-between gap-2 text-left">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-semibold text-[var(--gy-text)]">
                {org.name ?? org.slug ?? "Organization"}
              </span>
              <span className="text-[10px] text-[var(--gy-text-subtle)]">
                Role: {org.role} · {org.planTier ?? "FREE"}
              </span>
            </div>
          </div>
        ),
      };
    });

    if (items.length > 0) {
      items.push({ id: "divider", label: "", divider: true });
    }

    items.push({
      id: "create-org",
      icon: <PlusCircle className="size-4 text-[var(--gy-primary)]" />,
      label: (
        <div className="flex flex-col text-left">
          <span className="text-xs font-semibold text-[var(--gy-primary)]">
            Create new organization
          </span>
          <span className="text-[10px] text-[var(--gy-text-subtle)]">
            Launch another isolated workspace
          </span>
        </div>
      ),
    });

    return items;
  }, [organizations, activeOrgId]);

  if (scope === "admin" && !user?.organization && organizations.length === 0) {
    return null;
  }

  const handleSelect = async (id: string) => {
    if (id === "create-org") {
      dispatch({ type: "OPEN_CREATE" });
      return;
    }
    if (!id.startsWith("org:")) return;
    const targetId = id.slice(4);
    if (targetId === activeOrgId || state.switchingId) return;

    dispatch({ type: "SWITCHING", orgId: targetId });
    const res = await switchOrganization(targetId);
    dispatch({ type: "SWITCHING", orgId: null });

    if (res.success) {
      toast.success("Switched active organization workspace.");
    } else {
      toast.error(res.error ?? "Failed to switch organization.");
    }
  };

  return (
    <>
      <Menu
        items={menuItems}
        onItemClick={(itemId) => void handleSelect(itemId)}
        trigger={
          <button
            type="button"
            disabled={Boolean(state.switchingId)}
            aria-label="Switch organization workspace"
            className="hidden sm:flex items-center gap-2 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-sunken)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--gy-border-hover)]"
          >
            <Building2 className="size-3.5 shrink-0 text-[var(--gy-primary)]" />
            <div className="max-w-[140px]">
              <Typography
                variant="span"
                weight="semibold"
                textColor="var(--gy-text)"
                className="block truncate text-xs"
              >
                {state.switchingId ? "Switching..." : activeOrgName}
              </Typography>
            </div>
            <ChevronsUpDown className="size-3.5 shrink-0 text-[var(--gy-text-subtle)]" />
          </button>
        }
      />

      {state.isCreateOpen && (
        <CreateOrgModal
          isOpen={state.isCreateOpen}
          onClose={() => dispatch({ type: "CLOSE_CREATE" })}
        />
      )}
    </>
  );
};
