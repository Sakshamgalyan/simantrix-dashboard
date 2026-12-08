"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { BillingContextValue, BillingTab } from "@/features/billing/types";
import {
  initialBillingState,
  billingReducer,
} from "@/features/billing/context/reducer";

const BillingContext = createContext<BillingContextValue | undefined>(
  undefined,
);

export const BillingProvider = ({
  children,
  initialTab,
}: {
  children: ReactNode;
  initialTab?: BillingTab;
}) => {
  const [state, dispatch] = useReducer(billingReducer, {
    ...initialBillingState,
    tab: initialTab ?? initialBillingState.tab,
  });

  return (
    <BillingContext.Provider value={{ state, dispatch }}>
      {children}
    </BillingContext.Provider>
  );
};

export const useBilling = (): BillingContextValue => {
  const context = useContext(BillingContext);
  if (!context) {
    throw new Error("useBilling must be used within a BillingProvider");
  }
  return context;
};
