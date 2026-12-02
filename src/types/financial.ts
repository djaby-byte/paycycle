export type DateString = string; // YYYY-MM-DD
export type Frequency = "once" | "weekly" | "biweekly" | "monthly";

export interface SpendingSettings { // first card in my plan
    currentBalance: number;
    minimum: number;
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


