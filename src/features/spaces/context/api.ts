import { dashboardApi } from "@/store";
import type {
  OrgRoomItem,
  CreateRoomPayload,
  UpdateRoomPayload,
  OrgOfficeConfig,
  UpdateOrgOfficePayload,
  OfficeWorldState,
  OfficeZoneItem,
} from "@/features/spaces/types/api";

export const spacesApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getOrgRooms: build.query<OrgRoomItem[], void>({
      query: () => "/organizations/current/rooms",
      transformResponse: (res: OrgRoomItem[] | null) => res || [],
      providesTags: ["OrgRooms"],
    }),

    getOrgOffice: build.query<OrgOfficeConfig, void>({
      query: () => "/organizations/current/office",
      providesTags: ["OrgRooms"],
    }),

    updateOrgOffice: build.mutation<OrgOfficeConfig, UpdateOrgOfficePayload>({
      query: (body) => ({
        url: "/organizations/current/office",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["OrgRooms"],
    }),

    createOrgRoom: build.mutation<OrgRoomItem, CreateRoomPayload>({
      query: (body) => ({
        url: "/organizations/current/rooms",
        method: "POST",
        body,
      }),
      invalidatesTags: ["OrgRooms", "Analytics"],
    }),

    updateOrgRoom: build.mutation<
      OrgRoomItem,
      { roomId: string; data: UpdateRoomPayload }
    >({
      query: ({ roomId, data }) => ({
        url: `/organizations/current/rooms/${encodeURIComponent(roomId)}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["OrgRooms"],
    }),

    deleteOrgRoom: build.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (roomId) => ({
        url: `/organizations/current/rooms/${encodeURIComponent(roomId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OrgRooms", "Analytics"],
    }),

    getOrgOfficeWorld: build.query<OfficeWorldState, void>({
      query: () => "/organizations/current/office/world",
      providesTags: ["OrgRooms"],
    }),

    listOrgZones: build.query<OfficeZoneItem[], void>({
      query: () => "/organizations/current/zones",
      transformResponse: (res: OfficeZoneItem[] | null) => res || [],
      providesTags: ["OrgRooms"],
    }),

    createOrgZone: build.mutation<
      OfficeZoneItem,
      {
        name: string;
        zoneType?: string;
        capacity?: number;
        isRestricted?: boolean;
      }
    >({
      query: (body) => ({
        url: "/organizations/current/zones",
        method: "POST",
        body,
      }),
      invalidatesTags: ["OrgRooms"],
    }),

    deleteOrgZone: build.mutation<unknown, string>({
      query: (zoneId) => ({
        url: `/organizations/current/zones/${encodeURIComponent(zoneId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OrgRooms"],
    }),

    publishWorld: build.mutation<unknown, { notes?: string }>({
      query: (body) => ({
        url: "/organizations/current/office/publish",
        method: "POST",
        body,
      }),
      invalidatesTags: ["OrgRooms"],
    }),

    discardWorldDraft: build.mutation<unknown, void>({
      query: () => ({
        url: "/organizations/current/office/discard",
        method: "POST",
      }),
      invalidatesTags: ["OrgRooms"],
    }),
  }),
});

export const {
  useGetOrgRoomsQuery,
  useGetOrgOfficeQuery,
  useUpdateOrgOfficeMutation,
  useCreateOrgRoomMutation,
  useUpdateOrgRoomMutation,
  useDeleteOrgRoomMutation,
  useGetOrgOfficeWorldQuery,
  useListOrgZonesQuery,
  useCreateOrgZoneMutation,
  useDeleteOrgZoneMutation,
  usePublishWorldMutation,
  useDiscardWorldDraftMutation,
} = spacesApi;
