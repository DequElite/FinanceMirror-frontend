import { gql } from "@apollo/client";
import { serverGraphClient } from "@/api/clients/server.client";
import {DashboardQueryInterface} from "@/api/query/dashboard/dashboard.query.interface";
import {DashboardResponse} from "../../types/response/Responses.type";

export default class DashboardService {

    public async getDashboard(includes: DashboardQueryInterface) {

        const query = gql`
            query Dashboard {

                dashboard {

                    ${includes.left_until_payday ? "left_until_payday" : ""}

                    ${
            includes.latest_report
                ? `
                                latest_report {

                                    ${includes.latest_report.id ? "id" : ""}
                                    ${includes.latest_report.type ? "type" : ""}
                                    ${includes.latest_report.total_spent ? "totalSpent" : ""}
                                    ${includes.latest_report.expensive_category ? "expensiveCategory" : ""}
                                    ${includes.latest_report.spent_percent_of_salary ? "spentPercentOfSalary" : ""}
                                    ${includes.latest_report.average_daily_spending ? "averageDailySpending" : ""}
                                    ${includes.latest_report.daily_limit ? "dailyLimit" : ""}
                                    ${includes.latest_report.report_balance ? "reportBalance" : ""}
                                     ${includes.latest_report.finance_result ? "financeResult" : ""}
                                    ${includes.latest_report.expenditure_rate ? "expenditureRate" : ""}
                                    ${includes.latest_report.leak_problem ? "leakProblem" : ""}
                                    ${includes.latest_report.advice ? "advice" : ""}
                                    ${includes.latest_report.created_at ? "created_at" : ""}
                                }
                            `
                : ""
        }
        
         ${
            includes.reports
                ? `
                                reports {
                                    ${includes.reports.id ? "id" : ""}
                                    ${includes.reports.type ? "type" : ""}
                                    ${includes.reports.total_spent ? "totalSpent" : ""}
                                    ${includes.reports.expensive_category ? "expensiveCategory" : ""}
                                    ${includes.reports.spent_percent_of_salary ? "spentPercentOfSalary" : ""}
                                    ${includes.reports.average_daily_spending ? "averageDailySpending" : ""}
                                    ${includes.reports.daily_limit ? "dailyLimit" : ""}
                                    ${includes.reports.report_balance ? "reportBalance" : ""}
                                     ${includes.reports.finance_result ? "financeResult" : ""}
                                    ${includes.reports.expenditure_rate ? "expenditureRate" : ""}
                                    ${includes.reports.leak_problem ? "leakProblem" : ""}
                                    ${includes.reports.advice ? "advice" : ""}
                                    ${includes.reports.created_at ? "created_at" : ""}
                                }
                            `
                : ""
        }
        
        ${
            includes.history_reports
                ? `
                        history_reports {

                            ${includes.history_reports.id ? "id" : ""}

    ${includes.history_reports.created_at ? "createdAt" : ""}
    ${includes.history_reports.updated_at ? "updatedAt" : ""}

    ${includes.history_reports.period_start_date ? "periodStartDate" : ""}
    ${includes.history_reports.period_end_date ? "periodEndDate" : ""}

    ${includes.history_reports.total_spent ? "totalSpent" : ""}
    ${includes.history_reports.current_balance ? "currentBalance" : ""}
    ${includes.history_reports.total_replenishments ? "totalReplenishments" : ""}
    ${includes.history_reports.average_daily_spending ? "averageDailySpending" : ""}

    ${includes.history_reports.spent_difference ? "spentDifference" : ""}
    ${includes.history_reports.spent_difference_percent ? "spentDifferencePercent" : ""}

    ${includes.history_reports.replenished_difference ? "replenishedDifference" : ""}
    ${includes.history_reports.replenished_difference_percent ? "replenishedDifferencePercent" : ""}

    ${includes.history_reports.balance_difference ? "balanceDifference" : ""}
    ${includes.history_reports.balance_difference_percent ? "balanceDifferencePercent" : ""}

    ${includes.history_reports.average_daily_spending_difference ? "averageDailySpendingDifference" : ""}
    ${includes.history_reports.average_daily_spending_difference_percent
                    ? "averageDailySpendingDifferencePercent"
                    : ""}
                        }
                    `
                : ""
        }
                }
            }
        `;

        const { data } = await serverGraphClient.query<DashboardResponse>({
            query,
            fetchPolicy: "no-cache"
        });

        console.debug(data)

        return data?.dashboard;
    }
}

export const dashboardService = new DashboardService();