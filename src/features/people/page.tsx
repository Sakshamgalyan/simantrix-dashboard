"use client";

import React from "react";
import { PeopleAdminProvider } from "@/features/people/context";
import { PeopleContent } from "@/features/people/components/people-content";

export const PeoplePage: React.FC<{ initialTab?: string }> = ({
  initialTab,
}) => {
  return (
    <PeopleAdminProvider initialTab={initialTab}>
      <PeopleContent />
    </PeopleAdminProvider>
  );
};

export default PeoplePage;
