import { dashboardApi } from "@/store";
import type {
  BroadcastNotificationRequest,
  BulkPresetHolidaysRequest,
  BulkPresetHolidaysResult,
  CreateHolidayRequest,
  HolidayLocation,
  OrganizationBroadcastRecord,
  OrganizationHoliday,
  UpdateHolidayRequest,
} from "@/features/holidays/types";

export const holidaysApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getOrgHolidays: build.query<OrganizationHoliday[], number | void>({
      query: (year) => ({
        url: "/hrms/holidays",
        params: year ? { year } : undefined,
      }),
      transformResponse: (res: OrganizationHoliday[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    getHolidayLocations: build.query<HolidayLocation[], void>({
      query: () => "/hrms/holidays/locations",
      transformResponse: (res: HolidayLocation[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    createOrgHoliday: build.mutation<OrganizationHoliday, CreateHolidayRequest>(
      {
        query: (body) => ({
          url: "/hrms/holidays",
          method: "POST",
          body,
        }),
        invalidatesTags: ["Hrms", "Notifications"],
      },
    ),

    importPresetHolidays: build.mutation<
      BulkPresetHolidaysResult,
      BulkPresetHolidaysRequest
    >({
      query: (body) => ({
        url: "/hrms/holidays/preset",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms", "Notifications"],
    }),

    updateOrgHoliday: build.mutation<OrganizationHoliday, UpdateHolidayRequest>(
      {
        query: ({ id, ...body }) => ({
          url: `/hrms/holidays/${encodeURIComponent(id)}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: ["Hrms"],
      },
    ),

    deleteOrgHoliday: build.mutation<{ deleted: boolean; id: string }, string>({
      query: (id) => ({
        url: `/hrms/holidays/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Hrms"],
    }),

    getOrgBroadcasts: build.query<OrganizationBroadcastRecord[], number | void>(
      {
        query: (limit) => ({
          url: "/notifications/broadcasts",
          params: limit ? { limit } : undefined,
        }),
        transformResponse: (res: OrganizationBroadcastRecord[] | null) =>
          res ?? [],
        providesTags: ["Notifications"],
      },
    ),

    sendOrgBroadcast: build.mutation<
      OrganizationBroadcastRecord,
      BroadcastNotificationRequest
    >({
      query: (body) => ({
        url: "/notifications/broadcast",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Notifications"],
    }),
  }),
});

export const {
  useGetOrgHolidaysQuery,
  useGetHolidayLocationsQuery,
  useCreateOrgHolidayMutation,
  useImportPresetHolidaysMutation,
  useUpdateOrgHolidayMutation,
  useDeleteOrgHolidayMutation,
  useGetOrgBroadcastsQuery,
  useSendOrgBroadcastMutation,
} = holidaysApi;
