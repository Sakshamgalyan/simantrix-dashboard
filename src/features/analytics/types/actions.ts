export type AnalyticsAction =
  | { type: "SET_TIME_RANGE"; payload: string }
  | { type: "SET_DEPARTMENT_FILTER"; payload: string }
  | { type: "SET_PROJECT_FILTER"; payload: string }
  | { type: "SET_EXPORTING_FORMAT"; payload: "csv" | "pdf" | null };
