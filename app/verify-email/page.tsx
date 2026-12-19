"use client";

import { AccessTicket, TicketAction, TicketLoading } from "@/app/auth/AccessTicket";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { useVerifyEmailMutation, useResendVerificationMutation } from "@/lib/redux/features/auth/authApiSlice";
import { getErrorMessage } from "@/lib/utils/error";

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

    const submitCode = async (code: string) => {
        if (code.length !== 6 || isVerifying) return;

        try {
            await verifyEmail({
                email: emailFromQuery,
                otp: code,
            }).unwrap();

            toast.success("Email verified");

            router.push("/verify-success");
        } catch (error) {
            setOtp("");
            const errorMessage = getErrorMessage(error, "Invalid or expired code. Please try again.");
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
            toast.success("New verification code sent");
        } catch (error) {
            setCanResend(true);
            const errorMessage = getErrorMessage(error, "Failed to dispatch code.");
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

    const updateCode = (code: string) => {
        setOtp(code);
        if (code.length === 6) void submitCode(code);
    };

    return (
        <AccessTicket label="Player registration" title="Verify your email">
            <p>Enter the six-digit code we sent to <strong>{emailFromQuery}</strong>.</p>
            <form onSubmit={event => {
                event.preventDefault();
                void submitCode(otp);
            }}>
                <fieldset>
                    <legend className="mb-2 font-medium">Verification code</legend>
                    <div className="flex gap-2">
                        {[0, 1, 2, 3, 4, 5].map(index => (
                            <input key={index} id={`otp-${index}`} aria-label={`Digit ${index + 1} of 6`}
                                type="text" inputMode="numeric" pattern="[0-9]*" maxLength={1}
                                className="border" value={otp[index] || ""} readOnly={isVerifying}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (!/^[0-9]*$/.test(val)) return;

                                    const newOtp = otp.split('');
                                    newOtp[index] = val;
                                    const finalOtp = newOtp.join('');
                                    updateCode(finalOtp.substring(0, 6));

                                    // Auto-focus next input
                                    if (val && index < 5) {
                                        const nextInput = document.getElementById(`otp-${index + 1}`);
                                        nextInput?.focus();
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Backspace' && !isVerifying) {
                                        if (!otp[index] && index > 0) {
                                            const prevInput = document.getElementById(`otp-${index - 1}`);
                                            prevInput?.focus();
                                            const newOtp = otp.split('');
                                            newOtp[index - 1] = '';
                                            setOtp(newOtp.join(''));
                                        } else {
                                            const newOtp = otp.split('');
                                            newOtp[index] = '';
                                            setOtp(newOtp.join(''));
                                        }
                                    }
                                    // Handle arrow keys
                                    if (e.key === 'ArrowLeft' && index > 0) {
                                        document.getElementById(`otp-${index - 1}`)?.focus();
                                    }
                                    if (e.key === 'ArrowRight' && index < 5) {
                                        document.getElementById(`otp-${index + 1}`)?.focus();
                                    }
                                }}
                                onPaste={(e) => {
                                    e.preventDefault();
                                    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').substring(0, 6);
                                    if (pastedData && !isVerifying) {
                                        updateCode(pastedData);
                                        const focusIndex = Math.min(pastedData.length, 5);
                                        document.getElementById(`otp-${focusIndex}`)?.focus();
                                    }
                                }}
                            />
                        ))}
                    </div>
                </fieldset>
                <TicketAction busy={isVerifying} disabled={otp.length !== 6}>
                    {isVerifying ? "Verifying…" : "Verify email"}
                </TicketAction>
            </form>
            <p>Didn’t receive the code?{" "}
                {canResend ? (
                    <button type="button" onClick={handleResend}>Resend code</button>
                ) : (
                    <span role="timer">Resend in {formatTime(resendTimer)}</span>
                )}
            </p>
        </AccessTicket>
    );
}

export default function VerifyEmailPage() {
    return (
        <RouteGuard requireGuest>
            <Suspense fallback={<TicketLoading />}>
                <VerifyEmailContent />
            </Suspense>
        </RouteGuard>
    );
}
