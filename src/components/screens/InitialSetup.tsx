//this builds the initial setup screen: a backbutton, two number inputs and a checkbox.
//it displays values supplied by page.tsx and sends changes back when the user edits them
import {useState} from "react";
import type { SpendingSettings } from "../../types/financial";
import type { ReactNode } from "react";



interface InitialSetupProps {
    spendingSettings: SpendingSettings;
    onSettingsChange: (settings: SpendingSettings) => void;
    onBack: () => void;
    children?: ReactNode;
}

export default function InitialSetup({
    spendingSettings,
    onSettingsChange,
    onBack,
    children
}: InitialSetupProps) {
    const [balanceInput, setBalanceInput] = useState(
        String(spendingSettings.currentBalance)
    );

    const [minimumInput, setMinimumInput] = useState(
        String(spendingSettings.minimumThreshold)
    );

    return (
        <section className="initial-setup">
            <button type="button" onClick={onBack}>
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
                    step="0.01"
                    placeholder="200.00"
                    value={balanceInput}
                    onChange={(event) => {
                        const text = event.target.value;

                        setBalanceInput(text);

                        onSettingsChange({
                            ...spendingSettings,
                            currentBalance: text === "" ? 0 : Number(text)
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
                    min="0"
                    step="0.01"
                    placeholder="50.00"
                    value={minimumInput}
                    onChange={(event) => {
                        const text = event.target.value;

                        setMinimumInput(text);

                        onSettingsChange({
                            ...spendingSettings,
                            minimumThreshold: text === "" ? 0 : Number(text)
                        });
                    }}
                />
            </div>

            <div>
                <label>
                    <input
                        type="checkbox"
                        checked={spendingSettings.spreadSpendingEvenly}
                        onChange={(event) =>
                            onSettingsChange({
                                ...spendingSettings,
                                spreadSpendingEvenly: event.target.checked
                            })
                        }
                    />
                    Spread my spending money evenly between paydays
                </label>
            </div>
            {children}
        </section>
    );
}
