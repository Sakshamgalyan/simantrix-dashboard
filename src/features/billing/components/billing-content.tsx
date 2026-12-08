"use client";

import { useMemo } from "react";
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
import { Lock, RotateCw } from "lucide-react";
import { PageHero } from "@/components/layout/common/hero";
import { pageParams } from "@/features/common/pagination";
import { POLL_INTERVAL_MS } from "@/store";
import {
  useGetMyInvoicesQuery,
  useGetMyPaymentsQuery,
} from "@/features/subscription/context/api";
import { useMyBilling } from "@/features/subscription/billing-api";
import { BILLING_TABS } from "@/features/billing/common/constants";
import { useBilling } from "@/features/billing/context";
import {
  setBillingPageAction,
  setBillingTabAction,
} from "@/features/billing/context/action";
import type { BillingTab } from "@/features/billing/types";
import { InvoicesTable } from "@/features/billing/components/invoices-table";
import { PaymentsTable } from "@/features/billing/components/payments-table";

const BillingPlansPanel = dynamic(
  () =>
    import("@/features/billing/components/billing-plans-panel").then(
      (m) => m.BillingPlansPanel,
    ),
  {
    ssr: false,
    loading: () => <Skeleton height="320px" />,
  },
);

const POLLING = {
  pollingInterval: POLL_INTERVAL_MS,
  skipPollingIfUnfocused: true,
} as const;

export const BillingContent = () => {
  const { state, dispatch } = useBilling();
  const { tab, page } = state;
  const {
    data: billingData,
    error: billingError,
    forbidden,
    loading,
    reload,
  } = useMyBilling();

  const queryParams = useMemo(() => pageParams(page), [page]);
  const invoicesQuery = useGetMyInvoicesQuery(queryParams, {
    ...POLLING,
    skip: forbidden || tab !== "INVOICES",
  });
  const paymentsQuery = useGetMyPaymentsQuery(queryParams, {
    ...POLLING,
    skip: forbidden || tab !== "PAYMENTS",
  });

  if (forbidden) {
    return (
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-[var(--gy-warning)]/15 text-[var(--gy-warning)]">
            <Lock className="size-5" />
          </div>
          <div>
            <Typography
              variant="h3"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-sm sm:text-base"
            >
              Access Restricted
            </Typography>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Only organization owners and administrators can manage
              subscriptions, billing history, and tax invoices.
            </Typography>
          </div>
        </div>
      </Card>
    );
  }

  if (loading && !billingData) {
    return (
      <div className="space-y-4">
        <Skeleton height="110px" />
        <Skeleton height="360px" />
      </div>
    );
  }

  if (!billingData) {
    return (
      <div className="space-y-3">
        <Banner
          variant="danger"
          size="sm"
          bannerStyle="subtle"
          description={billingError ?? "Couldn't load billing details."}
        />
        <Button size="sm" variant="secondary" onClick={() => void reload()}>
          Try again
        </Button>
      </div>
    );
  }

  const sub = billingData.subscription;
  const invoices = invoicesQuery.data?.data ?? [];
  const invoicesMeta = invoicesQuery.data?.meta;
  const payments = paymentsQuery.data?.data ?? [];
  const paymentsMeta = paymentsQuery.data?.meta;

  return (
    <div className="space-y-5">
      <PageHero
        title="Subscription, Invoices & Billing"
        description="Manage workplace tiers, seat allocation, GST-compliant tax invoices, and Razorpay payment history from one unified console."
        chips={
          <>
            <Chip variant="soft" size="sm">
              Billing &amp; Plans
            </Chip>
            <Chip variant={sub?.isActivePaid ? "success" : "neutral"} size="sm">
              {sub?.isActivePaid ? "Active subscription" : "Free tier"}
            </Chip>
            <Chip variant="neutral" size="sm">
              {billingData.seats.used} of{" "}
              {billingData.seats.purchased || billingData.seats.used} seats used
            </Chip>
          </>
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              <RotateCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
            }
            disabled={loading}
            onClick={() => void reload()}
          >
            Refresh
          </Button>
        }
      />

      <div className="w-full sm:w-fit">
        <Tabs
          items={BILLING_TABS}
          activeTab={tab}
          onTabChange={(id) => dispatch(setBillingTabAction(id as BillingTab))}
          variant="card"
          size="sm"
        />
      </div>

      {tab === "PLANS" ? (
        <BillingPlansPanel data={billingData} />
      ) : (
        <Card
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          {tab === "INVOICES" ? (
            <InvoicesTable
              invoices={invoices}
              meta={invoicesMeta}
              onPageChange={(p) => dispatch(setBillingPageAction(p))}
            />
          ) : (
            <PaymentsTable
              payments={payments}
              meta={paymentsMeta}
              onPageChange={(p) => dispatch(setBillingPageAction(p))}
            />
          )}
        </Card>
      )}
    </div>
  );
};
