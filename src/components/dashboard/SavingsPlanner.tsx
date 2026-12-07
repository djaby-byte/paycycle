import type { FinancialPlan } from "../../types/financial";

import {
    calculateSavingsProjection,
    generateSavingsContributions,
    evaluateSavingsFeasibility
} from "../../lib/savings";

import { generateDailyForecast } from "../../lib/forecast";

interface SavingsPlannerProps {
    plan: FinancialPlan;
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

const statusLabels = {
    completed: "Completed",
    "in-progress": "In progress",
    overdue: "Overdue"
};

export default function SavingsPlanner({
    plan,
    endDate
}: SavingsPlannerProps) {
    if (plan.savingsGoals.length === 0) {
        return (
            <section className="dashboard__section">
                <p className="dashboard__eyebrow">SAVINGS GOALS</p>
                <h2>Build your cushion</h2>
                <p>Add a savings goal in your plan to see its projection.</p>
            </section>
        );
    }

    if (!plan.startDate || !endDate) {
        return (
            <section className="dashboard__section">
                <h2>Your savings goals</h2>
                <p>Select a start date to see your savings projections.</p>
            </section>
        );
    }

    const projections = plan.savingsGoals.map((goal) => ({
        goal,
        projection: calculateSavingsProjection(goal, plan.startDate)
    }));

    const contributions = generateSavingsContributions(
        plan.savingsGoals,
        plan.startDate,
        endDate
    );

    // Use the forecast before savings and spending allowances.
    // evaluateSavingsFeasibility subtracts savings itself.
    const forecast = generateDailyForecast(
        plan,
        plan.startDate,
        endDate
    );

    const feasibility =
        contributions.length > 0 && forecast.length > 0
            ? evaluateSavingsFeasibility(
                forecast,
                contributions,
                plan.spendingSettings.minimumThreshold
            )
            : null;

    return (
        <section className="dashboard__section">
            <p className="dashboard__eyebrow">SAVINGS GOALS</p>

            <h2>Build your cushion</h2>

            <p>
                Projections are calculated from your plan’s start date,{" "}
                {formatDate(plan.startDate)}. Money already saved is
                separate from your spending balance.
            </p>

            <div className="dashboard__goals">
                {projections.map(({ goal, projection }) => (
                    <div className="dashboard__card" key={goal.id}>
                        <p className="dashboard__eyebrow">
                            {statusLabels[projection.status]}
                        </p>

                        <h3>{goal.name}</h3>

                        <p>
                            <strong className="dashboard__amount">
                                {formatMoney(goal.savedAmount)}
                            </strong>
                            {" "}of {formatMoney(goal.targetAmount)} saved
                        </p>

                        <progress
                            className="dashboard__progress"
                            value={projection.progressPercentage}
                            max={100}
                            aria-label={`${goal.name} savings progress`}
                        />

                        <p>
                            {projection.progressPercentage.toFixed(0)}%
                            {" "}complete
                        </p>

                        <p>
                            Target date: {formatDate(goal.targetDate)}
                        </p>

                        {projection.status === "completed" ? (
                            <p>
                                You have reached this goal. No additional
                                contributions are needed.
                            </p>
                        ) : projection.status === "overdue" ? (
                            <p>
                                The target date is before this plan’s start
                                date, with{" "}
                                <strong>
                                    {formatMoney(projection.remainingAmount)}
                                </strong>
                                {" "}still to save. Edit the goal’s target
                                date to calculate a new savings schedule.
                            </p>
                        ) : (
                            <>
                                <div className="dashboard__summary dashboard__budget-cards">
                                    <div>
                                        <p>Still to save</p>
                                        <strong className="dashboard__amount">
                                            {formatMoney(
                                                projection.remainingAmount
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <p>Days available</p>
                                        <strong className="dashboard__amount">
                                            {projection.daysRemaining}
                                        </strong>
                                    </div>

                                    <div>
                                        <p>Required per day</p>
                                        <strong className="dashboard__amount">
                                            {formatMoney(
                                                projection.requiredDailySavings
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <p>Required over seven days</p>
                                        <strong className="dashboard__amount">
                                            {formatMoney(
                                                projection.requiredWeeklySavings
                                            )}
                                        </strong>
                                    </div>
                                </div>

                                <p>
                                    Days available include the plan’s start
                                    date and the target date. The final
                                    contribution may be smaller.
                                </p>
                            </>
                        )}
                    </div>
                ))}
            </div>

            {feasibility && (
                <div className="dashboard__card dashboard__spending-card">
                    <p className="dashboard__eyebrow">
                        COMBINED SAVINGS CHECK
                    </p>

                    <h3>
                        {feasibility.isFeasible
                            ? "Your scheduled savings fit this forecast."
                            : "Your plan needs an adjustment."}
                    </h3>

                    <p>
                        {formatDate(plan.startDate)} through{" "}
                        {formatDate(endDate)}
                    </p>

                    <div className="dashboard__summary dashboard__budget-cards">
                        <div>
                            <p>Planned contributions</p>
                            <strong className="dashboard__amount">
                                {formatMoney(
                                    feasibility.totalRequiredSavings
                                )}
                            </strong>
                        </div>

                        <div>
                            <p>Lowest balance after savings</p>
                            <strong className="dashboard__amount">
                                {formatMoney(
                                    feasibility.lowestProjectedBalance
                                )}
                            </strong>
                        </div>
                    </div>

                    {feasibility.isFeasible ? (
                        <p>
                            Scheduled income covers expenses and planned
                            savings while keeping your projected balance
                            at or above your minimum during this period,
                            before spending allowances.
                        </p>
                    ) : (
                        <p>
                            After scheduled expenses and savings, your
                            lowest projected balance is{" "}
                            <strong>
                                {formatMoney(feasibility.shortfall)}
                            </strong>
                            {" "}below your minimum. Review your expenses,
                            income dates, or savings targets.
                        </p>
                    )}

                    <small>
                        This check covers all active goals together for
                        the displayed period, before spending allowances.
                        It does not assess dates beyond this forecast or
                        include overdue goals in the contribution schedule.
                    </small>
                </div>
            )}
        </section>
    );
}