export type BillingTab = "PLANS" | "INVOICES" | "PAYMENTS";

export interface BillingState {
  tab: BillingTab;
  page: number;
}
