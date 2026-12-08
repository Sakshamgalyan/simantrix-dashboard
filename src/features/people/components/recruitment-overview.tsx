"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  EmptyState,
  Skeleton,
  Typography,
  useToast,
} from "@galyan/ui";
import { Briefcase, UserPlus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import { openModalAction } from "@/features/people/context/action";
import {
  useGetHrmsCandidatesQuery,
  useUpdateHrmsCandidateStatusMutation,
} from "@/features/people/context/api";
import type { HrmsCandidate } from "@/features/people/types";

const STAGE_OPTIONS = [
  { value: "SOURCED", label: "Sourced" },
  { value: "APPLIED", label: "Applied" },
  { value: "SCREENING", label: "Screening" },
  { value: "INTERVIEW", label: "Interview" },
  { value: "OFFER", label: "Offer" },
  { value: "HIRED", label: "Hired" },
  { value: "REJECTED", label: "Rejected" },
];

export const RecruitmentOverview: React.FC = () => {
  const { dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const { data: candidates, isLoading } = useGetHrmsCandidatesQuery({});
  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateHrmsCandidateStatusMutation();

  const candidateList = candidates ?? [];

  const handleStageChange = async (candId: string, nextStatus: string) => {
    try {
      await updateStatus({ id: candId, status: nextStatus }).unwrap();
      toast.success(`Candidate moved to ${nextStatus}`);
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to update candidate stage."));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Card
        variant="elevated"
        radius="xl"
        padding="md"
        className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Typography
              variant="h5"
              weight="bold"
              textColor="var(--gy-text)"
              className="text-base sm:text-lg"
            >
              Recruitment &amp; Applicant Tracking System
            </Typography>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Multi-stage talent pipeline from Sourced to Hired with match
              scoring.
            </Typography>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<UserPlus className="size-3.5" />}
            onClick={() => dispatch(openModalAction("candidate"))}
            className="shrink-0"
          >
            Source Candidate
          </Button>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : candidateList.length === 0 ? (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <EmptyState
            icon={
              <Briefcase className="size-10 text-[var(--gy-text-subtle)]" />
            }
            title="No candidates in active pipeline"
            description="Source a candidate to start tracking interviews and hiring decisions."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidateList.map((cand: HrmsCandidate) => {
            const candId = cand._id || cand.id || cand.email;
            return (
              <Card
                key={candId}
                variant="elevated"
                radius="xl"
                padding="md"
                className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs hover:border-[var(--gy-border-strong)] transition-colors"
              >
                <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-[var(--gy-border)]">
                  <div>
                    <Typography
                      variant="h6"
                      weight="bold"
                      textColor="var(--gy-text)"
                      className="text-sm"
                    >
                      {cand.firstName} {cand.lastName}
                    </Typography>
                    <Typography
                      variant="small"
                      textColor="var(--gy-text-subtle)"
                      className="text-xs"
                    >
                      {cand.currentTitle || "Applicant"} •{" "}
                      {cand.currentCompany || "Independent"}
                    </Typography>
                  </div>
                  <Chip
                    variant={cand.status === "HIRED" ? "success" : "soft"}
                    size="sm"
                  >
                    {cand.status}
                  </Chip>
                </CardHeader>
                <CardBody className="pt-3 flex flex-col gap-2">
                  <div className="flex justify-between text-xs py-1 border-b border-[var(--gy-border-subtle)]">
                    <Typography
                      variant="span"
                      className="text-xs text-[var(--gy-text-secondary)]"
                    >
                      Experience
                    </Typography>
                    <Typography
                      variant="span"
                      weight="medium"
                      className="text-xs text-[var(--gy-text)]"
                    >
                      {cand.experienceYears ?? 0} years
                    </Typography>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-[var(--gy-border-subtle)]">
                    <Typography
                      variant="span"
                      className="text-xs text-[var(--gy-text-secondary)]"
                    >
                      Match Score
                    </Typography>
                    <Typography
                      variant="span"
                      weight="semibold"
                      className="text-xs text-[var(--gy-success)]"
                    >
                      {cand.matchScore ?? 0}%
                    </Typography>
                  </div>
                  {cand.skills && cand.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {cand.skills.slice(0, 4).map((skill) => (
                        <Chip key={skill} size="xs" variant="neutral">
                          {skill}
                        </Chip>
                      ))}
                    </div>
                  )}
                  {(cand._id || cand.id) && (
                    <div className="pt-2">
                      <Dropdown
                        size="sm"
                        options={STAGE_OPTIONS}
                        value={cand.status}
                        disabled={isUpdating}
                        onChange={(val) =>
                          void handleStageChange(
                            cand._id || cand.id || "",
                            String(val),
                          )
                        }
                      />
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
