import type {
  FeatureDialog,
  OverrideAccessMode,
} from "@/features/feature-flags/types/state";

export type FeatureFlagsAction =
  | { type: "SET_REFRESHING"; payload: boolean }
  | { type: "SET_CATEGORY"; payload: string }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_DIALOG"; payload: FeatureDialog }
  | { type: "SET_SUBMITTING"; payload: boolean }
  | { type: "SET_TOGGLING"; payload: string | null }
  | { type: "SET_IMPORTING"; payload: boolean }
  | { type: "SET_OVERRIDE_ORG_ID"; payload: string }
  | { type: "SET_OVERRIDE_MODE"; payload: OverrideAccessMode }
  | { type: "SET_OVERRIDE_CUSTOM_LIMIT"; payload: string }
  | { type: "SET_OVERRIDE_NOTES"; payload: string }
  | { type: "SET_OVERRIDE_EXPIRES_AT"; payload: string }
  | { type: "RESET_OVERRIDE_FORM" };
