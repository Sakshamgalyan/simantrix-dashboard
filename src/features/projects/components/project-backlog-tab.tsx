"use client";

import React, { useMemo } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  Input,
  Table,
  Typography,
  useToast,
  type ChipVariant,
  type Column,
} from "@galyan/ui";
import { Filter, Layers, Search, Trash2 } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useProjects } from "@/features/projects/context";
import {
  openDeleteIssueAction,
  setProjectsSearchAction,
  setSprintFilterAction,
} from "@/features/projects/context/action";
import { useUpdateIssueMutation } from "@/features/projects/context/api";
import type {
  IssueStatus,
  ProjectIssue,
  ProjectSprint,
} from "@/features/projects/types";

export interface ProjectBacklogTabProps {
  issues: ProjectIssue[];
  sprints: ProjectSprint[];
  loading: boolean;
}

const STATUS_OPTIONS = [
  { value: "BACKLOG", label: "Backlog" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const priorityVariant = (priority: string): ChipVariant => {
  if (priority === "HIGHEST" || priority === "HIGH") return "danger";
  if (priority === "MEDIUM") return "warning";
  return "soft";
};

export const ProjectBacklogTab: React.FC<ProjectBacklogTabProps> = ({
  issues,
  sprints,
  loading,
}) => {
  const { state, dispatch } = useProjects();
  const { toast } = useToast();
  const [updateIssue, { isLoading: isUpdating }] = useUpdateIssueMutation();

  const sprintOptions = useMemo(
    () => [
      { value: "ALL", label: "All Sprints" },
      ...sprints.map((s) => ({
        value: s.id,
        label: `${s.name} (${s.status})`,
      })),
    ],
    [sprints],
  );

  const columns: Column<ProjectIssue>[] = useMemo(
    () => [
      {
        key: "key",
        header: "Key",
        accessor: (item) => (
          <Chip size="xs" variant="neutral">
            <span className="font-mono">{item.key}</span>
          </Chip>
        ),
      },
      {
        key: "title",
        header: "Summary",
        accessor: (item) => (
          <div className="min-w-0">
            <Typography
              variant="span"
              weight="semibold"
              className="block truncate text-sm text-[var(--gy-text)]"
            >
              {item.title}
            </Typography>
            <Typography
              variant="small"
              className="block truncate text-xs text-[var(--gy-text-subtle)]"
            >
              {item.type}
            </Typography>
          </div>
        ),
      },
      {
        key: "priority",
        header: "Priority",
        accessor: (item) => (
          <Chip size="xs" variant={priorityVariant(item.priority)}>
            {item.priority}
          </Chip>
        ),
      },
      {
        key: "status",
        header: "Workflow Status",
        accessor: (item) => (
          <Dropdown
            size="sm"
            options={STATUS_OPTIONS}
            value={item.status}
            disabled={isUpdating}
            className="w-36"
            onChange={(val) => {
              void updateIssue({
                issueId: item.id,
                status: String(val) as IssueStatus,
              })
                .unwrap()
                .catch((err) => {
                  toast.error(
                    queryErrorMessage(err, "Failed to update issue status."),
                  );
                });
            }}
          />
        ),
      },
      {
        key: "points",
        header: "Points",
        accessor: (item) => (
          <Typography
            variant="small"
            className="font-mono text-xs text-[var(--gy-text-secondary)]"
          >
            {item.storyPoints ?? "—"}
          </Typography>
        ),
      },
      {
        key: "actions",
        header: "",
        align: "right",
        accessor: (item) => (
          <Button
            size="xs"
            variant="ghost"
            aria-label={`Delete ${item.key}`}
            onClick={() => dispatch(openDeleteIssueAction(item))}
          >
            <Trash2 className="size-3.5 text-[var(--gy-danger)]" />
          </Button>
        ),
      },
    ],
    [dispatch, isUpdating, toast, updateIssue],
  );

  return (
    <Card
      variant="elevated"
      radius="xl"
      padding="none"
      className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs overflow-hidden"
    >
      <CardHeader className="p-4 sm:p-5 border-b border-[var(--gy-border)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            placeholder="Search issues by key or title..."
            leftIcon={
              <Search className="size-4 text-[var(--gy-text-subtle)]" />
            }
            value={state.searchQuery}
            onChange={(e) => dispatch(setProjectsSearchAction(e.target.value))}
            className="max-w-md w-full"
          />

          <Dropdown
            size="sm"
            options={sprintOptions}
            value={state.sprintFilter}
            leftIcon={<Filter className="size-3.5" />}
            onChange={(val) => dispatch(setSprintFilterAction(String(val)))}
            className="w-52"
          />
        </div>
      </CardHeader>

      <CardBody className="p-0">
        <div className="overflow-x-auto">
          <Table<ProjectIssue>
            columns={columns}
            data={issues}
            rowKey={(row) => row.id}
            hoverable
            size="md"
            isLoading={loading}
            skeletonRows={5}
            emptyStateLabel="No issues in backlog"
            emptyStateMessage="Create a task, bug, or story using New Issue above."
            emptyStateIcon={
              <Layers className="size-8 text-[var(--gy-text-subtle)]" />
            }
          />
        </div>
      </CardBody>
    </Card>
  );
};
