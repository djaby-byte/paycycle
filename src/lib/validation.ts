import type {
    ValidationError,
    ValidationResult
} from "../types/financial";

function isObject(
    value: unknown
): value is Record<string, unknown> {
    return typeof value == "object"
        && value !== null
        && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): boolean {
    return typeof value == "string"
        && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value == "number"
        && Number.isFinite(value);
}

function isValidFrequency(value: unknown): boolean {
    return value == "once"
        || value == "weekly"
        || value == "biweekly"
        || value == "monthly";
}

export function isValidDate(date: unknown): boolean {
    if (typeof date != "string") {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(date + "T00:00:00Z");

    if (isNaN(parsedDate.getTime())) {
        return false;
    }

    return parsedDate.toISOString().slice(0, 10) == date;
}

export function validateIncome(
    income: unknown
): ValidationResult {

    const errors: ValidationError[] = [];

    if (!isObject(income)) {
        return {
            isValid: false,
            errors: [
                {
                    field: "income",
                    message: "Invalid income object."
                }
            ]
        };
    }

    if (!isNonEmptyString(income.id)) {
        errors.push({
            field: "id",
            message: "Income ID is required."
        });
    }

    if (!isNonEmptyString(income.name)) {
        errors.push({
            field: "name",
            message: "Income name is required."
        });
    }

    if (!isFiniteNumber(income.amount) || income.amount <= 0) {
        errors.push({
            field: "amount",
            message: "Income amount must be positive."
        });
    }

    if (!isValidDate(income.nextPayday)) {
        errors.push({
            field: "nextPayday",
            message: "Income must have a valid payday."
        });
    }

    if (!isValidFrequency(income.frequency)) {
        errors.push({
            field: "frequency",
            message: "Invalid income frequency."
        });
    }

    return {
        isValid: errors.length == 0,
        errors
    };
}

export function validateExpense(
    expense: unknown
): ValidationResult {

    const errors: ValidationError[] = [];

    if (!isObject(expense)) {
        return {
            isValid: false,
            errors: [
                {
                    field: "expense",
                    message: "Invalid expense object."
                }
            ]
        };
    }

    if (!isNonEmptyString(expense.id)) {
        errors.push({
            field: "id",
            message: "Expense ID is required."
        });
    }

    if (!isNonEmptyString(expense.name)) {
        errors.push({
            field: "name",
            message: "Expense name is required."
        });
    }

    if (!isFiniteNumber(expense.amount) || expense.amount <= 0) {
        errors.push({
            field: "amount",
            message: "Expense amount must be positive."
        });
    }

    if (!isValidDate(expense.nextDueDate)) {
        errors.push({
            field: "nextDueDate",
            message: "Expense must have a valid due date."
        });
    }

    if (!isValidFrequency(expense.frequency)) {
        errors.push({
            field: "frequency",
            message: "Invalid expense frequency."
        });
    }

    if (!isNonEmptyString(expense.category)) {
        errors.push({
            field: "category",
            message: "Expense category is required."
        });
    }

    return {
        isValid: errors.length == 0,
        errors
    };
}

export function validateSavingsGoal(
    goal: unknown
): ValidationResult {

    const errors: ValidationError[] = [];

    if (!isObject(goal)) {
        return {
            isValid: false,
            errors: [
                {
                    field: "savingsGoal",
                    message: "Invalid savings goal object."
                }
            ]
        };
    }

    if (!isNonEmptyString(goal.id)) {
        errors.push({
            field: "id",
            message: "Savings goal ID is required."
        });
    }

    if (!isNonEmptyString(goal.name)) {
        errors.push({
            field: "name",
            message: "Savings goal name is required."
        });
    }

    if (!isFiniteNumber(goal.targetAmount)
        || goal.targetAmount <= 0) {

        errors.push({
            field: "targetAmount",
            message: "Savings target must be positive."
        });
    }

    if (!isFiniteNumber(goal.savedAmount)
        || goal.savedAmount < 0) {

        errors.push({
            field: "savedAmount",
            message: "Saved amount cannot be negative."
        });
    }

    if (!isValidDate(goal.targetDate)) {
        errors.push({
            field: "targetDate",
            message: "Savings goal must have a valid target date."
        });
    }

    return {
        isValid: errors.length == 0,
        errors
    };
}

export function validateSpendingSettings(
    settings: unknown
): ValidationResult {

    const errors: ValidationError[] = [];

    if (!isObject(settings)) {
        return {
            isValid: false,
            errors: [
                {
                    field: "spendingSettings",
                    message: "Invalid spending settings object."
                }
            ]
        };
    }

    if (!isFiniteNumber(settings.currentBalance)) {
        errors.push({
            field: "currentBalance",
            message: "Current balance must be a valid number."
        });
    }

    if (!isFiniteNumber(settings.minimumThreshold)
        || settings.minimumThreshold < 0) {

        errors.push({
            field: "minimumThreshold",
            message: "Minimum balance cannot be negative."
        });
    }

    if (typeof settings.spreadSpendingEvenly != "boolean") {
        errors.push({
            field: "spreadSpendingEvenly",
            message: "Invalid spending preference."
        });
    }

    return {
        isValid: errors.length == 0,
        errors
    };
}

export function validateFinancialPlan(
    plan: unknown
): ValidationResult {

    const errors: ValidationError[] = [];

    if (!isObject(plan)) {
        return {
            isValid: false,
            errors: [
                {
                    field: "financialPlan",
                    message: "Invalid financial plan object."
                }
            ]
        };
    }

    // Validate start date
    if (!isValidDate(plan.startDate)) {
        errors.push({
            field: "startDate",
            message: "Financial plan must have a valid start date."
        });
    }

    // Validate spending settings
    const settingsResult = validateSpendingSettings(
        plan.spendingSettings
    );

    for (const error of settingsResult.errors) {
        errors.push({
            field: `spendingSettings.${error.field}`,
            message: error.message
        });
    }

    // Validate incomes
    if (!Array.isArray(plan.incomes)) {
        errors.push({
            field: "incomes",
            message: "Incomes must be an array."
        });
    } else {
        for (let i = 0; i < plan.incomes.length; i++) {

            const result = validateIncome(plan.incomes[i]);

            for (const error of result.errors) {
                errors.push({
                    field: `incomes[${i}].${error.field}`,
                    message: error.message
                });
            }
        }
    }

    // Validate expenses
    if (!Array.isArray(plan.expenses)) {
        errors.push({
            field: "expenses",
            message: "Expenses must be an array."
        });
    } else {
        for (let i = 0; i < plan.expenses.length; i++) {

            const result = validateExpense(plan.expenses[i]);

            for (const error of result.errors) {
                errors.push({
                    field: `expenses[${i}].${error.field}`,
                    message: error.message
                });
            }
        }
    }

    // Validate savings goals
    if (!Array.isArray(plan.savingsGoals)) {
        errors.push({
            field: "savingsGoals",
            message: "Savings goals must be an array."
        });
    } else {
        for (let i = 0; i < plan.savingsGoals.length; i++) {

            const result = validateSavingsGoal(
                plan.savingsGoals[i]
            );

            for (const error of result.errors) {
                errors.push({
                    field: `savingsGoals[${i}].${error.field}`,
                    message: error.message
                });
            }
        }
    }

    return {
        isValid: errors.length == 0,
        errors
    };
}

