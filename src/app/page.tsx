"use client";

import { useState } from "react";
import Welcome from "../components/screens/Welcome";
import InitialSetup from "../components/screens/InitialSetup";
import About from "../components/screens/About";
import initialStore from "../data/initialStore.json";
import type { SpendingSettings } from "../types/financial";

export default function Home() {
    const [screen, setScreen] =
        useState<"welcome" | "setup" | "about">("welcome");

    const [spendingSettings, setSpendingSettings] =
        useState<SpendingSettings>(initialStore.spendingSettings);

    function handleGetStarted() {
        setScreen("setup");
    }

    function handleBack() {
        setScreen("welcome");
    }

    function handleAbout() {
        setScreen("about");
    }

    function handleSampleDemo() {
        // Sample plan functionality will go here.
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
                />
            )}

            {screen === "about" && (
                <About onBack={handleBack} />
            )}
        </main>
    );
}
