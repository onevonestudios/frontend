"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Loader2 } from "lucide-react";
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
import {
    AuthLogo,
    AuthCard,
    AuthLayout,
    AuthDivider,
    SocialAuthButtons,
} from "@/components/auth";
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

            // Store tokens using useAuth hook
            if (result.accessToken) {
                setTokens(result.accessToken, result.refreshToken);
            }

            // Invalidate user-scoped cache so profile and leagues refetch for the new user
            dispatch(apiSlice.util.invalidateTags(["User", "Leagues"]));

            toast.success("Welcome back!", {
                description: "You have successfully signed in.",
            });

            // Redirect to dashboard or the redirect URL if provided
            // Admins will be auto-redirected to /admin/dashboard by the user dashboard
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
            <AuthLayout>
                <AuthLogo />

                <AuthCard
                    title={
                        <>
                            Sign In to <span className="text-primary">oneVone Play</span>
                        </>
                    }
                    description="Welcome back to the arena"
                    footer={
                        <div className="space-y-3 text-center">
                            <p className="text-muted-foreground">
                                Don&apos;t have an account?{" "}
                                <Link href="/signup" className="text-primary font-bold hover:underline">
                                    Create Account
                                </Link>
                            </p>
                            <p className="text-muted-foreground text-sm">
                                Are you an admin?{" "}
                                <Link href="/admin/signin" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">
                                    Admin Sign In
                                </Link>
                            </p>
                        </div>
                    }
                >
                    <SocialAuthButtons disabled={isLoading} prefix="Sign in" />

                    <AuthDivider text="Or sign in with email" />

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                            Email Address
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder="pro@example.com"
                                                className="h-12"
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
                                            <FormLabel className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                                Password
                                            </FormLabel>
                                            <Link
                                                href="/forgot-password"
                                                className="text-sm text-primary hover:underline font-medium"
                                                tabIndex={-1}
                                            >
                                                Forgot password?
                                            </Link>
                                        </div>
                                        <FormControl>
                                            <PasswordInput
                                                placeholder="••••••••"
                                                className="h-12"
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
                                className="w-full h-14 text-lg font-bold uppercase tracking-wider"
                                size="lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Signing In...
                                    </>
                                ) : (
                                    "Sign In"
                                )}
                            </Button>
                        </form>
                    </Form>
                </AuthCard>
            </AuthLayout>
        </RouteGuard>
    );
}

export default function SignInPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <SignInContent />
        </Suspense>
    );
}
