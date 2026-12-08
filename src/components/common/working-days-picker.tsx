"use client";

import React from "react";
import { Button, Typography } from "@galyan/ui";
import { CalendarDays } from "lucide-react";

const WEEKDAY_ITEMS: ReadonlyArray<{
  value: number;
  short: string;
  label: string;
}> = [
  { value: 0, short: "Sun", label: "Sunday" },
  { value: 1, short: "Mon", label: "Monday" },
  { value: 2, short: "Tue", label: "Tuesday" },
  { value: 3, short: "Wed", label: "Wednesday" },
  { value: 4, short: "Thu", label: "Thursday" },
  { value: 5, short: "Fri", label: "Friday" },
  { value: 6, short: "Sat", label: "Saturday" },
];

const SCHEDULE_PRESETS: ReadonlyArray<{ label: string; days: number[] }> = [
  { label: "Mon–Fri", days: [1, 2, 3, 4, 5] },
  { label: "Mon–Sat", days: [1, 2, 3, 4, 5, 6] },
  { label: "Sun–Thu", days: [0, 1, 2, 3, 4] },
];

export interface WorkingDaysPickerProps {
  value: number[];
  disabled?: boolean;
  timezone?: string;
  onChange: (nextDays: number[]) => void;
}

export const WorkingDaysPicker = ({
  value,
  disabled = false,
  timezone,
  onChange,
}: WorkingDaysPickerProps) => {
  const normalized = Array.from(
    new Set(
      value.filter(
        (day) =>
          typeof day === "number" &&
          Number.isInteger(day) &&
          day >= 0 &&
          day <= 6,
      ),
    ),
  ).sort((a, b) => a - b);

  const handleToggleDay = (day: number) => {
    if (disabled) return;
    const exists = normalized.includes(day);
    const next = exists
      ? normalized.filter((d) => d !== day)
      : [...normalized, day].sort((a, b) => a - b);
    onChange(next);
  };

  return (
    <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-muted,var(--gy-surface))]/40 p-4 space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <div className="grid size-8 place-items-center rounded-lg bg-[var(--gy-primary)]/10 text-[var(--gy-primary)] shrink-0 mt-0.5">
            <CalendarDays className="size-4" />
          </div>
          <div>
            <Typography
              variant="label"
              weight="semibold"
              className="block text-sm text-[var(--gy-text)]"
            >
              Working Days &amp; Virtual Office Sync
            </Typography>
            <Typography
              variant="small"
              className="block text-xs text-[var(--gy-text-secondary)] mt-0.5"
            >
              Attendance tracking &amp; 11:59 PM auto-absent checks run only on
              selected days
              {timezone ? ` (${timezone})` : ""}.
            </Typography>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SCHEDULE_PRESETS.map((preset) => {
            const isMatch =
              normalized.length === preset.days.length &&
              preset.days.every((d, idx) => normalized[idx] === d);
            return (
              <Button
                key={preset.label}
                type="button"
                size="xs"
                variant={isMatch ? "primary" : "secondary"}
                disabled={disabled}
                onClick={() => onChange([...preset.days])}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEKDAY_ITEMS.map((item) => {
          const active = normalized.includes(item.value);
          return (
            <button
              key={item.value}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              title={item.label}
              onClick={() => handleToggleDay(item.value)}
              className={`h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                active
                  ? "border-[var(--gy-primary)] bg-[var(--gy-primary)]/12 text-[var(--gy-primary)]"
                  : "border-[var(--gy-border)] bg-[var(--gy-surface)] text-[var(--gy-text-secondary)] hover:border-[var(--gy-text-subtle)]"
              }`}
            >
              {item.short}
            </button>
          );
        })}
      </div>

      <Typography
        variant="small"
        className="block text-xs text-[var(--gy-text-subtle)]"
      >
        {normalized.length === 0
          ? "No working days active — virtual office stays open while daily attendance tracking is paused."
          : `${normalized.length} working ${normalized.length === 1 ? "day" : "days"} active per week • All connected avatars exit to Lobby at 11:59 PM daily.`}
      </Typography>
    </div>
  );
};
