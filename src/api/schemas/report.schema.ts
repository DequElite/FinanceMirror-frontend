import { z } from "zod";

export const CanIBuyItSchema = z.object({
    price: z.number().positive(),
    description: z.string(),
});

export type CanIBuyItSchemaType = z.infer<typeof CanIBuyItSchema>;