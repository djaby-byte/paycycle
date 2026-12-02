"use client";

import { useState } from "react";
import Welcome from "../components/screens/Welcome";
import InitialSetup from "../components/screens/InitialSetup";
import initialStore from "../data/initialStore.json";
import type { SpendingSettings } from "../types/financial";

export default function Home() {
    const [screen, setScreen] = useState<"welcome" | "setup">("welcome");
    const [spendingSettings, setSpendingSettings] =
    useState<SpendingSettings>(initialStore.spendingSettings);
    function handleGetStarted() {
        setScreen("setup");
    }

    function handleBack() {
        setScreen("welcome");
    }

    function handleSampleDemo() {
        // Sample plan functionality will go here.
    }

    return (
        <main>
            {screen === "welcome" ? (
                <Welcome
                    getStarted={handleGetStarted}
                    sampleDemo={handleSampleDemo}
                />
            ) : (
                <InitialSetup
                spendingSettings={spendingSettings}
                onSettingsChange={setSpendingSettings}
                onBack={handleBack}
                />
            )}
        </main>
    );
}
