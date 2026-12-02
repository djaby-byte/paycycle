import { DateString, Frequency, FinancialEvent, Income, Expense } from "../types/financial";

export function getNextOccurrence(date: DateString, frequency: Frequency): DateString | null {
    const newDate = new Date(date + "T00:00:00");
    if (frequency == "weekly") {
        newDate.setDate(newDate.getDate() + 7);
    } else if (frequency =="biweekly") {
        newDate.setDate(newDate.getDate() + 14);
    } else if (frequency == "monthly") { //Needs edge case for when prev month has more days than next month ie jan 31 to february.
        newDate.setMonth(newDate.getMonth() + 1)
    } else if (frequency == "once") {
        return null;
    }
    return newDate.toLocaleDateString("en-CA")
}
export function getOccurrenceDates(firstOccurrence: DateString, frequency: Frequency, startDate: DateString, endDate: DateString ): DateString[] {

    const occurrenceDates: DateString[] = [];

    let occurrence = new Date(firstOccurrence + "T00:00:00");
    const start = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T00:00:00");

    while (occurrence <= end) {
        if (occurrence >= start) {
            occurrenceDates.push(occurrence.toLocaleDateString("en-CA"));
        }

        const nextOccurrence = getNextOccurrence( occurrence.toLocaleDateString("en-CA"),frequency);

        if (nextOccurrence == null) {
            break;
        }

        occurrence = new Date(nextOccurrence + "T00:00:00");
    }

    return occurrenceDates;
}

export function  generateFinancialEvents( incomes: Income[], expenses: Expense[], startDate: DateString, endDate: DateString): FinancialEvent[] {
    const financialEvents : FinancialEvent[] = [];
    // creates all income events;
    for (const income of incomes) {
        const dates = getOccurrenceDates(income.nextPayday, income.frequency, startDate, endDate);
        
        for(const date of dates) {
            const incomeEvent : FinancialEvent =  {sourceId: income.id, name: income.name, amount: income.amount, date, type: "income"};
            financialEvents.push(incomeEvent);
        }
    }
    //creates all expense events
    for (const expense of expenses) {
        const dates = getOccurrenceDates(expense.nextDueDate, expense.frequency, startDate, endDate);
        
        for(const date of dates) {
            const expenseEvent : FinancialEvent =  {sourceId: expense.id, name: expense.name, amount: expense.amount, date, type: "expense"};
            financialEvents.push(expenseEvent);
        }
    }

    return financialEvents.sort((a,b)=> a.date.localeCompare(b.date));
}