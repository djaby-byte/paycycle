"use client";

import { useState } from "react";
import Welcome from "../components/screens/Welcome";
import InitialSetup from "../components/screens/InitialSetup";

export default function Home() {
    const [screen, setScreen] = useState<"welcome" | "setup">("welcome");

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
                <InitialSetup onBack={handleBack} />
            )}
        </main>
    );
}
