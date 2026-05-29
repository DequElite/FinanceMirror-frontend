import { z } from "zod";

export const CreateSpendingSchema = z.object({
    date: z.string(),

    price: z.coerce.number().positive(),

    category: z
        .string()
        .min(2, "Category must contain at least 2 characters!")
        .max(50, "Category is too long!"),

    description: z
        .string()

});
export type CreateSpendingSchemaType = z.input<typeof CreateSpendingSchema>;

export const DeleteSpendingSchema = z.object({
    id: z.string(),
});
export type DeleteSpendingSchemaType = z.input<typeof DeleteSpendingSchema>;