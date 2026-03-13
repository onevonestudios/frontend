"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Mail, Gamepad2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useForgotPasswordMutation } from "@/lib/redux/features/auth/authApiSlice";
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
import { RouteGuard } from "@/components/auth/RouteGuard";

const forgotPasswordSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const form = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (data: ForgotPasswordFormValues) => {
        try {
            await forgotPassword({ email: data.email }).unwrap();
            toast.success("Reset link sent", {
                description: "If an account with that email exists, a password reset link has been sent.",
            });
            form.reset();
        } catch (error) {
            const errorMessage = getErrorMessage(error, "Failed to send reset link. Please try again.");
            toast.error("Error", {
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
                                <p className="text-gray-500 font-medium mt-2">Reset your password</p>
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
                                    <div className="text-center">
                                        <p className="text-sm text-gray-500">
                                            Enter the email associated with your account and we&apos;ll send you a link to reset your password.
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
                                                            Email Address
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div className="relative group/input">
                                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors" />
                                                                <Input
                                                                    type="email"
                                                                    placeholder="name@example.com"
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
                                                        Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        Send Reset Link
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
                        <div className="text-center">
                            <Link
                                href="/signin"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary transition-colors group"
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