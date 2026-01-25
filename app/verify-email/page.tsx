"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useVerifyEmailMutation, useResendVerificationMutation } from "@/lib/redux/features/auth/authApiSlice";
import { getErrorMessage } from "@/lib/utils/error";

import { Button } from "@/components/ui/button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { AuthLayout, AuthCard, AuthLogo } from "@/components/auth";
import { RouteGuard } from "@/components/auth/RouteGuard";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const emailFromQuery = searchParams.get("email") || "";

    const [otp, setOtp] = useState("");
    const [resendTimer, setResendTimer] = useState(59);
    const [canResend, setCanResend] = useState(false);

    const [verifyEmail, { isLoading: isVerifying }] = useVerifyEmailMutation();
    const [resendVerification] = useResendVerificationMutation();

    // Redirect if no email
    useEffect(() => {
        if (!emailFromQuery) {
            router.push("/signup");
        }
    }, [emailFromQuery, router]);

    // Resend timer countdown
    useEffect(() => {
        if (resendTimer > 0 && !canResend) {
            const timer = setTimeout(() => {
                setResendTimer((prev) => {
                    if (prev <= 1) {
                        setCanResend(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer, canResend]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (otp.length !== 6) return;

        try {
            await verifyEmail({
                email: emailFromQuery,
                otp: otp,
            }).unwrap();

            toast.success("Email verified!", {
                description: "Redirecting you to the next step...",
            });

            router.push("/verify-success");
        } catch (error) {
            setOtp("");
            const errorMessage = getErrorMessage(error, "Invalid or expired OTP. Please try again.");
            toast.error("Verification Failed", {
                description: errorMessage,
            });
        }
    };

    const handleResend = async () => {
        if (!canResend || !emailFromQuery) return;

        setCanResend(false);
        setResendTimer(59);

        try {
            await resendVerification({ email: emailFromQuery }).unwrap();
            toast.success("Code resent", {
                description: "A new verification code has been sent to your email.",
            });
        } catch (error) {
            setCanResend(true);
            const errorMessage = getErrorMessage(error, "Failed to resend code.");
            toast.error("Error", {
                description: errorMessage,
            });
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    return (
        <RouteGuard requireGuest>
            <AuthLayout>
                <AuthLogo />

                <AuthCard
                    title="Verify Your Account"
                    description="We've sent a 6-digit code to your email"
                >
                    {/* Email Display */}
                    {emailFromQuery && (
                        <p className="text-center text-sm font-medium text-primary mb-6">
                            {emailFromQuery}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* OTP Input */}
                        <div className="flex justify-center">
                            <InputOTP
                                value={otp}
                                onChange={setOtp}
                                maxLength={6}
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                    <InputOTPSlot index={1} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                    <InputOTPSlot index={2} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                    <InputOTPSlot index={3} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                    <InputOTPSlot index={4} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                    <InputOTPSlot index={5} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>

                        {/* Resend Timer */}
                        <p className="text-sm text-center text-muted-foreground uppercase tracking-wide font-medium">
                            {canResend ? (
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    className="text-primary hover:text-primary/80 transition-colors font-bold"
                                >
                                    Resend code
                                </button>
                            ) : (
                                `Resend in ${formatTime(resendTimer)}`
                            )}
                        </p>

                        {/* Verify Button */}
                        <Button
                            type="submit"
                            disabled={isVerifying || otp.length !== 6}
                            className="w-full h-12 text-base font-bold uppercase tracking-wider"
                            size="lg"
                        >
                            {isVerifying ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                "Verify"
                            )}
                        </Button>
                    </form>
                </AuthCard>
            </AuthLayout>
        </RouteGuard>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}
