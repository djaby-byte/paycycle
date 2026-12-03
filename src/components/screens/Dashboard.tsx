import Link from "next/link";
import type { FinancialPlan } from "../../types/financial";

interface DashboardProps {
    plan: FinancialPlan;
    onEditSettings: () => void;
    onReset: () => void;
}

function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function formatDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

const frequencyLabels = {
    once: "One time",
    weekly: "Every week",
    biweekly: "Every two weeks",
    monthly: "Every month"
};

export default function Dashboard({ plan, onEditSettings, onReset }: DashboardProps) {
    return (
        <main className="dashboard">
            <div className="dashboard__container">
                <nav className="dashboard__nav" aria-label="Main navigation">
                    <Link href="/" className="dashboard__brand">
                        PayCycle
                    </Link>

                    <div className="dashboard__nav-links">
                        <Link href="/about"
                        className="dashboard__nav-control"> 
                            About
                        </Link>
                        <button
                            type="button"
                            className="dashboard__nav-control"
                            onClick={onEditSettings}
                        >
                            Edit sample settings
                        </button>

                        <button
                            type="button"
                            className="dashboard__nav-control"
                            onClick={onReset}
                        >
                            Reset sample
                        </button>

                        <Link href="/" className="dashboard__nav-control">
                            Back to home</Link>
                    </div>
                </nav>

                <header className="dashboard__header">
                    <p className="dashboard__eyebrow">SAMPLE PLAN</p>
                    <h1>A little clarity before your next payday.</h1>
                    <p>
                        Explore a fictional plan starting{" "}
                        {formatDate(plan.startDate)}.
                        This sample is separate from your own settings.
                    </p>
                </header>

                <section
                    className="dashboard__summary"
                    aria-label="Plan overview"
                >
                    <div className="dashboard__card">
                        <p>Starting spending balance</p>
                        <strong className="dashboard__amount">
                            {formatMoney(plan.spendingSettings.currentBalance)}
                        </strong>
                        <small>Emergency savings are separate.</small>
                    </div>

                    <div className="dashboard__card">
                        <p>Low-balance warning</p>
                        <strong className="dashboard__amount">
                            {formatMoney(plan.spendingSettings.minimumThreshold)}
                        </strong>
                        <small>Your selected warning threshold.</small>
                    </div>

                    <div className="dashboard__card">
                        <p>Income sources</p>
                        <strong className="dashboard__amount dashboard__amount--income">
                            {plan.incomes.length}
                        </strong>
                        <small>Scheduled sources of money coming in.</small>
                    </div>

                    <div className="dashboard__card">
                        <p>Expense entries</p>
                        <strong className="dashboard__amount">
                            {plan.expenses.length}
                        </strong>
                        <small>Recurring and one-time expenses.</small>
                    </div>
                </section>

                <section className="dashboard__section">
                    <p className="dashboard__eyebrow">MONEY COMING IN</p>
                    <h2>Your income</h2>

                    <ul className="dashboard__list">
                        {plan.incomes.map((income) => (
                            <li className="dashboard__row" key={income.id}>
                                <div>
                                    <h3>{income.name}</h3>
                                    <p>
                                        {frequencyLabels[income.frequency]}
                                        {" · "}
                                        Next payday: {formatDate(income.nextPayday)}
                                    </p>
                                </div>

                                <strong className="dashboard__amount--income">
                                    +{formatMoney(income.amount)}
                                </strong>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="dashboard__section">
                    <p className="dashboard__eyebrow">BILLS AND SPENDING</p>
                    <h2>Your expenses</h2>

                    <ul className="dashboard__list">
                        {plan.expenses.map((expense) => (
                            <li className="dashboard__row" key={expense.id}>
                                <div>
                                    <h3>{expense.name}</h3>
                                    <p>
                                        {expense.category}
                                        {" · "}
                                        {frequencyLabels[expense.frequency]}
                                    </p>
                                    <p>
                                        Next due: {formatDate(expense.nextDueDate)}
                                    </p>
                                </div>

                                <strong className="dashboard__amount--expense">
                                    −{formatMoney(expense.amount)}
                                </strong>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="dashboard__section">
                    <p className="dashboard__eyebrow">EMERGENCY SAVINGS</p>
                    <h2>Build your cushion</h2>

                    <div className="dashboard__goals">
                        {plan.savingsGoals.map((goal) => (
                            <div className="dashboard__card" key={goal.id}>
                                <h3>{goal.name}</h3>

                                <p>
                                    <strong className="dashboard__amount">
                                        {formatMoney(goal.savedAmount)}
                                    </strong>
                                    {" "}of {formatMoney(goal.targetAmount)}
                                </p>

                                <progress
                                    className="dashboard__progress"
                                    value={Math.min(
                                        Math.max(goal.savedAmount, 0),
                                        Math.max(goal.targetAmount, 1)
                                    )}
                                    max={Math.max(goal.targetAmount, 1)}
                                    aria-label={`${goal.name} savings progress`}
                                />

                                <p>
                                    Target date: {formatDate(goal.targetDate)}
                                </p>

                                <small>
                                    Already saved and separate from your
                                    spending balance.
                                </small>
                            </div>
                        ))}
                    </div>
                </section>

                <footer className="dashboard__footer">
                    Sample data for exploring PayCycle.
                </footer>
            </div>
        </main>
    );
}
