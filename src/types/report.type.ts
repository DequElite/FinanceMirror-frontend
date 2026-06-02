export default interface Report {
    id: string;

    weeklySpending: number;

    expensiveCategory: string;

    spent_percent_of_salary: number;
    average_daily_spending: number;
    daily_limit: number;

    report_balance: number;

    expenditureRate: string;

    leakProblem: string;

    advice: string;

    createdAt: string;
}