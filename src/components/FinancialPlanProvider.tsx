"use client";

import { createContext, useContext, useState } from "react";
import type {
    Dispatch,
    ReactNode,
    SetStateAction
} from "react";

import initialStore from "../data/initialStore.json";
import type { SpendingSettings } from "../types/financial";

interface FinancialPlanContextValue {
    spendingSettings: SpendingSettings;
    setSpendingSettings: Dispatch<SetStateAction<SpendingSettings>>;
}

const FinancialPlanContext =
    createContext<FinancialPlanContextValue | null>(null);

export default function FinancialPlanProvider({
    children
}: {
    children: ReactNode;
}) {
    const [spendingSettings, setSpendingSettings] =
        useState<SpendingSettings>(initialStore.spendingSettings);

    return (
        <FinancialPlanContext.Provider
            value={{ spendingSettings, setSpendingSettings }}
        >
            {children}
        </FinancialPlanContext.Provider>
    );
}

export function useFinancialPlanContext() {
    const context = useContext(FinancialPlanContext);

    if (context === null) {
        throw new Error(
            "useFinancialPlanContext must be used inside FinancialPlanProvider."
        );
    }

    return context;
}