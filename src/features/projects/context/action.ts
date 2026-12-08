import type {
  IssueFormState,
  ProjectFormState,
  ProjectIssue,
  ProjectsModalType,
  ProjectsViewTab,
  SprintFormState,
} from "@/features/projects/types";

export type ProjectsAction =
  | { type: "SELECT_PROJECT"; payload: string }
  | { type: "SET_TAB"; payload: ProjectsViewTab }
  | { type: "SET_SPRINT_FILTER"; payload: string }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "OPEN_MODAL"; payload: ProjectsModalType }
  | { type: "CLOSE_MODAL" }
  | { type: "OPEN_DELETE_ISSUE"; payload: ProjectIssue | null }
  | { type: "SET_FORM_ERROR"; payload: string | null }
  | { type: "PATCH_PROJECT_FORM"; payload: Partial<ProjectFormState> }
  | { type: "PATCH_ISSUE_FORM"; payload: Partial<IssueFormState> }
  | { type: "PATCH_SPRINT_FORM"; payload: Partial<SprintFormState> };

export const selectProjectAction = (id: string): ProjectsAction => ({
  type: "SELECT_PROJECT",
  payload: id,
});

export const setProjectsTabAction = (tab: ProjectsViewTab): ProjectsAction => ({
  type: "SET_TAB",
  payload: tab,
});

export const setSprintFilterAction = (sprintId: string): ProjectsAction => ({
  type: "SET_SPRINT_FILTER",
  payload: sprintId,
});

export const setProjectsSearchAction = (query: string): ProjectsAction => ({
  type: "SET_SEARCH_QUERY",
  payload: query,
});

export const openProjectsModalAction = (
  modal: ProjectsModalType,
): ProjectsAction => ({
  type: "OPEN_MODAL",
  payload: modal,
});

export const closeProjectsModalAction = (): ProjectsAction => ({
  type: "CLOSE_MODAL",
});

export const openDeleteIssueAction = (
  issue: ProjectIssue | null,
): ProjectsAction => ({
  type: "OPEN_DELETE_ISSUE",
  payload: issue,
});

export const setProjectsFormErrorAction = (
  error: string | null,
): ProjectsAction => ({
  type: "SET_FORM_ERROR",
  payload: error,
});

export const patchProjectFormAction = (
  patch: Partial<ProjectFormState>,
): ProjectsAction => ({
  type: "PATCH_PROJECT_FORM",
  payload: patch,
});

export const patchIssueFormAction = (
  patch: Partial<IssueFormState>,
): ProjectsAction => ({
  type: "PATCH_ISSUE_FORM",
  payload: patch,
});

export const patchSprintFormAction = (
  patch: Partial<SprintFormState>,
): ProjectsAction => ({
  type: "PATCH_SPRINT_FORM",
  payload: patch,
});
