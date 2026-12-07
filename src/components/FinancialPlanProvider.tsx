"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import type {
    Dispatch,
    ReactNode,
    SetStateAction
} from "react";

import initialStore from "../data/initialStore.json";
import { loadPlan, savePlan } from "../lib/storage";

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

function createInitialPlan(): FinancialPlan {
    return {
        startDate: initialStore.startDate,
        spendingSettings: {
            ...initialStore.spendingSettings
        },
        incomes: [],
        expenses: [],
        savingsGoals: []
    };
}

export default function FinancialPlanProvider({
    children
}: {
    children: ReactNode;
}) {
    const [plan, setPlan] = useState<FinancialPlan>(createInitialPlan);

    const [hasLoaded, setHasLoaded] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [storageMessage, setStorageMessage] = useState("");

    // Load the saved plan once, after the component mounts.
    useEffect(() => {
        try {
            const savedPlan = loadPlan();

            if (savedPlan !== null) {
                setPlan(savedPlan);
            }
        } catch {
            setLoadFailed(true);

            setStorageMessage(
                "Your saved plan could not be loaded. Saving is paused " +
                "to protect any existing saved data. Changes made now " +
                "will not survive a refresh."
            );
        } finally {
            setHasLoaded(true);
        }
    }, []);

    // Save changes only after the initial load has completed.
    useEffect(() => {
        if (!hasLoaded || loadFailed) {
            return;
        }

        try {
            savePlan(plan);
            setStorageMessage("");
        } catch {
            setStorageMessage(
                "Your latest changes could not be saved in this browser. " +
                "Keep this page open to avoid losing them."
            );
        }
    }, [plan, hasLoaded, loadFailed]);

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

    // Wait before mounting the forms so their input values
    // are initialized using the restored plan.
    if (!hasLoaded) {
        return <p role="status">Loading your plan…</p>;
    }

    return (
        <FinancialPlanContext.Provider
            value={{
                plan,
                setPlan,
                spendingSettings: plan.spendingSettings,
                setSpendingSettings
            }}
        >
            {storageMessage && (
                <p role="alert">
                    {storageMessage}
                </p>
            )}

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