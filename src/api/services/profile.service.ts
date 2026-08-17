import serverClient, { serverGraphClient } from "@/api/clients/server.client";
import { gql } from "@apollo/client";
import {ProfileQueryInterface} from "@/api/query/profile/profile.query.interface";
import {ProfileResponse} from "@/types/Response.type";
import {
    UpdateBalanceSchema,
    UpdateBalanceSchemaType,
    CapturePaymentType,
    CapturePaymentSchema
} from "@/api/schemas/profile.schema";
import {validateSchemas} from "@/utils/validateShemas.util";
import {handleResponse} from "@/utils/handleResponse.util";

export default class ProfileService {

    public async capturePayment(body: CapturePaymentType){
        validateSchemas(CapturePaymentSchema, body);

        const { data } = await handleResponse(
            serverClient.post("/profile/payment/paypal/capture", body)
        );
        return data;
    }

    public async createPayment(){
        const { data } = await handleResponse(
            serverClient.post("/profile/payment/paypal/create")
        );
        return data;
    }

    public async createPaddlePayment(){
        const { data } = await handleResponse(
            serverClient.post("/profile/payment/paddle/create")
        );
        return data;
    }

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
                                    ${includes.reports.created_at ? "created_at" : ""}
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
        ${
            includes.subscription
                ? `
        subscription {
            ${includes.subscription.id ? "id" : ""}
            ${includes.subscription.type ? "type" : ""}
            ${includes.subscription.status ? "status" : ""}
            ${includes.subscription.created_at ? "created_at" : ""}
            ${includes.subscription.started_at ? "started_at" : ""}
            ${includes.subscription.updated_at ? "updated_at" : ""}
            ${includes.subscription.expires_at ? "expires_at" : ""}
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