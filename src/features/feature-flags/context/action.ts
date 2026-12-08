import type {
  FeatureDialog,
  FeatureFlagsAction,
  OverrideAccessMode,
} from "@/features/feature-flags/types";

export const setRefreshing = (refreshing: boolean): FeatureFlagsAction => ({
  type: "SET_REFRESHING",
  payload: refreshing,
});

export const setCategory = (category: string): FeatureFlagsAction => ({
  type: "SET_CATEGORY",
  payload: category,
});

export const setSearch = (term: string): FeatureFlagsAction => ({
  type: "SET_SEARCH",
  payload: term,
});

export const setDialog = (dialog: FeatureDialog): FeatureFlagsAction => ({
  type: "SET_DIALOG",
  payload: dialog,
});

export const setSubmitting = (submitting: boolean): FeatureFlagsAction => ({
  type: "SET_SUBMITTING",
  payload: submitting,
});

export const setToggling = (featureKey: string | null): FeatureFlagsAction => ({
  type: "SET_TOGGLING",
  payload: featureKey,
});

export const setImporting = (importing: boolean): FeatureFlagsAction => ({
  type: "SET_IMPORTING",
  payload: importing,
});

export const setOverrideOrgId = (orgId: string): FeatureFlagsAction => ({
  type: "SET_OVERRIDE_ORG_ID",
  payload: orgId,
});

export const setOverrideMode = (
  mode: OverrideAccessMode,
): FeatureFlagsAction => ({
  type: "SET_OVERRIDE_MODE",
  payload: mode,
});

export const setOverrideCustomLimit = (limit: string): FeatureFlagsAction => ({
  type: "SET_OVERRIDE_CUSTOM_LIMIT",
  payload: limit,
});

export const setOverrideNotes = (notes: string): FeatureFlagsAction => ({
  type: "SET_OVERRIDE_NOTES",
  payload: notes,
});

export const setOverrideExpiresAt = (
  expiresAt: string,
): FeatureFlagsAction => ({
  type: "SET_OVERRIDE_EXPIRES_AT",
  payload: expiresAt,
});

export const resetOverrideForm = (): FeatureFlagsAction => ({
  type: "RESET_OVERRIDE_FORM",
});
