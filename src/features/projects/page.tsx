"use client";

import React from "react";
import { ProjectsProvider } from "@/features/projects/context";
import { ProjectsContent } from "@/features/projects/components/projects-content";

export const ProjectsPage: React.FC = () => {
  return (
    <ProjectsProvider>
      <ProjectsContent />
    </ProjectsProvider>
  );
};

export default ProjectsPage;
