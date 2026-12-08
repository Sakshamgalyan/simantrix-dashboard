export interface AnalyticsState {
  timeRange: string;
  departmentId: string;
  projectId: string;
  exportingFormat: "csv" | "pdf" | null;
}
