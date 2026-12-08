import type {
  IssueFormState,
  ProjectFormState,
  ProjectsState,
  SprintFormState,
} from "@/features/projects/types";
import type { ProjectsAction } from "@/features/projects/context/action";

export const emptyProjectForm = (): ProjectFormState => ({
  name: "",
  key: "",
  description: "",
  category: "Product Engineering",
  template: "SCRUM",
});

export const emptyIssueForm = (): IssueFormState => ({
  title: "",
  description: "",
  type: "TASK",
  status: "TODO",
  priority: "MEDIUM",
  sprintId: "",
  storyPoints: "3",
});

export const emptySprintForm = (): SprintFormState => ({
  name: "",
  goal: "",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10),
});

export const initialProjectsState: ProjectsState = {
  selectedProjectId: "",
  activeTab: "performance",
  sprintFilter: "ALL",
  searchQuery: "",
  activeModal: null,
  deletingIssue: null,
  formError: null,
  projectForm: emptyProjectForm(),
  issueForm: emptyIssueForm(),
  sprintForm: emptySprintForm(),
};

export const projectsReducer = (
  state: ProjectsState,
  action: ProjectsAction,
): ProjectsState => {
  switch (action.type) {
    case "SELECT_PROJECT":
      return {
        ...state,
        selectedProjectId: action.payload,
        sprintFilter: "ALL",
      };
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_SPRINT_FILTER":
      return { ...state, sprintFilter: action.payload };
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "OPEN_MODAL":
      return { ...state, activeModal: action.payload, formError: null };
    case "CLOSE_MODAL":
      return {
        ...state,
        activeModal: null,
        formError: null,
        projectForm: emptyProjectForm(),
        issueForm: emptyIssueForm(),
        sprintForm: emptySprintForm(),
      };
    case "OPEN_DELETE_ISSUE":
      return { ...state, deletingIssue: action.payload };
    case "SET_FORM_ERROR":
      return { ...state, formError: action.payload };
    case "PATCH_PROJECT_FORM":
      return {
        ...state,
        projectForm: { ...state.projectForm, ...action.payload },
      };
    case "PATCH_ISSUE_FORM":
      return {
        ...state,
        issueForm: { ...state.issueForm, ...action.payload },
      };
    case "PATCH_SPRINT_FORM":
      return {
        ...state,
        sprintForm: { ...state.sprintForm, ...action.payload },
      };
    default:
      return state;
  }
};
