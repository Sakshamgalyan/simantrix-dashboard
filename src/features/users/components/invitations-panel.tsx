"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Table,
  Typography,
  type Column,
} from "@galyan/ui";
import { Ban, Mail, RotateCcw, Search } from "lucide-react";
import { pageParams, tablePagination } from "@/features/common/pagination";
import { useDebounce } from "@/hooks/use-debounce";
import { useUsersContext } from "@/features/users/context";
import { useGetOrgInvitationsQuery } from "@/features/users/context/api";
import type { OrgInvitationRecord } from "@/features/users/types/api";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All invitations" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REVOKED", label: "Revoked" },
  { value: "EXPIRED", label: "Expired" },
];

const STATUS_CHIP: Record<
  OrgInvitationRecord["status"],
  "warning" | "success" | "danger" | "neutral"
> = {
  PENDING: "warning",
  ACCEPTED: "success",
  REVOKED: "danger",
  EXPIRED: "neutral",
};

export const InvitationsPanel = () => {
  const {
    state,
    setInviteFilterSearch,
    setInviteFilterStatus,
    setInviteFilterPage,
    revokeInvitation,
    openInviteDialog,
  } = useUsersContext();

  const { invitations, canManageTeam } = state;
  const debouncedSearch = useDebounce(invitations.search, 300);

  const query = useGetOrgInvitationsQuery(
    pageParams(invitations.page, {
      search: debouncedSearch || undefined,
      status: invitations.status !== "ALL" ? invitations.status : undefined,
    }),
  );

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const columns: Column<OrgInvitationRecord>[] = [
    {
      key: "email",
      header: "Invitee",
      accessor: (row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--gy-primary)]/10 text-[var(--gy-primary)]">
            <Mail className="size-4" />
          </div>
          <div className="min-w-0">
            <Typography
              variant="span"
              weight="semibold"
              textColor="var(--gy-text)"
              className="block truncate text-sm"
            >
              {row.email}
            </Typography>
            <Typography
              variant="small"
              textColor="var(--gy-text-subtle)"
              className="block text-xs"
            >
              {row.department || "No department specified"}
            </Typography>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Assigned role",
      accessor: (row) => (
        <Chip size="sm" variant="soft">
          {row.role}
        </Chip>
      ),
    },
    {
      key: "status",
      header: "Status",
      accessor: (row) => (
        <Chip size="sm" variant={STATUS_CHIP[row.status] ?? "neutral"}>
          {row.status}
        </Chip>
      ),
    },
    {
      key: "expiresAt",
      header: "Expires",
      accessor: (row) => (
        <Typography
          variant="small"
          textColor="var(--gy-text-secondary)"
          className="text-xs font-mono"
        >
          {new Date(row.expiresAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Typography>
      ),
    },
    ...(canManageTeam
      ? [
          {
            key: "actions",
            header: "Actions",
            align: "right" as const,
            headerAlign: "right" as const,
            accessor: (row: OrgInvitationRecord) =>
              row.status === "PENDING" ? (
                <div className="flex justify-end">
                  <Button
                    variant="danger-soft"
                    size="xs"
                    leftIcon={<Ban className="size-3" />}
                    isLoading={invitations.revokingId === row.id}
                    disabled={invitations.revokingId === row.id}
                    onClick={() => void revokeInvitation(row.id, row.email)}
                  >
                    Revoke
                  </Button>
                </div>
              ) : (
                <Typography
                  variant="small"
                  textColor="var(--gy-text-subtle)"
                  className="text-xs"
                >
                  —
                </Typography>
              ),
          },
        ]
      : []),
  ];

  const hasFilters =
    Boolean(invitations.search.trim()) || invitations.status !== "ALL";

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="md"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
    >
      <CardHeader className="border-b border-[var(--gy-border)] p-0 pb-3.5">
        <div className="flex w-full flex-col justify-between gap-3.5 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Typography
                variant="h4"
                weight="semibold"
                textColor="var(--gy-text)"
                className="text-base tracking-tight"
              >
                Workspace Invitations
              </Typography>
              <Chip variant="soft" size="xs">
                {meta?.total ?? rows.length} total
              </Chip>
            </div>
            <Typography
              variant="small"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Track pending invite tokens, monitor acceptance, and revoke stale
              links.
            </Typography>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
            <div className="w-full sm:w-56">
              <Input
                size="sm"
                placeholder="Search invitee email..."
                value={invitations.search}
                onChange={(e) => setInviteFilterSearch(e.target.value)}
                leftIcon={<Search className="size-3.5" />}
                clearable={Boolean(invitations.search)}
                onClear={() => setInviteFilterSearch("")}
                fullWidth
              />
            </div>
            <div className="w-full sm:w-40">
              <Dropdown
                size="sm"
                options={STATUS_OPTIONS}
                value={invitations.status}
                onChange={(val) => setInviteFilterStatus(val)}
              />
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="size-3" />}
                onClick={() => {
                  setInviteFilterSearch("");
                  setInviteFilterStatus("ALL");
                }}
              >
                Reset
              </Button>
            )}
            {canManageTeam && (
              <Button variant="primary" size="sm" onClick={openInviteDialog}>
                New Invite
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardBody className="p-0 pt-4">
        <div className="overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0">
          <Table<OrgInvitationRecord>
            columns={columns}
            data={rows}
            rowKey={(row) => row.id}
            hoverable
            size="md"
            isLoading={query.isLoading}
            skeletonRows={4}
            pagination={tablePagination(meta)}
            onPageChange={setInviteFilterPage}
            emptyStateLabel={
              hasFilters
                ? "No invitations match your filters"
                : "No invitations sent"
            }
            emptyStateMessage="Generate an invite link or directly provision teammates from Team Members."
            emptyStateIcon={<Mail className="size-6" />}
          />
        </div>
      </CardBody>
    </Card>
  );
};
