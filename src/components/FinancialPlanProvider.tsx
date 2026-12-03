"use client";

import { createContext, useContext, useState } from "react";
import type {
    Dispatch,
    ReactNode,
    SetStateAction
} from "react";

import initialStore from "../data/initialStore.json";
import type {
    FinancialPlan,
    SpendingSettings
} from "../types/financial";

interface FinancialPlanContextValue {
    plan: FinancialPlan;
    setPlan: Dispatch<SetStateAction<FinancialPlan>>;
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
    const [plan, setPlan] = useState<FinancialPlan>(() => ({
        startDate: initialStore.startDate,
        spendingSettings: { ...initialStore.spendingSettings },
        incomes: [],
        expenses: [],
        savingsGoals: []
    }));

    const setSpendingSettings:
        Dispatch<SetStateAction<SpendingSettings>> = (update) => {
            setPlan((previousPlan) => ({
                ...previousPlan,
                spendingSettings:
                    typeof update === "function"
                        ? update(previousPlan.spendingSettings)
                        : update
            }));
        };

    return (
        <FinancialPlanContext.Provider
            value={{
                plan,
                setPlan,
                spendingSettings: plan.spendingSettings,
                setSpendingSettings
            }}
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