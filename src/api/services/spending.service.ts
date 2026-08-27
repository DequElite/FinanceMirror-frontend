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

        return await handleResponse<void>(
            serverClient.delete(`/spending/delete/${body.id}`)
        );
    }

    public async create(body: CreateSpendingSchemaType) {

        validateSchemas(CreateSpendingSchema, body);

        return await handleResponse<void>(
            serverClient.post("/spending/new", body)
        );
    }
}

export const spendingService = new SpendingService();