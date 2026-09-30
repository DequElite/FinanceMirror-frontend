import serverClient from "@/api/clients/server.client";

import { handleResponse } from "@/utils/handleResponse.util";
import {CanIBuyItSchema, CanIBuyItSchemaType} from "@/api/schemas/report.schema";
import {validateSchemas} from "@/utils/validateShemas.util";
import {CanIBuyItResponse} from "@/types/response/Responses.type";

export default class ReportService {

    public async create(locale: string) {

        return await handleResponse<void>(
            serverClient.post("/analytics/ai/report", null, {
                headers: {
                    "Accept-Language": locale
                }
            })
        );
    }

    public async createHistoryReport() {
        return await handleResponse<void>(
            serverClient.post("/analytics/history", null, {})
        )
    }

    public async canIBuyIt(body: CanIBuyItSchemaType, locale: string) {
        validateSchemas(CanIBuyItSchema, body);

        return await handleResponse<CanIBuyItResponse>(
            serverClient.post("/analytics/ai/can-i-buy-it", body, {
                headers: {
                    "Accept-Language": locale
                }
            })
        );
    }
}

export const reportService = new ReportService();