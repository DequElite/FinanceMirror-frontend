export default interface HistoryReport {
    id: string;
    createdAt: string;
    updatedAt: string;

    periodStartDate: string;
    periodEndDate: string;

    totalSpent: number;
    currentBalance: number;
    totalReplenishments: number;
    averageDailySpending: number;

    spentDifference: number | null;
    spentDifferencePercent: number | null;

    replenishedDifference: number | null;
    replenishedDifferencePercent: number | null;

    balanceDifference: number | null;
    balanceDifferencePercent: number | null;

    averageDailySpendingDifference: number | null;
    averageDailySpendingDifferencePercent: number | null;
}