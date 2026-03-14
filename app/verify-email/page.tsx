"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck, Mail, ArrowRight, Zap } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (otp.length !== 6) return;

        try {
            await verifyEmail({
                email: emailFromQuery,
                otp: otp,
            }).unwrap();

            toast.success("Identity Verified", {
                description: "Access granted to the arena.",
            });

            router.push("/verify-success");
        } catch (error) {
            setOtp("");
            const errorMessage = getErrorMessage(error, "Invalid or expired transmission. Please try again.");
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
            toast.success("Transmission Sent", {
                description: "A new security code has been dispatched.",
            });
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

    // Auto-submit when 6 digits are entered
    useEffect(() => {
        if (otp.length === 6 && !isVerifying) {
            // Create a synthetic event
            const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
            handleSubmit(fakeEvent);
        }
    }, [otp, isVerifying]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden font-display p-4">
            {/* Immersive Background */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
                {/* Brand Header */}
                <div className="flex flex-col items-center mb-10">
                    <div className="size-20 bg-card border-2 border-border/50 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/20 mb-6 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-primary/10 group-hover:bg-primary/20 transition-colors" />
                        <ShieldCheck className="size-10 text-primary drop-shadow-md relative z-10" />
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                        <Zap className="size-3" />
                        Security Clearance
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-center mb-3">
                        Verify Identity
                    </h1>
                    <p className="text-muted-foreground text-center font-medium max-w-sm">
                        Enter the 6-digit access code dispatched to your secure channel.
                    </p>
                </div>

                <div className="bg-card/40 backdrop-blur-2xl border border-border/50 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
                    
                    {/* Email Display */}
                    {emailFromQuery && (
                        <div className="flex items-center justify-center gap-3 mb-8 px-4 py-3 rounded-2xl bg-background/50 border border-border/50">
                            <Mail className="size-4 text-muted-foreground" />
                            <span className="text-sm font-bold tracking-tight text-foreground truncate">
                                {emailFromQuery}
                            </span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                        {/* Custom OTP Input */}
                        <div>
                            <div className="flex justify-between gap-2 sm:gap-3">
                                {[0, 1, 2, 3, 4, 5].map((index) => (
                                    <input
                                        key={index}
                                        id={`otp-${index}`}
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        maxLength={1}
                                        className="w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 border-border/50 bg-background/50 text-center text-2xl font-black font-heading text-foreground focus:border-primary focus:ring-0 focus:bg-background transition-all shadow-sm outline-none"
                                        value={otp[index] || ""}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (!/^[0-9]*$/.test(val)) return;
                                            
                                            const newOtp = otp.split('');
                                            newOtp[index] = val;
                                            const finalOtp = newOtp.join('');
                                            setOtp(finalOtp.substring(0, 6));

                                            // Auto-focus next input
                                            if (val && index < 5) {
                                                const nextInput = document.getElementById(`otp-${index + 1}`);
                                                nextInput?.focus();
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Backspace') {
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
                                            if (pastedData) {
                                                setOtp(pastedData);
                                                const focusIndex = Math.min(pastedData.length, 5);
                                                document.getElementById(`otp-${focusIndex}`)?.focus();
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Verify Button */}
                        <button
                            type="submit"
                            disabled={isVerifying || otp.length !== 6}
                            className="w-full h-16 rounded-2xl bg-primary text-primary-foreground font-black text-sm uppercase tracking-[0.2em] hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/20 disabled:opacity-50 disabled:hover:bg-primary disabled:cursor-not-allowed group"
                        >
                            {isVerifying ? (
                                <>
                                    <Loader2 className="size-5 animate-spin" />
                                    Authenticating...
                                </>
                            ) : (
                                <>
                                    Confirm Access
                                    <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Resend Actions */}
                <div className="mt-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        Didn't receive the transmission?
                    </p>
                    <div className="mt-3">
                        {canResend ? (
                            <button
                                type="button"
                                onClick={handleResend}
                                className="inline-flex h-10 px-6 items-center justify-center rounded-xl bg-muted/50 hover:bg-muted text-foreground font-bold text-xs uppercase tracking-widest transition-all border border-border/50 hover:border-border"
                            >
                                Request New Code
                            </button>
                        ) : (
                            <div className="inline-flex h-10 px-6 items-center justify-center rounded-xl bg-muted/10 text-muted-foreground font-bold text-xs uppercase tracking-widest border border-border/10 cursor-not-allowed">
                                Retransmitting in {formatTime(resendTimer)}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <RouteGuard requireGuest>
            <Suspense fallback={
                <div className="min-h-screen flex items-center justify-center bg-background">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="size-8 text-primary animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Initializing Security Protocol</p>
                    </div>
                </div>
            }>
                <VerifyEmailContent />
            </Suspense>
        </RouteGuard>
    );
}

