import { dashboardApi } from "@/store";
import type { OrgSettings } from "@/types/dashboard";
import type {
  UpdateOrgProfileRequest,
  UpdateOrgSettingsRequest,
} from "@/features/settings/types/api";

export type { UpdateOrgProfileRequest, UpdateOrgSettingsRequest };

/**
 * Organization profile and general settings. The profile itself is read from `useAuth().organization`
 * (the auth context loads `/organizations/current` once per session), so only the settings are queried here.
 */
export const orgSettingsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    /** The backend returns `{ timezone, locale, workingDays }`. */
    getOrgSettings: build.query<OrgSettings | null, void>({
      query: () => "/organizations/current/settings",
      providesTags: ["OrgSettings"],
    }),

    updateOrgSettings: build.mutation<void, UpdateOrgSettingsRequest>({
      // Sends timezone, locale, and synced workingDays (Unknown fields rejected by DTO whitelist)
      query: ({ timezone, locale, workingDays }) => ({
        url: "/organizations/current/settings",
        method: "PATCH",
        body: {
          timezone,
          locale,
          ...(Array.isArray(workingDays) ? { workingDays } : {}),
        },
      }),
      invalidatesTags: ["OrgSettings", "Hrms"],
    }),

    /** Updates the organization profile; callers refresh the auth session afterwards. */
    updateOrgProfile: build.mutation<void, UpdateOrgProfileRequest>({
      query: (body) => ({
        url: "/organizations/current",
        method: "PATCH",
        body,
      }),
    }),

    /** Suspends or reactivates the organization (OWNER only). */
    updateOrgStatus: build.mutation<void, { status: "ACTIVE" | "SUSPENDED" }>({
      query: (body) => ({
        url: "/organizations/current/status",
        method: "PATCH",
        body,
      }),
    }),

    /** Permanently closes the organization and revokes access (OWNER only). */
    deleteCurrentOrg: build.mutation<void, void>({
      query: () => ({ url: "/organizations/current", method: "DELETE" }),
    }),
  }),
});

export const {
  useGetOrgSettingsQuery,
  useUpdateOrgSettingsMutation,
  useUpdateOrgProfileMutation,
  useUpdateOrgStatusMutation,
  useDeleteCurrentOrgMutation,
} = orgSettingsApi;
