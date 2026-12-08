"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import type { SpendingSettings } from "../../types/financial";
import { validateSpendingSettings } from "../../lib/validation";

interface InitialSetupProps {
    spendingSettings: SpendingSettings;
    onSettingsChange: (settings: SpendingSettings) => void;
    onBack: () => void;
    onComplete?: () => string | void;
    children?: ReactNode;
}

export default function InitialSetup({
    spendingSettings,
    onSettingsChange,
    onBack,
    onComplete,
    children
}: InitialSetupProps) {
    // Keep text locally so users can clear a number input
    // while editing without it immediately becoming zero.
    const [balanceInput, setBalanceInput] = useState(
        String(spendingSettings.currentBalance)
    );

    const [minimumInput, setMinimumInput] = useState(
        String(spendingSettings.minimumThreshold)
    );

    const [validationMessage, setValidationMessage] =
        useState("");

    return (
        <form
            className="initial-setup"
            onSubmit={(event) => {
                event.preventDefault();
                setValidationMessage("");

                // Check settings here so this component also
                // works in the sample plan's settings editor.
                const settingsResult = validateSpendingSettings(
                    spendingSettings
                );

                if (!settingsResult.isValid) {
                    setValidationMessage(
                        settingsResult.errors
                            .map((error) => error.message)
                            .join(" ")
                    );
                    return;
                }

                if (onComplete) {
                    // The parent checks the complete plan and
                    // returns a message if validation fails.
                    const errorMessage = onComplete();

                    if (typeof errorMessage === "string") {
                        setValidationMessage(errorMessage);
                    }
                } else {
                    setValidationMessage("All fields are valid.");
                }
            }}
            onChangeCapture={() => setValidationMessage("")}
            onClickCapture={() => setValidationMessage("")}
            onInvalidCapture={() =>
                setValidationMessage(
                    "Please review the highlighted field before continuing."
                )
            }
        >
            <button
                type="button"
                onClick={onBack}
            >
                Back
            </button>

            <h1>Let’s map your next month</h1>

            <p>
                Start with how much money you have available to spend.
                Leave out savings you don’t want to touch.
            </p>

            <h2 className="setup_heading">
                <span className="setup_number">1</span>
                Starting spending balance
            </h2>

            <div>
                <label htmlFor="starting-balance">
                    Starting balance ($)
                </label>

                <input
                    id="starting-balance"
                    type="number"
                    required
                    step="0.01"
                    placeholder="200.00"
                    value={balanceInput}
                    onChange={(event) => {
                        const text = event.target.value;

                        setBalanceInput(text);

                        onSettingsChange({
                            ...spendingSettings,
                            currentBalance:
                                text === "" ? 0 : Number(text)
                        });
                    }}
                />
            </div>

            <div>
                <label htmlFor="minimum-balance">
                    Warn me when my balance drops below ($)
                </label>

                <input
                    id="minimum-balance"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="50.00"
                    value={minimumInput}
                    onChange={(event) => {
                        const text = event.target.value;

                        setMinimumInput(text);

                        onSettingsChange({
                            ...spendingSettings,
                            minimumThreshold:
                                text === "" ? 0 : Number(text)
                        });
                    }}
                />
            </div>

            <div>
                <label>
                    <input
                        type="checkbox"
                        checked={
                            spendingSettings.spreadSpendingEvenly
                        }
                        onChange={(event) =>
                            onSettingsChange({
                                ...spendingSettings,
                                spreadSpendingEvenly:
                                    event.target.checked
                            })
                        }
                    />
                    Keep my daily spending allowance the same
                    throughout the month
                </label>
            </div>

            {children}

            <footer className="setup_validation">
                <button
                    type="submit"
                    className="setup_add"
                >
                    {onComplete ? "View my plan" : "Check my plan"}
                </button>

                <p role="status" aria-live="polite">
                    {validationMessage}
                </p>
            </footer>
        </form>
    );
}