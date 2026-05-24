import { gql } from "@apollo/client";
import { serverGraphClient } from "@/api/clients/server.client";
import {DashboardQueryInterface} from "@/api/query/dashboard/dashboard.query.interface";
import {DashboardResponse} from "@/types/Response.type";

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
                                    ${includes.latest_report.weekly_spending ? "weekly_spending" : ""}
                                    ${includes.latest_report.expensive_category ? "expensive_category" : ""}
                                    ${includes.latest_report.remains ? "remains" : ""}
                                    ${includes.latest_report.expenditure_rate ? "expenditure_rate" : ""}
                                    ${includes.latest_report.leak_problem ? "leak_problem" : ""}
                                    ${includes.latest_report.advice ? "advice" : ""}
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

        return data?.dashboard;
    }
}

export const dashboardService = new DashboardService();