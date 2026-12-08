import assert from "node:assert/strict";

import {
    getDailySavings,
    calculateSafeDailySpending,
    calculateFlexibleDailySpending,
    generateDailyBudget,
    generateBudgetSummary,
    generateBudgetPlan
} from "../src/lib/budget";

import type {
    DailyForecast,
    DailySavingsContribution,
    FinancialPlan
} from "../src/types/financial";

const startDate = "2026-12-01";
const endDate = "2026-12-10";
const minimumThreshold = 50;

const plan: FinancialPlan = {
    startDate,
    spendingSettings: {
        currentBalance: 200,
        minimumThreshold,
        spreadSpendingEvenly: true
    },
    incomes: [
        {
            id: "1",
            name: "Paycheck",
            amount: 600,
            nextPayday: "2026-12-05",
            frequency: "once"
        }
    ],
    expenses: [
        {
            id: "2",
            name: "Phone Bill",
            amount: 100,
            nextDueDate: "2026-12-03",
            frequency: "once",
            category: "Utilities"
        },
        {
            id: "3",
            name: "Rent",
            amount: 300,
            nextDueDate: "2026-12-08",
            frequency: "once",
            category: "Housing"
        }
    ],
    savingsGoals: [
        {
            id: "4",
            name: "Emergency Fund",
            targetAmount: 50,
            savedAmount: 0,
            targetDate: endDate
        }
    ]
};

function makeForecast(
    startingBalance: number,
    incomes: number[],
    expenses: number[]
): DailyForecast[] {
    let balance = startingBalance;

    return incomes.map((income, i) => {
        const openingBalance = balance;

        balance += income - expenses[i];

        return {
            date: `2026-12-${String(i + 1).padStart(2, "0")}`,
            openingBalance,
            income,
            expenses: expenses[i],
            closingBalance: balance,
            status: balance < 0 ? "negative" :
                balance < minimumThreshold ? "low" : "healthy"
        };
    });
}

const forecast = makeForecast(
    200,
    [0, 0, 0, 0, 600, 0, 0, 0, 0, 0],
    [0, 0, 100, 0, 0, 0, 0, 300, 0, 0]
);

const contributions: DailySavingsContribution[] =
    forecast.map(day => ({
        goalId: "4",
        date: day.date,
        amount: 5
    }));

function testGetDailySavings(): void {

    const entries: DailySavingsContribution[] = [
        {
            goalId: "1",
            date: startDate,
            amount: 10
        },
        {
            goalId: "2",
            date: startDate,
            amount: 15
        },
        {
            goalId: "1",
            date: "2026-12-02",
            amount: 10
        }
    ];

    // Multiple contributions on the same day
    assert.equal(
        getDailySavings(entries, startDate),
        25
    );

    // One contribution
    assert.equal(
        getDailySavings(entries, "2026-12-02"),
        10
    );

    // No contributions on a particular day
    assert.equal(
        getDailySavings(entries, endDate),
        0
    );

    // Empty array
    assert.equal(
        getDailySavings([], startDate),
        0
    );

    // Decimal precision
    assert.equal(
        getDailySavings([
            { goalId: "1", date: startDate, amount: 0.1 },
            { goalId: "2", date: startDate, amount: 0.2 }
        ], startDate),
        0.3
    );

    console.log("All getDailySavings tests passed!");
}
function testCalculateSafeDailySpending(): void {

    // Regular forecast with savings
    // $300 available across 10 days
    assert.equal(
        calculateSafeDailySpending(
            forecast, contributions, 50
        ),
        30
    );

    // No savings contributions
    assert.equal(
        calculateSafeDailySpending(forecast, [], 50),
        35
    );

    // No income or expenses
    const flat = makeForecast(
        150,
        [0, 0, 0],
        [0, 0, 0]
    );

    assert.equal(
        calculateSafeDailySpending(flat, [], 50),
        33.33
    );

    // Starting at the minimum threshold
    assert.equal(
        calculateSafeDailySpending(
            makeForecast(50, [0], [0]), [], 50
        ),
        0
    );

    // Redistribute spending despite an initial low balance
    assert.equal(
        calculateSafeDailySpending(
            makeForecast(40, [0, 100], [0, 0]),
            [],
            50
        ),
        45
    );

    // Recovery after negative balances
    const recovery = makeForecast(
        200,
        [0, 0, 0, 500, 0, 0],
        [0, 175, 100, 0, 100, 0]
    );

    assert.equal(
        calculateSafeDailySpending(recovery, [], 50),
        45.83
    );

    // Empty forecast
    assert.throws(() =>
        calculateSafeDailySpending([], [], 50)
    );

    console.log("All calculateSafeDailySpending tests passed!");
}

function testCalculateFlexibleDailySpending(): void {

    // Two pay cycles
    assert.deepEqual(
        calculateFlexibleDailySpending(
            forecast, contributions, 50
        ),
        [7.5, 7.5, 7.5, 7.5, 45, 45, 45, 45, 45, 45]
    );

    // No upcoming paydays
    const flat = makeForecast(
        150,
        [0, 0, 0],
        [0, 0, 0]
    );

    assert.deepEqual(
        calculateFlexibleDailySpending(flat, [], 50),
        [33.33, 33.33, 33.33]
    );

    // Protecting expenses in future pay cycles
    const futureBill = makeForecast(
        200,
        [0, 0, 100, 0],
        [0, 0, 0, 230]
    );

    assert.deepEqual(
        calculateFlexibleDailySpending(futureBill, [], 50),
        [10, 10, 0, 0]
    );

    // Consecutive paydays
    const consecutive = makeForecast(
        50,
        [100, 100, 100],
        [0, 0, 0]
    );

    assert.deepEqual(
        calculateFlexibleDailySpending(consecutive, [], 50),
        [100, 100, 100]
    );

    // Existing financial commitments are unaffordable
    const infeasible = makeForecast(
        40,
        [0, 100],
        [0, 0]
    );

    assert.deepEqual(
        calculateFlexibleDailySpending(infeasible, [], 50),
        [0, 90]
    );

    // Empty forecast
    assert.throws(() =>
        calculateFlexibleDailySpending([], [], 50)
    );

    // Test financial recovery after low and negative balances
    const recovery = makeForecast(
        200,
        [0, 0, 0, 500, 0, 0],
        [0, 175, 100, 0, 100, 0]
    );

    const recoveryAllowances =
        calculateFlexibleDailySpending(
            recovery,
            [],
            50
        );

    assert.deepEqual(
        recoveryAllowances,
        [0, 0, 0, 91.66, 91.66, 91.66]
    );

    const recoveryBudget = generateDailyBudget(
        recovery,
        [],
        recoveryAllowances,
        50
    );

    // Has green days
    assert.ok(
        recoveryBudget.some(day => day.status == "healthy")
    );

    // Has yellow days
    assert.ok(
        recoveryBudget.some(day => day.status == "low")
    );

    // Has red days
    assert.ok(
        recoveryBudget.some(day => day.status == "negative")
    );

    // Has nonzero spending allowances
    assert.ok(
        recoveryBudget.some(day => day.spendingAllowance > 0)
    );

    // Ends on a green day
    assert.equal(
        recoveryBudget[recoveryBudget.length - 1].status,
        "healthy"
    );

    assert.equal(
        recoveryBudget[recoveryBudget.length - 1].closingBalance,
        50.02
    );

    console.log("All calculateFlexibleDailySpending tests passed!");
}
function testGenerateDailyBudget(): void {

    // Even spending
    const even = generateDailyBudget(
        forecast, contributions, 7.5, 50
    );

    assert.equal(even.length, 10);

    // Check the first daily budget
    assert.deepEqual(even[0], {
        date: startDate,
        openingBalance: 200,
        income: 0,
        expenses: 0,
        savingsContribution: 5,
        spendingAllowance: 7.5,
        closingBalance: 187.5,
        status: "healthy"
    });

    // Check all closing balances
    assert.deepEqual(
        even.map(day => day.closingBalance),
        [
            187.5, 175, 62.5, 50, 637.5,
            625, 612.5, 300, 287.5, 275
        ]
    );

    // Flexible spending
    const allowances = [
        7.5, 7.5, 7.5, 7.5,
        45, 45, 45, 45, 45, 45
    ];

    const flexible = generateDailyBudget(
        forecast, contributions, allowances, 50
    );

    // Verify that each day receives the correct allowance
    assert.deepEqual(
        flexible.map(day => day.spendingAllowance),
        allowances
    );

    // Check all flexible closing balances
    assert.deepEqual(
        flexible.map(day => day.closingBalance),
        [
            187.5, 175, 62.5, 50, 600,
            550, 500, 150, 100, 50
        ]
    );

    // Each opening balance should equal
    // the previous day's closing balance
    for (let i = 1; i < flexible.length; i++) {
        assert.equal(
            flexible[i].openingBalance,
            flexible[i - 1].closingBalance
        );
    }

    // All days should maintain the minimum balance
    assert.ok(
        flexible.every(day => day.status == "healthy")
    );

    // Excessive spending allowance
    const overspending = generateDailyBudget(
        forecast, contributions, 30, 50
    );

    assert.equal(overspending[2].closingBalance, -5);
    assert.equal(overspending[2].status, "negative");

    // Incorrect number of spending allowances
    assert.throws(() =>
        generateDailyBudget(
            forecast, contributions, [7.5], 50
        )
    );

    // Empty forecast
    assert.throws(() =>
        generateDailyBudget([], [], 0, 50)
    );

    console.log("All generateDailyBudget tests passed!");
}
function testGenerateBudgetSummary(): void {

    assert.deepEqual(
        generateBudgetSummary([
            {
                date: startDate,
                openingBalance: 100,
                income: 0,
                expenses: 60,
                savingsContribution: 5,
                spendingAllowance: 5,
                closingBalance: 30,
                status: "low"
            },
            {
                date: "2026-12-02",
                openingBalance: 30,
                income: 0,
                expenses: 40,
                savingsContribution: 5,
                spendingAllowance: 5,
                closingBalance: -20,
                status: "negative"
            },
            {
                date: "2026-12-03",
                openingBalance: -20,
                income: 100,
                expenses: 0,
                savingsContribution: 5,
                spendingAllowance: 10,
                closingBalance: 65,
                status: "healthy"
            }
        ]),
        {
            dailySpendingAllowance: 5,
            totalSpendingAllowance: 20,
            totalIncome: 100,
            totalExpenses: 100,
            totalSavings: 15,
            startingBalance: 100,
            endingBalance: 65,
            lowestBalance: -20,
            lowBalanceDays: 1,
            negativeBalanceDays: 1,
            isFeasible: false
        }
    );

    // Empty daily budget
    assert.throws(() =>
        generateBudgetSummary([])
    );

    console.log("All generateBudgetSummary tests passed!");
}

function testGenerateBudgetPlan(): void {

    // Make a copy to check that the plan isn't modified
    const original = structuredClone(plan);

    // Even spending
    const even = generateBudgetPlan(
        plan, startDate, endDate
    );

    assert.deepEqual(even.summary, {
        dailySpendingAllowance: 30,
        totalSpendingAllowance: 300,
        totalIncome: 600,
        totalExpenses: 400,
        totalSavings: 50,
        startingBalance: 200,
        endingBalance: 50,
        lowestBalance: -40,
        lowBalanceDays: 0,
        negativeBalanceDays: 2,
        isFeasible: false
    });

    // Flexible spending
    const flexiblePlan: FinancialPlan = {
        ...plan,
        spendingSettings: {
            ...plan.spendingSettings,
            spreadSpendingEvenly: false
        }
    };

    const flexible = generateBudgetPlan(
        flexiblePlan, startDate, endDate
    );

assert.deepEqual(flexible.summary, {
dailySpendingAllowance: 7.5,
totalSpendingAllowance: 300,
totalIncome: 600,
totalExpenses: 400,
totalSavings: 50,
startingBalance: 200,
endingBalance: 50,
lowestBalance: 50,
lowBalanceDays: 0,
negativeBalanceDays: 0,
isFeasible: true
});

    assert.deepEqual(
        flexible.dailyBudgets.map(day => day.spendingAllowance),
        [7.5, 7.5, 7.5, 7.5, 45, 45, 45, 45, 45, 45]
    );

    // Test unaffordable commitments with both algorithms
    for (const spreadSpendingEvenly of [true, false]) {

        const unaffordable: FinancialPlan = {
            ...plan,
            incomes: [],
            spendingSettings: {
                ...plan.spendingSettings,
                spreadSpendingEvenly
            }
        };

        const result = generateBudgetPlan(
            unaffordable, startDate, endDate
        );

        assert.equal(
            result.summary.totalSpendingAllowance, 0
        );

        assert.equal(
            result.summary.isFeasible, false
        );

        assert.ok(
            result.summary.negativeBalanceDays > 0
        );
    }

    // Verify consistent results across multiple calls
    assert.deepEqual(
        generateBudgetPlan(plan, startDate, endDate),
        even
    );

    // Verify that the original plan hasn't been modified
    assert.deepEqual(plan, original);

    console.log("All generateBudgetPlan tests passed!");
}
testGetDailySavings();
testCalculateSafeDailySpending();
testCalculateFlexibleDailySpending();
testGenerateDailyBudget();
testGenerateBudgetSummary();
testGenerateBudgetPlan();

console.log("All budget tests passed!");