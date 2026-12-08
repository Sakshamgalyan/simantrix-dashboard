import { dashboardApi } from "@/store";
import type {
  EodResetResult,
  HrmsAnnouncement,
  HrmsAttendanceCorrection,
  HrmsAttendanceRecord,
  HrmsCandidate,
  HrmsComplaint,
  HrmsDashboardSummary,
  HrmsDirectoryMeta,
  HrmsEmployee,
  HrmsLeaveBalance,
  HrmsLeaveRequest,
  HrmsLeaveType,
  HrmsMonthlyAttendanceReport,
  HrmsOkr,
  HrmsOnboardingTask,
  HrmsPayrollRun,
  HrmsPayslip,
  HrmsPolicyDocument,
  HrmsPrivateDocument,
  HrmsSalaryStructure,
  HrmsSelfServiceOverview,
  HrmsWorkSchedule,
  OrgHrmsConfig,
} from "@/features/people/types";

export interface HrmsEmployeesResponse {
  items: HrmsEmployee[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface RawEmployeesResponse {
  items?: HrmsEmployee[];
  data?: HrmsEmployee[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
  total?: number;
  page?: number;
  limit?: number;
}

const unwrapData = <T>(res: unknown): T => {
  if (
    res &&
    typeof res === "object" &&
    "data" in res &&
    (res as { data?: unknown }).data !== undefined
  ) {
    return (res as { data: T }).data;
  }
  return res as T;
};

const unwrapArray = <T>(res: unknown): T[] => {
  const unwrapped = unwrapData<unknown>(res);
  return Array.isArray(unwrapped) ? (unwrapped as T[]) : [];
};

export const peopleApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getHrmsSummary: build.query<HrmsDashboardSummary, void>({
      query: () => "/hrms/dashboard/summary",
      providesTags: ["Hrms"],
    }),

    getHrmsEmployees: build.query<
      HrmsEmployeesResponse,
      {
        search?: string;
        departmentId?: string;
        status?: string;
        page?: number;
        limit?: number;
      }
    >({
      query: (params) => ({
        url: "/hrms/employees",
        params,
      }),
      transformResponse: (
        res: RawEmployeesResponse | HrmsEmployee[] | null,
      ): HrmsEmployeesResponse => {
        if (Array.isArray(res)) {
          return {
            items: res,
            meta: {
              total: res.length,
              page: 1,
              limit: Math.max(res.length, 1),
              totalPages: 1,
            },
          };
        }
        const items = res?.items ?? res?.data ?? [];
        const total = res?.meta?.total ?? res?.total ?? items.length;
        const limit = res?.meta?.limit ?? res?.limit ?? 15;
        const page = res?.meta?.page ?? res?.page ?? 1;
        const totalPages =
          res?.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));
        return { items, meta: { total, page, limit, totalPages } };
      },
      providesTags: ["Hrms"],
    }),

    createHrmsEmployee: build.mutation<
      HrmsEmployee & { temporaryPassword?: string | null },
      {
        firstName: string;
        lastName: string;
        officialEmail: string;
        phone?: string;
        departmentId?: string;
        designationId?: string;
        locationId?: string;
        reportingManagerId?: string;
        employmentType?: string;
        portalRole?: "MEMBER" | "MANAGER" | "HR";
        createLogin?: boolean;
        temporaryPassword?: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/employees",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),

    getHrmsOrgAttendance: build.query<HrmsAttendanceRecord[], string | void>({
      query: (date) => ({
        url: "/hrms/attendance/organization",
        params: date ? { date } : undefined,
      }),
      transformResponse: (res: HrmsAttendanceRecord[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    getHrmsSchedule: build.query<HrmsWorkSchedule, void>({
      query: () => "/hrms/attendance/schedule",
      providesTags: ["Hrms", "OrgSettings"],
    }),

    updateHrmsSchedule: build.mutation<
      HrmsWorkSchedule,
      { workingDays: number[]; timezone?: string }
    >({
      query: (body) => ({
        url: "/hrms/attendance/schedule",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Hrms", "OrgSettings"],
    }),

    triggerHrmsEodReset: build.mutation<
      EodResetResult,
      { date?: string } | void
    >({
      query: (body) => ({
        url: "/hrms/attendance/eod-reset",
        method: "POST",
        body: body ?? {},
      }),
      invalidatesTags: ["Hrms"],
    }),

    getHrmsLeaveTypes: build.query<HrmsLeaveType[], void>({
      query: () => "/hrms/leave/types",
      transformResponse: (res: HrmsLeaveType[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    getHrmsOrgLeaveRequests: build.query<HrmsLeaveRequest[], string | void>({
      query: (status) => ({
        url: "/hrms/leave/organization",
        params: status && status !== "ALL" ? { status } : undefined,
      }),
      transformResponse: (res: HrmsLeaveRequest[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    reviewHrmsLeaveRequest: build.mutation<
      HrmsLeaveRequest,
      { id: string; status: "APPROVED" | "REJECTED"; remarks?: string }
    >({
      query: ({ id, status, remarks }) => ({
        url: `/hrms/leave/requests/${encodeURIComponent(id)}/review`,
        method: "PATCH",
        body: { status, remarks: remarks?.trim() || undefined },
      }),
      invalidatesTags: ["Hrms"],
    }),

    getHrmsPayrollRuns: build.query<HrmsPayrollRun[], void>({
      query: () => "/hrms/payroll/runs",
      transformResponse: (res: HrmsPayrollRun[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    calculatePayrollRun: build.mutation<
      HrmsPayrollRun,
      { month: number; year: number }
    >({
      query: ({ month, year }) => ({
        url: `/hrms/payroll/runs/${year}/${month}/calculate`,
        method: "POST",
      }),
      invalidatesTags: ["Hrms"],
    }),

    getHrmsOkrs: build.query<HrmsOkr[], void>({
      query: () => "/hrms/performance/okrs",
      transformResponse: (res: HrmsOkr[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    createHrmsOkr: build.mutation<
      HrmsOkr,
      {
        cycleId: string;
        level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
        objective: string;
        description?: string;
        keyResults: Array<{
          title: string;
          metricType: "PERCENTAGE" | "NUMERIC" | "CURRENCY" | "BOOLEAN";
          targetValue: number;
          unit?: string;
        }>;
      }
    >({
      query: (body) => ({
        url: "/hrms/performance/okrs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),

    updateHrmsKeyResult: build.mutation<
      HrmsOkr,
      { okrId: string; krId: string; currentValue: number }
    >({
      query: ({ okrId, krId, currentValue }) => ({
        url: `/hrms/performance/okrs/${encodeURIComponent(okrId)}/key-results/${encodeURIComponent(krId)}`,
        method: "PATCH",
        body: { currentValue },
      }),
      invalidatesTags: ["Hrms"],
    }),

    getHrmsCandidates: build.query<HrmsCandidate[], { status?: string }>({
      query: (params) => ({
        url: "/hrms/recruitment/candidates",
        params,
      }),
      transformResponse: (res: HrmsCandidate[] | null) => res ?? [],
      providesTags: ["Hrms"],
    }),

    createHrmsCandidate: build.mutation<
      HrmsCandidate,
      {
        firstName: string;
        lastName: string;
        email: string;
        currentTitle?: string;
        currentCompany?: string;
        experienceYears?: number;
        skills?: string[];
      }
    >({
      query: (body) => ({
        url: "/hrms/recruitment/candidates",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),

    updateHrmsCandidateStatus: build.mutation<
      HrmsCandidate,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/hrms/recruitment/candidates/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsDirectoryMeta: build.query<HrmsDirectoryMeta, void>({
      query: () => "/hrms/employees/meta/directory",
      transformResponse: (res: unknown) =>
        unwrapData<HrmsDirectoryMeta>(res) ?? {
          departments: [],
          designations: [],
          locations: [],
          managers: [],
        },
      providesTags: ["Hrms"],
    }),
    createHrmsDepartment: build.mutation<
      unknown,
      { name: string; code: string; description?: string }
    >({
      query: (body) => ({
        url: "/hrms/employees/departments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    createHrmsDesignation: build.mutation<
      unknown,
      { title: string; code: string; departmentId?: string }
    >({
      query: (body) => ({
        url: "/hrms/employees/designations",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsConfig: build.query<OrgHrmsConfig, void>({
      query: () => "/hrms/config",
      transformResponse: (res: unknown) => unwrapData<OrgHrmsConfig>(res),
      providesTags: ["Hrms"],
    }),
    updateHrmsConfig: build.mutation<OrgHrmsConfig, Partial<OrgHrmsConfig>>({
      query: (body) => ({
        url: "/hrms/config",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsSelfServiceOverview: build.query<HrmsSelfServiceOverview, void>({
      query: () => "/hrms/self-service/overview",
      transformResponse: (res: unknown) =>
        unwrapData<HrmsSelfServiceOverview>(res),
      providesTags: ["Hrms"],
    }),
    punchHrmsClockIn: build.mutation<unknown, { source?: string }>({
      query: (body) => ({
        url: "/hrms/attendance/punch-in",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    punchHrmsClockOut: build.mutation<unknown, { source?: string }>({
      query: (body) => ({
        url: "/hrms/attendance/punch-out",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsMyAttendanceHistory: build.query<
      HrmsAttendanceRecord[],
      { month?: number; year?: number } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params && params.month) sp.set("month", String(params.month));
        if (params && params.year) sp.set("year", String(params.year));
        const qs = sp.toString();
        return `/hrms/attendance/history${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (res: unknown) =>
        unwrapArray<HrmsAttendanceRecord>(res),
      providesTags: ["Hrms"],
    }),
    requestAttendanceCorrection: build.mutation<
      HrmsAttendanceCorrection,
      {
        attendanceRecordId?: string;
        date?: string;
        requestedCheckIn: string;
        requestedCheckOut?: string;
        reason: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/attendance/corrections",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    listAttendanceCorrections: build.query<
      HrmsAttendanceCorrection[],
      string | void
    >({
      query: (status) =>
        status && status !== "ALL"
          ? `/hrms/attendance/corrections?status=${encodeURIComponent(status)}`
          : "/hrms/attendance/corrections",
      transformResponse: (res: unknown) =>
        unwrapArray<HrmsAttendanceCorrection>(res),
      providesTags: ["Hrms"],
    }),
    reviewAttendanceCorrection: build.mutation<
      HrmsAttendanceCorrection,
      { id: string; status: "APPROVED" | "REJECTED"; reviewerRemarks?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/hrms/attendance/corrections/${encodeURIComponent(id)}/review`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsMonthlyAttendanceReport: build.query<
      HrmsMonthlyAttendanceReport,
      { month?: number; year?: number; departmentId?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.month) sp.set("month", String(params.month));
        if (params?.year) sp.set("year", String(params.year));
        if (params?.departmentId) sp.set("departmentId", params.departmentId);
        const qs = sp.toString();
        return `/hrms/attendance/report${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (res: unknown) =>
        unwrapData<HrmsMonthlyAttendanceReport>(res),
      providesTags: ["Hrms"],
    }),
    getHrmsMyLeaveBalances: build.query<HrmsLeaveBalance[], void>({
      query: () => "/hrms/leave/balances",
      transformResponse: (res: unknown) => unwrapArray<HrmsLeaveBalance>(res),
      providesTags: ["Hrms"],
    }),
    getHrmsMyLeaveRequests: build.query<HrmsLeaveRequest[], void>({
      query: () => "/hrms/leave/requests",
      transformResponse: (res: unknown) => unwrapArray<HrmsLeaveRequest>(res),
      providesTags: ["Hrms"],
    }),
    applyHrmsLeave: build.mutation<
      HrmsLeaveRequest,
      {
        leaveTypeId: string;
        startDate: string;
        endDate: string;
        daysCount: number;
        reason: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/leave/apply",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    cancelHrmsLeave: build.mutation<unknown, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/hrms/leave/requests/${encodeURIComponent(id)}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["Hrms"],
    }),
    createHrmsLeaveType: build.mutation<
      HrmsLeaveType,
      {
        name: string;
        code: string;
        annualQuotaDays: number;
        isPaid?: boolean;
        description?: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/leave/types",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    adjustHrmsLeaveBalance: build.mutation<
      unknown,
      {
        employeeId: string;
        leaveTypeId: string;
        adjustmentDays: number;
        reason: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/leave/balances/adjust",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsLeaveCalendar: build.query<
      { month: number; year: number; entries: HrmsLeaveRequest[] },
      { month?: number; year?: number } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.month) sp.set("month", String(params.month));
        if (params?.year) sp.set("year", String(params.year));
        const qs = sp.toString();
        return `/hrms/leave/calendar${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (res: unknown) =>
        unwrapData<{
          month: number;
          year: number;
          entries: HrmsLeaveRequest[];
        }>(res),
      providesTags: ["Hrms"],
    }),
    getHrmsSalaryStructures: build.query<HrmsSalaryStructure[], void>({
      query: () => "/hrms/payroll/structures",
      transformResponse: (res: unknown) =>
        unwrapArray<HrmsSalaryStructure>(res),
      providesTags: ["Hrms"],
    }),
    createHrmsSalaryStructure: build.mutation<
      HrmsSalaryStructure,
      { name: string; code: string; description?: string }
    >({
      query: (body) => ({
        url: "/hrms/payroll/structures",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    setHrmsCompensation: build.mutation<
      unknown,
      {
        employeeId: string;
        structureId: string;
        annualCtc: number;
        effectiveDate: string;
      }
    >({
      query: ({ employeeId, ...body }) => ({
        url: `/hrms/payroll/compensation/${encodeURIComponent(employeeId)}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    approveHrmsPayrollRun: build.mutation<HrmsPayrollRun, string>({
      query: (runId) => ({
        url: `/hrms/payroll/runs/${encodeURIComponent(runId)}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: ["Hrms"],
    }),
    disburseHrmsPayrollRun: build.mutation<HrmsPayrollRun, string>({
      query: (runId) => ({
        url: `/hrms/payroll/runs/${encodeURIComponent(runId)}/disburse`,
        method: "POST",
        body: {},
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsMyPayslips: build.query<HrmsPayslip[], void>({
      query: () => "/hrms/payroll/my-payslips",
      transformResponse: (res: unknown) => unwrapArray<HrmsPayslip>(res),
      providesTags: ["Hrms"],
    }),
    getHrmsComplaints: build.query<
      HrmsComplaint[],
      { status?: string; category?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.status && params.status !== "ALL")
          sp.set("status", params.status);
        if (params?.category && params.category !== "ALL")
          sp.set("category", params.category);
        const qs = sp.toString();
        return `/hrms/complaints${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (res: unknown) => unwrapArray<HrmsComplaint>(res),
      providesTags: ["Hrms"],
    }),
    submitHrmsComplaint: build.mutation<
      HrmsComplaint,
      {
        isAnonymous?: boolean;
        category: string;
        severity?: string;
        subject: string;
        description: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/complaints",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    updateHrmsComplaintStatus: build.mutation<
      HrmsComplaint,
      { id: string; status: string; resolutionSummary?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/hrms/complaints/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    addHrmsComplaintComment: build.mutation<
      unknown,
      { id: string; body: string; isInternalNote?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/hrms/complaints/${encodeURIComponent(id)}/comments`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsPolicies: build.query<HrmsPolicyDocument[], void>({
      query: () => "/hrms/policies",
      transformResponse: (res: unknown) => unwrapArray<HrmsPolicyDocument>(res),
      providesTags: ["Hrms"],
    }),
    createHrmsPolicy: build.mutation<
      HrmsPolicyDocument,
      {
        title: string;
        category: string;
        version?: string;
        content: string;
        requiresAcknowledgement?: boolean;
      }
    >({
      query: (body) => ({
        url: "/hrms/policies",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    acknowledgeHrmsPolicy: build.mutation<unknown, string>({
      query: (policyId) => ({
        url: `/hrms/policies/${encodeURIComponent(policyId)}/acknowledge`,
        method: "POST",
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsAnnouncements: build.query<HrmsAnnouncement[], void>({
      query: () => "/hrms/announcements",
      transformResponse: (res: unknown) => unwrapArray<HrmsAnnouncement>(res),
      providesTags: ["Hrms"],
    }),
    createHrmsAnnouncement: build.mutation<
      HrmsAnnouncement,
      {
        title: string;
        body: string;
        category?: string;
        priority?: string;
        isPinned?: boolean;
      }
    >({
      query: (body) => ({
        url: "/hrms/announcements",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    deleteHrmsAnnouncement: build.mutation<unknown, string>({
      query: (id) => ({
        url: `/hrms/announcements/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsMyDocuments: build.query<HrmsPrivateDocument[], void>({
      query: () => "/hrms/documents/me",
      transformResponse: (res: unknown) =>
        unwrapArray<HrmsPrivateDocument>(res),
      providesTags: ["Hrms"],
    }),
    getHrmsDocumentsAdmin: build.query<HrmsPrivateDocument[], string | void>({
      query: (employeeId) =>
        employeeId
          ? `/hrms/documents?employeeId=${encodeURIComponent(employeeId)}`
          : "/hrms/documents",
      transformResponse: (res: unknown) =>
        unwrapArray<HrmsPrivateDocument>(res),
      providesTags: ["Hrms"],
    }),
    createHrmsDocument: build.mutation<
      HrmsPrivateDocument,
      {
        employeeId: string;
        title: string;
        category: string;
        description?: string;
        fileUrl?: string;
        isConfidential?: boolean;
      }
    >({
      query: (body) => ({
        url: "/hrms/documents",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    deleteHrmsDocument: build.mutation<unknown, string>({
      query: (id) => ({
        url: `/hrms/documents/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Hrms"],
    }),
    getHrmsOnboardingTasks: build.query<
      HrmsOnboardingTask[],
      { employeeId?: string; phase?: string; mineOnly?: boolean } | void
    >({
      query: (params) => {
        if (params?.mineOnly) {
          return params.phase
            ? `/hrms/onboarding/me?phase=${encodeURIComponent(params.phase)}`
            : "/hrms/onboarding/me";
        }
        const sp = new URLSearchParams();
        if (params?.employeeId) sp.set("employeeId", params.employeeId);
        if (params?.phase) sp.set("phase", params.phase);
        const qs = sp.toString();
        return `/hrms/onboarding${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (res: unknown) => unwrapArray<HrmsOnboardingTask>(res),
      providesTags: ["Hrms"],
    }),
    createHrmsOnboardingTask: build.mutation<
      HrmsOnboardingTask,
      {
        employeeId: string;
        phase?: "ONBOARDING" | "OFFBOARDING";
        title: string;
        description?: string;
      }
    >({
      query: (body) => ({
        url: "/hrms/onboarding",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Hrms"],
    }),
    updateHrmsOnboardingTask: build.mutation<
      HrmsOnboardingTask,
      { id: string; status: "PENDING" | "IN_PROGRESS" | "COMPLETED" }
    >({
      query: ({ id, status }) => ({
        url: `/hrms/onboarding/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Hrms"],
    }),
  }),
});

export const {
  useGetHrmsSummaryQuery,
  useGetHrmsEmployeesQuery,
  useCreateHrmsEmployeeMutation,
  useGetHrmsOrgAttendanceQuery,
  useGetHrmsScheduleQuery,
  useUpdateHrmsScheduleMutation,
  useTriggerHrmsEodResetMutation,
  useGetHrmsLeaveTypesQuery,
  useGetHrmsOrgLeaveRequestsQuery,
  useReviewHrmsLeaveRequestMutation,
  useGetHrmsPayrollRunsQuery,
  useCalculatePayrollRunMutation,
  useGetHrmsOkrsQuery,
  useCreateHrmsOkrMutation,
  useUpdateHrmsKeyResultMutation,
  useGetHrmsCandidatesQuery,
  useCreateHrmsCandidateMutation,
  useUpdateHrmsCandidateStatusMutation,
  useGetHrmsDirectoryMetaQuery,
  useCreateHrmsDepartmentMutation,
  useCreateHrmsDesignationMutation,
  useGetHrmsConfigQuery,
  useUpdateHrmsConfigMutation,
  useGetHrmsSelfServiceOverviewQuery,
  usePunchHrmsClockInMutation,
  usePunchHrmsClockOutMutation,
  useGetHrmsMyAttendanceHistoryQuery,
  useRequestAttendanceCorrectionMutation,
  useListAttendanceCorrectionsQuery,
  useReviewAttendanceCorrectionMutation,
  useGetHrmsMonthlyAttendanceReportQuery,
  useGetHrmsMyLeaveBalancesQuery,
  useGetHrmsMyLeaveRequestsQuery,
  useApplyHrmsLeaveMutation,
  useCancelHrmsLeaveMutation,
  useCreateHrmsLeaveTypeMutation,
  useAdjustHrmsLeaveBalanceMutation,
  useGetHrmsLeaveCalendarQuery,
  useGetHrmsSalaryStructuresQuery,
  useCreateHrmsSalaryStructureMutation,
  useSetHrmsCompensationMutation,
  useApproveHrmsPayrollRunMutation,
  useDisburseHrmsPayrollRunMutation,
  useGetHrmsMyPayslipsQuery,
  useGetHrmsComplaintsQuery,
  useSubmitHrmsComplaintMutation,
  useUpdateHrmsComplaintStatusMutation,
  useAddHrmsComplaintCommentMutation,
  useGetHrmsPoliciesQuery,
  useCreateHrmsPolicyMutation,
  useAcknowledgeHrmsPolicyMutation,
  useGetHrmsAnnouncementsQuery,
  useCreateHrmsAnnouncementMutation,
  useDeleteHrmsAnnouncementMutation,
  useGetHrmsMyDocumentsQuery,
  useGetHrmsDocumentsAdminQuery,
  useCreateHrmsDocumentMutation,
  useDeleteHrmsDocumentMutation,
  useGetHrmsOnboardingTasksQuery,
  useCreateHrmsOnboardingTaskMutation,
  useUpdateHrmsOnboardingTaskMutation,
} = peopleApi;
