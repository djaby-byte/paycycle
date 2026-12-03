import assert from "node:assert/strict";

import {
    getRemainingAmount,
    getDaysRemaining,
    getSavingsProgress,
    calculateSavingsProjection,
    generateSavingsContributions,
    evaluateSavingsFeasibility
} from "../src/lib/savings";

import type {
    SavingsGoal,
    DailyForecast,
    DailySavingsContribution
} from "../src/types/financial";

const goal: SavingsGoal = {
    id: "1",
    name: "Emergency Fund",
    targetAmount: 1000,
    savedAmount: 300,
    targetDate: "2026-12-28"
};

function testGetRemainingAmount(): void {

    // Partially completed goal
    assert.equal(getRemainingAmount(goal), 700);

    // Nothing saved
    assert.equal(
        getRemainingAmount({ ...goal, savedAmount: 0 }),
        1000
    );

    // Completed goal
    assert.equal(
        getRemainingAmount({ ...goal, savedAmount: 1000 }),
        0
    );

    // Exceeded goal
    assert.equal(
        getRemainingAmount({ ...goal, savedAmount: 1200 }),
        0
    );

    console.log("All getRemainingAmount tests passed!");
}
function testGetDaysRemaining(): void {

    // Standard date range
    assert.equal(
        getDaysRemaining("2026-12-01", "2026-12-28"),
        28
    );

    // Deadline is today
    assert.equal(
        getDaysRemaining("2026-12-01", "2026-12-01"),
        1
    );

    // Deadline has passed
    assert.equal(
        getDaysRemaining("2026-12-10", "2026-12-01"),
        0
    );

    // Crossing into the next month
    assert.equal(
        getDaysRemaining("2026-11-28", "2026-12-03"),
        6
    );

    // Crossing into the next year
    assert.equal(
        getDaysRemaining("2026-12-31", "2027-01-02"),
        3
    );

    // Leap year
    assert.equal(
        getDaysRemaining("2028-02-28", "2028-03-01"),
        3
    );

    // Non-leap year
    assert.equal(
        getDaysRemaining("2027-02-28", "2027-03-01"),
        2
    );

    // Daylight saving time transition
    assert.equal(
        getDaysRemaining("2027-03-13", "2027-03-15"),
        3
    );

    console.log("All getDaysRemaining tests passed!");
}
function testGetSavingsProgress(): void {

    // Partially completed
    assert.equal(getSavingsProgress(goal), 30);

    // Nothing saved
    assert.equal(
        getSavingsProgress({ ...goal, savedAmount: 0 }),
        0
    );

    // Halfway completed
    assert.equal(
        getSavingsProgress({ ...goal, savedAmount: 500 }),
        50
    );

    // Completed goal
    assert.equal(
        getSavingsProgress({ ...goal, savedAmount: 1000 }),
        100
    );

    // Exceeded goal
    assert.equal(
        getSavingsProgress({ ...goal, savedAmount: 1200 }),
        100
    );

    console.log("All getSavingsProgress tests passed!");
}
function testCalculateSavingsProjection(): void {

    // Standard savings goal
    assert.deepEqual(
        calculateSavingsProjection(goal, "2026-12-01"),
        {
            goalId: "1",
            name: "Emergency Fund",
            remainingAmount: 700,
            daysRemaining: 28,
            progressPercentage: 30,
            requiredDailySavings: 25,
            requiredWeeklySavings: 175,
            status: "in-progress"
        }
    );

    // Completed goal
    assert.deepEqual(
        calculateSavingsProjection(
            { ...goal, savedAmount: 1000 },
            "2026-12-01"
        ),
        {
            goalId: "1",
            name: "Emergency Fund",
            remainingAmount: 0,
            daysRemaining: 28,
            progressPercentage: 100,
            requiredDailySavings: 0,
            requiredWeeklySavings: 0,
            status: "completed"
        }
    );

    // Overdue goal
    assert.deepEqual(
        calculateSavingsProjection(goal, "2026-12-29"),
        {
            goalId: "1",
            name: "Emergency Fund",
            remainingAmount: 700,
            daysRemaining: 0,
            progressPercentage: 30,
            requiredDailySavings: 0,
            requiredWeeklySavings: 0,
            status: "overdue"
        }
    );

    // Deadline is today
    assert.deepEqual(
        calculateSavingsProjection(goal, "2026-12-28"),
        {
            goalId: "1",
            name: "Emergency Fund",
            remainingAmount: 700,
            daysRemaining: 1,
            progressPercentage: 30,
            requiredDailySavings: 700,
            requiredWeeklySavings: 700,
            status: "in-progress"
        }
    );

    // Completed goal after deadline
    const completed = calculateSavingsProjection(
        { ...goal, savedAmount: 1000 },
        "2026-12-29"
    );

    assert.equal(completed.status, "completed");

    // Currency rounding
    const roundingGoal: SavingsGoal = {
        id: "2",
        name: "Laptop",
        targetAmount: 100,
        savedAmount: 0,
        targetDate: "2026-12-03"
    };

    const roundingProjection = calculateSavingsProjection(
        roundingGoal,
        "2026-12-01"
    );

    assert.equal(roundingProjection.requiredDailySavings, 33.34);
    assert.equal(roundingProjection.requiredWeeklySavings, 100);

    console.log("All calculateSavingsProjection tests passed!");
}
function testGenerateSavingsContributions(): void {

    // Standard daily contributions
    assert.deepEqual(
        generateSavingsContributions(
            [goal], "2026-12-01", "2026-12-03"
        ),
        [
            { goalId: "1", date: "2026-12-01", amount: 25 },
            { goalId: "1", date: "2026-12-02", amount: 25 },
            { goalId: "1", date: "2026-12-03", amount: 25 }
        ]
    );

    // No savings goals
    assert.deepEqual(
        generateSavingsContributions(
            [], "2026-12-01", "2026-12-28"
        ),
        []
    );

    // Completed goal
    assert.deepEqual(
        generateSavingsContributions(
            [{ ...goal, savedAmount: 1000 }],
            "2026-12-01",
            "2026-12-28"
        ),
        []
    );

    // Overdue goal
    assert.deepEqual(
        generateSavingsContributions(
            [goal], "2026-12-29", "2027-01-05"
        ),
        []
    );

    // Stop contributing after deadline
    assert.deepEqual(
        generateSavingsContributions(
            [goal], "2026-12-27", "2026-12-31"
        ),
        [
            { goalId: "1", date: "2026-12-27", amount: 350 },
            { goalId: "1", date: "2026-12-28", amount: 350 }
        ]
    );

    // Final contribution must not exceed remaining amount
    const roundingGoal: SavingsGoal = {
        id: "2",
        name: "Laptop",
        targetAmount: 100,
        savedAmount: 0,
        targetDate: "2026-12-03"
    };

    assert.deepEqual(
        generateSavingsContributions(
            [roundingGoal], "2026-12-01", "2026-12-03"
        ),
        [
            { goalId: "2", date: "2026-12-01", amount: 33.34 },
            { goalId: "2", date: "2026-12-02", amount: 33.34 },
            { goalId: "2", date: "2026-12-03", amount: 33.32 }
        ]
    );

    // Multiple savings goals
    const secondGoal: SavingsGoal = {
        id: "3",
        name: "Vacation",
        targetAmount: 280,
        savedAmount: 0,
        targetDate: "2026-12-28"
    };

    const contributions = generateSavingsContributions(
        [goal, secondGoal],
        "2026-12-01",
        "2026-12-03"
    );

    assert.equal(contributions.length, 6);

    const total = contributions.reduce(
        (sum, contribution) => sum + contribution.amount,
        0
    );

    assert.equal(total, 105);

    // Ensure original savings goal is not modified
    const originalGoal = structuredClone(goal);

    generateSavingsContributions(
        [goal], "2026-12-01", "2026-12-28"
    );

    assert.deepEqual(goal, originalGoal);

    console.log("All generateSavingsContributions tests passed!");
}
function testEvaluateSavingsFeasibility(): void {

    const forecast: DailyForecast[] = [
        {
            date: "2026-12-01",
            openingBalance: 180,
            income: 0,
            expenses: 0,
            closingBalance: 180,
            status: "healthy"
        },
        {
            date: "2026-12-02",
            openingBalance: 180,
            income: 0,
            expenses: 0,
            closingBalance: 180,
            status: "healthy"
        },
        {
            date: "2026-12-03",
            openingBalance: 180,
            income: 0,
            expenses: 80,
            closingBalance: 100,
            status: "healthy"
        },
        {
            date: "2026-12-04",
            openingBalance: 100,
            income: 400,
            expenses: 0,
            closingBalance: 500,
            status: "healthy"
        },
        {
            date: "2026-12-05",
            openingBalance: 500,
            income: 0,
            expenses: 0,
            closingBalance: 500,
            status: "healthy"
        }
    ];

    const contributions: DailySavingsContribution[] = [
        { goalId: "1", date: "2026-12-01", amount: 20 },
        { goalId: "1", date: "2026-12-02", amount: 20 },
        { goalId: "1", date: "2026-12-03", amount: 20 },
        { goalId: "1", date: "2026-12-04", amount: 20 },
        { goalId: "1", date: "2026-12-05", amount: 20 }
    ];

    // Savings plan falls below minimum threshold
    assert.deepEqual(
        evaluateSavingsFeasibility(forecast, contributions, 50),
        {
            isFeasible: false,
            totalRequiredSavings: 100,
            lowestProjectedBalance: 40,
            shortfall: 10
        }
    );

    // Same savings plan with lower threshold
    assert.deepEqual(
        evaluateSavingsFeasibility(forecast, contributions, 30),
        {
            isFeasible: true,
            totalRequiredSavings: 100,
            lowestProjectedBalance: 40,
            shortfall: 0
        }
    );

    // Balance equals threshold
    assert.deepEqual(
        evaluateSavingsFeasibility(forecast, contributions, 40),
        {
            isFeasible: true,
            totalRequiredSavings: 100,
            lowestProjectedBalance: 40,
            shortfall: 0
        }
    );

    // No savings contributions
    assert.deepEqual(
        evaluateSavingsFeasibility(forecast, [], 50),
        {
            isFeasible: true,
            totalRequiredSavings: 0,
            lowestProjectedBalance: 100,
            shortfall: 0
        }
    );

    // Multiple contributions on the same day
    assert.deepEqual(
        evaluateSavingsFeasibility(
            forecast,
            [
                { goalId: "1", date: "2026-12-03", amount: 30 },
                { goalId: "2", date: "2026-12-03", amount: 40 }
            ],
            50
        ),
        {
            isFeasible: false,
            totalRequiredSavings: 70,
            lowestProjectedBalance: 30,
            shortfall: 20
        }
    );

    // Contributions cause negative balance
    assert.deepEqual(
        evaluateSavingsFeasibility(
            forecast,
            [
                { goalId: "1", date: "2026-12-03", amount: 150 }
            ],
            50
        ),
        {
            isFeasible: false,
            totalRequiredSavings: 150,
            lowestProjectedBalance: -50,
            shortfall: 100
        }
    );

    console.log("All evaluateSavingsFeasibility tests passed!");
}
testGetRemainingAmount();
testGetDaysRemaining();
testGetSavingsProgress();
testCalculateSavingsProjection();

// Uncomment after implementing these functions:
testGenerateSavingsContributions();
testEvaluateSavingsFeasibility();