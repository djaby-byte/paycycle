"use client";

import { useState } from "react";
import Dashboard from "../../components/screens/Dashboard";
import InitialSetup from "../../components/screens/InitialSetup";
import sampleDemo from "../../data/sampleDemo.json";
import type {
    FinancialPlan,
    SpendingSettings
} from "../../types/financial";

export default function SamplePage() {
    const [samplePlan, setSamplePlan] =
        useState<FinancialPlan>(sampleDemo as FinancialPlan);

    const [isEditing, setIsEditing] = useState(false);

    function handleSettingsChange(settings: SpendingSettings) {
        setSamplePlan((previousPlan) => ({
            ...previousPlan,
            spendingSettings: settings
        }));
    }

    function handleReset() {
        setSamplePlan(sampleDemo as FinancialPlan);
    }

    if (isEditing) {
        return (
            <main className="dashboard">
                <div className="dashboard__container">
                    <p className="dashboard__eyebrow">
                        EDITING THE SAMPLE PLAN
                    </p>

                    <p>
                        Changes apply immediately to this sample.
                        Your personal plan is unchanged.
                    </p>

                    <InitialSetup
                        spendingSettings={samplePlan.spendingSettings}
                        onSettingsChange={handleSettingsChange}
                        onBack={() => setIsEditing(false)}
                    />
                </div>
            </main>
        );
    }

    return (
        <Dashboard
            plan={samplePlan}
            onEditSettings={() => setIsEditing(true)}
            onReset={handleReset}
        />
    );
}