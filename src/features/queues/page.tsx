"use client";

import React from "react";
import { QueuesProvider } from "@/features/queues/context";
import { QueuesContent } from "@/features/queues/components/queues-content";

export const QueuesPage = ({ embedded = false }: { embedded?: boolean }) => {
  return (
    <QueuesProvider>
      <QueuesContent embedded={embedded} />
    </QueuesProvider>
  );
};

export default QueuesPage;
