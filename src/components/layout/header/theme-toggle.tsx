"use client";

import React from "react";
import { useTheme } from "@galyan/theme";
import { Avatar, Tooltip } from "@galyan/ui";
import { Moon, Sun } from "lucide-react";

export const ThemeToggle: React.FC = () => {
  const { resolvedMode, setColorMode } = useTheme();
  const isDark = resolvedMode === "dark";

  const handleToggle = () => {
    setColorMode(isDark ? "light" : "dark");
  };

  return (
    <Tooltip
      content={isDark ? "Switch to light mode" : "Switch to dark mode"}
      placement="bottom"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gy-primary)]"
      >
        <Avatar
          fallback={
            isDark ? (
              <Sun className="size-4 text-amber-400" />
            ) : (
              <Moon className="size-4 text-[var(--gy-text)]" />
            )
          }
          size="md"
          variant="default"
          interactive
        />
      </button>
    </Tooltip>
  );
};

export default ThemeToggle;
