import type { SavingsGoal, DateString, SavingsProjection, SavingsStatus, DailySavingsContribution, DailyForecast, SavingsFeasibility} from "../types/financial";

export function getRemainingAmount(goal: SavingsGoal): number {
    return Math.max(0, goal.targetAmount - goal.savedAmount);
}

export function getDaysRemaining(currentDate: DateString, targetDate: DateString): number {
    const current = new Date(currentDate);
    const target = new Date(targetDate);

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const difference = target.getTime() - current.getTime();

    const daysRemaining = difference / millisecondsPerDay + 1;

    return Math.max(0, daysRemaining);
}

export function getSavingsProgress(goal: SavingsGoal): number {
    return Math.min(100, (goal.savedAmount / goal.targetAmount) * 100);
}

export function calculateSavingsProjection(
    goal: SavingsGoal,
    currentDate: DateString
): SavingsProjection {
    const remainingAmount = getRemainingAmount(goal);
    const daysRemaining = getDaysRemaining(currentDate, goal.targetDate);
    const progressPercentage = getSavingsProgress(goal);

    let status: SavingsStatus;
    let requiredDailySavings = 0;
    let requiredWeeklySavings = 0;

    if (remainingAmount == 0) {
        status = "completed";
    } else if (daysRemaining == 0) {
        status = "overdue";
    } else {
        status = "in-progress";

        requiredDailySavings = Math.ceil(
            (remainingAmount / daysRemaining) * 100
        ) / 100;

        requiredWeeklySavings = Math.min(
            remainingAmount, requiredDailySavings * 7
        );
    }

    const projection: SavingsProjection = {
        goalId: goal.id,
        name: goal.name,
        remainingAmount,
        daysRemaining,
        progressPercentage,
        requiredDailySavings,
        requiredWeeklySavings,
        status
    };

    return projection;
}

export function generateSavingsContributions(goals: SavingsGoal[], startDate: DateString,endDate: DateString): DailySavingsContribution[] {

    const contributions: DailySavingsContribution[] = [];
    const end = new Date(endDate + "T00:00:00");

    for (const goal of goals) {

        const projection = calculateSavingsProjection(goal, startDate);

        if (projection.status != "in-progress") {
            continue;
        }

        const current = new Date(startDate + "T00:00:00");
        const target = new Date(goal.targetDate + "T00:00:00");

        let remainingAmount = projection.remainingAmount;

        while (current <= end && current <= target && remainingAmount > 0) {

            const amount = Math.min(
                remainingAmount,
                projection.requiredDailySavings
            );

            const contribution: DailySavingsContribution = {
                goalId: goal.id,
                date: current.toLocaleDateString("en-CA"),
                amount
            };

            contributions.push(contribution);

            remainingAmount = Math.round(
                (remainingAmount - amount) * 100
            ) / 100;

            current.setDate(current.getDate() + 1);
        }
    }

    return contributions.sort((a, b) => a.date.localeCompare(b.date));
}

export function evaluateSavingsFeasibility(forecast: DailyForecast[], contributions: DailySavingsContribution[], minimumThreshold: number): SavingsFeasibility {

    if (forecast.length == 0) {
        throw new Error("Forecast cannot be empty");
    }

    let totalRequiredSavings = 0;
    let lowestProjectedBalance = Infinity;

    for (const day of forecast) {

        let dailySavings = 0;

        for (const contribution of contributions) {
            if (contribution.date == day.date) {
                dailySavings += contribution.amount;
            }
        }

        totalRequiredSavings = Math.round(
            (totalRequiredSavings + dailySavings) * 100
        ) / 100;

        const adjustedBalance = Math.round(
            (day.closingBalance - totalRequiredSavings) * 100
        ) / 100;

        if (adjustedBalance < lowestProjectedBalance) {
            lowestProjectedBalance = adjustedBalance;
        }
    }

    const isFeasible = lowestProjectedBalance >= minimumThreshold;

    const shortfall = Math.max(
        0,
        Math.round(
            (minimumThreshold - lowestProjectedBalance) * 100
        ) / 100
    );

    const feasibility: SavingsFeasibility = {
        isFeasible,
        totalRequiredSavings,
        lowestProjectedBalance,
        shortfall
    };

    return feasibility;
}
