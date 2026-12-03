import { DateString, Frequency, FinancialEvent, Income, Expense, BalanceStatus, FinancialPlan, DailyForecast, ForecastSummary} from "../types/financial";
import {getOccurrenceDates,  generateFinancialEvents} from "./recurrence.ts"


//an array of all financial events that happen in one day
export function getDailyEvents( events: FinancialEvent[], date: DateString): FinancialEvent[] {
    const dailyEvents : FinancialEvent[] = events.filter( (event) => event.date == date);
    return dailyEvents;
}

//Determine whether the user's projected balance is healthy, low, or negative.
export function getBalanceStatus(balance: number, lowBalanceThreshold: number): BalanceStatus {
    let status : BalanceStatus;
    if (balance >= lowBalanceThreshold) {
        status = "healthy";
    } else if (balance >= 0) {
        status = "low";
    } else if (balance < 0) {
        status = "negative";
    }
    return status;
}

// projected financial situation for every day within the forecasting period.
export function generateDailyForecast(plan: FinancialPlan, startDate: DateString, endDate: DateString): DailyForecast[] {
    const current = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T00:00:00");
    const planForecast: DailyForecast[] = [];

    const events = generateFinancialEvents(
        plan.incomes, plan.expenses, startDate, endDate
    );

    let runningBalance = plan.spendingSettings.currentBalance;

    while (current <= end) {
        const date = current.toLocaleDateString("en-CA");
        const dailyEvents = getDailyEvents(events, date);

        let totalIncome = 0;
        let totalExpense = 0;

        for (const event of dailyEvents) {
            if (event.type == "income") {
                totalIncome += event.amount;
            } else if (event.type == "expense") {
                totalExpense += event.amount;
            }
        }

        const totalBalance = runningBalance + totalIncome - totalExpense;

        const status = getBalanceStatus(
            totalBalance,
            plan.spendingSettings.minimumThreshold
        );

        const dailyForecast: DailyForecast = {
            date,
            openingBalance: runningBalance,
            income: totalIncome,
            expenses: totalExpense,
            closingBalance: totalBalance,
            status
        };

        planForecast.push(dailyForecast);

        runningBalance = totalBalance;
        current.setDate(current.getDate() + 1);
    }

    return planForecast;
}
export function generateForecastSummary(forecast: DailyForecast[]): ForecastSummary {

    if (forecast.length == 0) {
        throw new Error("Forecast cannot be empty");
    }

    const startingBalance = forecast[0].openingBalance;
    const endingBalance = forecast[forecast.length - 1].closingBalance;

    let totalIncome = 0;
    let totalExpenses = 0;
    let lowestBalance = forecast[0].closingBalance;
    let lowBalanceDays = 0;
    let negativeBalanceDays = 0;

    for (const day of forecast) {
        totalIncome += day.income;
        totalExpenses += day.expenses;

        if (day.closingBalance < lowestBalance) {
            lowestBalance = day.closingBalance;
        }

        if (day.status == "low") {
            lowBalanceDays++;
        } else if (day.status == "negative") {
            negativeBalanceDays++;
        }
    }

    const summary: ForecastSummary = {
        startingBalance,
        endingBalance,
        totalIncome,
        totalExpenses,
        lowestBalance,
        lowBalanceDays,
        negativeBalanceDays
    };

    return summary;
}