import assert from "node:assert/strict";

import {
    isValidDate,
    validateIncome,
    validateExpense,
    validateSavingsGoal,
    validateSpendingSettings,
    validateFinancialPlan
} from "../src/lib/validation";

import type {
    Income,
    Expense,
    SavingsGoal,
    SpendingSettings,
    FinancialPlan
} from "../src/types/financial";


const income: Income = {
    id: "1",
    name: "Paycheck",
    amount: 600,
    nextPayday: "2026-12-05",
    frequency: "biweekly"
};

const expense: Expense = {
    id: "2",
    name: "Rent",
    amount: 300,
    nextDueDate: "2026-12-08",
    frequency: "monthly",
    category: "Housing"
};

const savingsGoal: SavingsGoal = {
    id: "3",
    name: "Emergency Fund",
    targetAmount: 500,
    savedAmount: 100,
    targetDate: "2027-03-01"
};

const settings: SpendingSettings = {
    currentBalance: 200,
    minimumThreshold: 50,
    spreadSpendingEvenly: true
};

const plan: FinancialPlan = {
    startDate: "2026-12-01",
    spendingSettings: settings,
    incomes: [income],
    expenses: [expense],
    savingsGoals: [savingsGoal]
};

function testIsValidDate(): void {

    // Valid dates
    assert.equal(isValidDate("2026-12-01"), true);
    assert.equal(isValidDate("2026-01-31"), true);
    assert.equal(isValidDate("2026-02-28"), true);

    // Valid leap year
    assert.equal(isValidDate("2028-02-29"), true);

    // Invalid leap year
    assert.equal(isValidDate("2026-02-29"), false);

    // Invalid calendar dates
    assert.equal(isValidDate("2026-02-30"), false);
    assert.equal(isValidDate("2026-04-31"), false);
    assert.equal(isValidDate("2026-13-01"), false);
    assert.equal(isValidDate("2026-00-01"), false);
    assert.equal(isValidDate("2026-12-00"), false);
    assert.equal(isValidDate("2026-12-32"), false);

    // Incorrect formatting
    assert.equal(isValidDate("12/01/2026"), false);
    assert.equal(isValidDate("2026-1-1"), false);

    // Empty and invalid strings
    assert.equal(isValidDate(""), false);
    assert.equal(isValidDate("hello"), false);

    console.log("All isValidDate tests passed!");
}

function testValidateIncome(): void {

    // Valid income
    assert.equal(validateIncome(income).isValid, true);

    assert.deepEqual(validateIncome(income).errors, []);

    // Empty name
    assert.equal(
        validateIncome({ ...income, name: "" }).isValid,
        false
    );

    // Name containing only spaces
    assert.equal(
        validateIncome({ ...income, name: "   " }).isValid,
        false
    );

    // Negative amount
    assert.equal(
        validateIncome({ ...income, amount: -100 }).isValid,
        false
    );

    // Zero amount
    assert.equal(
        validateIncome({ ...income, amount: 0 }).isValid,
        false
    );

    // Invalid numerical values
    assert.equal(
        validateIncome({ ...income, amount: NaN }).isValid,
        false
    );

    assert.equal(
        validateIncome({ ...income, amount: Infinity }).isValid,
        false
    );

    // Valid decimal amount
    assert.equal(
        validateIncome({ ...income, amount: 125.50 }).isValid,
        true
    );

    // Invalid payday
    assert.equal(
        validateIncome({
            ...income,
            nextPayday: "2026-02-30"
        }).isValid,
        false
    );

    // All supported frequencies
    for (const frequency of [
        "once", "weekly", "biweekly", "monthly"
    ] as const) {
        assert.equal(
            validateIncome({ ...income, frequency }).isValid,
            true
        );
    }

    // Unsupported frequency
    assert.equal(
        validateIncome({
            ...income,
            frequency: "daily"
        } as unknown as Income).isValid,
        false
    );

    // Multiple invalid fields
    const result = validateIncome({
        ...income,
        name: "",
        amount: -500,
        nextPayday: "invalid"
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.length, 3);

    // Verify the correct fields are identified
    assert.ok(
        result.errors.some(error => error.field == "name")
    );

    assert.ok(
        result.errors.some(error => error.field == "amount")
    );

    assert.ok(
        result.errors.some(error => error.field == "nextPayday")
    );

    console.log("All validateIncome tests passed!");
}

function testValidateExpense(): void {

    // Valid expense
    assert.equal(validateExpense(expense).isValid, true);

    assert.deepEqual(validateExpense(expense).errors, []);

    // Empty name
    assert.equal(
        validateExpense({ ...expense, name: "" }).isValid,
        false
    );

    // Whitespace name
    assert.equal(
        validateExpense({ ...expense, name: "   " }).isValid,
        false
    );

    // Negative amount
    assert.equal(
        validateExpense({ ...expense, amount: -100 }).isValid,
        false
    );

    // Zero amount
    assert.equal(
        validateExpense({ ...expense, amount: 0 }).isValid,
        false
    );

    // Invalid numerical values
    assert.equal(
        validateExpense({ ...expense, amount: NaN }).isValid,
        false
    );

    assert.equal(
        validateExpense({ ...expense, amount: Infinity }).isValid,
        false
    );

    // Valid decimal amount
    assert.equal(
        validateExpense({
            ...expense,
            amount: 49.99
        }).isValid,
        true
    );

    // Invalid due date
    assert.equal(
        validateExpense({
            ...expense,
            nextDueDate: "2026-13-01"
        }).isValid,
        false
    );

    // Invalid frequency
    assert.equal(
        validateExpense({
            ...expense,
            frequency: "yearly"
        } as unknown as Expense).isValid,
        false
    );

    // Multiple invalid fields
    const result = validateExpense({
        ...expense,
        name: "",
        amount: -300,
        nextDueDate: "invalid"
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.length, 3);

    assert.ok(
        result.errors.some(error => error.field == "name")
    );

    assert.ok(
        result.errors.some(error => error.field == "amount")
    );

    assert.ok(
        result.errors.some(error => error.field == "nextDueDate")
    );

    console.log("All validateExpense tests passed!");
}

function testValidateSavingsGoal(): void {

    // Valid savings goal
    assert.equal(
        validateSavingsGoal(savingsGoal).isValid,
        true
    );

    assert.deepEqual(
        validateSavingsGoal(savingsGoal).errors,
        []
    );

    // Empty name
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            name: ""
        }).isValid,
        false
    );

    // Negative target
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            targetAmount: -500
        }).isValid,
        false
    );

    // Zero target
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            targetAmount: 0
        }).isValid,
        false
    );

    // Negative saved amount
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            savedAmount: -100
        }).isValid,
        false
    );

    // Nothing saved yet
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            savedAmount: 0
        }).isValid,
        true
    );

    // Completed savings goal
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            savedAmount: 500
        }).isValid,
        true
    );

    // Exceeded savings target
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            savedAmount: 600
        }).isValid,
        true
    );

    // Overdue savings goal
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            targetDate: "2020-01-01"
        }).isValid,
        true
    );

    // Invalid target date
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            targetDate: "2027-02-30"
        }).isValid,
        false
    );

    // Invalid numerical values
    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            targetAmount: Infinity
        }).isValid,
        false
    );

    assert.equal(
        validateSavingsGoal({
            ...savingsGoal,
            savedAmount: NaN
        }).isValid,
        false
    );

    // Multiple invalid fields
    const result = validateSavingsGoal({
        ...savingsGoal,
        name: "",
        targetAmount: -500,
        savedAmount: -100,
        targetDate: "invalid"
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.length, 4);

    console.log("All validateSavingsGoal tests passed!");
}

function testValidateSpendingSettings(): void {

    // Valid settings
    assert.equal(
        validateSpendingSettings(settings).isValid,
        true
    );

    assert.deepEqual(
        validateSpendingSettings(settings).errors,
        []
    );

    // Negative starting balance is allowed
    assert.equal(
        validateSpendingSettings({
            ...settings,
            currentBalance: -200
        }).isValid,
        true
    );

    // Zero starting balance is allowed
    assert.equal(
        validateSpendingSettings({
            ...settings,
            currentBalance: 0
        }).isValid,
        true
    );

    // Negative minimum threshold is not allowed
    assert.equal(
        validateSpendingSettings({
            ...settings,
            minimumThreshold: -50
        }).isValid,
        false
    );

    // Zero minimum threshold is allowed
    assert.equal(
        validateSpendingSettings({
            ...settings,
            minimumThreshold: 0
        }).isValid,
        true
    );

    // Minimum threshold above current balance
    assert.equal(
        validateSpendingSettings({
            ...settings,
            currentBalance: 100,
            minimumThreshold: 500
        }).isValid,
        true
    );

    // Flexible spending preference
    assert.equal(
        validateSpendingSettings({
            ...settings,
            spreadSpendingEvenly: false
        }).isValid,
        true
    );

    // Invalid numerical values
    assert.equal(
        validateSpendingSettings({
            ...settings,
            currentBalance: NaN
        }).isValid,
        false
    );

    assert.equal(
        validateSpendingSettings({
            ...settings,
            minimumThreshold: Infinity
        }).isValid,
        false
    );

    // Invalid spending preference
    assert.equal(
        validateSpendingSettings({
            ...settings,
            spreadSpendingEvenly: "yes"
        } as unknown as SpendingSettings).isValid,
        false
    );

    console.log("All validateSpendingSettings tests passed!");
}

function testValidateFinancialPlan(): void {

    // Completely valid financial plan
    assert.equal(
        validateFinancialPlan(plan).isValid,
        true
    );

    assert.deepEqual(
        validateFinancialPlan(plan).errors,
        []
    );

    // Empty financial plan
    assert.equal(
        validateFinancialPlan({
            ...plan,
            incomes: [],
            expenses: [],
            savingsGoals: []
        }).isValid,
        true
    );

    // Invalid start date
    assert.equal(
        validateFinancialPlan({
            ...plan,
            startDate: "invalid"
        }).isValid,
        false
    );

    // Invalid income
    assert.equal(
        validateFinancialPlan({
            ...plan,
            incomes: [{ ...income, amount: -600 }]
        }).isValid,
        false
    );

    // Invalid expense
    assert.equal(
        validateFinancialPlan({
            ...plan,
            expenses: [{ ...expense, amount: -300 }]
        }).isValid,
        false
    );

    // Invalid savings goal
    assert.equal(
        validateFinancialPlan({
            ...plan,
            savingsGoals: [{
                ...savingsGoal,
                targetAmount: 0
            }]
        }).isValid,
        false
    );

    // Invalid spending settings
    assert.equal(
        validateFinancialPlan({
            ...plan,
            spendingSettings: {
                ...settings,
                minimumThreshold: -50
            }
        }).isValid,
        false
    );

    // Multiple incomes, one invalid
    assert.equal(
        validateFinancialPlan({
            ...plan,
            incomes: [
                income,
                { ...income, id: "4", amount: -100 }
            ]
        }).isValid,
        false
    );

    // Expenses greater than income are allowed
    assert.equal(
        validateFinancialPlan({
            ...plan,
            expenses: [{ ...expense, amount: 5000 }]
        }).isValid,
        true
    );

    // Multiple invalid financial components
    const result = validateFinancialPlan({
        ...plan,
        startDate: "invalid",
        incomes: [{ ...income, amount: -600 }],
        expenses: [{ ...expense, amount: -300 }],
        savingsGoals: [{
            ...savingsGoal,
            targetAmount: 0
        }],
        spendingSettings: {
            ...settings,
            minimumThreshold: -50
        }
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.length, 5);

    // Verify validation does not modify the original plan
    const original = structuredClone(plan);

    validateFinancialPlan(plan);

    assert.deepEqual(plan, original);

    // Verify consistent results
    assert.deepEqual(
        validateFinancialPlan(plan),
        validateFinancialPlan(plan)
    );

    console.log("All validateFinancialPlan tests passed!");
}

function testInvalidRuntimeData(): void {

    // Completely missing financial plan
    assert.equal(
        validateFinancialPlan(
            null as unknown as FinancialPlan
        ).isValid,
        false
    );

    // Missing required properties
    assert.equal(
        validateFinancialPlan(
            {} as unknown as FinancialPlan
        ).isValid,
        false
    );

    // Incorrect array type
    assert.equal(
        validateFinancialPlan({
            ...plan,
            incomes: "invalid"
        } as unknown as FinancialPlan).isValid,
        false
    );

    // Incorrect amount type
    assert.equal(
        validateIncome({
            ...income,
            amount: "600"
        } as unknown as Income).isValid,
        false
    );

    // Incorrect name type
    assert.equal(
        validateIncome({
            ...income,
            name: null
        } as unknown as Income).isValid,
        false
    );

    // Missing spending settings
    assert.equal(
        validateFinancialPlan({
            ...plan,
            spendingSettings: null
        } as unknown as FinancialPlan).isValid,
        false
    );

    console.log("All runtime validation tests passed!");
}

testIsValidDate();
testValidateIncome();
testValidateExpense();
testValidateSavingsGoal();
testValidateSpendingSettings();
testValidateFinancialPlan();
testInvalidRuntimeData();

console.log("All validation tests passed!");

