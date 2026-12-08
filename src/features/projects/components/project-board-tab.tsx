"use client";

import React, { useMemo } from "react";
import {
  Card,
  Chip,
  EmptyState,
  KanbanBoard,
  Typography,
  useToast,
  type ChipVariant,
  type KanbanColumnDef,
} from "@galyan/ui";
import { FolderKanban } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useUpdateIssueMutation } from "@/features/projects/context/api";
import type { IssueStatus, ProjectIssue } from "@/features/projects/types";

export interface ProjectBoardTabProps {
  issues: ProjectIssue[];
}

const BOARD_COLUMNS: Array<{ id: IssueStatus; title: string }> = [
  { id: "BACKLOG", title: "Backlog" },
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "IN_REVIEW", title: "In Review" },
  { id: "DONE", title: "Done" },
];

const priorityVariant = (priority: string): ChipVariant => {
  if (priority === "HIGHEST" || priority === "HIGH") return "danger";
  if (priority === "MEDIUM") return "warning";
  return "soft";
};

export const ProjectBoardTab: React.FC<ProjectBoardTabProps> = ({ issues }) => {
  const { toast } = useToast();
  const [updateIssue] = useUpdateIssueMutation();

  const columns: KanbanColumnDef<ProjectIssue>[] = useMemo(() => {
    return BOARD_COLUMNS.map((col) => ({
      id: col.id,
      title: col.title,
      items: issues.filter((issue) => issue.status === col.id),
    }));
  }, [issues]);

  const handleMove = async (
    itemKey: string,
    _fromCol: string,
    toCol: string,
  ) => {
    try {
      await updateIssue({
        issueId: itemKey,
        status: toCol as IssueStatus,
      }).unwrap();
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to move issue status."));
    }
  };

  if (issues.length === 0) {
    return (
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
          title="No issues on this project board"
          description="Create a new issue or clear active filters to populate the Kanban board."
        />
      </Card>
    );
  }

  return (
    <div className="overflow-x-auto pb-2">
      <KanbanBoard<ProjectIssue>
        columns={columns}
        keyExtractor={(item) => item.id}
        onMove={(key, fromCol, toCol) => void handleMove(key, fromCol, toCol)}
        renderCard={(item, isDragging) => (
          <Card
            variant="elevated"
            radius="lg"
            padding="sm"
            className={`border border-[var(--gy-border)] bg-[var(--gy-surface)] transition-shadow ${
              isDragging ? "shadow-lg ring-2 ring-[var(--gy-primary)]" : ""
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Chip size="xs" variant="neutral">
                  <span className="font-mono">{item.key}</span>
                </Chip>
                <Chip size="xs" variant={priorityVariant(item.priority)}>
                  {item.priority}
                </Chip>
              </div>
              <Typography
                variant="span"
                weight="semibold"
                className="line-clamp-2 block text-xs text-[var(--gy-text)]"
              >
                {item.title}
              </Typography>
              <div className="flex items-center justify-between pt-1">
                <Chip size="xs" variant="soft">
                  {item.type}
                </Chip>
                {typeof item.storyPoints === "number" && (
                  <Typography
                    variant="small"
                    className="font-mono text-[11px] text-[var(--gy-text-subtle)]"
                  >
                    {item.storyPoints} pts
                  </Typography>
                )}
              </div>
            </div>
          </Card>
        )}
      />
    </div>
  );
};
