"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
import {
    AuthLogo,
    AuthCard,
    AuthLayout,
    AuthDivider,
    SocialAuthButtons,
} from "@/components/auth";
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
            <AuthLayout>
                <AuthLogo />

                <AuthCard
                    title={
                        <>
                            Join the <span className="text-primary">Pro League</span>
                        </>
                    }
                    description="Enter the arena. Prove your worth."
                    footer={
                        <p className="text-muted-foreground">
                            Already have an account?{" "}
                            <Link href="/signin" className="text-primary font-bold hover:underline">
                                Sign In
                            </Link>
                        </p>
                    }
                >
                    <SocialAuthButtons disabled={isLoading} prefix="Sign up" />

                    <AuthDivider />

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="displayName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                            Display Name (Username)
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="ProGamer99"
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
                                        <FormLabel className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                            Password
                                        </FormLabel>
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

                            <FormField
                                control={form.control}
                                name="terms"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                disabled={isLoading}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel className="text-sm text-muted-foreground font-normal cursor-pointer">
                                                I agree to the{" "}
                                                <Link
                                                    href="/terms"
                                                    className="text-primary hover:underline"
                                                    tabIndex={-1}
                                                >
                                                    Terms of Service
                                                </Link>
                                                {" "}and{" "}
                                                <Link
                                                    href="/privacy"
                                                    className="text-primary hover:underline"
                                                    tabIndex={-1}
                                                >
                                                    Privacy Policy
                                                </Link>
                                                .
                                            </FormLabel>
                                            <FormMessage />
                                        </div>
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                disabled={isLoading || !termsAccepted}
                                className="w-full h-14 text-lg font-bold uppercase tracking-wider"
                                size="lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Creating Account...
                                    </>
                                ) : (
                                    "Create Account"
                                )}
                            </Button>
                        </form>
                    </Form>
                </AuthCard>
            </AuthLayout>
        </RouteGuard>
    );
}
