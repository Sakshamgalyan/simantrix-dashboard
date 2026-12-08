"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  Banner,
  Button,
  Card,
  EmptyState,
  Skeleton,
  Tabs,
  useToast,
  type TabItem,
} from "@galyan/ui";
import { BarChart3, Calendar, FolderKanban, Layers, Plus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useDebounce } from "@/hooks/use-debounce";
import { DeleteModal } from "@/components/common/delete-modal";
import { useProjects } from "@/features/projects/context";

const ProjectPerformanceTab = dynamic(
  () =>
    import("@/features/projects/components/project-performance-tab").then(
      (m) => m.ProjectPerformanceTab,
    ),
  { ssr: false },
);
import {
  openDeleteIssueAction,
  openProjectsModalAction,
  setProjectsTabAction,
} from "@/features/projects/context/action";
import {
  useDeleteIssueMutation,
  useGetProjectIssuesQuery,
  useGetProjectsQuery,
  useGetProjectSprintsQuery,
} from "@/features/projects/context/api";
import { ProjectsHeader } from "@/features/projects/components/projects-header";
import { ProjectsKpis } from "@/features/projects/components/projects-kpis";
import type { ProjectsViewTab } from "@/features/projects/types";

const PanelSkeleton = () => <Skeleton className="h-72 w-full rounded-2xl" />;

const ProjectBoardTab = dynamic(
  () =>
    import("@/features/projects/components/project-board-tab").then(
      (m) => m.ProjectBoardTab,
    ),
  { loading: PanelSkeleton, ssr: false },
);

const ProjectBacklogTab = dynamic(
  () =>
    import("@/features/projects/components/project-backlog-tab").then(
      (m) => m.ProjectBacklogTab,
    ),
  { loading: PanelSkeleton, ssr: false },
);

const ProjectSprintsTab = dynamic(
  () =>
    import("@/features/projects/components/project-sprints-tab").then(
      (m) => m.ProjectSprintsTab,
    ),
  { loading: PanelSkeleton, ssr: false },
);

const CreateProjectModal = dynamic(
  () =>
    import("@/features/projects/components/create-project-modal").then(
      (m) => m.CreateProjectModal,
    ),
  { ssr: false },
);

const CreateIssueModal = dynamic(
  () =>
    import("@/features/projects/components/create-issue-modal").then(
      (m) => m.CreateIssueModal,
    ),
  { ssr: false },
);

const CreateSprintModal = dynamic(
  () =>
    import("@/features/projects/components/create-sprint-modal").then(
      (m) => m.CreateSprintModal,
    ),
  { ssr: false },
);

export const ProjectsContent: React.FC = () => {
  const { state, dispatch } = useProjects();
  const { toast } = useToast();
  const debouncedSearch = useDebounce(state.searchQuery, 250);

  const projectsQuery = useGetProjectsQuery();
  const projects = projectsQuery.data ?? [];

  const activeProjectId =
    projects.find((p) => p.id === state.selectedProjectId)?.id ??
    projects[0]?.id ??
    "";

  const sprintsQuery = useGetProjectSprintsQuery(activeProjectId, {
    skip: !activeProjectId,
  });
  const issuesQuery = useGetProjectIssuesQuery(
    {
      projectId: activeProjectId,
      sprintId: state.sprintFilter,
      search: debouncedSearch,
    },
    { skip: !activeProjectId },
  );
  const [deleteIssue, { isLoading: isDeleting }] = useDeleteIssueMutation();

  const sprints = sprintsQuery.data ?? [];
  const issues = issuesQuery.data ?? [];

  const handleRefresh = () => {
    void projectsQuery.refetch();
    if (activeProjectId) {
      void sprintsQuery.refetch();
      void issuesQuery.refetch();
    }
  };

  const handleDeleteConfirm = async () => {
    if (!state.deletingIssue) return;
    try {
      await deleteIssue(state.deletingIssue.id).unwrap();
      toast.success(`Issue ${state.deletingIssue.key} removed.`);
      dispatch(openDeleteIssueAction(null));
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to delete issue."));
    }
  };

  const tabItems: TabItem[] = [
    {
      id: "performance",
      label: "Performance & Delivery (Read-Only)",
      icon: <BarChart3 className="size-3.5" />,
    },
    {
      id: "board",
      label: "Kanban Board",
      icon: <FolderKanban className="size-3.5" />,
    },
    {
      id: "backlog",
      label: "Backlog & Issues",
      icon: <Layers className="size-3.5" />,
    },
    {
      id: "sprints",
      label: "Sprints",
      icon: <Calendar className="size-3.5" />,
    },
  ];

  const isFetching =
    projectsQuery.isFetching ||
    sprintsQuery.isFetching ||
    issuesQuery.isFetching;

  return (
    <div className="space-y-6">
      {projectsQuery.isError && (
        <Banner
          variant="danger"
          title="Couldn't load projects"
          description={queryErrorMessage(
            projectsQuery.error,
            "Failed to load workspace projects.",
          )}
          button={
            <Button size="sm" variant="danger-soft" onClick={handleRefresh}>
              Retry
            </Button>
          }
        />
      )}

      <ProjectsHeader
        projects={projects}
        activeProjectId={activeProjectId}
        issueCount={issues.length}
        sprintCount={sprints.length}
        isFetching={isFetching}
        onRefresh={handleRefresh}
      />

      <ProjectsKpis
        projectCount={projects.length}
        issues={issues}
        sprints={sprints}
        loading={projectsQuery.isLoading || issuesQuery.isLoading}
      />

      {!projectsQuery.isLoading && projects.length === 0 ? (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <EmptyState
            icon={
              <FolderKanban className="size-10 text-[var(--gy-text-subtle)]" />
            }
            title="No workspace projects created yet"
            description="Launch your first Scrum or Kanban project to track sprint velocity and issue workflows."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-3.5" />}
                onClick={() => dispatch(openProjectsModalAction("project"))}
              >
                Create First Project
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Tabs
            items={tabItems}
            activeTab={state.activeTab}
            onTabChange={(id) =>
              dispatch(setProjectsTabAction(id as ProjectsViewTab))
            }
            variant="button"
            size="sm"
          />

          {state.activeTab === "performance" && (
            <ProjectPerformanceTab projectId={activeProjectId || undefined} />
          )}
          {state.activeTab === "board" && <ProjectBoardTab issues={issues} />}
          {state.activeTab === "backlog" && (
            <ProjectBacklogTab
              issues={issues}
              sprints={sprints}
              loading={issuesQuery.isLoading}
            />
          )}
          {state.activeTab === "sprints" && (
            <ProjectSprintsTab projectId={activeProjectId} sprints={sprints} />
          )}
        </>
      )}

      <CreateProjectModal />
      {activeProjectId && (
        <>
          <CreateIssueModal projectId={activeProjectId} sprints={sprints} />
          <CreateSprintModal projectId={activeProjectId} />
        </>
      )}

      <DeleteModal
        isOpen={Boolean(state.deletingIssue)}
        onClose={() => dispatch(openDeleteIssueAction(null))}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        itemType="issue"
        itemName={
          state.deletingIssue
            ? `${state.deletingIssue.key} — ${state.deletingIssue.title}`
            : undefined
        }
      />
    </div>
  );
};
