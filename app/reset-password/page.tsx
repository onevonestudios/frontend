"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Lock, ArrowRight } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";

import { useResetPasswordMutation } from "@/lib/redux/features/auth/authApiSlice";
import { passwordSchema } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
    Form,
    FormControl,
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
            <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-primary/20 selection:text-primary">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
                
                {/* Top accent bar */}
                <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 shadow-[0_0_20px_rgba(var(--primary),0.2)] z-20" />

                <div className="flex-1 flex items-center justify-center p-6 relative z-10 animate-in fade-in zoom-in-95 duration-500">
                    <div className="w-full max-w-[420px] space-y-8">
                        
                        {/* Logo */}
                        <div className="text-center space-y-6">
                            <Link href="/" className="inline-block">
                                <Logo size="lg" className="justify-center" />
                            </Link>
                            <div className="space-y-2">
                                <h1 className="text-2xl font-black font-heading tracking-tight text-gray-900">
                                    Secure New Password
                                </h1>
                                <p className="text-gray-500 font-medium">
                                    Enter your new credentials below
                                </p>
                            </div>
                        </div>

                        {/* Card */}
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/10 to-primary/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                            <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10">
                                {/* Inner Glow effects */}
                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                                <div className="relative z-10">
                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                            <FormField
                                                control={form.control}
                                                name="password"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            New Password
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors z-10" />
                                                                <PasswordInput
                                                                    placeholder="••••••••"
                                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary/20 rounded-xl transition-all"
                                                                    disabled={isLoading}
                                                                    {...field}
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage className="text-red-500" />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="confirmPassword"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            Confirm Password
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors z-10" />
                                                                <PasswordInput
                                                                    placeholder="••••••••"
                                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary/20 rounded-xl transition-all"
                                                                    disabled={isLoading}
                                                                    {...field}
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage className="text-red-500" />
                                                    </FormItem>
                                                )}
                                            />

                                            <Button
                                                type="submit"
                                                disabled={isLoading}
                                                className="w-full h-12 mt-4 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Resetting...
                                                    </>
                                                ) : (
                                                    <>
                                                        Reset Password
                                                        <ArrowRight className="ml-2 h-4 w-4 opacity-50" />
                                                    </>
                                                )}
                                            </Button>
                                        </form>
                                    </Form>
                                </div>
                            </div>
                        </div>

                        {/* Footer link */}
                        <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                            <Link
                                href="/signin"
                                className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-primary transition-colors group"
                            >
                                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                                Back to Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </RouteGuard>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="size-8 text-primary animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Secure Channel</p>
                </div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}
