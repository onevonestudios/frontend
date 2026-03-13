"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Loader2, ShieldCheck, Gamepad2, Lock, Mail, ArrowRight } from "lucide-react";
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
import { RouteGuard } from "@/components/auth/RouteGuard";
import { cn } from "@/lib/utils";

function AdminSignInContent() {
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

            toast.success("Welcome, Admin!", {
                description: "You have successfully signed in to the admin panel.",
            });

            const redirectUrl = searchParams.get("redirect") || "/admin/dashboard";
            router.push(redirectUrl);
        } catch (error) {
            const errorMessage = getErrorMessage(error, "Sign in failed. Please check your credentials.");
            toast.error("Admin Sign In Failed", {
                description: errorMessage,
            });
        }
    };

    return (
        <RouteGuard requireGuest>
            {/* Full-page light admin layout with grid pattern */}
            <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-amber-500/20 selection:text-amber-900">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
                
                {/* Top accent bar */}
                <div className="h-1 w-full bg-gradient-to-r from-amber-600 via-orange-500 to-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)] z-20" />

                <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                    <div className="w-full max-w-[420px] space-y-8">

                        {/* Logo + badge */}
                        <div className="text-center space-y-6">
                            <div className="relative inline-block">
                                <div className="absolute inset-0 bg-amber-500/10 blur-xl rounded-full" />
                                <div className="relative size-16 bg-white border border-amber-500/20 rounded-2xl flex items-center justify-center shadow-xl shadow-amber-500/5 rotate-3 transition-transform hover:rotate-0 duration-300">
                                    <Gamepad2 className="size-8 text-amber-500" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-4xl font-black tracking-tighter text-gray-900 font-heading">
                                    oneVone
                                    <span className="text-amber-500">.</span>
                                </h1>
                                <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 backdrop-blur-md">
                                    <ShieldCheck className="size-3.5 text-amber-600" />
                                    <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">Admin Portal</span>
                                </div>
                            </div>
                        </div>

                        {/* Card */}
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-b from-amber-500/10 to-orange-500/10 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                            <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10">
                                {/* Inner Glow effects */}
                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />
                                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-orange-500/5 blur-[60px] rounded-full pointer-events-none" />

                                <div className="relative z-10">
                                    <div className="mb-8 text-center sm:text-left">
                                        <h2 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h2>
                                        <p className="text-sm text-gray-500 font-medium">
                                            Please authenticate to continue
                                        </p>
                                    </div>

                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                            <FormField
                                                control={form.control}
                                                name="email"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            Email
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-amber-500 transition-colors" />
                                                                <Input
                                                                    type="email"
                                                                    placeholder="admin@onevone.com"
                                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-amber-500 focus:ring-amber-500/20 rounded-xl transition-all"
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
                                                                className="text-xs text-amber-600 hover:text-amber-700 hover:underline font-medium transition-colors"
                                                                tabIndex={-1}
                                                            >
                                                                Forgot?
                                                            </Link>
                                                        </div>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-amber-500 transition-colors z-10" />
                                                                <PasswordInput
                                                                    placeholder="••••••••"
                                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-amber-500 focus:ring-amber-500/20 rounded-xl transition-all"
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
                                                className="w-full h-12 mt-2 text-sm font-bold uppercase tracking-widest rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-lg shadow-amber-500/20 border border-transparent transition-all hover:scale-[1.02] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Verifying...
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
                            Not an admin?{" "}
                            <Link href="/signin" className="text-amber-600 hover:text-amber-700 font-bold hover:underline transition-colors">
                                Player sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </RouteGuard>
    );
}

export default function AdminSignInPage() {
    return (
        <Suspense>
            <AdminSignInContent />
        </Suspense>
    );
}