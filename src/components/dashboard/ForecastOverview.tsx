import type {
    BudgetPlan,
    FinancialPlan
} from "../../types/financial";

interface ForecastOverviewProps {
    plan: FinancialPlan;
    budget: BudgetPlan;
    endDate: string;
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

export default function ForecastOverview({
    plan,
    budget,
    endDate
}: ForecastOverviewProps) {
    const { summary } = budget;

    const firstNegativeDay = budget.dailyBudgets.find(
        (day) => day.status === "negative"
    );

    const firstLowDay = budget.dailyBudgets.find(
        (day) => day.status === "low"
    );

    return (
        <section className="dashboard__section">
            <p className="dashboard__eyebrow">MONTH AHEAD</p>

            <h2>Your projected budget</h2>

            <p>
                {formatDate(plan.startDate)} through {formatDate(endDate)}
            </p>

            <p>
                These balances assume you make the planned savings
                contributions and spend the full daily allowance.
                They are projections, not actual transactions.
            </p>

            <div className="dashboard__card">
                <h3>
                    {summary.isFeasible
                        ? "Your projected balance stays at or above your minimum."
                        : "Your plan needs attention."}
                </h3>

                {firstNegativeDay ? (
                    <p>
                        Your first projected negative balance is{" "}
                        {formatMoney(firstNegativeDay.closingBalance)}
                        {" "}on {formatDate(firstNegativeDay.date)}.
                    </p>
                ) : firstLowDay ? (
                    <p>
                        Your balance first falls below your{" "}
                        {formatMoney(plan.spendingSettings.minimumThreshold)}
                        {" "}minimum on {formatDate(firstLowDay.date)}.
                    </p>
                ) : (
                    <p>
                        No end-of-day balance falls below your chosen
                        minimum during this period.
                    </p>
                )}

                <small>
                    This assessment depends on the amounts and dates
                    entered in your plan.
                </small>
            </div>

            <div className="dashboard__summary dashboard__budget-cards">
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
                    <p>Planned savings contributions</p>

                    <strong className="dashboard__amount">
                        {formatMoney(summary.totalSavings)}
                    </strong>

                    <small>
                        Additional contributions, not money already saved.
                    </small>
                </div>

                <div className="dashboard__card">
                    <p>Total spending allowance</p>

                    <strong className="dashboard__amount">
                        {formatMoney(summary.totalSpendingAllowance)}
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

            <div className="dashboard__card dashboard__spending-card">
                <p className="dashboard__eyebrow">
                    DAILY SPENDING ALLOWANCE
                </p>

                <h3>
                    {plan.spendingSettings.spreadSpendingEvenly
                        ? "An even amount each day"
                        : "An allowance that adjusts between pay cycles"}
                </h3>

                <strong className="dashboard__amount">
                    {formatMoney(summary.dailySpendingAllowance)}
                </strong>

                <p>
                    {plan.spendingSettings.spreadSpendingEvenly
                        ? "Per day throughout the displayed forecast period."
                        : `Allowance for ${formatDate(plan.startDate)}. Later pay cycles may have different amounts.`}
                </p>

                <small>
                    The allowance accounts for scheduled expenses,
                    planned savings, and your minimum balance.
                    A zero allowance does not necessarily mean all
                    commitments are affordable—check the warning above.
                </small>
            </div>

            <p className="dashboard__forecast-note">
                Days below zero: {summary.negativeBalanceDays}.
                {" "}Other days below your warning threshold:{" "}
                {summary.lowBalanceDays}.
            </p>
        </section>
    );
}