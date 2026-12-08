import type {
  BroadcastFormState,
  HolidayFilterType,
  HolidayFormState,
  HolidaysTab,
  OrganizationBroadcastRecord,
  OrganizationHoliday,
} from "@/features/holidays/types";

export type HolidaysAction =
  | { type: "SET_TAB"; payload: HolidaysTab }
  | { type: "SET_YEAR"; payload: number }
  | { type: "SET_FILTER_TYPE"; payload: HolidayFilterType }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "OPEN_HOLIDAY_MODAL"; payload?: OrganizationHoliday | null }
  | { type: "CLOSE_HOLIDAY_MODAL" }
  | { type: "PATCH_HOLIDAY_FORM"; payload: Partial<HolidayFormState> }
  | { type: "SET_DELETE_TARGET"; payload: OrganizationHoliday | null }
  | { type: "PATCH_BROADCAST_FORM"; payload: Partial<BroadcastFormState> }
  | { type: "RESET_BROADCAST_FORM" }
  | { type: "SET_LAST_BROADCAST"; payload: OrganizationBroadcastRecord | null }
  | { type: "SET_FORM_ERROR"; payload: string | null };

export const setHolidaysTabAction = (tab: HolidaysTab): HolidaysAction => ({
  type: "SET_TAB",
  payload: tab,
});

export const setSelectedYearAction = (year: number): HolidaysAction => ({
  type: "SET_YEAR",
  payload: year,
});

export const setHolidayFilterTypeAction = (
  filterType: HolidayFilterType,
): HolidaysAction => ({
  type: "SET_FILTER_TYPE",
  payload: filterType,
});

export const setHolidaySearchAction = (query: string): HolidaysAction => ({
  type: "SET_SEARCH",
  payload: query,
});

export const openHolidayModalAction = (
  holiday?: OrganizationHoliday | null,
): HolidaysAction => ({
  type: "OPEN_HOLIDAY_MODAL",
  payload: holiday ?? null,
});

export const closeHolidayModalAction = (): HolidaysAction => ({
  type: "CLOSE_HOLIDAY_MODAL",
});

export const patchHolidayFormAction = (
  patch: Partial<HolidayFormState>,
): HolidaysAction => ({
  type: "PATCH_HOLIDAY_FORM",
  payload: patch,
});

export const setDeleteTargetAction = (
  holiday: OrganizationHoliday | null,
): HolidaysAction => ({
  type: "SET_DELETE_TARGET",
  payload: holiday,
});

export const patchBroadcastFormAction = (
  patch: Partial<BroadcastFormState>,
): HolidaysAction => ({
  type: "PATCH_BROADCAST_FORM",
  payload: patch,
});

export const resetBroadcastFormAction = (): HolidaysAction => ({
  type: "RESET_BROADCAST_FORM",
});

export const setLastBroadcastAction = (
  record: OrganizationBroadcastRecord | null,
): HolidaysAction => ({
  type: "SET_LAST_BROADCAST",
  payload: record,
});

export const setHolidaysFormErrorAction = (
  error: string | null,
): HolidaysAction => ({
  type: "SET_FORM_ERROR",
  payload: error,
});
