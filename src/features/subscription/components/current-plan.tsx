"use client";

import {
  Card,
  Chip,
  ProgressBar,
  Button,
  Typography,
  useToast,
} from "@galyan/ui";
import { Plus, Users, Sparkles, RotateCcw, XCircle } from "lucide-react";
import { formatDate } from "@/utils/format";
import { queryErrorMessage } from "@/store";
import { money, PLAN_LABELS } from "@/features/payments/common/constants";
import {
  useCancelSubscriptionMutation,
  useReactivateSubscriptionMutation,
} from "@/features/subscription/context/api";
import type { MyBilling } from "@/features/subscription/types/api";

export interface CurrentPlanProps {
  data: MyBilling;
  onAddSeats: () => void;
}

export const CurrentPlan = ({ data, onAddSeats }: CurrentPlanProps) => {
  const { toast } = useToast();
  const [cancelSubscription, { isLoading: isCanceling }] =
    useCancelSubscriptionMutation();
  const [reactivateSubscription, { isLoading: isReactivating }] =
    useReactivateSubscriptionMutation();

  const sub = data.subscription;
  const purchased = data.seats.purchased;
  const used = data.seats.used;
  const pct =
    purchased > 0 ? Math.min(100, Math.round((used / purchased) * 100)) : 0;
  const planTier = sub?.planTier ?? data.planTier;
  const quotas = data.quotas;

  const handleCancelAtPeriodEnd = async () => {
    try {
      await cancelSubscription({
        reason: "Canceled from Organization Billing console",
        immediate: false,
      }).unwrap();
      toast.success(
        "Subscription scheduled to cancel at the end of the current period.",
      );
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to schedule cancellation."));
    }
  };

  const handleReactivate = async () => {
    try {
      await reactivateSubscription().unwrap();
      toast.success("Subscription renewal reactivated.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to reactivate subscription."));
    }
  };

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="md"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs space-y-4"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--gy-primary)]/15 text-[var(--gy-primary)]">
            <Sparkles className="size-6" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Typography
                variant="h3"
                weight="bold"
                textColor="var(--gy-text)"
                className="text-base sm:text-lg"
              >
                {PLAN_LABELS[planTier]} plan
              </Typography>
              <Chip variant={sub?.isActivePaid ? "success" : "soft"} size="xs">
                {sub?.isActivePaid
                  ? "Active"
                  : sub?.status === "trialing"
                    ? "Trial"
                    : (sub?.status ?? "No subscription")}
              </Chip>
              {sub?.isActivePaid && (
                <Chip variant="neutral" size="xs">
                  {sub.billingCycle === "YEARLY" ? "Yearly" : "Monthly"}
                </Chip>
              )}
              {sub?.cancelAtPeriodEnd && (
                <Chip variant="warning" size="xs">
                  Cancels {formatDate(sub.currentPeriodEnd)}
                </Chip>
              )}
            </div>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm leading-relaxed"
            >
              {sub?.isActivePaid
                ? `${money(sub.amount, sub.currency)} + GST per ${sub.billingCycle === "YEARLY" ? "year" : "month"} · ${sub.cancelAtPeriodEnd ? `access ends ${formatDate(sub.currentPeriodEnd)}` : `renews ${formatDate(sub.currentPeriodEnd)}`}`
                : sub?.status === "trialing"
                  ? `Trial ends ${formatDate(sub.currentPeriodEnd)}. Choose a plan below to keep your workspace.`
                  : "Choose a plan below to unlock paid features."}
            </Typography>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:shrink-0">
          <div className="w-full sm:w-56 space-y-1.5 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-sunken)] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[var(--gy-text-secondary)]">
                <Users className="size-3.5" />
                <Typography
                  variant="span"
                  textColor="var(--gy-text-secondary)"
                  className="text-xs"
                >
                  Seats
                </Typography>
              </span>
              <Typography
                variant="span"
                weight="medium"
                textColor="var(--gy-text)"
                className="text-xs"
              >
                {used} used{purchased > 0 ? ` of ${purchased}` : ""}
              </Typography>
            </div>
            <ProgressBar
              progress={pct}
              size="sm"
              variant={pct >= 90 ? "warning" : "primary"}
              showLabel={false}
            />
          </div>

          {sub?.isActivePaid && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="size-3.5" />}
                onClick={onAddSeats}
              >
                Add seats
              </Button>
              {sub.cancelAtPeriodEnd ? (
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isReactivating}
                  leftIcon={<RotateCcw className="size-3.5" />}
                  onClick={() => void handleReactivate()}
                >
                  Reactivate
                </Button>
              ) : (
                <Button
                  variant="danger-soft"
                  size="sm"
                  isLoading={isCanceling}
                  leftIcon={<XCircle className="size-3.5" />}
                  onClick={() => void handleCancelAtPeriodEnd()}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {quotas && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[var(--gy-border)]">
          <div className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs">
            <div className="text-[var(--gy-text-subtle)]">Max Workspaces</div>
            <div className="font-semibold text-[var(--gy-text)]">
              {quotas.maxWorkspaces}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs">
            <div className="text-[var(--gy-text-subtle)]">
              Rooms / Spaces Limit
            </div>
            <div className="font-semibold text-[var(--gy-text)]">
              {quotas.maxRooms} rooms / {quotas.maxSpaces} spaces
            </div>
          </div>
          <div className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs">
            <div className="text-[var(--gy-text-subtle)]">
              AI Monthly Tokens
            </div>
            <div className="font-semibold text-[var(--gy-text)]">
              {quotas.aiTokensUsedThisMonth.toLocaleString()} /{" "}
              {quotas.monthlyAiTokenLimit.toLocaleString()}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] px-3 py-2 text-xs">
            <div className="text-[var(--gy-text-subtle)]">Tax ID / GSTIN</div>
            <div className="font-semibold text-[var(--gy-text)] truncate">
              {quotas.taxId || "Not set (Org Settings)"}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
