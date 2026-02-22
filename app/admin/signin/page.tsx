"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Loader2, ShieldCheck, Gamepad2 } from "lucide-react";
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
            {/* Full-page dark admin layout */}
            <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
                {/* Top accent bar */}
                <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 animate-pulse" />

                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="w-full max-w-md space-y-8">

                        {/* Logo + badge */}
                        <div className="text-center space-y-4">
                            <div className="inline-flex items-center justify-center gap-3 mb-2">
                                <div className="size-12 bg-amber-500/20 border border-amber-500/30 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/10">
                                    <Gamepad2 className="size-6 text-amber-400" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-3xl font-black tracking-tight text-white">
                                    <span className="italic text-amber-400">oneVone</span>{" "}
                                    <span className="font-light text-white/80">Play</span>
                                </h1>
                                <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
                                    <ShieldCheck className="size-3.5 text-amber-400" />
                                    <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">Admin Portal</span>
                                </div>
                            </div>
                        </div>

                        {/* Card */}
                        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-8">
                            {/* Glow effects */}
                            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />

                            <div className="relative z-10">
                                <div className="mb-8">
                                    <h2 className="text-2xl font-black text-white mb-1">Admin Sign In</h2>
                                    <p className="text-sm text-white/50 font-medium">
                                        Restricted access — authorised personnel only
                                    </p>
                                </div>

                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                        <FormField
                                            control={form.control}
                                            name="email"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs font-bold text-white/60 uppercase tracking-widest">
                                                        Email Address
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            type="email"
                                                            placeholder="admin@onevone.com"
                                                            className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-amber-500/50 focus:ring-amber-500/20 rounded-xl"
                                                            disabled={isLoading}
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel className="text-xs font-bold text-white/60 uppercase tracking-widest">
                                                            Password
                                                        </FormLabel>
                                                        <Link
                                                            href="/forgot-password"
                                                            className="text-xs text-amber-400 hover:text-amber-300 hover:underline font-medium transition-colors"
                                                            tabIndex={-1}
                                                        >
                                                            Forgot password?
                                                        </Link>
                                                    </div>
                                                    <FormControl>
                                                        <PasswordInput
                                                            placeholder="••••••••"
                                                            className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-amber-500/50 focus:ring-amber-500/20 rounded-xl"
                                                            disabled={isLoading}
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <Button
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full h-14 text-base font-bold uppercase tracking-wider rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-lg shadow-amber-500/20 transition-all"
                                            size="lg"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                    Authenticating...
                                                </>
                                            ) : (
                                                <>
                                                    <ShieldCheck className="mr-2 h-5 w-5" />
                                                    Sign In to Admin Panel
                                                </>
                                            )}
                                        </Button>
                                    </form>
                                </Form>
                            </div>
                        </div>

                        {/* Footer link */}
                        <p className="text-center text-sm text-white/30">
                            Not an admin?{" "}
                            <Link href="/signin" className="text-amber-400 hover:text-amber-300 font-bold hover:underline transition-colors">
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
