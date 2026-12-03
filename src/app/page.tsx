"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Welcome from "../components/screens/Welcome";
import InitialSetup from "../components/screens/InitialSetup";
import { useFinancialPlanContext } from "../components/FinancialPlanProvider";
import PlanDetails from "../components/forms/PlanDetails";

export default function Home() {
    const router = useRouter();

    const [screen, setScreen] =
        useState<"welcome" | "setup">("welcome");

    const { plan, setPlan, spendingSettings, setSpendingSettings } =
        useFinancialPlanContext();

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
                >

                    <PlanDetails plan={plan} setPlan={setPlan} />
                </InitialSetup>
            )}
        </main>
    );
}