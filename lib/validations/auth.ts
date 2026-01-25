import { z } from "zod";

/**
 * Shared validation schemas for authentication forms.
 * These match the backend validation requirements in auth/dto/register.dto.ts
 */

export const emailSchema = z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address");

export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
        /^(?=.*[A-Za-z])(?=.*\d)/,
        "Password must contain at least one letter and one number"
    );

export const displayNameSchema = z
    .string()
    .min(2, "Username must be at least 2 characters")
    .max(50, "Username must be at most 50 characters");

export const termsSchema = z
    .boolean()
    .refine((val) => val === true, "You must agree to the terms");

// Composed schemas for forms
export const signupSchema = z.object({
    displayName: displayNameSchema,
    email: emailSchema,
    password: passwordSchema,
    terms: termsSchema,
});

export const signinSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
});

// Type exports
export type SignupFormValues = z.infer<typeof signupSchema>;
export type SigninFormValues = z.infer<typeof signinSchema>;
