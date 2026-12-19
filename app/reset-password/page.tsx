"use client";

import { AccessTicket, TicketAction, TicketLoading } from "@/app/auth/AccessTicket";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, Suspense } from "react";
import { toast } from "sonner";

import { useResetPasswordMutation } from "@/lib/redux/features/auth/authApiSlice";
import { passwordSchema } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";

import { PasswordInput } from "@/components/ui/password-input";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { RouteGuard } from "@/components/auth/RouteGuard";

const resetPasswordSchema = z.object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [resetPassword, { isLoading }] = useResetPasswordMutation();
    const token = searchParams.get("token");

    useEffect(() => {
        if (!token) {
            router.push("/forgot-password");
        }
    }, [token, router]);

    const form = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: ResetPasswordFormValues) => {
        if (!token) return;

        try {
            await resetPassword({
                token,
                password: data.password,
            }).unwrap();

            toast.success("Password reset successfully!", {
                description: "Redirecting you to sign in...",
            });

            form.reset();

            // Redirect to sign in after 2 seconds
            setTimeout(() => {
                router.push("/signin");
            }, 2000);
        } catch (error) {
            const errorMessage = getErrorMessage(error, "Failed to reset password. Please try again.");
            toast.error("Error", {
                description: errorMessage,
            });
        }
    };

    if (!token) {
        return null;
    }

    return (
        <RouteGuard requireGuest>
            <AccessTicket label="Account recovery" title="Reset password">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        {(["password", "confirmPassword"] as const).map(name => (
                            <FormField key={name} control={form.control} name={name} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{name === "password" ? "New password" : "Confirm password"}</FormLabel>
                                    <FormControl>
                                        <PasswordInput autoComplete="new-password" placeholder="••••••••"
                                            disabled={isLoading} {...field} />
                                    </FormControl>
                                    {name === "password" && (
                                        <FormDescription>At least 8 characters, including a letter and a number.</FormDescription>
                                    )}
                                    <FormMessage />
                                </FormItem>
                            )} />
                        ))}
                        <TicketAction busy={isLoading}>{isLoading ? "Resetting…" : "Reset password"}</TicketAction>
                        <Link className="text-center" href="/signin">Back to sign in</Link>
                    </form>
                </Form>
            </AccessTicket>
        </RouteGuard>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<TicketLoading />}>
            <ResetPasswordContent />
        </Suspense>
    );
}
