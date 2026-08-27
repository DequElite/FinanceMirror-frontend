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
                                    ${includes.latest_report.weekly_spending ? "weeklySpending" : ""}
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