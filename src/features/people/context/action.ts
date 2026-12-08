import type {
  CandidateFormState,
  EmployeeFormState,
  HrmsLeaveRequest,
  OkrFormState,
  PeopleAdminTab,
  PeopleModalType,
} from "@/features/people/types";

export type PeopleAdminAction =
  | { type: "SET_TAB"; payload: PeopleAdminTab }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_DEPARTMENT_FILTER"; payload: string }
  | { type: "SET_STATUS_FILTER"; payload: string }
  | { type: "SET_PAGE"; payload: number }
  | { type: "RESET_FILTERS" }
  | { type: "SET_ATTENDANCE_DATE"; payload: string }
  | { type: "SET_LEAVE_STATUS_FILTER"; payload: string }
  | { type: "OPEN_MODAL"; payload: PeopleModalType }
  | {
      type: "OPEN_LEAVE_REVIEW";
      payload: {
        request: HrmsLeaveRequest;
        decision: "APPROVED" | "REJECTED";
      };
    }
  | { type: "SET_LEAVE_REMARKS"; payload: string }
  | { type: "CLOSE_MODAL" }
  | { type: "SET_FORM_ERROR"; payload: string | null }
  | { type: "PATCH_EMPLOYEE_FORM"; payload: Partial<EmployeeFormState> }
  | { type: "PATCH_CANDIDATE_FORM"; payload: Partial<CandidateFormState> }
  | { type: "PATCH_OKR_FORM"; payload: Partial<OkrFormState> };

export const setTabAction = (tab: PeopleAdminTab): PeopleAdminAction => ({
  type: "SET_TAB",
  payload: tab,
});

export const setSearchAction = (search: string): PeopleAdminAction => ({
  type: "SET_SEARCH",
  payload: search,
});

export const setDepartmentFilterAction = (
  departmentId: string,
): PeopleAdminAction => ({
  type: "SET_DEPARTMENT_FILTER",
  payload: departmentId,
});

export const setStatusFilterAction = (status: string): PeopleAdminAction => ({
  type: "SET_STATUS_FILTER",
  payload: status,
});

export const setPageAction = (page: number): PeopleAdminAction => ({
  type: "SET_PAGE",
  payload: page,
});

export const resetFiltersAction = (): PeopleAdminAction => ({
  type: "RESET_FILTERS",
});

export const setAttendanceDateAction = (date: string): PeopleAdminAction => ({
  type: "SET_ATTENDANCE_DATE",
  payload: date,
});

export const setLeaveStatusFilterAction = (
  status: string,
): PeopleAdminAction => ({
  type: "SET_LEAVE_STATUS_FILTER",
  payload: status,
});

export const openModalAction = (modal: PeopleModalType): PeopleAdminAction => ({
  type: "OPEN_MODAL",
  payload: modal,
});

export const openLeaveReviewAction = (
  request: HrmsLeaveRequest,
  decision: "APPROVED" | "REJECTED",
): PeopleAdminAction => ({
  type: "OPEN_LEAVE_REVIEW",
  payload: { request, decision },
});

export const setLeaveRemarksAction = (remarks: string): PeopleAdminAction => ({
  type: "SET_LEAVE_REMARKS",
  payload: remarks,
});

export const closeModalAction = (): PeopleAdminAction => ({
  type: "CLOSE_MODAL",
});

export const setFormErrorAction = (
  message: string | null,
): PeopleAdminAction => ({
  type: "SET_FORM_ERROR",
  payload: message,
});

export const patchEmployeeFormAction = (
  patch: Partial<EmployeeFormState>,
): PeopleAdminAction => ({
  type: "PATCH_EMPLOYEE_FORM",
  payload: patch,
});

export const patchCandidateFormAction = (
  patch: Partial<CandidateFormState>,
): PeopleAdminAction => ({
  type: "PATCH_CANDIDATE_FORM",
  payload: patch,
});

export const patchOkrFormAction = (
  patch: Partial<OkrFormState>,
): PeopleAdminAction => ({
  type: "PATCH_OKR_FORM",
  payload: patch,
});
