export interface HrmsEmployee {
  id: string;
  organizationId: string;
  employeeCode: string;
  employmentType: string;
  employmentStatus:
    "PROBATION" | "CONFIRMED" | "NOTICE_PERIOD" | "TERMINATED" | "RESIGNED";
  joiningDate: string;
  confirmationDate?: string;
  department?: {
    id: string;
    name: string;
    code: string;
  };
  designation?: {
    id: string;
    title: string;
    code: string;
  };
  profile?: {
    firstName: string;
    lastName: string;
    personalEmail: string;
    phone?: string;
    gender?: string;
  };
}

export interface HrmsDashboardSummary {
  headcount: {
    total: number;
    active: number;
    probation: number;
    retentionRate: number;
  };
  todayAttendance: {
    present: number;
    absent: number;
    onLeave: number;
    pendingLeaveRequests?: number;
    attendanceRate: number;
  };
  departments: Array<{
    id: string;
    name: string;
    code: string;
    employeeCount: number;
  }>;
}

export interface HrmsPayrollRun {
  id: string;
  month: number;
  year: number;
  status: string;
  totalEligibleEmployees: number;
  totalGrossPay: string | number;
  totalNetPay: string | number;
  totalDeductions: string | number;
  createdAt: string;
}

export interface HrmsAttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workedHours?: string | number | null;
  totalWorkMinutes?: number | null;
  status: string;
  source?: string | null;
  checkInMethod?: string | null;
  notes?: string | null;
  employee?: {
    id: string;
    employeeCode: string;
    workEmail?: string | null;
    department?: { id: string; name: string } | null;
    designation?: { id: string; title: string } | null;
    profile?: {
      firstName: string;
      lastName: string;
      avatarUrl?: string | null;
    } | null;
  };
}

export interface HrmsWorkSchedule {
  organizationId: string;
  workingDays: number[];
  timezone: string;
  dateStr: string;
  dayOfWeek: number;
  isWorkingDay: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  isAttendanceActiveToday: boolean;
}

export interface EodResetResult {
  organizationId: string;
  dateStr: string;
  isWorkingDay: boolean;
  isHoliday: boolean;
  officeCount: number;
  kickedUsers: number;
  closedCount: number;
  markedAbsentCount: number;
  markedLeaveCount: number;
}

export interface HrmsLeaveType {
  id: string;
  name: string;
  code: string;
  annualQuotaDays: number;
  isPaid: boolean;
}

export interface HrmsLeaveRequest {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | string;
  reviewerRemarks?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  leaveType?: {
    id: string;
    name: string;
    code: string;
  };
  employee?: {
    id: string;
    employeeCode: string;
    workEmail?: string | null;
    department?: { id: string; name: string } | null;
    profile?: {
      firstName: string;
      lastName: string;
      avatarUrl?: string | null;
    } | null;
  };
}

export interface HrmsKeyResult {
  id: string;
  title: string;
  metricType: "PERCENTAGE" | "NUMERIC" | "CURRENCY" | "BOOLEAN";
  targetValue: number;
  currentValue: number;
  unit?: string;
}

export interface HrmsOkr {
  id?: string;
  _id?: string;
  cycleId: string;
  level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
  objective: string;
  description?: string;
  progressPercentage: number;
  status: string;
  keyResults: HrmsKeyResult[];
}

export interface HrmsCandidate {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  currentTitle?: string;
  currentCompany?: string;
  experienceYears?: number;
  matchScore?: number;
  status: string;
  skills?: string[];
}

export type PeopleAdminTab =
  | "self-service"
  | "employees"
  | "attendance"
  | "leave"
  | "payroll"
  | "complaints"
  | "governance"
  | "performance"
  | "recruitment"
  | "hr-permissions";

export interface OrgHrmsConfig {
  id: string;
  organizationId: string;
  hrCanViewPayroll: boolean;
  hrCanProcessPayroll: boolean;
  hrCanManageComplaints: boolean;
  hrCanManagePolicies: boolean;
  hrCanManageDocuments: boolean;
  hrCanConfigureHolidays: boolean;
  payrollDisbursementNote?: string | null;
}

export interface HrmsAttendanceCorrection {
  id: string;
  attendanceRecordId: string;
  employeeId: string;
  requestedCheckIn?: string | null;
  requestedCheckOut?: string | null;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewerRemarks?: string | null;
  createdAt: string;
  attendanceRecord?: HrmsAttendanceRecord;
  employee?: {
    id: string;
    employeeCode: string;
    workEmail?: string | null;
    profile?: { firstName: string; lastName: string } | null;
  };
}

export interface HrmsMonthlyAttendanceReport {
  month: number;
  year: number;
  startDate: string;
  endDate: string;
  totalEmployees: number;
  employees: Array<{
    employeeId: string;
    employeeCode: string;
    name: string;
    workEmail: string;
    department: string;
    designation: string;
    presentDays: number;
    absentDays: number;
    onLeaveDays: number;
    halfDays: number;
    lateCount: number;
    totalWorkHours: number;
  }>;
}

export interface HrmsLeaveBalance {
  id: string;
  leaveTypeId: string;
  year: number;
  openingBalance: number | string;
  accruedDays: number | string;
  usedDays: number | string;
  pendingApprovalDays: number | string;
  closingBalance: number | string;
  leaveType?: HrmsLeaveType;
}

export interface HrmsSalaryStructure {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
}

export interface HrmsPayslip {
  id: string;
  payrollRunId: string;
  employeeId: string;
  payslipNumber: string;
  totalWorkingDays: number;
  daysWorked: number | string;
  lossOfPayDays: number | string;
  basicEarned: number | string;
  hraEarned: number | string;
  specialAllowanceEarned: number | string;
  grossEarnings: number | string;
  totalDeductions: number | string;
  netPayable: number | string;
  isDisbursed: boolean;
  disbursedAt?: string | null;
  payrollRun: HrmsPayrollRun;
}

export interface HrmsComplaint {
  id: string;
  ticketCode: string;
  reporterEmployeeId?: string | null;
  isAnonymous: boolean;
  isMine: boolean;
  category: string;
  severity: string;
  subject: string;
  description: string;
  status: string;
  assignedToUserId?: string | null;
  escalatedToUserId?: string | null;
  resolutionSummary?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  comments: Array<{
    id: string;
    authorRoleLabel: string;
    body: string;
    isInternalNote: boolean;
    createdAt: string;
  }>;
}

export interface HrmsPolicyDocument {
  id: string;
  title: string;
  category: string;
  version: string;
  content: string;
  requiresAcknowledgement: boolean;
  isPublished: boolean;
  acknowledgementCount: number;
  acknowledgedByMe: boolean;
  acknowledgedAt?: string | null;
  updatedAt: string;
}

export interface HrmsAnnouncement {
  id: string;
  title: string;
  body: string;
  category: string;
  priority: string;
  isPinned: boolean;
  createdAt: string;
}

export interface HrmsOnboardingTask {
  id: string;
  employeeId: string;
  phase: "ONBOARDING" | "OFFBOARDING" | string;
  title: string;
  description?: string | null;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | string;
  dueDate?: string | null;
}

export interface HrmsPrivateDocument {
  _id: string;
  employeeId: string;
  title: string;
  category: string;
  description?: string;
  fileUrl?: string;
  fileAssetId?: string;
  isConfidential: boolean;
  createdAt: string;
}

export interface HrmsDirectoryMeta {
  departments: Array<{ id: string; name: string; code: string }>;
  designations: Array<{
    id: string;
    title: string;
    code: string;
    departmentId: string;
  }>;
  locations: Array<{ id: string; name: string; city: string; code: string }>;
  managers: Array<{
    id: string;
    employeeCode: string;
    workEmail: string;
    profile?: { firstName: string; lastName: string } | null;
  }>;
}

export interface HrmsSelfServiceOverview {
  employee: HrmsEmployee | null;
  hrmsConfig: OrgHrmsConfig;
  todayAttendance: HrmsAttendanceRecord | null;
  leaveBalances: HrmsLeaveBalance[];
  pendingLeavesCount: number;
  recentPayslips: HrmsPayslip[];
  pendingPoliciesCount: number;
  openComplaintsCount: number;
  pendingOnboardingTasks: HrmsOnboardingTask[];
  announcements: HrmsAnnouncement[];
}

export type PeopleModalType =
  "employee" | "candidate" | "okr" | "leave-review" | null;

export interface LeaveReviewTarget {
  request: HrmsLeaveRequest;
  decision: "APPROVED" | "REJECTED";
  remarks: string;
}

export interface EmployeeFormState {
  firstName: string;
  lastName: string;
  officialEmail: string;
  phone: string;
  departmentId: string;
  designationId: string;
  locationId: string;
  reportingManagerId: string;
  employmentType: string;
  portalRole: "MEMBER" | "MANAGER" | "HR";
  createLogin: boolean;
  temporaryPassword: string;
}

export interface CandidateFormState {
  firstName: string;
  lastName: string;
  email: string;
  currentTitle: string;
  currentCompany: string;
  experienceYears: string;
  skillsText: string;
}

export interface OkrFormState {
  cycleId: string;
  level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
  objective: string;
  description: string;
  krTitle: string;
  krMetricType: "PERCENTAGE" | "NUMERIC" | "CURRENCY" | "BOOLEAN";
  krTargetValue: string;
  krUnit: string;
}

export interface PeopleAdminState {
  currentTab: PeopleAdminTab;
  searchQuery: string;
  departmentFilter: string;
  statusFilter: string;
  page: number;
  limit: number;
  attendanceDate: string;
  leaveStatusFilter: string;
  activeModal: PeopleModalType;
  leaveReviewTarget: LeaveReviewTarget | null;
  formError: string | null;
  employeeForm: EmployeeFormState;
  candidateForm: CandidateFormState;
  okrForm: OkrFormState;
}
