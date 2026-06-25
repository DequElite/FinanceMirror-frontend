import { z } from "zod";

export const UpdateBalanceSchema = z.object({
    amount: z.coerce.number().positive(),
    type: z.string(),
    date: z.string(),
    description: z.string().optional(),
});
export type UpdateBalanceSchemaType = z.input<typeof UpdateBalanceSchema>;