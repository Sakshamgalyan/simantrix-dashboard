import { dashboardApi } from "@/store";
import type {
  AnalyticsOverview,
  OrgActivityAnalytics,
  OrgAnalyticsOverview,
  OrgUsageAnalytics,
  OrgUsageQueryArgs,
} from "@/features/analytics/types/api";

export type {
  AnalyticsOverview,
  OrgActivityAnalytics,
  OrgAnalyticsOverview,
  OrgUsageAnalytics,
  OrgUsageQueryArgs,
};

/** Workspace analytics for the caller's organization. */
export const analyticsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getOrgAnalyticsOverview: build.query<AnalyticsOverview, void>({
      query: () => "/organizations/current/analytics/overview",
      providesTags: ["Analytics"],
    }),

    getOrgActivityAnalytics: build.query<OrgActivityAnalytics, number | void>({
      query: (days = 7) => ({
        url: "/organizations/current/analytics/activity",
        params: { days },
      }),
      providesTags: ["OrgActivity", "Analytics"],
    }),

    getOrgUsageAnalytics: build.query<
      OrgUsageAnalytics,
      OrgUsageQueryArgs | void
    >({
      query: (args) => {
        const params: Record<string, string | number> = {
          days: args?.days ?? 30,
        };
        if (args?.departmentId) params.departmentId = args.departmentId;
        if (args?.projectId) params.projectId = args.projectId;
        return {
          url: "/organizations/current/analytics/usage",
          params,
        };
      },
      providesTags: ["OrgActivity", "Analytics", "AiUsage"],
    }),
  }),
});

export const {
  useGetOrgAnalyticsOverviewQuery,
  useGetOrgActivityAnalyticsQuery,
  useGetOrgUsageAnalyticsQuery,
} = analyticsApi;
