export default interface Report {
    id: string;

    weeklySpending: number;

    expensiveCategory: string;

    spentPercentOfSalary: number;
    averageDailySpending: number;
    dailyLimit: number;

    reportBalance: number;

    expenditureRate: string;

    leakProblem: string;

    advice: string;

    createdAt: string;
}