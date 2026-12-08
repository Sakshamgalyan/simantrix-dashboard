"use client";

import React from "react";
import {
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  ProgressBar,
  Skeleton,
  Typography,
  useToast,
} from "@galyan/ui";
import { Plus, Target, TrendingUp } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import { openModalAction } from "@/features/people/context/action";
import {
  useGetHrmsOkrsQuery,
  useUpdateHrmsKeyResultMutation,
} from "@/features/people/context/api";

export const PerformanceTab: React.FC = () => {
  const { dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const {
    data: okrs,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetHrmsOkrsQuery();
  const [updateKeyResult, { isLoading: isUpdating }] =
    useUpdateHrmsKeyResultMutation();

  const items = okrs ?? [];

  const handleAdvanceKr = async (
    okrId: string,
    krId: string,
    currentValue: number,
    targetValue: number,
  ) => {
    const step =
      targetValue >= 10 ? Math.max(1, Math.round(targetValue * 0.1)) : 1;
    const nextValue = Math.min(targetValue, currentValue + step);
    try {
      await updateKeyResult({ okrId, krId, currentValue: nextValue }).unwrap();
      toast.success("Key result progress updated.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to update key result."));
    }
  };

  return (
    <div className="space-y-4">
      {isError && (
        <Banner
          variant="danger"
          title="Couldn't load performance OKRs"
          description={queryErrorMessage(
            error,
            "Ensure HRMS performance permissions are granted.",
          )}
          button={
            <Button
              variant="danger-soft"
              size="sm"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          }
        />
      )}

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
              Performance Cycles &amp; OKRs
            </Typography>
            <Typography
              variant="p"
              textColor="var(--gy-text-secondary)"
              className="text-xs sm:text-sm"
            >
              Track company, department, and individual objectives with live key
              result scoring.
            </Typography>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="size-3.5" />}
            onClick={() => dispatch(openModalAction("okr"))}
            className="shrink-0"
          >
            Create Objective
          </Button>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 w-full rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card
          variant="elevated"
          radius="xl"
          padding="lg"
          className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
        >
          <EmptyState
            icon={<Target className="size-10 text-[var(--gy-text-subtle)]" />}
            title="No OKRs defined yet"
            description="Create company or department objectives to measure quarterly team outcomes."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((okr) => {
            const okrId = okr.id || okr._id || okr.objective;
            const progress = Math.round(okr.progressPercentage ?? 0);
            return (
              <Card
                key={okrId}
                variant="elevated"
                radius="xl"
                padding="md"
                className="border border-[var(--gy-border)] bg-[var(--gy-surface)] shadow-xs"
              >
                <CardHeader className="p-0 pb-3 border-b border-[var(--gy-border)]">
                  <div className="flex w-full items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip size="xs" variant="primary">
                          {okr.level}
                        </Chip>
                        <Chip size="xs" variant="soft">
                          {okr.cycleId}
                        </Chip>
                      </div>
                      <Typography
                        variant="h6"
                        weight="semibold"
                        className="text-sm text-[var(--gy-text)]"
                      >
                        {okr.objective}
                      </Typography>
                      {okr.description && (
                        <Typography
                          variant="small"
                          className="block text-xs text-[var(--gy-text-secondary)]"
                        >
                          {okr.description}
                        </Typography>
                      )}
                    </div>
                    <Chip
                      size="sm"
                      variant={progress >= 75 ? "success" : "soft"}
                    >
                      {progress}%
                    </Chip>
                  </div>
                </CardHeader>

                <CardBody className="p-0 pt-3.5 space-y-3">
                  <ProgressBar
                    progress={Math.min(100, progress)}
                    size="sm"
                    variant={progress >= 75 ? "success" : "primary"}
                    showLabel={false}
                  />

                  <div className="space-y-2">
                    {okr.keyResults.map((kr) => {
                      const krPct =
                        kr.targetValue > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (kr.currentValue / kr.targetValue) * 100,
                              ),
                            )
                          : 0;
                      return (
                        <div
                          key={kr.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-2.5"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <Typography
                              variant="span"
                              weight="medium"
                              className="block truncate text-xs text-[var(--gy-text)]"
                            >
                              {kr.title}
                            </Typography>
                            <Typography
                              variant="small"
                              className="block font-mono text-[11px] text-[var(--gy-text-secondary)]"
                            >
                              {kr.currentValue} / {kr.targetValue}
                              {kr.unit ? ` ${kr.unit}` : ""} ({krPct}%)
                            </Typography>
                          </div>
                          {okr.id || okr._id ? (
                            <Button
                              size="xs"
                              variant="secondary"
                              disabled={
                                isUpdating || kr.currentValue >= kr.targetValue
                              }
                              leftIcon={<TrendingUp className="size-3" />}
                              onClick={() =>
                                void handleAdvanceKr(
                                  okr.id || okr._id || "",
                                  kr.id,
                                  kr.currentValue,
                                  kr.targetValue,
                                )
                              }
                            >
                              Advance
                            </Button>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
