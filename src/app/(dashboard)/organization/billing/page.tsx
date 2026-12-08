import BillingPage from "@/features/billing/page";
import type { BillingTab } from "@/features/billing/types";

const parseBillingTab = (raw?: string): BillingTab => {
  const val = (raw ?? "").toUpperCase();
  if (val === "INVOICES") return "INVOICES";
  if (val === "PAYMENTS") return "PAYMENTS";
  return "PLANS";
};

const OrganizationBillingRoutePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) => {
  const { tab } = await searchParams;
  return <BillingPage initialTab={parseBillingTab(tab)} />;
};

export default OrganizationBillingRoutePage;
