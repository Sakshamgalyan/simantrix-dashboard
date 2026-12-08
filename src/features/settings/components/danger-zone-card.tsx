"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Button,
  Input,
  Typography,
} from "@galyan/ui";
import { AlertTriangle, Trash2 } from "lucide-react";

export interface DangerZoneCardProps {
  organizationName: string;
  organizationStatus?: string;
  confirmName: string;
  deactivating: boolean;
  onConfirmNameChange: (val: string) => void;
  onToggleSuspend: () => void;
  onDeletePermanent: () => void;
}

export const DangerZoneCard = ({
  organizationName,
  organizationStatus,
  confirmName,
  deactivating,
  onConfirmNameChange,
  onToggleSuspend,
  onDeletePermanent,
}: DangerZoneCardProps) => {
  const isSuspended = organizationStatus === "SUSPENDED";
  const confirmed =
    Boolean(organizationName) && confirmName === organizationName;

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="lg"
      className="border border-[var(--gy-danger)]/40 bg-[var(--gy-danger)]/5 shadow-xs space-y-4"
    >
      <CardHeader>
        <div className="flex items-center gap-2.5 text-[var(--gy-danger)]">
          <div className="grid size-9 place-items-center rounded-xl bg-[var(--gy-danger)]/15 text-[var(--gy-danger)] shrink-0">
            <AlertTriangle className="size-4.5" />
          </div>
          <div>
            <Typography
              variant="h3"
              weight="bold"
              textColor="var(--gy-danger)"
              className="text-base sm:text-lg"
            >
              Danger zone
            </Typography>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm mt-0.5"
            >
              Suspend access temporarily or permanently delete your organization
              workspace, virtual office, and subscriptions.
            </Typography>
          </div>
        </div>
      </CardHeader>
      <CardBody className="mt-2">
        <div className="max-w-lg space-y-3">
          <Typography
            variant="p"
            textColor="var(--gy-text-secondary)"
            className="text-xs sm:text-sm"
          >
            Type{" "}
            <Typography
              variant="span"
              weight="bold"
              textColor="var(--gy-text)"
              className="font-mono"
            >
              {organizationName}
            </Typography>{" "}
            to confirm destructive organization lifecycle actions.
          </Typography>
          <Input
            type="text"
            size="sm"
            aria-label="Confirm organization name"
            value={confirmName}
            onChange={(e) => onConfirmNameChange(e.target.value)}
            placeholder="Confirm organization name"
            fullWidth
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={onToggleSuspend}
              disabled={!confirmed || deactivating}
              isLoading={deactivating}
              loadingText="Updating status..."
            >
              {isSuspended ? "Reactivate organization" : "Suspend organization"}
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="size-3.5" />}
              onClick={onDeletePermanent}
              disabled={!confirmed || deactivating}
              isLoading={deactivating}
              loadingText="Deleting..."
            >
              Delete organization permanently
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
