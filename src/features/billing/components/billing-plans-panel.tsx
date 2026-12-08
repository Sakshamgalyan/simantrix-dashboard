"use client";

import { SubscriptionProvider } from "@/features/subscription/context";
import type { MyBilling } from "@/features/subscription/types/api";
import { BillingPlansBody } from "@/features/billing/components/billing-plans-body";

export const BillingPlansPanel = ({ data }: { data: MyBilling }) => (
  <SubscriptionProvider>
    <BillingPlansBody data={data} />
  </SubscriptionProvider>
);
