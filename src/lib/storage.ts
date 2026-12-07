import type { FinancialPlan } from "../types/financial";

const STORAGE_KEY = "paycycle-plan-draft";
const STORAGE_VERSION = 1;

function isObject(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function isFrequency(value: unknown): boolean {
    return (
        value === "once" ||
        value === "weekly" ||
        value === "biweekly" ||
        value === "monthly"
    );
}

// Checks the data structure, not whether the draft is ready
// to generate a financial forecast.
function isPlanDraft(value: unknown): value is FinancialPlan {
    if (!isObject(value)) {
        return false;
    }

    const settings = value.spendingSettings;

    if (
        typeof value.startDate !== "string" ||
        !isObject(settings) ||
        !isNumber(settings.currentBalance) ||
        !isNumber(settings.minimumThreshold) ||
        typeof settings.spreadSpendingEvenly !== "boolean"
    ) {
        return false;
    }

    if (
        !Array.isArray(value.incomes) ||
        !Array.isArray(value.expenses) ||
        !Array.isArray(value.savingsGoals)
    ) {
        return false;
    }

    const incomesAreValid = value.incomes.every(
        (income: unknown) =>
            isObject(income) &&
            typeof income.id === "string" &&
            typeof income.name === "string" &&
            isNumber(income.amount) &&
            typeof income.nextPayday === "string" &&
            isFrequency(income.frequency)
    );

    const expensesAreValid = value.expenses.every(
        (expense: unknown) =>
            isObject(expense) &&
            typeof expense.id === "string" &&
            typeof expense.name === "string" &&
            isNumber(expense.amount) &&
            typeof expense.nextDueDate === "string" &&
            isFrequency(expense.frequency) &&
            typeof expense.category === "string"
    );

    const goalsAreValid = value.savingsGoals.every(
        (goal: unknown) =>
            isObject(goal) &&
            typeof goal.id === "string" &&
            typeof goal.name === "string" &&
            isNumber(goal.targetAmount) &&
            isNumber(goal.savedAmount) &&
            typeof goal.targetDate === "string"
    );

    return incomesAreValid && expensesAreValid && goalsAreValid;
}

export function loadPlan(): FinancialPlan | null {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (storedValue === null) {
        return null;
    }

    const savedData: unknown = JSON.parse(storedValue);

    if (
        !isObject(savedData) ||
        savedData.version !== STORAGE_VERSION ||
        !isPlanDraft(savedData.plan)
    ) {
        throw new Error("The saved plan has an unsupported structure.");
    }

    return savedData.plan;
}

export function savePlan(plan: FinancialPlan): void {
    if (!isPlanDraft(plan)) {
        throw new Error("The plan cannot be saved in its current format.");
    }

    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
            version: STORAGE_VERSION,
            plan
        })
    );
}