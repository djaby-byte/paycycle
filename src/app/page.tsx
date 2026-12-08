"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Welcome from "../components/screens/Welcome";
import InitialSetup from "../components/screens/InitialSetup";
import Dashboard from "../components/screens/Dashboard";
import PlanDetails from "../components/forms/PlanDetails";
import { useFinancialPlanContext } from "../components/FinancialPlanProvider";
import { validateFinancialPlan } from "../lib/validation";

// Create today's date using the user's local calendar.
function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function Home() {
    const router = useRouter();

    const [screen, setScreen] = useState<
        "welcome" | "setup" | "dashboard"
    >("welcome");

    const {
        plan,
        setPlan,
        spendingSettings,
        setSpendingSettings
    } = useFinancialPlanContext();

    function handleGetStarted() {
        setScreen("setup");
    }

    function handleBack() {
        setScreen("welcome");
    }

    function handleAbout() {
        router.push("/about");
    }

    function handleSampleDemo() {
        router.push("/sample");
    }

    function handleViewPlan(): string | void {
        // Supply the start date before validating the plan.
        const candidatePlan = {
            ...plan,
            startDate: plan.startDate || getToday()
        };

        const result = validateFinancialPlan(candidatePlan);

        if (!result.isValid) {
            return result.errors
                .map((error) => {
                    // Identify the income, expense, or goal
                    // that needs correcting.
                    const match = error.field.match(
                        /^(incomes|expenses|savingsGoals)\[(\d+)\]/
                    );

                    if (!match) {
                        return error.message;
                    }

                    const labels: Record<string, string> = {
                        incomes: "Income",
                        expenses: "Expense",
                        savingsGoals: "Savings goal"
                    };

                    const entryNumber = Number(match[2]) + 1;

                    return (
                        `${labels[match[1]]} ${entryNumber}: ` +
                        error.message
                    );
                })
                .join(" ");
        }

        // Open the dashboard only after validation succeeds.
        setPlan(candidatePlan);
        setScreen("dashboard");
    }

    if (screen === "dashboard") {
        return (
            <Dashboard
                plan={plan}
                isSample={false}
                onEditSettings={() => setScreen("setup")}
                onHome={handleBack}
            />
        );
    }

    return (
        <main>
            {screen === "welcome" && (
                <Welcome
                    getStarted={handleGetStarted}
                    sampleDemo={handleSampleDemo}
                    onAbout={handleAbout}
                />
            )}

            {screen === "setup" && (
                <InitialSetup
                    spendingSettings={spendingSettings}
                    onSettingsChange={setSpendingSettings}
                    onBack={handleBack}
                    onComplete={handleViewPlan}
                >
                    <PlanDetails
                        plan={plan}
                        setPlan={setPlan}
                    />
                </InitialSetup>
            )}
        </main>
    );
}