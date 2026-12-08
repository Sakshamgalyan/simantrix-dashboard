export type ProjectTemplate = "SCRUM" | "KANBAN";
export type IssueType = "EPIC" | "STORY" | "TASK" | "BUG" | "SUBTASK";
export type IssueStatus =
  "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type IssuePriority = "HIGHEST" | "HIGH" | "MEDIUM" | "LOW" | "LOWEST";

export interface ProjectSprint {
  id: string;
  name: string;
  goal?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
}

export interface ProjectSummary {
  id: string;
  name: string;
  key: string;
  description?: string | null;
  category?: string | null;
  template: ProjectTemplate | string;
  leadId?: string | null;
  createdAt: string;
  sprints?: ProjectSprint[];
  _count?: {
    issues?: number;
    sprints?: number;
  };
}

export interface ProjectIssue {
  id: string;
  key: string;
  title: string;
  description?: string | null;
  type: IssueType | string;
  status: IssueStatus | string;
  priority: IssuePriority | string;
  storyPoints?: number | null;
  assigneeId?: string | null;
  sprintId?: string | null;
  labels?: string[];
  estimatedCompletionDate?: string | null;
  actualCompletionDate?: string | null;
  isBlocked?: boolean;
  blockerReason?: string | null;
  createdAt: string;
}

export interface ProjectPerformanceAnalytics {
  readOnly: boolean;
  generatedAt: string;
  portfolio: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalTasks: number;
    completedTasks: number;
    overallCompletionPct: number;
    overdueTasks: number;
    blockedTasks: number;
    onTimeCompletionRate: number;
  };
  projects: Array<{
    projectId: string;
    key: string;
    name: string;
    status: string;
    departmentName: string;
    totalTasks: number;
    completedTasks: number;
    completionPct: number;
    overdueTasks: number;
    blockedTasks: number;
    onTimeRate: number;
    calculatedStatus: string;
    milestones: Array<{
      id: string;
      title: string;
      dueDate: string;
      status: string;
    }>;
  }>;
  employees: Array<{
    userId: string;
    employeeName: string;
    employeeCode: string;
    department: string;
    totalAssigned: number;
    completedCount: number;
    overdueCount: number;
    blockedCount: number;
    onTimePct: number;
    avgDelayDays: number;
    deliveryStatus: string;
    insights: string[];
  }>;
  departments: Array<{
    department: string;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
  }>;
  taskTimelines: Array<{
    id: string;
    key: string;
    title: string;
    status: string;
    assigneeName: string;
    estimatedCompletionDate?: string | null;
    actualCompletionDate?: string | null;
    isBlocked: boolean;
    blockerReason?: string | null;
    isOverdue: boolean;
    delayDays: number;
  }>;
}

export type ProjectsViewTab = "performance" | "board" | "backlog" | "sprints";
export type ProjectsModalType = "project" | "issue" | "sprint" | null;

export interface ProjectFormState {
  name: string;
  key: string;
  description: string;
  category: string;
  template: ProjectTemplate;
}

export interface IssueFormState {
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  sprintId: string;
  storyPoints: string;
}

export interface SprintFormState {
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
}

export interface ProjectsState {
  selectedProjectId: string;
  activeTab: ProjectsViewTab;
  sprintFilter: string;
  searchQuery: string;
  activeModal: ProjectsModalType;
  deletingIssue: ProjectIssue | null;
  formError: string | null;
  projectForm: ProjectFormState;
  issueForm: IssueFormState;
  sprintForm: SprintFormState;
}
