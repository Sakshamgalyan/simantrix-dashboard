"use client";

import React from "react";
import { HolidaysProvider } from "@/features/holidays/context";
import { HolidaysContent } from "@/features/holidays/component/holidays-content";

export const HolidaysFeature: React.FC<{ initialTab?: string }> = ({
  initialTab,
}) => (
  <HolidaysProvider initialTab={initialTab}>
    <HolidaysContent />
  </HolidaysProvider>
);

export default HolidaysFeature;
