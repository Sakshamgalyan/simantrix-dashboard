export interface OrgFeatureState {
  /** Backend feature key, e.g. `ai_agent`, `virtual_office`. */
  key: string;
  name?: string;
  description?: string;
  category?: string;
  minTier?: string;
  /** Included in the current plan, add-on, or platform grant. */
  isAllowed: boolean;
  /** Enabled in this organization. */
  isEnabled: boolean;
  isGloballyEnabled?: boolean;
  isBlockedByPlatform?: boolean;
  overrideStatus?: "GRANTED" | "BLOCKED" | null;
  hasActiveAddon?: boolean;
  addonExpiresAt?: string | null;
  isAddon?: boolean;
  addonPriceMonthly?: number | null;
  isBeta?: boolean;
  customLimit?: number | null;
}
