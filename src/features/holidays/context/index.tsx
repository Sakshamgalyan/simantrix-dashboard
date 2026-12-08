"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import type { HolidaysState, HolidaysTab } from "@/features/holidays/types";
import type { HolidaysAction } from "@/features/holidays/context/action";
import {
  holidaysReducer,
  initialHolidaysState,
} from "@/features/holidays/context/reducer";

interface HolidaysContextValue {
  state: HolidaysState;
  dispatch: React.Dispatch<HolidaysAction>;
}

const HolidaysContext = createContext<HolidaysContextValue | undefined>(
  undefined,
);

const VALID_TABS = new Set<HolidaysTab>(["holidays", "broadcasts"]);

export const HolidaysProvider: React.FC<{
  initialTab?: string;
  children: ReactNode;
}> = ({ initialTab, children }) => {
  const normalizedTab: HolidaysTab =
    initialTab && VALID_TABS.has(initialTab as HolidaysTab)
      ? (initialTab as HolidaysTab)
      : "holidays";

  const [state, dispatch] = useReducer(holidaysReducer, {
    ...initialHolidaysState,
    activeTab: normalizedTab,
  });

  return (
    <HolidaysContext.Provider value={{ state, dispatch }}>
      {children}
    </HolidaysContext.Provider>
  );
};

export const useHolidays = (): HolidaysContextValue => {
  const ctx = useContext(HolidaysContext);
  if (!ctx) {
    throw new Error("useHolidays must be used within a HolidaysProvider");
  }
  return ctx;
};
