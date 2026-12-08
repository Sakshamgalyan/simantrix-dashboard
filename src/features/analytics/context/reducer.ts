import type { AnalyticsState } from "@/features/analytics/types/state";
import type { AnalyticsAction } from "@/features/analytics/types/actions";

export const initialAnalyticsState: AnalyticsState = {
  timeRange: "30d",
  departmentId: "",
  projectId: "",
  exportingFormat: null,
};

export function analyticsReducer(
  state: AnalyticsState,
  action: AnalyticsAction,
): AnalyticsState {
  switch (action.type) {
    case "SET_TIME_RANGE":
      return { ...state, timeRange: action.payload };
    case "SET_DEPARTMENT_FILTER":
      return { ...state, departmentId: action.payload };
    case "SET_PROJECT_FILTER":
      return { ...state, projectId: action.payload };
    case "SET_EXPORTING_FORMAT":
      return { ...state, exportingFormat: action.payload };
    default:
      return state;
  }
}
