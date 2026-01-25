"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Key } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { toast } from "sonner";

import { useResetPasswordMutation } from "@/lib/redux/features/auth/authApiSlice";
import { passwordSchema } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { AuthLayout, AuthCard, AuthLogo } from "@/components/auth";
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
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const tokenParam = searchParams.get("token");
        if (!tokenParam) {
            router.push("/forgot-password");
        } else {
            setToken(tokenParam);
        }
    }, [searchParams, router]);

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
            <AuthLayout>
                <AuthLogo />

                <AuthCard
                    title="Reset Your Password"
                    description="Enter your new password below"
                    footer={
                        <Link
                            href="/signin"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors group"
                        >
                            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                            Back to Sign In
                        </Link>
                    }
                >
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-bold uppercase tracking-wider">
                                            New Password
                                        </FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    className="h-12 pl-10"
                                                    disabled={isLoading}
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-bold uppercase tracking-wider">
                                            Confirm Password
                                        </FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    className="h-12 pl-10"
                                                    disabled={isLoading}
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-12 text-base font-bold uppercase tracking-wider"
                                size="lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Resetting...
                                    </>
                                ) : (
                                    "Reset Password"
                                )}
                            </Button>
                        </form>
                    </Form>
                </AuthCard>
            </AuthLayout>
        </RouteGuard>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <ResetPasswordContent />
        </Suspense>
    );
}
