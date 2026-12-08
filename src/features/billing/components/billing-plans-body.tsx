"use client";

import dynamic from "next/dynamic";
import {
  Banner,
  Button,
  Card,
  Chip,
  Skeleton,
  Tabs,
  Typography,
} from "@galyan/ui";
import { CreditCard, Sparkles } from "lucide-react";
import { formatDate } from "@/utils/format";
import {
  LONG_LIVED_QUERY,
  useGetFinancePlansQuery,
  useGetPaymentsConfigQuery,
} from "@/features/payments/context/api";
import {
  ACTIVE_PLANS,
  CYCLE_TABS,
} from "@/features/subscription/common/constants";
import { useSubscription } from "@/features/subscription/context";
import {
  closeCheckoutAction,
  openCheckoutAction,
  setCycleAction,
} from "@/features/subscription/context/action";
import type {
  BillingCycle,
  MyBilling,
  PlanTier,
} from "@/features/subscription/types/api";
import { CurrentPlan } from "@/features/subscription/components/current-plan";
import { PlanCard } from "@/features/subscription/components/plan-card";

const CheckoutModal = dynamic(
  () =>
    import("@/features/subscription/components/checkout-modal").then(
      (m) => m.CheckoutModal,
    ),
  { ssr: false },
);

export const BillingPlansBody = ({ data }: { data: MyBilling }) => {
  const { state, dispatch } = useSubscription();
  const { cycle, checkout, checkoutKey } = state;

  const plansQuery = useGetFinancePlansQuery(ACTIVE_PLANS, LONG_LIVED_QUERY);
  const configQuery = useGetPaymentsConfigQuery(undefined, LONG_LIVED_QUERY);
  const plans = plansQuery.data ?? [];
  const config = configQuery.data;
  const paymentsEnabled = config?.enabled ?? false;
  const sub = data.subscription;

  const choose = (planTier: PlanTier) =>
    dispatch(
      openCheckoutAction({
        purpose: "PLAN",
        planTier,
        billingCycle: cycle,
        seats: 1,
      }),
    );

  return (
    <div className="space-y-5">
      <CurrentPlan
        data={data}
        onAddSeats={() =>
          dispatch(openCheckoutAction({ purpose: "SEATS", seats: 1 }))
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-[var(--gy-primary)]" />
            <Typography
              variant="h3"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-base sm:text-lg"
            >
              Available plans
            </Typography>
          </div>
          <Typography
            variant="p"
            textColor="var(--gy-text-secondary)"
            className="text-xs sm:text-sm"
          >
            Per-seat pricing in INR;{" "}
            {config?.taxPercent
              ? `${config.taxPercent}% GST is applied at checkout.`
              : "taxes included at checkout."}
          </Typography>
        </div>
        <div className="w-full sm:w-56 shrink-0">
          <Tabs
            items={CYCLE_TABS}
            activeTab={cycle}
            onTabChange={(id) => dispatch(setCycleAction(id as BillingCycle))}
            variant="card"
            size="sm"
            fullWidth
          />
        </div>
      </div>

      {config && !paymentsEnabled && (
        <Banner
          variant="warning"
          size="sm"
          bannerStyle="subtle"
          description="Online payments are currently paused. To upgrade or modify your workspace plan, contact your Simantrix account representative."
        />
      )}

      {plansQuery.isLoading && plans.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height="280px" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              cycle={cycle}
              current={Boolean(
                sub?.isActivePaid &&
                sub.planTier === plan.planTier &&
                sub.billingCycle === cycle,
              )}
              onChoose={() => choose(plan.planTier)}
            />
          ))}
        </div>
      )}

      <CheckoutModal
        key={checkoutKey}
        request={checkout}
        paymentsEnabled={paymentsEnabled}
        onClose={() => dispatch(closeCheckoutAction())}
      />

      {data.availableAddons && data.availableAddons.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-[var(--gy-primary)]" />
            <Typography
              variant="h3"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-base sm:text-lg"
            >
              Modular Feature Add-ons
            </Typography>
          </div>
          <Typography
            variant="p"
            textColor="var(--gy-text-secondary)"
            className="text-xs sm:text-sm"
          >
            Subscribe to individual platform modules independently of your base
            plan tier.
          </Typography>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.availableAddons.map((addon) => {
              const activeSub = (data.activeAddons ?? []).find(
                (a) =>
                  a.featureKey.toLowerCase() === addon.featureKey.toLowerCase(),
              );
              return (
                <Card
                  key={addon.featureKey}
                  variant="elevated"
                  radius="xl"
                  padding="md"
                  className="border border-[var(--gy-border)] bg-[var(--gy-surface)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Typography
                        variant="h4"
                        weight="semibold"
                        textColor="var(--gy-text)"
                        className="text-sm"
                      >
                        {addon.name}
                      </Typography>
                      <Chip
                        size="xs"
                        variant={activeSub ? "success" : "primary"}
                      >
                        {activeSub
                          ? "Subscribed"
                          : `₹${addon.addonPriceMonthly}/mo`}
                      </Chip>
                    </div>
                    <Typography
                      variant="small"
                      textColor="var(--gy-text-secondary)"
                      className="text-xs line-clamp-2"
                    >
                      {addon.description}
                    </Typography>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--gy-border)] pt-2.5">
                    <Typography
                      variant="small"
                      textColor="var(--gy-text-subtle)"
                      className="text-[11px]"
                    >
                      {activeSub
                        ? `Renews ${formatDate(activeSub.currentPeriodEnd)}`
                        : `${addon.category} add-on`}
                    </Typography>
                    {!activeSub && (
                      <Button
                        variant="secondary"
                        size="xs"
                        disabled={!paymentsEnabled}
                        onClick={() =>
                          dispatch(
                            openCheckoutAction({
                              purpose: "ADDON_PURCHASE",
                              featureKey: addon.featureKey,
                              featureName: addon.name,
                              billingCycle: cycle,
                              seats: 1,
                            }),
                          )
                        }
                      >
                        Subscribe Add-on
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
