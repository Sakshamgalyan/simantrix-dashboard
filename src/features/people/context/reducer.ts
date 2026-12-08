import type {
  CandidateFormState,
  EmployeeFormState,
  OkrFormState,
  PeopleAdminState,
} from "@/features/people/types";
import type { PeopleAdminAction } from "@/features/people/context/action";

export const emptyEmployeeForm = (): EmployeeFormState => ({
  firstName: "",
  lastName: "",
  officialEmail: "",
  phone: "",
  departmentId: "",
  designationId: "",
  locationId: "",
  reportingManagerId: "",
  employmentType: "FULL_TIME",
  portalRole: "MEMBER",
  createLogin: true,
  temporaryPassword: "",
});

export const emptyCandidateForm = (): CandidateFormState => ({
  firstName: "",
  lastName: "",
  email: "",
  currentTitle: "",
  currentCompany: "",
  experienceYears: "2",
  skillsText: "",
});

export const emptyOkrForm = (): OkrFormState => ({
  cycleId: `${new Date().getFullYear()}-Q${Math.floor(new Date().getMonth() / 3) + 1}`,
  level: "COMPANY",
  objective: "",
  description: "",
  krTitle: "",
  krMetricType: "PERCENTAGE",
  krTargetValue: "100",
  krUnit: "%",
});

export const initialPeopleAdminState: PeopleAdminState = {
  currentTab: "employees",
  searchQuery: "",
  departmentFilter: "",
  statusFilter: "",
  page: 1,
  limit: 15,
  attendanceDate: new Date().toISOString().slice(0, 10),
  leaveStatusFilter: "PENDING",
  activeModal: null,
  leaveReviewTarget: null,
  formError: null,
  employeeForm: emptyEmployeeForm(),
  candidateForm: emptyCandidateForm(),
  okrForm: emptyOkrForm(),
};

export const peopleAdminReducer = (
  state: PeopleAdminState,
  action: PeopleAdminAction,
): PeopleAdminState => {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, currentTab: action.payload };
    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload, page: 1 };
    case "SET_DEPARTMENT_FILTER":
      return { ...state, departmentFilter: action.payload, page: 1 };
    case "SET_STATUS_FILTER":
      return { ...state, statusFilter: action.payload, page: 1 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "RESET_FILTERS":
      return {
        ...state,
        searchQuery: "",
        departmentFilter: "",
        statusFilter: "",
        page: 1,
      };
    case "SET_ATTENDANCE_DATE":
      return { ...state, attendanceDate: action.payload };
    case "SET_LEAVE_STATUS_FILTER":
      return { ...state, leaveStatusFilter: action.payload };
    case "OPEN_MODAL":
      return { ...state, activeModal: action.payload, formError: null };
    case "OPEN_LEAVE_REVIEW":
      return {
        ...state,
        activeModal: "leave-review",
        formError: null,
        leaveReviewTarget: {
          request: action.payload.request,
          decision: action.payload.decision,
          remarks: "",
        },
      };
    case "SET_LEAVE_REMARKS":
      return state.leaveReviewTarget
        ? {
            ...state,
            leaveReviewTarget: {
              ...state.leaveReviewTarget,
              remarks: action.payload,
            },
          }
        : state;
    case "CLOSE_MODAL":
      return {
        ...state,
        activeModal: null,
        leaveReviewTarget: null,
        formError: null,
        employeeForm: emptyEmployeeForm(),
        candidateForm: emptyCandidateForm(),
        okrForm: emptyOkrForm(),
      };
    case "SET_FORM_ERROR":
      return { ...state, formError: action.payload };
    case "PATCH_EMPLOYEE_FORM":
      return {
        ...state,
        employeeForm: { ...state.employeeForm, ...action.payload },
      };
    case "PATCH_CANDIDATE_FORM":
      return {
        ...state,
        candidateForm: { ...state.candidateForm, ...action.payload },
      };
    case "PATCH_OKR_FORM":
      return {
        ...state,
        okrForm: { ...state.okrForm, ...action.payload },
      };
    default:
      return state;
  }
};
