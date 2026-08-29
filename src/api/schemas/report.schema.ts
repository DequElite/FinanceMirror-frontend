import { z } from "zod";

export const CanIBuyItSchema = z.object({
    price: z
        .number({
            error: "Price must be a number"
        })
        .positive("Price must be greater than 0"),

    description: z
        .string()
        .min(1, "Description is required")
        .max(200, "Description is too long"),
});

export type CanIBuyItSchemaType = z.infer<typeof CanIBuyItSchema>;