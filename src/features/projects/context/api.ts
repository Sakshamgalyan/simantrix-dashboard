import { dashboardApi } from "@/store";
import type {
  IssuePriority,
  IssueStatus,
  IssueType,
  ProjectIssue,
  ProjectPerformanceAnalytics,
  ProjectSprint,
  ProjectSummary,
  ProjectTemplate,
} from "@/features/projects/types";

export const projectsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getProjects: build.query<ProjectSummary[], void>({
      query: () => "/projects",
      transformResponse: (res: ProjectSummary[] | null) => res ?? [],
      providesTags: ["Projects"],
    }),

    createProject: build.mutation<
      ProjectSummary,
      {
        name: string;
        key: string;
        description?: string;
        category?: string;
        template?: ProjectTemplate;
      }
    >({
      query: (body) => ({
        url: "/projects",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Projects", "OrgActivity"],
    }),

    getProjectSprints: build.query<ProjectSprint[], string>({
      query: (projectId) =>
        `/projects/${encodeURIComponent(projectId)}/sprints`,
      transformResponse: (res: ProjectSprint[] | null) => res ?? [],
      providesTags: ["Projects"],
    }),

    createSprint: build.mutation<
      ProjectSprint,
      {
        projectId: string;
        name: string;
        goal?: string;
        startDate?: string;
        endDate?: string;
      }
    >({
      query: ({ projectId, ...body }) => ({
        url: `/projects/${encodeURIComponent(projectId)}/sprints`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Projects"],
    }),

    updateSprint: build.mutation<
      ProjectSprint,
      { projectId: string; sprintId: string; status: string }
    >({
      query: ({ projectId, sprintId, status }) => ({
        url: `/projects/${encodeURIComponent(projectId)}/sprints/${encodeURIComponent(sprintId)}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Projects"],
    }),

    getProjectIssues: build.query<
      ProjectIssue[],
      { projectId: string; sprintId?: string; search?: string }
    >({
      query: ({ projectId, sprintId, search }) => ({
        url: `/projects/${encodeURIComponent(projectId)}/issues`,
        params: {
          sprintId: sprintId && sprintId !== "ALL" ? sprintId : undefined,
          search: search?.trim() || undefined,
        },
      }),
      transformResponse: (res: ProjectIssue[] | null) => res ?? [],
      providesTags: ["Projects"],
    }),

    createIssue: build.mutation<
      ProjectIssue,
      {
        projectId: string;
        title: string;
        description?: string;
        type?: IssueType;
        status?: IssueStatus;
        priority?: IssuePriority;
        sprintId?: string;
        storyPoints?: number;
      }
    >({
      query: ({ projectId, ...body }) => ({
        url: `/projects/${encodeURIComponent(projectId)}/issues`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Projects", "OrgActivity"],
    }),

    updateIssue: build.mutation<
      ProjectIssue,
      { issueId: string; status?: IssueStatus; priority?: IssuePriority }
    >({
      query: ({ issueId, ...body }) => ({
        url: `/projects/issues/${encodeURIComponent(issueId)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Projects", "OrgActivity"],
    }),

    deleteIssue: build.mutation<void, string>({
      query: (issueId) => ({
        url: `/projects/issues/${encodeURIComponent(issueId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Projects", "OrgActivity"],
    }),
    getProjectPerformanceAnalytics: build.query<
      ProjectPerformanceAnalytics,
      { projectId?: string; departmentId?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.projectId) sp.set("projectId", params.projectId);
        if (params?.departmentId) sp.set("departmentId", params.departmentId);
        const qs = sp.toString();
        return `/projects/analytics/performance${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Projects"],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useGetProjectSprintsQuery,
  useCreateSprintMutation,
  useUpdateSprintMutation,
  useGetProjectIssuesQuery,
  useCreateIssueMutation,
  useUpdateIssueMutation,
  useDeleteIssueMutation,
  useGetProjectPerformanceAnalyticsQuery,
} = projectsApi;
