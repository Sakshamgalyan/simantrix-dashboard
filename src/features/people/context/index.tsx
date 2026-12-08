"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import type { PeopleAdminTab, PeopleAdminState } from "@/features/people/types";
import type { PeopleAdminAction } from "@/features/people/context/action";
import {
  initialPeopleAdminState,
  peopleAdminReducer,
} from "@/features/people/context/reducer";

interface PeopleAdminContextType {
  state: PeopleAdminState;
  dispatch: React.Dispatch<PeopleAdminAction>;
}

const PeopleAdminContext = createContext<PeopleAdminContextType | undefined>(
  undefined,
);

const VALID_TABS = new Set<PeopleAdminTab>([
  "self-service",
  "employees",
  "attendance",
  "leave",
  "payroll",
  "complaints",
  "governance",
  "performance",
  "recruitment",
  "hr-permissions",
]);

export const PeopleAdminProvider: React.FC<{
  initialTab?: string;
  children: ReactNode;
}> = ({ initialTab, children }) => {
  const normalizedTab: PeopleAdminTab =
    initialTab && VALID_TABS.has(initialTab as PeopleAdminTab)
      ? (initialTab as PeopleAdminTab)
      : "employees";

  const [state, dispatch] = useReducer(peopleAdminReducer, {
    ...initialPeopleAdminState,
    currentTab: normalizedTab,
  });

  return (
    <PeopleAdminContext.Provider value={{ state, dispatch }}>
      {children}
    </PeopleAdminContext.Provider>
  );
};

export const usePeopleAdmin = (): PeopleAdminContextType => {
  const ctx = useContext(PeopleAdminContext);
  if (!ctx) {
    throw new Error("usePeopleAdmin must be used within a PeopleAdminProvider");
  }
  return ctx;
};
