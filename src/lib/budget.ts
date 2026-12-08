import type {
    DateString,
    FinancialPlan,
    DailyForecast,
    DailySavingsContribution,
    DailyBudget,
    BudgetSummary,
    BudgetPlan
} from "../types/financial";

import {
    generateDailyForecast,
    getBalanceStatus
} from "./forecast";

import {
    generateSavingsContributions
} from "./savings";

import {
    validateFinancialPlan,
    isValidDate
} from "./validation";


// 1. Calculate total savings contributions for a given day
export function getDailySavings(
    contributions: DailySavingsContribution[],
    date: DateString
): number {

    let totalSavings = 0;

    for (const contribution of contributions) {
        if (contribution.date == date) {
            totalSavings += contribution.amount;
        }
    }

    return Math.round(totalSavings * 100) / 100;
}


// 2. Calculate a constant daily spending allowance
export function calculateSafeDailySpending(
    forecast: DailyForecast[],
    contributions: DailySavingsContribution[],
    minimumThreshold: number
): number {

    if (forecast.length == 0) {
        throw new Error("Forecast cannot be empty");
    }

    // Calculate spending allowances using the flexible algorithm
    const flexibleAllowances = calculateFlexibleDailySpending(
        forecast,
        contributions,
        minimumThreshold
    );

    let totalSpending = 0;

    // Calculate total available spending in cents
    for (const allowance of flexibleAllowances) {
        totalSpending += Math.round(allowance * 100);
    }

    // Distribute spending evenly across the entire period
    const dailySpending = Math.floor(
        totalSpending / forecast.length
    );

    return dailySpending / 100;
}


// 3. Calculate recovery-aware flexible spending allowances
export function calculateFlexibleDailySpending(
    forecast: DailyForecast[],
    contributions: DailySavingsContribution[],
    minimumThreshold: number
): number[] {

    if (forecast.length == 0) {
        throw new Error("Forecast cannot be empty");
    }

    const allowances: number[] =
        new Array(forecast.length).fill(0);

    const availableBalances: number[] = [];

    let cumulativeSavings = 0;
    let cumulativeSpending = 0;

    const threshold = Math.round(minimumThreshold * 100);

    // Calculate available balances after planned savings
    for (const day of forecast) {

        const dailySavings = getDailySavings(
            contributions,
            day.date
        );

        cumulativeSavings += Math.round(dailySavings * 100);

        const adjustedBalance =
            Math.round(day.closingBalance * 100)
            - cumulativeSavings;

        const availableBalance =
            adjustedBalance - threshold;

        availableBalances.push(availableBalance);
    }

    let cycleStart = 0;

    while (cycleStart < forecast.length) {

        // Find the beginning of the next pay cycle
        let cycleEnd = cycleStart + 1;

        while (
            cycleEnd < forecast.length &&
            forecast[cycleEnd].income == 0
        ) {
            cycleEnd++;
        }

        const cycleLength = cycleEnd - cycleStart;

        let safeDailySpending = Infinity;

        // Consider all remaining financial commitments
        for (
            let i = cycleStart;
            i < forecast.length;
            i++
        ) {

            const spendingDays = Math.min(
                i - cycleStart + 1,
                cycleLength
            );

            const availableBalance =
                availableBalances[i] - cumulativeSpending;

            // A shortage restricts the current cycle,
            // not the entire forecast
            const maximumDailySpending =
                Math.max(0, availableBalance) / spendingDays;

            if (maximumDailySpending < safeDailySpending) {
                safeDailySpending = maximumDailySpending;
            }
        }

        safeDailySpending = Math.max(
            0,
            Math.floor(safeDailySpending)
        );

        // Assign spending allowances for the current cycle
        for (let i = cycleStart; i < cycleEnd; i++) {
            allowances[i] = safeDailySpending / 100;
        }

        // Track previously allocated spending
        cumulativeSpending +=
            safeDailySpending * cycleLength;

        // Recalculate when the next pay cycle begins
        cycleStart = cycleEnd;
    }

    return allowances;
}


// 4. Generate the daily budgeting plan
export function generateDailyBudget(
    forecast: DailyForecast[],
    contributions: DailySavingsContribution[],
    dailySpendingAllowance: number | number[],
    minimumThreshold: number
): DailyBudget[] {

    if (forecast.length == 0) {
        throw new Error("Forecast cannot be empty");
    }

    if (
        Array.isArray(dailySpendingAllowance) &&
        dailySpendingAllowance.length != forecast.length
    ) {
        throw new Error(
            "Each forecast day must have a spending allowance"
        );
    }

    const dailyBudgets: DailyBudget[] = [];

    let runningBalance = forecast[0].openingBalance;

    for (let i = 0; i < forecast.length; i++) {

        const day = forecast[i];

        const savingsContribution = getDailySavings(
            contributions,
            day.date
        );

        const spendingAllowance =
            typeof dailySpendingAllowance == "number"
                ? dailySpendingAllowance
                : dailySpendingAllowance[i];

        const closingBalance = (
            Math.round(runningBalance * 100)
            + Math.round(day.income * 100)
            - Math.round(day.expenses * 100)
            - Math.round(savingsContribution * 100)
            - Math.round(spendingAllowance * 100)
        ) / 100;

        const status = getBalanceStatus(
            closingBalance,
            minimumThreshold
        );

        const dailyBudget: DailyBudget = {
            date: day.date,
            openingBalance: runningBalance,
            income: day.income,
            expenses: day.expenses,
            savingsContribution,
            spendingAllowance,
            closingBalance,
            status
        };

        dailyBudgets.push(dailyBudget);

        runningBalance = closingBalance;
    }

    return dailyBudgets;
}


// 5. Generate the overall budget summary
export function generateBudgetSummary(
    dailyBudgets: DailyBudget[]
): BudgetSummary {

    if (dailyBudgets.length == 0) {
        throw new Error("Daily budget cannot be empty");
    }

    const startingBalance =
        dailyBudgets[0].openingBalance;

    const endingBalance =
        dailyBudgets[dailyBudgets.length - 1].closingBalance;

    const dailySpendingAllowance =
        dailyBudgets[0].spendingAllowance;

    let totalSpendingAllowance = 0;
    let totalIncome = 0;
    let totalExpenses = 0;
    let totalSavings = 0;

    let lowestBalance = dailyBudgets[0].closingBalance;

    let lowBalanceDays = 0;
    let negativeBalanceDays = 0;

    for (const day of dailyBudgets) {

        totalIncome += day.income;
        totalExpenses += day.expenses;
        totalSavings += day.savingsContribution;
        totalSpendingAllowance += day.spendingAllowance;

        if (day.closingBalance < lowestBalance) {
            lowestBalance = day.closingBalance;
        }

        if (day.status == "low") {
            lowBalanceDays++;
        } else if (day.status == "negative") {
            negativeBalanceDays++;
        }
    }

    const isFeasible =
        lowBalanceDays == 0 && negativeBalanceDays == 0;

    const summary: BudgetSummary = {
        dailySpendingAllowance,

        totalSpendingAllowance:
            Math.round(totalSpendingAllowance * 100) / 100,

        totalIncome:
            Math.round(totalIncome * 100) / 100,

        totalExpenses:
            Math.round(totalExpenses * 100) / 100,

        totalSavings:
            Math.round(totalSavings * 100) / 100,

        startingBalance,
        endingBalance,
        lowestBalance,
        lowBalanceDays,
        negativeBalanceDays,
        isFeasible
    };

    return summary;
}


// 6. Generate the complete budget plan
export function generateBudgetPlan(
    plan: FinancialPlan,
    startDate: DateString,
    endDate: DateString
): BudgetPlan {

    // Validate financial information
    const validation = validateFinancialPlan(plan);

    if (!validation.isValid) {
        throw new Error("Invalid financial plan");
    }

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid forecast dates");
    }

    if (startDate > endDate) {
        throw new Error("Start date cannot be after end date");
    }

    const minimumThreshold =
        plan.spendingSettings.minimumThreshold;

    const forecast = generateDailyForecast(
        plan,
        startDate,
        endDate
    );

    const contributions = generateSavingsContributions(
        plan.savingsGoals,
        startDate,
        endDate
    );

    let totalIncome = 0;
    let totalExpenses = 0;

    for (const day of forecast) {
        totalIncome += Math.round(day.income * 100);
        totalExpenses += Math.round(day.expenses * 100);
    }

    let spendingAllowance: number | number[];

    // If expenses exceed income, preserve the user's balance
    if (totalExpenses > totalIncome) {

        spendingAllowance = 0;

    } else if (plan.spendingSettings.spreadSpendingEvenly) {

        spendingAllowance = calculateSafeDailySpending(
            forecast,
            contributions,
            minimumThreshold
        );

    } else {

        spendingAllowance = calculateFlexibleDailySpending(
            forecast,
            contributions,
            minimumThreshold
        );
    }

    const dailyBudgets = generateDailyBudget(
        forecast,
        contributions,
        spendingAllowance,
        minimumThreshold
    );

    const summary = generateBudgetSummary(dailyBudgets);

    return {
        dailyBudgets,
        summary
    };
}