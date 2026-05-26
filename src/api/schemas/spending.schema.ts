import { z } from "zod";

export const CreateSpendingSchema = z.object({
    date: z.string(),

    price: z.coerce
        .number()
        .int("Price must be an integer!")
        .max(10_000_000, "Price is too large!"),

    category: z
        .string()
        .min(2, "Category must contain at least 2 characters!")
        .max(50, "Category is too long!"),

    description: z
        .string()

});

export type CreateSpendingSchemaType = z.infer<typeof CreateSpendingSchema>;