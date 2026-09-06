import { z } from 'zod';

const passwordField = z
    .string()
    .min(8, "The password must contain at least 8 characters!")
    .regex(/[a-z]/, "The password must contain lowercase letters!")
    .regex(/[A-Z]/, "The password must contain uppercase letters!")
    .regex(/[0-9]/, "The password must contain numbers!")
    .regex(/[!@#$%^&*(),.?":{}|<>]/, "The password must contain special characters!")

export const SignUpSchema = z.object({
    email: z.string().email("Incorrect mail format!"),
    password: passwordField,
    salary: z.number().int().min(0),
    currency: z.string().min(3).max(3)
});
export type SignUpSchemaType = z.infer<typeof SignUpSchema>;

export const LogInSchema = z.object({
    email: z.string().email("Incorrect mail format!"),
    password: passwordField,
});
export type LogInSchemaType = z.infer<typeof LogInSchema>;

export const VerifyUserSchema = z.object({
   token: z.string().optional(),
   code: z.string()
});
export type VerifyUserSchemaType = z.infer<typeof VerifyUserSchema>;

export const ResetPasswordSchema = z.object({
    token: z.string().optional(),
    password: passwordField
});
export type ResetPasswordSchemaType = z.infer<typeof ResetPasswordSchema>;

export const ForgotPasswordSchema = z.object({
    email: z.string().email("Incorrect mail format!"),
});
export type ForgotPasswordSchemaType = z.infer<typeof ForgotPasswordSchema>;

export const RevokeSessionSchema = z.object({
    sessionId: z.string(),
});
export type RevokeSessionSchemaType = z.infer<typeof RevokeSessionSchema>;