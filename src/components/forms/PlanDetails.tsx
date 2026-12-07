import { useState } from "react";
import type {
    Dispatch,
    SetStateAction
} from "react";

import type {
    FinancialPlan,
    Frequency
} from "../../types/financial";

interface PlanDetailsProps {
    plan: FinancialPlan;
    setPlan: Dispatch<SetStateAction<FinancialPlan>>;
}

interface MoneyFieldProps {
    id: string;
    label: string;
    value: number;
    onChange: (value: number) => void;
    minimum?: number;
}

function MoneyField({
    id,
    label,
    value,
    onChange,
    minimum = 0.01
}: MoneyFieldProps) {
    const [text, setText] = useState(
        value === 0 && minimum > 0 ? "" : String(value)
    );

    return (
        <div className="setup_field">
            <label htmlFor={id}>{label}</label>

            <input
                id={id}
                type="number"
                required
                min={minimum}
                step="0.01"
                placeholder="0.00"
                value={text}
                onChange={(event) => {
                    const nextText = event.target.value;

                    setText(nextText);
                    onChange(
                        nextText === "" ? 0 : Number(nextText)
                    );
                }}
            />
        </div>
    );
}

interface FrequencyFieldProps {
    id: string;
    value: Frequency;
    onChange: (value: Frequency) => void;
}

function FrequencyField({
    id,
    value,
    onChange
}: FrequencyFieldProps) {
    return (
        <div className="setup_field">
            <label htmlFor={id}>How often?</label>

            <select
                id={id}
                required
                value={value}
                onChange={(event) => {
                    const nextValue = event.target.value;

                    if (
                        nextValue === "once" ||
                        nextValue === "weekly" ||
                        nextValue === "biweekly" ||
                        nextValue === "monthly"
                    ) {
                        onChange(nextValue);
                    }
                }}
            >
                <option value="once">One time</option>
                <option value="weekly">Every week</option>
                <option value="biweekly">Every two weeks</option>
                <option value="monthly">Every month</option>
            </select>
        </div>
    );
}

export default function PlanDetails({
    plan,
    setPlan
}: PlanDetailsProps) {
    function addIncome() {
        const income = {
            id: crypto.randomUUID(),
            name: "",
            amount: 0,
            nextPayday: "",
            frequency: "biweekly" as const
        };

        setPlan((previous) => ({
            ...previous,
            incomes: [...previous.incomes, income]
        }));
    }

    function addExpense() {
        const expense = {
            id: crypto.randomUUID(),
            name: "",
            amount: 0,
            nextDueDate: "",
            frequency: "monthly" as const,
            category: ""
        };

        setPlan((previous) => ({
            ...previous,
            expenses: [...previous.expenses, expense]
        }));
    }

    function addSavingsGoal() {
        const goal = {
            id: crypto.randomUUID(),
            name: "",
            targetAmount: 0,
            savedAmount: 0,
            targetDate: ""
        };

        setPlan((previous) => ({
            ...previous,
            savingsGoals: [...previous.savingsGoals, goal]
        }));
    }

    return (
        <>
            <section className="setup_section">
                <h2>
                    <span className="setup_number">2</span>
                    Money coming in
                </h2>

                <p>
                    Add take-home pay from each job, gig, or other
                    income source.
                </p>

                {plan.incomes.length === 0 && (
                    <p>No income sources added yet.</p>
                )}

                {plan.incomes.map((income, index) => {
                    function updateIncome(
                        changes: Partial<typeof income>
                    ) {
                        setPlan((previous) => ({
                            ...previous,
                            incomes: previous.incomes.map((item) =>
                                item.id === income.id
                                    ? { ...item, ...changes }
                                    : item
                            )
                        }));
                    }

                    return (
                        <fieldset
                            className="setup_entry"
                            key={income.id}
                        >
                            <legend>Income {index + 1}</legend>

                            <div className="setup_field">
                                <label htmlFor={`${income.id}-name`}>
                                    Income source
                                </label>

                                <input
                                    id={`${income.id}-name`}
                                    type="text"
                                    required
                                    pattern={".*\\S.*"}
                                    title="This field cannot be blank or contain only whitespace."
                                    placeholder="For example, campus job"
                                    value={income.name}
                                    onChange={(event) =>
                                        updateIncome({
                                            name: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <MoneyField
                                id={`${income.id}-amount`}
                                label="Take-home amount per payment ($)"
                                value={income.amount}
                                onChange={(amount) =>
                                    updateIncome({ amount })
                                }
                            />

                            <div className="setup_field">
                                <label htmlFor={`${income.id}-date`}>
                                    Next payday
                                </label>

                                <input
                                    id={`${income.id}-date`}
                                    type="date"
                                    required
                                    value={income.nextPayday}
                                    onChange={(event) =>
                                        updateIncome({
                                            nextPayday: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <FrequencyField
                                id={`${income.id}-frequency`}
                                value={income.frequency}
                                onChange={(frequency) =>
                                    updateIncome({ frequency })
                                }
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setPlan((previous) => ({
                                        ...previous,
                                        incomes: previous.incomes.filter(
                                            (item) => item.id !== income.id
                                        )
                                    }))
                                }
                            >
                                Remove income {index + 1}
                            </button>
                        </fieldset>
                    );
                })}

                <button
                    type="button"
                    className="setup_add"
                    onClick={addIncome}
                >
                    + Add income
                </button>
            </section>

            <section className="setup_section">
                <h2>
                    <span className="setup_number">3</span>
                    Upcoming expenses
                </h2>

                <p>
                    Add bills and regular spending you want to plan for.
                </p>

                {plan.expenses.length === 0 && (
                    <p>No expenses added yet.</p>
                )}

                {plan.expenses.map((expense, index) => {
                    function updateExpense(
                        changes: Partial<typeof expense>
                    ) {
                        setPlan((previous) => ({
                            ...previous,
                            expenses: previous.expenses.map((item) =>
                                item.id === expense.id
                                    ? { ...item, ...changes }
                                    : item
                            )
                        }));
                    }

                    return (
                        <fieldset
                            className="setup_entry"
                            key={expense.id}
                        >
                            <legend>Expense {index + 1}</legend>

                            <div className="setup_field">
                                <label htmlFor={`${expense.id}-name`}>
                                    Expense name
                                </label>

                                <input
                                    id={`${expense.id}-name`}
                                    type="text"
                                    required
                                    pattern={".*\\S.*"}
                                    title="This field cannot be blank or contain only whitespace."
                                    placeholder="For example, rent"
                                    value={expense.name}
                                    onChange={(event) =>
                                        updateExpense({
                                            name: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <MoneyField
                                id={`${expense.id}-amount`}
                                label="Amount per payment ($)"
                                value={expense.amount}
                                onChange={(amount) =>
                                    updateExpense({ amount })
                                }
                            />

                            <div className="setup_field">
                                <label htmlFor={`${expense.id}-date`}>
                                    Next due date
                                </label>

                                <input
                                    id={`${expense.id}-date`}
                                    type="date"
                                    required 
                                    value={expense.nextDueDate}
                                    onChange={(event) =>
                                        updateExpense({
                                            nextDueDate: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <FrequencyField
                                id={`${expense.id}-frequency`}
                                value={expense.frequency}
                                onChange={(frequency) =>
                                    updateExpense({ frequency })
                                }
                            />

                            <div className="setup_field">
                                <label htmlFor={`${expense.id}-category`}>
                                    Category
                                </label>

                                <input
                                    id={`${expense.id}-category`}
                                    type="text"
                                    required
                                    pattern={".*\\S.*"}
                                    title="This field cannot be blank or contain only whitespace."
                                    placeholder="For example, housing or food"
                                    value={expense.category}
                                    onChange={(event) =>
                                        updateExpense({
                                            category: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setPlan((previous) => ({
                                        ...previous,
                                        expenses: previous.expenses.filter(
                                            (item) => item.id !== expense.id
                                        )
                                    }))
                                }
                            >
                                Remove expense {index + 1}
                            </button>
                        </fieldset>
                    );
                })}

                <button
                    type="button"
                    className="setup_add"
                    onClick={addExpense}
                >
                    + Add expense
                </button>
            </section>

            <section className="setup_section">
                <h2>
                    <span className="setup_number">4</span>
                    Emergency savings
                </h2>

                <p>
                    Optional: set a goal for money you want to put aside.
                    Keep savings separate from your spending balance.
                </p>

                {plan.savingsGoals.length === 0 && (
                    <p>You can skip this section for now.</p>
                )}

                {plan.savingsGoals.map((goal, index) => {
                    function updateGoal(
                        changes: Partial<typeof goal>
                    ) {
                        setPlan((previous) => ({
                            ...previous,
                            savingsGoals: previous.savingsGoals.map(
                                (item) =>
                                    item.id === goal.id
                                        ? { ...item, ...changes }
                                        : item
                            )
                        }));
                    }

                    return (
                        <fieldset
                            className="setup_entry"
                            key={goal.id}
                        >
                            <legend>Savings goal {index + 1}</legend>

                            <div className="setup_field">
                                <label htmlFor={`${goal.id}-name`}>
                                    Goal name
                                </label>

                                <input
                                    id={`${goal.id}-name`}
                                    type="text"    
                                    required
                                    pattern={".*\\S.*"}
                                    title="This field cannot be blank or contain only whitespace."
                                    placeholder="For example, emergency fund"
                                    value={goal.name}
                                    onChange={(event) =>
                                        updateGoal({
                                            name: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <MoneyField
                                id={`${goal.id}-target`}
                                label="Goal amount ($)"
                                value={goal.targetAmount}
                                onChange={(targetAmount) =>
                                    updateGoal({ targetAmount })
                                }
                            />

                            <MoneyField
                                id={`${goal.id}-saved`}
                                label="Already saved ($)"
                                value={goal.savedAmount}
                                minimum={0}
                                onChange={(savedAmount) =>
                                    updateGoal({ savedAmount })
                                }
                            />

                            <div className="setup_field">
                                <label htmlFor={`${goal.id}-date`}>
                                    Target date
                                </label>

                                <input
                                    id={`${goal.id}-date`}
                                    type="date"
                                    required
                                    value={goal.targetDate}
                                    onChange={(event) =>
                                        updateGoal({
                                            targetDate: event.target.value
                                        })
                                    }
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setPlan((previous) => ({
                                        ...previous,
                                        savingsGoals:
                                            previous.savingsGoals.filter(
                                                (item) => item.id !== goal.id
                                            )
                                    }))
                                }
                            >
                                Remove goal {index + 1}
                            </button>
                        </fieldset>
                    );
                })}

                <button
                    type="button"
                    className="setup_add"
                    onClick={addSavingsGoal}
                >
                    + Add savings goal
                </button>
            </section>
        </>
    );
}

/* notes: crypto.randomUUID gives each new entry its own id
Just draft entries, still need to validate */
