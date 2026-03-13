"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Lock, User, ArrowRight, Gamepad2 } from "lucide-react";
import { toast } from "sonner";

import { useSignupMutation } from "@/lib/redux/features/auth/authApiSlice";
import { signupSchema, type SignupFormValues } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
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

export default function SignUpPage() {
    const router = useRouter();
    const [signup, { isLoading }] = useSignupMutation();

    const form = useForm<SignupFormValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            displayName: "",
            email: "",
            password: "",
            terms: false,
        },
    });

    const onSubmit = async (data: SignupFormValues) => {
        try {
            await signup({
                email: data.email,
                password: data.password,
                displayName: data.displayName,
            }).unwrap();

            toast.success("Account created successfully!", {
                description: "Please check your email to verify your account.",
            });

            router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
        } catch (error: unknown) {
            const err = error as { data?: { code?: string; message?: string; deleteAt?: string } };
            if (err?.data?.code === "ACCOUNT_PENDING_DELETION") {
                const deleteAt = err.data.deleteAt;
                const dateStr = deleteAt
                    ? (() => {
                        try {
                            return new Date(deleteAt).toLocaleDateString(undefined, { dateStyle: "long" });
                        } catch {
                            return deleteAt;
                        }
                    })()
                    : "";
                toast.error("You already have an account", {
                    description: `It is scheduled for deletion${dateStr ? ` on ${dateStr}` : ""}. Sign in to cancel the deletion.`,
                    action: {
                        label: "Sign in",
                        onClick: () => router.push("/signin"),
                    },
                });
                return;
            }
            const errorMessage = getErrorMessage(error, "Registration failed. Please try again.");
            toast.error("Registration Failed", {
                description: errorMessage,
            });
        }
    };

    const termsAccepted = form.watch("terms");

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
                                <p className="text-gray-500 font-medium mt-2">Join the Pro League</p>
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
                                    <SocialAuthButtons disabled={isLoading} prefix="Sign up" />

                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t border-gray-200" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-white/50 backdrop-blur-sm px-2 text-gray-500 font-bold tracking-wider">
                                                Or register with email
                                            </span>
                                        </div>
                                    </div>

                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                            <FormField
                                                control={form.control}
                                                name="displayName"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-1.5">
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            Display Name
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors" />
                                                                <Input
                                                                    placeholder="ProGamer99"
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
                                                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                            Password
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
                                                name="terms"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-1">
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value}
                                                                onCheckedChange={field.onChange}
                                                                disabled={isLoading}
                                                                className="mt-0.5 border-gray-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                            />
                                                        </FormControl>
                                                        <div className="space-y-1 leading-none">
                                                            <FormLabel className="text-sm text-gray-500 font-normal cursor-pointer">
                                                                I agree to the{" "}
                                                                <Link
                                                                    href="/terms"
                                                                    className="text-primary hover:underline font-medium"
                                                                    tabIndex={-1}
                                                                >
                                                                    Terms of Service
                                                                </Link>
                                                                {" "}and{" "}
                                                                <Link
                                                                    href="/privacy"
                                                                    className="text-primary hover:underline font-medium"
                                                                    tabIndex={-1}
                                                                >
                                                                    Privacy Policy
                                                                </Link>
                                                                .
                                                            </FormLabel>
                                                            <FormMessage className="text-red-500" />
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />

                                            <Button
                                                type="submit"
                                                disabled={isLoading || !termsAccepted}
                                                className="w-full h-12 mt-2 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Creating Account...
                                                    </>
                                                ) : (
                                                    <>
                                                        Create Account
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
                            Already have an account?{" "}
                            <Link href="/signin" className="text-primary hover:text-primary/80 font-bold hover:underline transition-colors">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </RouteGuard>
    );
}