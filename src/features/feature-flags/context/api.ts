import { dashboardApi } from "@/store";
import type {
  CreateFeatureRequest,
  DeleteFeatureResponse,
  FeatureFlag,
  FeatureFlagsOverview,
  FeatureOrgLookup,
  FeatureOverridesResponse,
  ImportDefaultsResponse,
  UpdateFeatureRequest,
  UpsertFeatureOverrideRequest,
} from "@/features/feature-flags/types";

/** A catalog change also changes what each organization's feature list shows. */
const CATALOG_CHANGE_TAGS = ["FeatureFlags", "OrgFeatures"] as const;

/** Feature catalog (developer console). */
export const featureFlagsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    /** Catalog + adoption across organizations + summary. */
    getFeatureFlags: build.query<FeatureFlagsOverview, void>({
      query: () => "/feature-flags",
      providesTags: ["FeatureFlags"],
    }),

    createFeature: build.mutation<FeatureFlag, CreateFeatureRequest>({
      query: (body) => ({ url: "/feature-flags", method: "POST", body }),
      invalidatesTags: [...CATALOG_CHANGE_TAGS],
    }),

    updateFeature: build.mutation<
      FeatureFlag,
      { featureKey: string; body: UpdateFeatureRequest }
    >({
      query: ({ featureKey, body }) => ({
        url: `/feature-flags/${encodeURIComponent(featureKey)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [...CATALOG_CHANGE_TAGS],
    }),

    /** Deletes the feature and clears it from every organization's settings. */
    deleteFeature: build.mutation<DeleteFeatureResponse, string>({
      query: (featureKey) => ({
        url: `/feature-flags/${encodeURIComponent(featureKey)}`,
        method: "DELETE",
      }),
      invalidatesTags: [...CATALOG_CHANGE_TAGS],
    }),

    /** Adds every built-in feature missing from the catalog. */
    importDefaultFeatures: build.mutation<ImportDefaultsResponse, void>({
      query: () => ({ url: "/feature-flags/import-defaults", method: "POST" }),
      invalidatesTags: [...CATALOG_CHANGE_TAGS],
    }),

    getOverrideOrgs: build.query<FeatureOrgLookup[], void>({
      query: () => "/feature-flags/orgs/lookup",
      providesTags: ["Organizations"],
    }),

    getFeatureOverrides: build.query<FeatureOverridesResponse, string>({
      query: (featureKey) =>
        `/feature-flags/${encodeURIComponent(featureKey)}/orgs`,
      providesTags: (_res, _err, featureKey) => [
        { type: "FeatureFlags", id: `overrides-${featureKey}` },
      ],
    }),

    upsertOrgFeatureOverride: build.mutation<
      void,
      { featureKey: string; orgId: string; body: UpsertFeatureOverrideRequest }
    >({
      query: ({ featureKey, orgId, body }) => ({
        url: `/feature-flags/${encodeURIComponent(featureKey)}/orgs/${encodeURIComponent(orgId)}`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        ...CATALOG_CHANGE_TAGS,
        { type: "FeatureFlags", id: `overrides-${arg.featureKey}` },
      ],
    }),

    deleteOrgFeatureOverride: build.mutation<
      void,
      { featureKey: string; orgId: string }
    >({
      query: ({ featureKey, orgId }) => ({
        url: `/feature-flags/${encodeURIComponent(featureKey)}/orgs/${encodeURIComponent(orgId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, arg) => [
        ...CATALOG_CHANGE_TAGS,
        { type: "FeatureFlags", id: `overrides-${arg.featureKey}` },
      ],
    }),
  }),
});

export const {
  useGetFeatureFlagsQuery,
  useCreateFeatureMutation,
  useUpdateFeatureMutation,
  useDeleteFeatureMutation,
  useImportDefaultFeaturesMutation,
  useGetOverrideOrgsQuery,
  useGetFeatureOverridesQuery,
  useUpsertOrgFeatureOverrideMutation,
  useDeleteOrgFeatureOverrideMutation,
} = featureFlagsApi;
