"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import type { ProjectsState } from "@/features/projects/types";
import type { ProjectsAction } from "@/features/projects/context/action";
import {
  initialProjectsState,
  projectsReducer,
} from "@/features/projects/context/reducer";

interface ProjectsContextValue {
  state: ProjectsState;
  dispatch: React.Dispatch<ProjectsAction>;
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(
  undefined,
);

export const ProjectsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(projectsReducer, initialProjectsState);

  return (
    <ProjectsContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextValue => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return ctx;
};
