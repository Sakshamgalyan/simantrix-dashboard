"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  Typography,
  useToast,
  type ChipVariant,
} from "@galyan/ui";
import { Calendar, CheckCircle2, Play, Plus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useProjects } from "@/features/projects/context";
import { openProjectsModalAction } from "@/features/projects/context/action";
import { useUpdateSprintMutation } from "@/features/projects/context/api";
import type { ProjectSprint } from "@/features/projects/types";

export interface ProjectSprintsTabProps {
  projectId: string;
  sprints: ProjectSprint[];
}

const sprintVariant = (status: string): ChipVariant => {
  if (status === "ACTIVE") return "success";
  if (status === "CLOSED") return "soft";
  return "warning";
};

export const ProjectSprintsTab: React.FC<ProjectSprintsTabProps> = ({
  projectId,
  sprints,
}) => {
  const { dispatch } = useProjects();
  const { toast } = useToast();
  const [updateSprint, { isLoading }] = useUpdateSprintMutation();

  const handleSprintStatus = async (sprintId: string, nextStatus: string) => {
    try {
      await updateSprint({
        projectId,
        sprintId,
        status: nextStatus,
      }).unwrap();
      toast.success(`Sprint marked ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to update sprint status."));
    }
  };

  if (sprints.length === 0) {
    return (
      <Card
        variant="elevated"
        radius="xl"
        padding="lg"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <EmptyState
          icon={<Calendar className="size-10 text-[var(--gy-text-subtle)]" />}
          title="No sprints scheduled"
          description="Plan iterative delivery cycles to group issues and track team velocity."
          action={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="size-3.5" />}
              onClick={() => dispatch(openProjectsModalAction("sprint"))}
            >
              Create Sprint
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sprints.map((sprint) => (
        <Card
          key={sprint.id}
          variant="elevated"
          radius="xl"
          padding="md"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <CardHeader className="flex items-start justify-between gap-2 p-0 pb-3 border-b border-[var(--gy-border)]">
            <div className="min-w-0">
              <Typography
                variant="h6"
                weight="semibold"
                className="truncate text-sm text-[var(--gy-text)]"
              >
                {sprint.name}
              </Typography>
              <Typography
                variant="small"
                className="block text-xs text-[var(--gy-text-subtle)]"
              >
                {sprint.startDate
                  ? new Date(sprint.startDate).toLocaleDateString()
                  : "Flexible start"}{" "}
                →{" "}
                {sprint.endDate
                  ? new Date(sprint.endDate).toLocaleDateString()
                  : "TBD"}
              </Typography>
            </div>
            <Chip size="sm" variant={sprintVariant(sprint.status)}>
              {sprint.status}
            </Chip>
          </CardHeader>

          <CardBody className="p-0 pt-3 flex flex-col justify-between gap-3">
            <Typography
              variant="small"
              className="text-xs text-[var(--gy-text-secondary)] leading-relaxed"
            >
              {sprint.goal || "No sprint goal description recorded."}
            </Typography>

            <div className="flex flex-wrap gap-2">
              {sprint.status === "FUTURE" && (
                <Button
                  size="xs"
                  variant="primary"
                  disabled={isLoading}
                  leftIcon={<Play className="size-3" />}
                  onClick={() => void handleSprintStatus(sprint.id, "ACTIVE")}
                >
                  Start Sprint
                </Button>
              )}
              {sprint.status === "ACTIVE" && (
                <Button
                  size="xs"
                  variant="success"
                  disabled={isLoading}
                  leftIcon={<CheckCircle2 className="size-3" />}
                  onClick={() => void handleSprintStatus(sprint.id, "CLOSED")}
                >
                  Close Sprint
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
};
