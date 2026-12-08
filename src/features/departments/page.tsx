"use client";

import React from "react";
import { DepartmentsProvider } from "@/features/departments/context";
import { DepartmentsContent } from "@/features/departments/components/departments-content";

export const DepartmentsPage = ({
  embedded = false,
}: {
  embedded?: boolean;
}) => (
  <DepartmentsProvider>
    <DepartmentsContent embedded={embedded} />
  </DepartmentsProvider>
);

export default DepartmentsPage;
