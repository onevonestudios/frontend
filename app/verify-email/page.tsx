"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Mail, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";

import { useVerifyEmailMutation, useResendVerificationMutation } from "@/lib/redux/features/auth/authApiSlice";
import { getErrorMessage } from "@/lib/utils/error";

import { Button } from "@/components/ui/button";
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
    const isSubmittingRef = useRef(false);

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
        <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-primary/20 selection:text-primary">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
            
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 shadow-[0_0_20px_rgba(var(--primary),0.2)] z-20" />

            <div className="flex-1 flex items-center justify-center p-6 relative z-10 animate-in fade-in zoom-in-95 duration-500">
                <div className="w-full max-w-[420px] space-y-8">
                    
                    {/* Logo */}
                    <div className="text-center space-y-6">
                        <Link href="/" className="inline-block">
                            <Logo size="lg" className="justify-center" />
                        </Link>
                        <div className="space-y-2">
                            <h1 className="text-2xl font-black font-heading tracking-tight text-gray-900">
                                Verify Identity
                            </h1>
                            <p className="text-gray-500 font-medium">
                                Enter the 6-digit access code dispatched to your secure channel.
                            </p>
                        </div>
                    </div>

                    {/* Card */}
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/10 to-primary/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                        <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10">
                            {/* Inner Glow effects */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                            <div className="relative z-10">
                                {/* Email Display */}
                                {emailFromQuery && (
                                    <div className="flex items-center justify-center gap-3 mb-8 px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200">
                                        <Mail className="size-4 text-gray-400" />
                                        <span className="text-sm font-bold tracking-tight text-gray-900 truncate">
                                            {emailFromQuery}
                                        </span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-8">
                                    {/* Custom OTP Input */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 block">
                                            Security Code
                                        </label>
                                        <div className="flex justify-between gap-2 sm:gap-3">
                                            {[0, 1, 2, 3, 4, 5].map((index) => (
                                                <div key={index} className="relative group/input flex-1">
                                                    <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/20 to-primary/5 rounded-xl blur opacity-0 group-focus-within/input:opacity-100 transition duration-300" />
                                                    <input
                                                        id={`otp-${index}`}
                                                        type="text"
                                                        inputMode="numeric"
                                                        pattern="[0-9]*"
                                                        maxLength={1}
                                                        className="relative w-full h-14 sm:h-16 rounded-xl border border-gray-200 bg-white text-center text-2xl sm:text-3xl font-black font-heading text-gray-900 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-sm outline-none placeholder:text-gray-300"
                                                        placeholder="0"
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
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                    {/* Verify Button */}
                                    <Button
                                        type="submit"
                                        disabled={isVerifying || otp.length !== 6}
                                        className="w-full h-12 mt-2 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        {isVerifying ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Authenticating...
                                            </>
                                        ) : (
                                            <>
                                                Confirm Access
                                                <ArrowRight className="ml-2 h-4 w-4 opacity-50" />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Resend Actions */}
                    <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                        <p className="text-center text-sm text-gray-500 font-medium">
                            Didn't receive the code?{" "}
                            {canResend ? (
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleResend();
                                    }}
                                    className="text-primary hover:text-primary/80 font-bold hover:underline transition-colors"
                                >
                                    Request New Code
                                </a>
                            ) : (
                                <span className="text-gray-400 font-bold">
                                    Wait {formatTime(resendTimer)}
                                </span>
                            )}
                        </p>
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
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="size-8 text-primary animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Initializing Security Protocol</p>
                    </div>
                </div>
            }>
                <VerifyEmailContent />
            </Suspense>
        </RouteGuard>
    );
}
