import serverClient from "@/api/clients/server.client";

import { handleResponse } from "@/utils/handleResponse.util";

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
}

export const reportService = new ReportService();