import { z } from "zod";

export const UpdateBalanceSchema = z.object({
    amount: z.coerce.number().positive(),
});
export type UpdateBalanceSchemaType = z.input<typeof UpdateBalanceSchema>;