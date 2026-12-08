"use client";

import React from "react";
import { BillingProvider } from "@/features/billing/context";
import { BillingContent } from "@/features/billing/components/billing-content";
import type { BillingTab } from "@/features/billing/types";

const BillingPage = ({ initialTab }: { initialTab?: BillingTab }) => (
  <BillingProvider initialTab={initialTab}>
    <BillingContent />
  </BillingProvider>
);

export default BillingPage;
