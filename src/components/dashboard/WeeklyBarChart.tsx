import type { DailyBudget } from "../../types/financial";

interface WeeklyBarChartProps {
    days: DailyBudget[];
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
        day: "numeric"
    });
}

export default function WeeklyBarChart({
    days
}: WeeklyBarChartProps) {
    // Sort a copy so we do not change the original forecast.
    const sortedDays = [...days].sort(
        (first, second) => first.date.localeCompare(second.date)
    );

    // Each week contains up to seven forecast days.
    const weeks = [];

    for (let index = 0; index < sortedDays.length; index += 7) {
        const weekDays = sortedDays.slice(index, index + 7);

        weeks.push({
            startDate: weekDays[0].date,
            endDate: weekDays[weekDays.length - 1].date,
            dayCount: weekDays.length,
            expenses: weekDays.reduce(
                (total, day) => total + day.expenses,
                0
            ),
            savings: weekDays.reduce(
                (total, day) => total + day.savingsContribution,
                0
            ),
            spending: weekDays.reduce(
                (total, day) => total + day.spendingAllowance,
                0
            )
        });
    }

    // Every bar uses the same scale for comparison.
    // A minimum of 1 prevents division by zero.
    const largestAmount = Math.max(
        1,
        ...weeks.flatMap((week) => [
            week.expenses,
            week.savings,
            week.spending
        ])
    );

    return (
        <section className="dashboard__section weekly-chart">
            <p className="dashboard__eyebrow">WEEK BY WEEK</p>

            <h2>Where your money is planned to go</h2>

            <p>
                Compare scheduled expenses, planned savings, and spending
                allowance in seven-day periods starting from your plan’s
                first day.
            </p>

            {weeks.length === 0 ? (
                <p>No forecast dates are available yet.</p>
            ) : (
                <div className="weekly-chart__weeks">
                    {weeks.map((week, index) => {
                        const categories = [
                            {
                                key: "expenses",
                                label: "Scheduled expenses",
                                amount: week.expenses
                            },
                            {
                                key: "savings",
                                label: "Planned savings",
                                amount: week.savings
                            },
                            {
                                key: "spending",
                                label: "Spending allowance",
                                amount: week.spending
                            }
                        ];

                        return (
                            <div
                                className="dashboard__card weekly-chart__week"
                                key={week.startDate}
                            >
                                <div className="weekly-chart__heading">
                                    <h3>Week {index + 1}</h3>

                                    <p>
                                        {formatDate(week.startDate)}
                                        {" – "}
                                        {formatDate(week.endDate)}
                                    </p>
                                </div>

                                {week.dayCount < 7 && (
                                    <p className="weekly-chart__partial">
                                        Partial week: {week.dayCount}
                                        {" "}
                                        {week.dayCount === 1 ? "day" : "days"}.
                                    </p>
                                )}

                                <dl className="weekly-chart__rows">
                                    {categories.map((category) => (
                                        <div
                                            className="weekly-chart__row"
                                            key={category.key}
                                        >
                                            <dt>{category.label}</dt>

                                            <dd>
                                                <span className="weekly-chart__amount">
                                                    {formatMoney(category.amount)}
                                                </span>

                                                <div
                                                    className="weekly-chart__track"
                                                    aria-hidden="true"
                                                >
                                                    <div
                                                        className={`weekly-chart__bar weekly-chart__bar--${category.key}`}
                                                        style={{
                                                            width: `${
                                                                Math.max(
                                                                    0,
                                                                    category.amount
                                                                ) /
                                                                largestAmount *
                                                                100
                                                            }%`
                                                        }}
                                                    />
                                                </div>
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        );
                    })}
                </div>
            )}

            <p className="weekly-chart__note">
                These are planned amounts. Spending allowance is money
                available to spend, not an additional scheduled bill.
            </p>
        </section>
    );
}