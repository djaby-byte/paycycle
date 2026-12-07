"use client";

import { useState } from "react";
import type {
    BalanceStatus,
    DailyBudget
} from "../../types/financial";

interface BudgetCalendarProps {
    days: DailyBudget[];
}

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const statusLabels: Record<BalanceStatus, string> = {
    healthy: "At or above minimum",
    low: "Below minimum",
    negative: "Below zero"
};

function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function formatDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

export default function BudgetCalendar({
    days
}: BudgetCalendarProps) {
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Keep the forecast in date order without changing the original array.
    const sortedDays = [...days].sort(
        (first, second) => first.date.localeCompare(second.date)
    );

    // Fall back to the first day if the selected date is unavailable.
    const selectedDay =
        sortedDays.find((day) => day.date === selectedDate) ??
        sortedDays[0];

    // Group forecast dates into their calendar months.
    const months = new Map<string, DailyBudget[]>();

    for (const day of sortedDays) {
        const monthKey = day.date.slice(0, 7);
        const monthDays = months.get(monthKey) ?? [];

        monthDays.push(day);
        months.set(monthKey, monthDays);
    }

    if (!selectedDay) {
        return (
            <section className="dashboard__section">
                <h2>Your daily outlook</h2>
                <p>No forecast dates are available yet.</p>
            </section>
        );
    }

    const details = [
        {
            label: "Opening balance",
            amount: selectedDay.openingBalance
        },
        {
            label: "Income",
            amount: selectedDay.income
        },
        {
            label: "Expenses",
            amount: selectedDay.expenses
        },
        {
            label: "Planned savings",
            amount: selectedDay.savingsContribution
        },
        {
            label: "Spending allowance",
            amount: selectedDay.spendingAllowance
        },
        {
            label: "Ending balance",
            amount: selectedDay.closingBalance
        }
    ];

    return (
        <section className="dashboard__section budget-calendar">
            <p className="dashboard__eyebrow">ONE DAY AT A TIME</p>

            <h2>Your daily outlook</h2>

            <p>
                Each date shows your planned spending allowance for that
                day. Colors describe your projected end-of-day balance
                after planned savings and spending. Select a date for
                the full breakdown.
            </p>

            <ul
                className="budget-calendar__legend"
                aria-label="Balance status legend"
            >
                <li>
                    <span
                        className="budget-calendar__dot budget-calendar__dot--healthy"
                        aria-hidden="true"
                    />
                    At or above minimum
                </li>

                <li>
                    <span
                        className="budget-calendar__dot budget-calendar__dot--low"
                        aria-hidden="true"
                    />
                    Below minimum
                </li>

                <li>
                    <span
                        className="budget-calendar__dot budget-calendar__dot--negative"
                        aria-hidden="true"
                    />
                    Below zero
                </li>
            </ul>

            <div className="budget-calendar__months">
                {Array.from(months.entries()).map(
                    ([monthKey, monthDays]) => {
                        const firstDate = new Date(
                            `${monthDays[0].date}T12:00:00`
                        );

                        const monthTitle = firstDate.toLocaleDateString(
                            "en-US",
                            {
                                month: "long",
                                year: "numeric"
                            }
                        );

                        const monthStart = new Date(
                            firstDate.getFullYear(),
                            firstDate.getMonth(),
                            1,
                            12
                        );

                        // Leave space for dates before the forecast starts.
                        const emptyCells =
                            monthStart.getDay() + firstDate.getDate() - 1;

                        return (
                            <div
                                className="dashboard__card budget-calendar__month"
                                key={monthKey}
                            >
                                <h3>{monthTitle}</h3>

                                <div className="budget-calendar__grid">
                                    {weekdays.map((weekday) => (
                                        <span
                                            className="budget-calendar__weekday"
                                            key={weekday}
                                        >
                                            {weekday}
                                        </span>
                                    ))}

                                    {Array.from(
                                        { length: emptyCells },
                                        (_, index) => (
                                            <span
                                                key={`empty-${index}`}
                                                aria-hidden="true"
                                            />
                                        )
                                    )}

                                    {monthDays.map((day) => (
                                        <button
                                            key={day.date}
                                            type="button"
                                            className={`budget-calendar__day budget-calendar__day--${day.status}`}
                                            aria-pressed={
                                                selectedDay.date === day.date
                                            }
                                            aria-label={`${formatDate(day.date)}: spending allowance ${formatMoney(day.spendingAllowance)}, ${statusLabels[day.status]}, ending balance ${formatMoney(day.closingBalance)}`}
                                            onClick={() =>
                                                setSelectedDate(day.date)
                                            }
                                        >
                                            <span>
                                                {Number(day.date.slice(8, 10))}
                                            </span>

                                            <span className="budget-calendar__allowance">
                                                {formatMoney(
                                                    day.spendingAllowance
                                                )}
                                            </span>

                                            <span className="budget-calendar__day-status">
                                                {day.status === "healthy"
                                                    ? "OK"
                                                    : day.status === "low"
                                                        ? "Low"
                                                        : "Below $0"}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    }
                )}
            </div>

            <div
                className="dashboard__card budget-calendar__details"
                aria-live="polite"
                aria-atomic="true"
            >
                <p className="dashboard__eyebrow">SELECTED DAY</p>

                <h3>{formatDate(selectedDay.date)}</h3>

                <p>
                    Projected status:{" "}
                    <strong>{statusLabels[selectedDay.status]}</strong>
                </p>

                <dl className="budget-calendar__breakdown">
                    {details.map((detail) => (
                        <div key={detail.label}>
                            <dt>{detail.label}</dt>
                            <dd>{formatMoney(detail.amount)}</dd>
                        </div>
                    ))}
                </dl>

                <p className="budget-calendar__note">
                    Ending balance assumes you spend the full allowance
                    and make the planned savings contribution.
                </p>
            </div>
        </section>
    );
}