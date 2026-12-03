import assert from "node:assert/strict";
import { getNextOccurrence, getOccurrenceDates, generateFinancialEvents } from "../src/lib/recurrence";
import type { Income, Expense } from "../src/types/financial";

function testGetNextOccurrence(): void { 
    assert.equal(
        getNextOccurrence("2026-12-01", "weekly"),
        "2026-12-08"
    );

    assert.equal(
        getNextOccurrence("2026-12-01", "biweekly"),
        "2026-12-15"
    );

    assert.equal(
        getNextOccurrence("2026-12-01", "monthly"),
        "2027-01-01"
    );

    assert.equal(
        getNextOccurrence("2026-12-01", "once"),
        null
    );

    console.log("All tests passed!");
}

function testGetOccurrenceDates(): void {

    // Weekly
    assert.deepEqual(
        getOccurrenceDates("2026-12-05", "weekly", "2026-12-01", "2026-12-28"),
        ["2026-12-05", "2026-12-12", "2026-12-19", "2026-12-26"]
    );

    // Biweekly
    assert.deepEqual(
        getOccurrenceDates("2026-12-04", "biweekly", "2026-12-01", "2026-12-28"),
        ["2026-12-04", "2026-12-18"]
    );

    // Monthly
    assert.deepEqual(
        getOccurrenceDates("2026-12-05", "monthly", "2026-12-01", "2027-02-28"),
        ["2026-12-05", "2027-01-05", "2027-02-05"]
    );

    // One-time payment
    assert.deepEqual(
        getOccurrenceDates("2026-12-10", "once", "2026-12-01", "2026-12-28"),
        ["2026-12-10"]
    );

    // First occurrence before forecast start
    assert.deepEqual(
        getOccurrenceDates("2026-11-28", "weekly", "2026-12-01", "2026-12-28"),
        ["2026-12-05", "2026-12-12", "2026-12-19", "2026-12-26"]
    );

    // First occurrence after forecast end
    assert.deepEqual(
        getOccurrenceDates("2027-01-05", "weekly", "2026-12-01", "2026-12-28"),
        []
    );

    // Occurrences on both boundaries
    assert.deepEqual(
        getOccurrenceDates("2026-12-01", "weekly", "2026-12-01", "2026-12-22"),
        ["2026-12-01", "2026-12-08", "2026-12-15", "2026-12-22"]
    );

    // One-time payment outside forecast
    assert.deepEqual(
        getOccurrenceDates("2026-11-25", "once", "2026-12-01", "2026-12-28"),
        []
    );

    // Crossing into the next year
    assert.deepEqual(
        getOccurrenceDates("2026-12-25", "weekly", "2026-12-25", "2027-01-15"),
        ["2026-12-25", "2027-01-01", "2027-01-08", "2027-01-15"]
    );

    console.log("All getOccurrenceDates tests passed!");
}

function testGenerateFinancialEvents(): void {

    const incomes: Income[] = [
        {
            id: "1",
            name: "Dining Hall Job",
            amount: 400,
            nextPayday: "2026-12-04",
            frequency: "biweekly"
        }
    ];

    const expenses: Expense[] = [
        {
            id: "2",
            name: "Groceries",
            amount: 75,
            nextDueDate: "2026-12-06",
            frequency: "weekly",
            category: "Food"
        }
    ];

    // Test 1: Recurring income and expenses
    assert.deepEqual(
        generateFinancialEvents(
            incomes, expenses, "2026-12-01", "2026-12-28"
        ),
        [
            {
                sourceId: "1",
                name: "Dining Hall Job",
                amount: 400,
                date: "2026-12-04",
                type: "income"
            },
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-06",
                type: "expense"
            },
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-13",
                type: "expense"
            },
            {
                sourceId: "1",
                name: "Dining Hall Job",
                amount: 400,
                date: "2026-12-18",
                type: "income"
            },
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-20",
                type: "expense"
            },
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-27",
                type: "expense"
            }
        ]
    );

    // Test 2: No incomes or expenses
    assert.deepEqual(
        generateFinancialEvents(
            [], [], "2026-12-01", "2026-12-28"
        ),
        []
    );

    // Test 3: Only income
    assert.deepEqual(
        generateFinancialEvents(
            incomes, [], "2026-12-01", "2026-12-10"
        ),
        [
            {
                sourceId: "1",
                name: "Dining Hall Job",
                amount: 400,
                date: "2026-12-04",
                type: "income"
            }
        ]
    );

    // Test 4: Only expenses
    assert.deepEqual(
        generateFinancialEvents(
            [], expenses, "2026-12-01", "2026-12-10"
        ),
        [
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-06",
                type: "expense"
            }
        ]
    );

    // Test 5: No occurrences within forecast
    assert.deepEqual(
        generateFinancialEvents(
            incomes, expenses, "2026-12-01", "2026-12-03"
        ),
        []
    );

    // Test 6: First occurrences before forecast start
    assert.deepEqual(
        generateFinancialEvents(
            incomes, expenses, "2026-12-17", "2026-12-21"
        ),
        [
            {
                sourceId: "1",
                name: "Dining Hall Job",
                amount: 400,
                date: "2026-12-18",
                type: "income"
            },
            {
                sourceId: "2",
                name: "Groceries",
                amount: 75,
                date: "2026-12-20",
                type: "expense"
            }
        ]
    );

    console.log("All generateFinancialEvents tests passed!");
}

testGenerateFinancialEvents();