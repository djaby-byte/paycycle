export type DateString = string; // YYYY-MM-DD
export type Frequency = "once" | "weekly" | "biweekly" | "monthly";
export type BalanceStatus = "healthy" | "low" | "negative"; //healthy meets threshold, low below threshold, negative is well negative
export type SavingsStatus = "completed" | "in-progress" | "overdue";

export interface SpendingSettings { // first card in my plan
    currentBalance: number;
    minimumThreshold: number;
    spreadSpendingEvenly: boolean;
}

export interface Income { // second card in my plan
    id: string;
    name: string;
    amount: number;
    nextPayday: DateString;
    frequency: Frequency;
}

export interface Expense { // third card in my plan
    id: string;
    name: string;
    amount: number;
    nextDueDate: DateString;
    frequency: Frequency;
    category: string;
}

export interface SavingsGoal { // fourth card in my plan
    id: string;
    name: string;
    targetAmount: number;
    savedAmount: number;
    targetDate: string;
}

export interface FinancialPlan { // full plan data structure
    startDate: DateString;
    spendingSettings: SpendingSettings;
    incomes: Income[];
    expenses: Expense[];
    savingsGoals: SavingsGoal[];
}
export interface FinancialEvent {
    sourceId: string;
    name: string;
    amount: number;
    date: string;
    type: "income" | "expense";
}
export interface DailyForecast {
    date: DateString;
    openingBalance: number;
    income: number;
    expenses: number;
    closingBalance: number;
    status: BalanceStatus;
}
export interface ForecastSummary {
    startingBalance: number;
    endingBalance: number;
    totalIncome: number;
    totalExpenses: number;
    lowestBalance: number;
    lowBalanceDays: number;
    negativeBalanceDays: number;
}

export interface SavingsProjection {
    goalId: string;
    name: string;
    remainingAmount: number;
    daysRemaining: number;
    progressPercentage: number;
    requiredDailySavings: number;
    requiredWeeklySavings: number;
    status: SavingsStatus;
}

export interface DailySavingsContribution {
    goalId: string;
    date: DateString;
    amount: number;
}

export interface SavingsFeasibility {
    isFeasible: boolean;
    totalRequiredSavings: number;
    lowestProjectedBalance: number;
    shortfall: number;
}
export interface DailyBudget {
    date: DateString;
    openingBalance: number;
    income: number;
    expenses: number;
    savingsContribution: number;
    spendingAllowance: number;
    closingBalance: number;
    status: BalanceStatus;
}

export interface BudgetSummary {
    dailySpendingAllowance: number;
    totalSpendingAllowance: number;
    totalIncome: number;
    totalExpenses: number;
    totalSavings: number;
    startingBalance: number;
    endingBalance: number;
    lowestBalance: number;
    lowBalanceDays: number;
    negativeBalanceDays: number;
    isFeasible: boolean;
}

export interface BudgetPlan {
    dailyBudgets: DailyBudget[];
    summary: BudgetSummary;
}

export interface ValidationError {
    field: string;
    message: string;
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}
