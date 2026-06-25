export default interface Report {
    id: string;

    type: ReportType;

    weeklySpending: number;

    expensiveCategory: string;

    spentPercentOfSalary: number;
    averageDailySpending: number;
    dailyLimit: number;

    reportBalance: number;

    financeResult: string;

    expenditureRate?: string;

    leakProblem?: string;

    advice?: string;

    createdAt: string;
}

export enum ReportType {
    AUTO = "AUTO",
    AI = "AI"
}