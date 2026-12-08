"use client";

import React from "react";
import { EcosystemProvider } from "@/features/ecosystem/context";
import { EcosystemContent } from "@/features/ecosystem/components/ecosystem-content";
import type { InfraHubTab } from "@/features/ecosystem/types";

export const EcosystemPage = ({ initialTab }: { initialTab?: InfraHubTab }) => {
  return (
    <EcosystemProvider initialTab={initialTab}>
      <EcosystemContent />
    </EcosystemProvider>
  );
};

export default EcosystemPage;
