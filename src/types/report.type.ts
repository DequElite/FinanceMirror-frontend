export default interface Report {
    id: string;

    type: ReportType;

    totalSpent: number;

    expensiveCategory: string;

    spentPercentOfSalary: number;
    averageDailySpending: number;
    dailyLimit: number;

    reportBalance: number;

    financeResult: string;

    expenditureRate?: string;

    leakProblem?: string;

    advice?: string;

    created_at: string;
}

export enum ReportType {
    AUTO = "AUTO",
    AI = "AI"
}