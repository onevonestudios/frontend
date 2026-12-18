"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { useSignupMutation } from "@/lib/redux/features/auth/authApiSlice";
import { signupSchema, type SignupFormValues } from "@/lib/validations/auth";
import { getErrorMessage } from "@/lib/utils/error";

import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { AccessMethods, AccessSubmit, PlayerAccess } from "@/components/auth/PlayerAccess";
import { EmailCredentials } from "@/components/auth/EmailCredentials";
import { RouteGuard } from "@/components/auth/RouteGuard";

function SignUpContent() {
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

    const termsAccepted = useWatch({ control: form.control, name: "terms" });

    return (
        <RouteGuard requireGuest>
            <PlayerAccess mode="signup">
                <AccessMethods mode="signup" busy={isLoading} />
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <FormField control={form.control} name="displayName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>EA / PSN ID</FormLabel>
                                <FormControl>
                                    <Input placeholder="ProGamer99" autoComplete="nickname" disabled={isLoading} {...field} />
                                </FormControl>
                                <FormDescription>Your in-game gametag. Same name on FC Mobile.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <EmailCredentials registering disabled={isLoading} />
                        <FormField control={form.control} name="terms" render={({ field }) => (
                            <FormItem className="flex items-start gap-3 space-y-0">
                                <FormControl>
                                    <Checkbox checked={field.value} onCheckedChange={field.onChange}
                                        disabled={isLoading} className="mt-0.5 border-slate-400" />
                                </FormControl>
                                <div>
                                    <FormLabel className="cursor-pointer text-[13px] font-normal leading-5">
                                        I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
                                        <Link href="/privacy">Privacy Policy</Link>.
                                    </FormLabel>
                                    <FormMessage />
                                </div>
                            </FormItem>
                        )} />
                        <AccessSubmit mode="signup" busy={isLoading} disabled={!termsAccepted} />
                    </form>
                </Form>
            </PlayerAccess>
        </RouteGuard>
    );
}

import { PitchClosed } from "@/components/PitchClosed";

export default function SignUpPage() {
    if (process.env.NEXT_PUBLIC_PITCH_CLOSED === "true") {
        return <PitchClosed />;
    }

    return (
        <Suspense fallback={<PlayerAccess mode="signup" />}>
            <SignUpContent />
        </Suspense>
    );
}