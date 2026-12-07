import Link from "next/link";
import type { FinancialPlan } from "../../types/financial";
import { generateBudgetPlan } from "../../lib/budget";
import ForecastOverview from "../dashboard/ForecastOverview";
import BudgetCalendar from "../dashboard/BudgetCalendar";
import WeeklyBarChart from "../dashboard/WeeklyBarChart";
import SavingsPlanner from "../dashboard/SavingsPlanner";
interface DashboardProps {
    plan: FinancialPlan;
    onEditSettings: () => void;
    onReset?: () => void;
    onHome?: () => void;
    isSample?: boolean;
}

function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function formatDate(date: string) {
    if (!date) {
        return "Not set";
    }

    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function toDateString(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getForecastEnd(startDate: string) {
    const start = new Date(`${startDate}T12:00:00`);

    const nextMonth = new Date(
        start.getFullYear(),
        start.getMonth() + 1,
        1,
        12
    );

    const lastDayOfNextMonth = new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth() + 1,
        0,
        12
    ).getDate();

    nextMonth.setDate(
        Math.min(start.getDate(), lastDayOfNextMonth)
    );

    // Stop the day before the next monthly boundary.
    // The forecast function includes its end date.
    nextMonth.setDate(nextMonth.getDate() - 1);

    return toDateString(nextMonth);
}

const frequencyLabels = {
    once: "One time",
    weekly: "Every week",
    biweekly: "Every two weeks",
    monthly: "Every month"
};

export default function Dashboard({
    plan,
    onEditSettings,
    onReset,
    onHome,
    isSample = true
}: DashboardProps) {
    const endDate = plan.startDate
        ? getForecastEnd(plan.startDate)
        : "";

    const budget = plan.startDate
        ? generateBudgetPlan(plan, plan.startDate, endDate)
        : null;

    return (
        <main className="dashboard">
            <div className="dashboard__container">
                <nav
                    className="dashboard__nav"
                    aria-label="Main navigation"
                >
                    {onHome ? (
                        <button
                            type="button"
                            className="dashboard__button dashboard__button--secondary"
                            onClick={onHome}
                            aria-label="PayCycle home"
                        >
                            PayCycle
                        </button>
                    ) : (
                        <Link href="/" className="dashboard__brand">
                            PayCycle
                        </Link>
                    )}

                    <div className="dashboard__nav-links">
                        <Link
                            href="/about"
                            className="dashboard__nav-control"
                        >
                            About
                        </Link>

                        <button
                            type="button"
                            className="dashboard__nav-control"
                            onClick={onEditSettings}
                        >
                            {isSample
                                ? "Edit sample settings"
                                : "Edit my plan"}
                        </button>

                        {isSample && onReset && (
                            <button
                                type="button"
                                className="dashboard__nav-control"
                                onClick={onReset}
                            >
                                Reset sample
                            </button>
                        )}

                        {onHome ? (
                            <button
                                type="button"
                                className="dashboard__nav-control"
                                onClick={onHome}
                            >
                                Back to home
                            </button>
                        ) : (
                            <Link
                                href="/"
                                className="dashboard__nav-control"
                            >
                                Back to home
                            </Link>
                        )}
                    </div>
                </nav>

                <header className="dashboard__header">
                    <p className="dashboard__eyebrow">
                        {isSample ? "SAMPLE PLAN" : "YOUR PLAN"}
                    </p>

                    <h1>
                        A little clarity before your next payday.
                    </h1>

                    <p>
                        {isSample
                            ? "Explore a fictional plan starting "
                            : "Your plan starts "}
                        {formatDate(plan.startDate)}.
                    </p>

                    {isSample && (
                        <p>
                            This sample is separate from your own settings.
                        </p>
                    )}
                </header>

                <section
                    className="dashboard__summary"
                    aria-label="Plan overview"
                >
                    <div className="dashboard__card">
                        <p>Starting spending balance</p>

                        <strong className="dashboard__amount">
                            {formatMoney(
                                plan.spendingSettings.currentBalance
                            )}
                        </strong>

                        <small>
                            Emergency savings are separate.
                        </small>
                    </div>

                    <div className="dashboard__card">
                        <p>Low-balance warning</p>

                        <strong className="dashboard__amount">
                            {formatMoney(
                                plan.spendingSettings.minimumThreshold
                            )}
                        </strong>

                        <small>
                            Your selected warning threshold.
                        </small>
                    </div>

                    <div className="dashboard__card">
                        <p>Income sources</p>

                        <strong className="dashboard__amount dashboard__amount--income">
                            {plan.incomes.length}
                        </strong>

                        <small>
                            Scheduled sources of money coming in.
                        </small>
                    </div>

                    <div className="dashboard__card">
                        <p>Expense entries</p>

                        <strong className="dashboard__amount">
                            {plan.expenses.length}
                        </strong>

                        <small>
                            Recurring and one-time expenses.
                        </small>
                    </div>
                </section>

                {budget ? (
                    <> 
                    
                        <ForecastOverview
                            plan={plan}
                            budget={budget}
                            endDate={endDate}
                        />
                        <BudgetCalendar days = {budget.dailyBudgets} />
                        <WeeklyBarChart days = {budget.dailyBudgets} />

                    </>
                ) : (
                    <p>
                        Select a start date to see your projected budget.
                    </p>
                )}

                <section className="dashboard__section">
                    <p className="dashboard__eyebrow">
                        MONEY COMING IN
                    </p>

                    <h2>Your income</h2>

                    {plan.incomes.length === 0 && (
                        <p>No income sources added yet.</p>
                    )}

                    <ul className="dashboard__list">
                        {plan.incomes.map((income) => (
                            <li
                                className="dashboard__row"
                                key={income.id}
                            >
                                <div>
                                    <h3>{income.name}</h3>

                                    <p>
                                        {frequencyLabels[income.frequency]}
                                        {" · "}
                                        Next payday:{" "}
                                        {formatDate(income.nextPayday)}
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
                    <p className="dashboard__eyebrow">
                        BILLS AND SPENDING
                    </p>

                    <h2>Your expenses</h2>

                    {plan.expenses.length === 0 && (
                        <p>No expenses added yet.</p>
                    )}

                    <ul className="dashboard__list">
                        {plan.expenses.map((expense) => (
                            <li
                                className="dashboard__row"
                                key={expense.id}
                            >
                                <div>
                                    <h3>{expense.name}</h3>

                                    <p>
                                        {expense.category}
                                        {" · "}
                                        {frequencyLabels[expense.frequency]}
                                    </p>

                                    <p>
                                        Next due:{" "}
                                        {formatDate(expense.nextDueDate)}
                                    </p>
                                </div>

                                <strong className="dashboard__amount--expense">
                                    −{formatMoney(expense.amount)}
                                </strong>
                            </li>
                        ))}
                    </ul>
                </section>

                <SavingsPlanner
                    plan={plan}
                    endDate={endDate}
                    />
                <footer className="dashboard__footer">
                    {isSample
                        ? "Sample data for exploring PayCycle."
                        : "Your plan is based on the amounts and dates you entered."}
                </footer>
            </div>
        </main>
    );
}