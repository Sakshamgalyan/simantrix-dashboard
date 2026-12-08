"use client";

import React from "react";
import { Button, Chip, Dropdown } from "@galyan/ui";
import { FolderKanban, Plus, RotateCw } from "lucide-react";
import { PageHero } from "@/components/layout/common/hero";
import { useProjects } from "@/features/projects/context";
import {
  openProjectsModalAction,
  selectProjectAction,
} from "@/features/projects/context/action";
import type { ProjectSummary } from "@/features/projects/types";

export interface ProjectsHeaderProps {
  projects: ProjectSummary[];
  activeProjectId: string;
  issueCount: number;
  sprintCount: number;
  isFetching: boolean;
  onRefresh: () => void;
}

export const ProjectsHeader: React.FC<ProjectsHeaderProps> = ({
  projects,
  activeProjectId,
  issueCount,
  sprintCount,
  isFetching,
  onRefresh,
}) => {
  const { dispatch } = useProjects();

  const projectOptions = projects.map((proj) => ({
    value: proj.id,
    label: `${proj.key} — ${proj.name}`,
  }));

  return (
    <PageHero
      title="Projects & Sprint Delivery"
      description="Manage engineering boards, active sprints, issue workflows, and team story points synced live with Simantrix workplace."
      chips={
        <>
          <Chip variant="soft" size="sm">
            Work Management
          </Chip>
          <Chip variant="primary" size="sm">
            {projects.length} projects
          </Chip>
          <Chip variant="neutral" size="sm">
            {sprintCount} sprints · {issueCount} issues
          </Chip>
        </>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {projectOptions.length > 0 && (
            <Dropdown
              size="sm"
              options={projectOptions}
              value={activeProjectId}
              leftIcon={<FolderKanban className="size-3.5" />}
              onChange={(val) => dispatch(selectProjectAction(String(val)))}
              className="w-52"
            />
          )}
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              <RotateCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
            }
            disabled={isFetching}
            onClick={onRefresh}
          >
            Refresh
          </Button>
          {activeProjectId && (
            <>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="size-3.5" />}
                onClick={() => dispatch(openProjectsModalAction("sprint"))}
              >
                New Sprint
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-3.5" />}
                onClick={() => dispatch(openProjectsModalAction("issue"))}
              >
                New Issue
              </Button>
            </>
          )}
          <Button
            variant={activeProjectId ? "secondary" : "primary"}
            size="sm"
            leftIcon={<Plus className="size-3.5" />}
            onClick={() => dispatch(openProjectsModalAction("project"))}
          >
            New Project
          </Button>
        </div>
      }
    />
  );
};
