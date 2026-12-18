"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { useForgotPasswordMutation } from "@/lib/redux/features/auth/authApiSlice";
import { getErrorMessage } from "@/lib/utils/error";

import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { AccessSubmit, PlayerAccess } from "@/components/auth/PlayerAccess";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { PitchClosed } from "@/components/PitchClosed";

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

    if (process.env.NEXT_PUBLIC_PITCH_CLOSED === "true") {
        return <PitchClosed />;
    }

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
            <PlayerAccess mode="recovery">
                <p className="mb-6 text-sm leading-6 text-slate-600">
                    Enter your account email and we’ll send you a link to reset your password.
                </p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email address</FormLabel>
                                <FormControl>
                                    <Input type="email" autoComplete="email" placeholder="you@example.com"
                                        disabled={isLoading} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <AccessSubmit mode="recovery" busy={isLoading} />
                    </form>
                </Form>
            </PlayerAccess>
        </RouteGuard>
    );
}