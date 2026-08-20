import serverClient from "@/api/clients/server.client";

import { handleResponse } from "@/utils/handleResponse.util";

export default class ReportService {

    public async create(locale: string) {

        const { data } = await handleResponse(
            serverClient.post("/analytics/ai-report", null, {
                headers: {
                    "Accept-Language": locale
                }
            })
        );

        console.debug(data)

        return data;
    }
}

export const reportService = new ReportService();