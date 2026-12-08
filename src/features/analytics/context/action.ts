import type { AnalyticsAction } from "@/features/analytics/types/actions";

export const setTimeRangeAction = (payload: string): AnalyticsAction => ({
  type: "SET_TIME_RANGE",
  payload,
});

export const setDepartmentFilterAction = (
  payload: string,
): AnalyticsAction => ({
  type: "SET_DEPARTMENT_FILTER",
  payload,
});

export const setProjectFilterAction = (payload: string): AnalyticsAction => ({
  type: "SET_PROJECT_FILTER",
  payload,
});

export const setExportingFormatAction = (
  payload: "csv" | "pdf" | null,
): AnalyticsAction => ({
  type: "SET_EXPORTING_FORMAT",
  payload,
});
