"use client";

import React from "react";
import { UsersProvider } from "@/features/users/context";
import { UsersContent } from "@/features/users/components/users-content";
import type { UsersHubTab } from "@/features/users/types/state";

export const UsersPage = ({ initialTab }: { initialTab?: UsersHubTab }) => (
  <UsersProvider initialTab={initialTab}>
    <UsersContent />
  </UsersProvider>
);

export default UsersPage;
