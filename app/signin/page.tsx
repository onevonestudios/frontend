"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Loader2, Mail, Lock, ArrowRight, Gamepad2 } from "lucide-react";
import { toast } from "sonner";

import { useLoginMutation } from "@/lib/redux/features/auth/authApiSlice";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { signinSchema, type SigninFormValues } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";
import { useAuth } from "@/lib/hooks/useAuth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { SocialAuthButtons } from "@/components/auth";
import { RouteGuard } from "@/components/auth/RouteGuard";

function SignInContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dispatch = useDispatch();
    const { setTokens } = useAuth();
    const [login, { isLoading }] = useLoginMutation();

    const form = useForm<SigninFormValues>({
        resolver: zodResolver(signinSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: SigninFormValues) => {
        try {
            const result = await login({
                email: data.email,
                password: data.password,
            }).unwrap();

            if (result.accessToken) {
                setTokens(result.accessToken, result.refreshToken);
            }

            dispatch(apiSlice.util.invalidateTags(["User", "Leagues"]));

            toast.success("Welcome back!", {
                description: "You have successfully signed in.",
            });

            const redirectUrl = searchParams.get("redirect") || "/dashboard";
            router.push(redirectUrl);
        } catch (error) {
            const errorMessage = getErrorMessage(error, "Sign in failed. Please check your credentials.");
            toast.error("Sign In Failed", {
                description: errorMessage,
            });
        }
    };

    return (
        <RouteGuard requireGuest>
            <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-primary/20 selection:text-primary">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
                
                {/* Top accent bar */}
                <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 shadow-[0_0_20px_rgba(var(--primary),0.2)] z-20" />

                <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                    <div className="w-full max-w-[420px] space-y-8">

                        {/* Logo */}
                        <div className="text-center space-y-6">
                            <div className="relative inline-block">
                                <div className="absolute inset-0 bg-primary/10 blur-xl rounded-full" />
                                <div className="relative size-16 bg-white border border-primary/20 rounded-2xl flex items-center justify-center shadow-xl shadow-primary/5 rotate-3 transition-transform hover:rotate-0 duration-300">
                                    <Gamepad2 className="size-8 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-4xl font-black tracking-tighter text-gray-900 font-heading">
                                    oneVone
                                    <span className="text-primary">.</span>
                                </h1>
                                <p className="text-gray-500 font-medium mt-2">Welcome back to the arena</p>
                            </div>
                        </div>

                        {/* Card */}
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/10 to-primary/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                            <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10">
                                {/* Inner Glow effects */}
                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                                <div className="relative z-10 space-y-6">
                                    <SocialAuthButtons disabled={isLoading} prefix="Sign in" />

                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t border-gray-200" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-white/50 backdrop-blur-sm px-2 text-gray-500 font-bold tracking-wider">
                                                Or continue with
                                            </span>
                                        </div>
                                    </div>

                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                            <FormField
                                                control={form.control}
                                                name="email"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            Email Address
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors" />
                                                                <Input
                                                                    type="email"
                                                                    placeholder="pro@example.com"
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
                                                name="password"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <div className="flex items-center justify-between ml-1">
                                                            <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                                Password
                                                            </FormLabel>
                                                            <Link
                                                                href="/forgot-password"
                                                                className="text-xs text-primary hover:text-primary/80 hover:underline font-medium transition-colors"
                                                                tabIndex={-1}
                                                            >
                                                                Forgot?
                                                            </Link>
                                                        </div>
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
                                                className="w-full h-12 mt-2 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Signing In...
                                                    </>
                                                ) : (
                                                    <>
                                                        Sign In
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
                        <p className="text-center text-sm text-gray-500 font-medium">
                            Don&apos;t have an account?{" "}
                            <Link href="/signup" className="text-primary hover:text-primary/80 font-bold hover:underline transition-colors">
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </RouteGuard>
    );
}

export default function SignInPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>}>
            <SignInContent />
        </Suspense>
    );
}