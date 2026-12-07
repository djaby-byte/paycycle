import type { FinancialPlan } from "../../types/financial";
import {
    generateDailyForecast,
    generateForecastSummary
} from "../../lib/forecast";

interface ForecastOverviewProps {
    plan: FinancialPlan;
}

function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function toDateString(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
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

export default function ForecastOverview({
    plan
}: ForecastOverviewProps) {
    if (!plan.startDate) {
        return null;
    }

    const endDate = getForecastEnd(plan.startDate);

    const forecast = generateDailyForecast(
        plan,
        plan.startDate,
        endDate
    );

    const summary = generateForecastSummary(forecast);

    return (
        <section className="dashboard__section">
            <p className="dashboard__eyebrow">MONTH AHEAD</p>

            <h2>Your projected balance</h2>

            <p>
                {formatDate(plan.startDate)} through {formatDate(endDate)}
            </p>

            <p>
                This forecast includes scheduled income and expenses.
                Savings contributions and the daily spending allowance
                are not included yet.
            </p>

            <div className="dashboard__summary">
                <div className="dashboard__card">
                    <p>Income during this period</p>

                    <strong className="dashboard__amount dashboard__amount--income">
                        {formatMoney(summary.totalIncome)}
                    </strong>
                </div>

                <div className="dashboard__card">
                    <p>Expenses during this period</p>

                    <strong className="dashboard__amount dashboard__amount--expense">
                        {formatMoney(summary.totalExpenses)}
                    </strong>
                </div>

                <div className="dashboard__card">
                    <p>Lowest end-of-day balance</p>

                    <strong className="dashboard__amount">
                        {formatMoney(summary.lowestBalance)}
                    </strong>
                </div>

                <div className="dashboard__card">
                    <p>Ending balance</p>

                    <strong className="dashboard__amount">
                        {formatMoney(summary.endingBalance)}
                    </strong>
                </div>
            </div>

            <p className="dashboard__forecast-note">
                Days below zero: {summary.negativeBalanceDays}.
                {" "}Other days below your warning threshold:{" "}
                {summary.lowBalanceDays}.
            </p>
        </section>
    );
}