"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@galyan/theme";
import { Chip, Input, Modal, Typography } from "@galyan/ui";
import {
  Bell,
  CornerDownLeft,
  Moon,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { DASHBOARD_ROUTES } from "@/components/layout/routes";
import { useConsoleScope } from "@/components/layout/scope-context";
import { hasOrgRole, hasPermission } from "@/utils/roles";

interface PaletteCommand {
  id: string;
  label: string;
  description: string;
  group: string;
  badge?: string;
  icon: React.ReactNode;
  run: () => void;
}

const LEGACY_REDIRECT_PATHS = new Set([
  "admin/realtime",
  "admin/queues",
  "organization/subscription",
  "organization/departments",
]);

export const CommandPalette: React.FC = () => {
  const router = useRouter();
  const scope = useConsoleScope();
  const { user } = useAuth();
  const { resolvedMode, setColorMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const commands = useMemo<PaletteCommand[]>(() => {
    const routeCommands: PaletteCommand[] = DASHBOARD_ROUTES.filter((route) => {
      if (LEGACY_REDIRECT_PATHS.has(route.path)) return false;
      if (route.scope !== "shared" && route.scope !== scope) return false;
      if (route.permission && !hasPermission(user, route.permission))
        return false;
      if (scope === "workspace" && !hasOrgRole(user, route.orgRoles))
        return false;
      return true;
    }).map((route) => {
      const Icon = route.icon;
      return {
        id: `route:${route.path}`,
        label: route.label,
        description: route.description,
        group: route.group,
        badge: route.badge,
        icon: <Icon className="size-4 text-[var(--gy-primary)]" />,
        run: () => {
          router.push(`/${route.path}`);
          closePalette();
        },
      };
    });

    const quickCommands: PaletteCommand[] = [
      {
        id: "action:toggle-theme",
        label:
          resolvedMode === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode",
        description: "Toggle the console color appearance immediately",
        group: "Preferences",
        icon:
          resolvedMode === "dark" ? (
            <Sun className="size-4 text-amber-400" />
          ) : (
            <Moon className="size-4 text-[var(--gy-info)]" />
          ),
        run: () => {
          setColorMode(resolvedMode === "dark" ? "light" : "dark");
          closePalette();
        },
      },
      {
        id: "action:notifications",
        label: "View Notification Feed",
        description: "Review alerts, security advisories, and system notices",
        group: "Quick Actions",
        icon: <Bell className="size-4 text-[var(--gy-primary)]" />,
        run: () => {
          router.push(
            scope === "admin"
              ? "/admin/notifications"
              : "/organization/notifications",
          );
          closePalette();
        },
      },
    ];

    return [...routeCommands, ...quickCommands];
  }, [closePalette, resolvedMode, router, scope, setColorMode, user]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(needle) ||
        cmd.description.toLowerCase().includes(needle) ||
        cmd.group.toLowerCase().includes(needle),
    );
  }, [commands, query]);

  const safeIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + filtered.length) % filtered.length,
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[safeIndex]?.run();
    } else if (event.key === "Escape") {
      closePalette();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="flex h-9 items-center gap-2 rounded-full border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 text-xs text-[var(--gy-text-secondary)] transition-colors hover:border-[var(--gy-border-strong)] hover:text-[var(--gy-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gy-primary)]"
      >
        <Search className="size-3.5 text-[var(--gy-text-subtle)]" />
        <Typography variant="span" className="hidden sm:inline text-xs">
          Search
        </Typography>
        <kbd className="hidden md:inline-flex items-center rounded border border-[var(--gy-border)] bg-[var(--gy-surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--gy-text-subtle)]">
          ⌘K
        </kbd>
      </button>

      <Modal
        isOpen={open}
        onClose={closePalette}
        size="lg"
        position="top"
        variant="glass"
        showCloseButton={false}
        className="overflow-hidden"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-[var(--gy-border)] pb-3">
            <Input
              autoFocus
              fullWidth
              clearable
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onClear={() => {
                setQuery("");
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={`Search ${scope === "admin" ? "admin" : "workspace"} pages and commands...`}
              leftIcon={
                <Search className="size-4 text-[var(--gy-text-subtle)]" />
              }
            />
          </div>

          <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Sparkles className="mb-2 size-5 text-[var(--gy-text-subtle)]" />
                <Typography
                  variant="p"
                  weight="medium"
                  className="text-sm text-[var(--gy-text)]"
                >
                  No matching commands
                </Typography>
                <Typography
                  variant="small"
                  className="text-xs text-[var(--gy-text-secondary)]"
                >
                  Try searching for people, projects, billing, or analytics.
                </Typography>
              </div>
            ) : (
              filtered.map((cmd, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={cmd.run}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? "bg-[var(--gy-primary)]/12 text-[var(--gy-text)]"
                        : "hover:bg-[var(--gy-surface-hover)] text-[var(--gy-text)]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface)]">
                        {cmd.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Typography
                            variant="span"
                            weight="semibold"
                            className="truncate text-xs text-[var(--gy-text)]"
                          >
                            {cmd.label}
                          </Typography>
                          {cmd.badge && (
                            <Chip size="sm" variant="soft">
                              {cmd.badge}
                            </Chip>
                          )}
                        </div>
                        <Typography
                          variant="small"
                          className="block truncate text-[11px] text-[var(--gy-text-secondary)]"
                        >
                          {cmd.description}
                        </Typography>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Typography
                        variant="small"
                        className="hidden sm:inline text-[10px] font-medium uppercase tracking-wider text-[var(--gy-text-subtle)]"
                      >
                        {cmd.group}
                      </Typography>
                      {isActive && (
                        <CornerDownLeft className="size-3.5 text-[var(--gy-primary)]" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--gy-border)] pt-2 text-[11px] text-[var(--gy-text-subtle)]">
            <Typography variant="small" className="text-[11px]">
              Use ↑ ↓ to navigate · Enter to open · Esc to close
            </Typography>
            <Typography variant="small" className="font-mono text-[11px]">
              {filtered.length} results
            </Typography>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CommandPalette;
