"use client";

import React from "react";
import { Skeleton } from "@galyan/ui";
import { CheckCircle2, FolderKanban, Layers, ListTodo } from "lucide-react";
import { KpiCard } from "@/components/layout/common/kpi-card";
import type { ProjectIssue, ProjectSprint } from "@/features/projects/types";

export interface ProjectsKpisProps {
  projectCount: number;
  issues: ProjectIssue[];
  sprints: ProjectSprint[];
  loading: boolean;
}

export const ProjectsKpis: React.FC<ProjectsKpisProps> = ({
  projectCount,
  issues,
  sprints,
  loading,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const inProgressCount = issues.filter(
    (item) => item.status === "IN_PROGRESS" || item.status === "IN_REVIEW",
  ).length;
  const doneCount = issues.filter((item) => item.status === "DONE").length;
  const activeSprint = sprints.find((s) => s.status === "ACTIVE");

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <KpiCard
        label="Workspace Projects"
        icon={<FolderKanban />}
        value={projectCount}
        caption={
          activeSprint
            ? `Active sprint: ${activeSprint.name}`
            : `${sprints.length} sprints configured`
        }
        tone="primary"
      />
      <KpiCard
        label="Tracked Issues"
        icon={<ListTodo />}
        value={issues.length}
        caption="Across backlog and board columns"
        tone="info"
      />
      <KpiCard
        label="In Progress / Review"
        icon={<Layers />}
        value={inProgressCount}
        caption="Currently active engineering work"
        tone="warning"
      />
      <KpiCard
        label="Completed Issues"
        icon={<CheckCircle2 />}
        value={doneCount}
        caption={
          issues.length > 0
            ? `${Math.round((doneCount / issues.length) * 100)}% completion rate`
            : "No issues logged yet"
        }
        tone="success"
      />
    </div>
  );
};
