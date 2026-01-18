"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useVerifyEmailMutation, useResendVerificationMutation } from "@/lib/redux/features/auth/authApiSlice";

const VerifyEmailContent = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const emailFromQuery = searchParams.get("email") || "";

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [error, setError] = useState("");

    const [resendTimer, setResendTimer] = useState(59);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (!emailFromQuery) {
            router.push("/signup");
        }
    }, [emailFromQuery, router]);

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

    const handleOtpChange = (index: number, value: string) => {
        // Only allow single digit
        if (value.length > 1) {
            const digits = value.slice(0, 6).split("");
            const newOtp = [...otp];
            digits.forEach((digit, i) => {
                if (index + i < 6 && /^\d$/.test(digit)) {
                    newOtp[index + i] = digit;
                }
            });
            setOtp(newOtp);
            const nextIndex = Math.min(index + digits.length, 5);
            inputRefs.current[nextIndex]?.focus();
            return;
        }

        if (!/^\d$/.test(value) && value !== "") return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError("");

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
            const newOtp = [...otp];
            newOtp[index - 1] = "";
            setOtp(newOtp);
        } else if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 6);
        if (/^\d+$/.test(pastedData)) {
            const newOtp = [...otp];
            for (let i = 0; i < 6; i++) {
                newOtp[i] = pastedData[i] || "";
            }
            setOtp(newOtp);
            setError("");
            const nextIndex = Math.min(pastedData.length, 5);
            inputRefs.current[nextIndex]?.focus();
        }
    };

    const [verifyEmail, { isLoading: isVerifying }] = useVerifyEmailMutation();
    const [resendVerification] = useResendVerificationMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const otpString = otp.join("");
        if (otpString.length !== 6) {
            setError("Please enter the complete 6-digit code");
            return;
        }

        try {
            await verifyEmail({
                email: emailFromQuery,
                otp: otpString,
            }).unwrap();
            router.push("/verify-success");
        } catch (err: any) {
            setError(err.data?.message || "Invalid or expired OTP. Please try again.");
            setOtp(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
        }
    };

    const handleResend = async () => {
        if (!canResend || !emailFromQuery) return;

        setCanResend(false);
        setResendTimer(59);
        setError("");

        try {
            await resendVerification({ email: emailFromQuery }).unwrap();
        } catch (err: any) {
            setError(err.data?.message || "Failed to resend verification code.");
            setCanResend(true);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    return (
        <div
            className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden"
            style={{ backgroundColor: "#fcf9f8", fontFamily: '"Spline Sans", "Noto Sans", sans-serif' }}
        >
            <div className="layout-container flex h-full grow flex-col">
                {/* Header */}
                <header className="flex items-center justify-between whitespace-nowrap border-b border-solid px-10 py-3" style={{ borderColor: "#f4eae7" }}>
                    <div className="flex items-center gap-4" style={{ color: "#1c110d" }}>
                        <div className="size-4">
                            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-bold leading-tight tracking-[-0.015em]" style={{ color: "#1c110d" }}>
                            oneVone Play
                        </h2>
                    </div>
                    <div className="flex flex-1 justify-end gap-8">
                        <div className="flex items-center gap-9">
                            <Link href="/" className="text-sm font-medium leading-normal" style={{ color: "#1c110d" }}>
                                Home
                            </Link>
                            <Link href="/leagues" className="text-sm font-medium leading-normal" style={{ color: "#1c110d" }}>
                                Play
                            </Link>
                            <Link href="/dashboard" className="text-sm font-medium leading-normal" style={{ color: "#1c110d" }}>
                                Leaderboard
                            </Link>
                        </div>
                        <Link
                            href="/signup"
                            className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-4 text-sm font-bold leading-normal tracking-[0.015em]"
                            style={{ backgroundColor: "#f4eae7", color: "#1c110d" }}
                        >
                            <span className="truncate">Sign Up</span>
                        </Link>
                    </div>
                </header>

                {/* Main Content */}
                <div className="px-4 md:px-40 flex flex-1 justify-center py-5">
                    <div className="layout-content-container flex flex-col w-full max-w-[512px] py-5 flex-1">
                        <h2
                            className="tracking-light text-[28px] font-bold leading-tight px-4 text-center pb-3 pt-5"
                            style={{ color: "#1c110d" }}
                        >
                            Verify Your Account
                        </h2>
                        <p className="text-base font-normal leading-normal pb-1 pt-1 px-4 text-center" style={{ color: "#1c110d" }}>
                            We've sent a 6-digit code to your email
                        </p>
                        {emailFromQuery && (
                            <p className="text-sm font-medium leading-normal pb-3 px-4 text-center" style={{ color: "#9c5f49" }}>
                                {emailFromQuery}
                            </p>
                        )}

                        {error && (
                            <div className="mx-4 mt-2 px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col">
                            {/* OTP Input */}
                            <div className="flex justify-center px-4 py-3" onPaste={handlePaste}>
                                <fieldset className="relative flex gap-4">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => { inputRefs.current[index] = el; }}
                                            className="flex h-14 w-12 text-center appearance-none focus:outline-0 focus:ring-0 border-0 border-b text-base font-normal leading-normal transition-colors"
                                            style={{
                                                borderBottomColor: error ? "#ef4444" : "#e8d5ce",
                                                color: "#1c110d",
                                                backgroundColor: "transparent",
                                            }}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            autoFocus={index === 0}
                                        />
                                    ))}
                                </fieldset>
                            </div>

                            {/* Resend Timer */}
                            <p className="text-sm font-normal leading-normal pb-3 pt-1 px-4 text-center" style={{ color: "#9c5f49" }}>
                                {canResend ? (
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        className="underline hover:no-underline"
                                        style={{ color: "#9c5f49" }}
                                    >
                                        Resend code
                                    </button>
                                ) : (
                                    `Resend in ${formatTime(resendTimer)}`
                                )}
                            </p>

                            {/* Verify Button */}
                            <div className="flex px-4 py-3 justify-center">
                                <button
                                    type="submit"
                                    disabled={isVerifying || otp.join("").length !== 6}
                                    className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-4 text-sm font-bold leading-normal tracking-[0.015em] disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                                    style={{ backgroundColor: "#f68055", color: "#1c110d" }}
                                >
                                    <span className="truncate">{isVerifying ? "Verifying..." : "Verify"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function VerifyEmail() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}
