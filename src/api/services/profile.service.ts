import serverClient, { serverGraphClient } from "@/api/clients/server.client";
import { gql } from "@apollo/client";
import {ProfileQueryInterface} from "@/api/query/profile/profile.query.interface";
import {ProfileResponse} from "@/types/Response.type";
import {UpdateBalanceSchema, UpdateBalanceSchemaType} from "@/api/schemas/profile.schema";
import {validateSchemas} from "@/utils/validateShemas.util";
import {handleResponse} from "@/utils/handleResponse.util";

export default class ProfileService {

    public async updateBalance(body: UpdateBalanceSchemaType) {
        validateSchemas(UpdateBalanceSchema, body);
        const { data } = await handleResponse(
            serverClient.post("/profile/balance/update", body)
        );

        return data;
    }

    public async getProfile(includes: ProfileQueryInterface) {

        const query = gql`
            query Profile {

                profile {

                    ${includes.id ? "id" : ""}
                    ${includes.email ? "email" : ""}
                    ${includes.balance ? "balance" : ""}
                    ${includes.month_salary ? "monthSalary" : ""}
                    ${includes.currency ? "currency" : ""}

                    ${
            includes.spendings
                ? `
                                spendings {
                                    ${includes.spendings.id ? "id" : ""}
                                    ${includes.spendings.date ? "date" : ""}
                                    ${includes.spendings.price ? "price" : ""}
                                    ${includes.spendings.category ? "category" : ""}
                                    ${includes.spendings.description ? "description" : ""}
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
                                    ${includes.reports.weekly_spending ? "weeklySpending" : ""}
                                    ${includes.reports.expensive_category ? "expensiveCategory" : ""}
                                    ${includes.reports.spent_percent_of_salary ? "spentPercentOfSalary" : ""}
                                    ${includes.reports.average_daily_spending ? "averageDailySpending" : ""}
                                    ${includes.reports.daily_limit ? "dailyLimit" : ""}
                                    ${includes.reports.report_balance ? "reportBalance" : ""}
                                     ${includes.reports.finance_result ? "financeResult" : ""}
                                    ${includes.reports.expenditure_rate ? "expenditureRate" : ""}
                                    ${includes.reports.leak_problem ? "leakProblem" : ""}
                                    ${includes.reports.advice ? "advice" : ""}
                                }
                            `
                : ""
        }
        
                 ${
            includes.replenishments
                ? `
                                replenishment {
                                    ${includes.replenishments.id ? "id" : ""}
                                    ${includes.replenishments.type ? "type" : ""}
                                    ${includes.replenishments.amount ? "amount" : ""}
                                    ${includes.replenishments.date ? "date" : ""}
                                    ${includes.replenishments.description ? "description" : ""}
                                }
                            `
                : ""
        }
                }
            }
        `;

        const { data } = await serverGraphClient.query<ProfileResponse>({
            query,
            fetchPolicy: "no-cache"
        });

        console.debug(data)

        return data?.profile;
    }
}

export const profileService = new ProfileService();