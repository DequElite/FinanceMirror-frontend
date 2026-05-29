import serverClient from "@/api/clients/server.client";

import {
    CreateSpendingSchema,
    CreateSpendingSchemaType, DeleteSpendingSchema, DeleteSpendingSchemaType
} from "@/api/schemas/spending.schema";

import { validateSchemas } from "@/utils/validateShemas.util";
import { handleResponse } from "@/utils/handleResponse.util";

export default class SpendingService {

    public async delete(body: DeleteSpendingSchemaType) {
        validateSchemas(DeleteSpendingSchema, body);

        const { data } = await handleResponse(
            serverClient.delete(`/spending/delete/${body.id}`)
        );

        return data;
    }

    public async create(body: CreateSpendingSchemaType) {

        validateSchemas(CreateSpendingSchema, body);

        const { data } = await handleResponse(
            serverClient.post("/spending/new", body)
        );

        return data;
    }
}

export const spendingService = new SpendingService();