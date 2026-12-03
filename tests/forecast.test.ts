import assert from "node:assert/strict";

import {
    getDailyEvents,
    getBalanceStatus,
    // generateDailyForecast,
    // generateForecastSummary
} from "../src/lib/forecast";

import type {
    FinancialEvent,
    FinancialPlan,
    DailyForecast
} from "../src/types/financial";

const plan: FinancialPlan = {
    startDate: "2026-12-01",
    spendingSettings: {
        currentBalance: 180,
        minimumThreshold: 50,
        spreadSpendingEvenly: true
    },
    incomes: [
        {
            id: "1",
            name: "Paycheck",
            amount: 400,
            nextPayday: "2026-12-04",
            frequency: "weekly"
        }
    ],
    expenses: [
        {
            id: "2",
            name: "Phone Bill",
            amount: 150,
            nextDueDate: "2026-12-02",
            frequency: "once",
            category: "Utilities"
        },
        {
            id: "3",
            name: "Groceries",
            amount: 75,
            nextDueDate: "2026-12-06",
            frequency: "once",
            category: "Food"
        },
        {
            id: "4",
            name: "Rent",
            amount: 400,
            nextDueDate: "2026-12-08",
            frequency: "monthly",
            category: "Housing"
        }
    ],
    savingsGoals: []
};

function testGetDailyEvents(): void {
    const events: FinancialEvent[] = [
        {
            sourceId: "1",
            name: "Paycheck",
            amount: 400,
            date: "2026-12-04",
            type: "income"
        },
        {
            sourceId: "2",
            name: "Phone Bill",
            amount: 150,
            date: "2026-12-02",
            type: "expense"
        },
        {
            sourceId: "3",
            name: "Groceries",
            amount: 75,
            date: "2026-12-04",
            type: "expense"
        }
    ];

    // One event on a given day
    assert.deepEqual(
        getDailyEvents(events, "2026-12-02"),
        [events[1]]
    );

    // Multiple events on the same day
    assert.deepEqual(
        getDailyEvents(events, "2026-12-04"),
        [events[0], events[2]]
    );

    // No events on the given date
    assert.deepEqual(
        getDailyEvents(events, "2026-12-03"),
        []
    );

    // Empty events array
    assert.deepEqual(
        getDailyEvents([], "2026-12-04"),
        []
    );

    console.log("All getDailyEvents tests passed!");
}

function testGetBalanceStatus(): void {

    // Healthy balance
    assert.equal(
        getBalanceStatus(180, 50),
        "healthy"
    );

    // Balance equal to threshold
    assert.equal(
        getBalanceStatus(50, 50),
        "healthy"
    );

    // Below threshold
    assert.equal(
        getBalanceStatus(30, 50),
        "low"
    );

    // Just below threshold
    assert.equal(
        getBalanceStatus(49.99, 50),
        "low"
    );

    // Zero balance
    assert.equal(
        getBalanceStatus(0, 50),
        "low"
    );

    // Negative balance
    assert.equal(
        getBalanceStatus(-45, 50),
        "negative"
    );

    // Zero warning threshold
    assert.equal(
        getBalanceStatus(0, 0),
        "healthy"
    );

    // Negative balance with zero threshold
    assert.equal(
        getBalanceStatus(-1, 0),
        "negative"
    );

    console.log("All getBalanceStatus tests passed!");
}

// function testGenerateDailyForecast(): void {

//     const forecast = generateDailyForecast(
//         plan,
//         "2026-12-01",
//         "2026-12-11"
//     );

//     // Includes every day in the forecast
//     assert.equal(forecast.length, 11);

//     // Starting day
//     assert.deepEqual(forecast[0], {
//         date: "2026-12-01",
//         openingBalance: 180,
//         income: 0,
//         expenses: 0,
//         closingBalance: 180,
//         status: "healthy"
//     });

//     // Expense causes low balance
//     assert.deepEqual(forecast[1], {
//         date: "2026-12-02",
//         openingBalance: 180,
//         income: 0,
//         expenses: 150,
//         closingBalance: 30,
//         status: "low"
//     });

//     // No financial events
//     assert.deepEqual(forecast[2], {
//         date: "2026-12-03",
//         openingBalance: 30,
//         income: 0,
//         expenses: 0,
//         closingBalance: 30,
//         status: "low"
//     });

//     // Income increases balance
//     assert.deepEqual(forecast[3], {
//         date: "2026-12-04",
//         openingBalance: 30,
//         income: 400,
//         expenses: 0,
//         closingBalance: 430,
//         status: "healthy"
//     });

//     // Expense causes negative balance
//     assert.deepEqual(forecast[7], {
//         date: "2026-12-08",
//         openingBalance: 355,
//         income: 0,
//         expenses: 400,
//         closingBalance: -45,
//         status: "negative"
//     });

//     // Recovery from negative balance
//     assert.deepEqual(forecast[10], {
//         date: "2026-12-11",
//         openingBalance: -45,
//         income: 400,
//         expenses: 0,
//         closingBalance: 355,
//         status: "healthy"
//     });

//     // Every closing balance becomes the next opening balance
//     for (let i = 1; i < forecast.length; i++) {
//         assert.equal(
//             forecast[i].openingBalance,
//             forecast[i - 1].closingBalance
//         );
//     }

//     // Verify all daily closing balances
//     assert.deepEqual(
//         forecast.map(day => day.closingBalance),
//         [180, 30, 30, 430, 430, 355, 355, -45, -45, -45, 355]
//     );

//     // Single-day forecast
//     const singleDay = generateDailyForecast(
//         plan,
//         "2026-12-01",
//         "2026-12-01"
//     );

//     assert.equal(singleDay.length, 1);
//     assert.equal(singleDay[0].closingBalance, 180);

//     console.log("All generateDailyForecast tests passed!");
// }

// function testDailyForecastEdgeCases(): void {

//     // No income or expenses
//     const emptyPlan: FinancialPlan = {
//         ...plan,
//         incomes: [],
//         expenses: []
//     };

//     const emptyForecast = generateDailyForecast(
//         emptyPlan,
//         "2026-12-01",
//         "2026-12-28"
//     );

//     assert.equal(emptyForecast.length, 28);

//     for (const day of emptyForecast) {
//         assert.equal(day.openingBalance, 180);
//         assert.equal(day.closingBalance, 180);
//         assert.equal(day.income, 0);
//         assert.equal(day.expenses, 0);
//         assert.equal(day.status, "healthy");
//     }

//     // Multiple incomes and expenses on the same day
//     const sameDayPlan: FinancialPlan = {
//         ...plan,
//         incomes: [
//             {
//                 id: "1",
//                 name: "Job 1",
//                 amount: 400,
//                 nextPayday: "2026-12-01",
//                 frequency: "once"
//             },
//             {
//                 id: "2",
//                 name: "Job 2",
//                 amount: 100,
//                 nextPayday: "2026-12-01",
//                 frequency: "once"
//             }
//         ],
//         expenses: [
//             {
//                 id: "3",
//                 name: "Rent",
//                 amount: 200,
//                 nextDueDate: "2026-12-01",
//                 frequency: "once",
//                 category: "Housing"
//             },
//             {
//                 id: "4",
//                 name: "Groceries",
//                 amount: 50,
//                 nextDueDate: "2026-12-01",
//                 frequency: "once",
//                 category: "Food"
//             }
//         ]
//     };

//     const sameDayForecast = generateDailyForecast(
//         sameDayPlan,
//         "2026-12-01",
//         "2026-12-01"
//     );

//     assert.deepEqual(sameDayForecast, [
//         {
//             date: "2026-12-01",
//             openingBalance: 180,
//             income: 500,
//             expenses: 250,
//             closingBalance: 430,
//             status: "healthy"
//         }
//     ]);

//     console.log("All daily forecast edge case tests passed!");
// }

// function testGenerateForecastSummary(): void {

//     const forecast: DailyForecast[] = [
//         {
//             date: "2026-12-01",
//             openingBalance: 180,
//             income: 0,
//             expenses: 150,
//             closingBalance: 30,
//             status: "low"
//         },
//         {
//             date: "2026-12-02",
//             openingBalance: 30,
//             income: 0,
//             expenses: 75,
//             closingBalance: -45,
//             status: "negative"
//         },
//         {
//             date: "2026-12-03",
//             openingBalance: -45,
//             income: 400,
//             expenses: 0,
//             closingBalance: 355,
//             status: "healthy"
//         }
//     ];

//     // Basic summary
//     assert.deepEqual(
//         generateForecastSummary(forecast),
//         {
//             startingBalance: 180,
//             endingBalance: 355,
//             totalIncome: 400,
//             totalExpenses: 225,
//             lowestBalance: -45,
//             lowBalanceDays: 1,
//             negativeBalanceDays: 1
//         }
//     );

//     // Single-day summary
//     assert.deepEqual(
//         generateForecastSummary([forecast[0]]),
//         {
//             startingBalance: 180,
//             endingBalance: 30,
//             totalIncome: 0,
//             totalExpenses: 150,
//             lowestBalance: 30,
//             lowBalanceDays: 1,
//             negativeBalanceDays: 0
//         }
//     );

//     // Empty forecast should throw an error
//     assert.throws(() => {
//         generateForecastSummary([]);
//     });

//     console.log("All generateForecastSummary tests passed!");
// }
testGetDailyEvents();
testGetBalanceStatus();
