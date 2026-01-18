"use client";

import Link from "next/link";
import { Gamepad2, Mail, ArrowLeft, Key } from "lucide-react";

const ForgotPassword = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

            {/* Card */}
            <main className="relative z-10 w-full max-w-[480px] bg-card/65 backdrop-blur-xl rounded-2xl shadow-xl border border-border/50 p-8 sm:p-10 flex flex-col items-center">
                {/* Icon */}
                <div className="mb-6 flex flex-col items-center gap-4">
                    <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2 shadow-inner ring-1 ring-primary/20">
                        <Key className="size-8" />
                    </div>

                    {/* Headline */}
                    <div className="text-center">
                        <h1 className="text-foreground tracking-tight text-3xl font-bold leading-tight px-4 pb-2 font-heading">
                            Reset Your Password
                        </h1>
                        <p className="text-muted-foreground text-base font-normal leading-relaxed px-2">
                            Enter the email associated with your account and we'll send you a link to reset your password.
                        </p>
                    </div>
                </div>

                {/* Form */}
                <form className="w-full flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
                    <div className="flex flex-col gap-2">
                        <label className="text-foreground text-sm font-bold leading-normal ml-1" htmlFor="email">
                            Email Address
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="size-5 text-muted-foreground" />
                            </div>
                            <input
                                className="flex w-full min-w-0 resize-none overflow-hidden rounded-xl text-foreground bg-background/60 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 border border-border h-12 pl-11 pr-4 placeholder:text-muted-foreground text-base font-normal leading-normal transition-all duration-200 shadow-sm"
                                id="email"
                                name="email"
                                placeholder="name@example.com"
                                required
                                type="email"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="relative w-full cursor-pointer flex items-center justify-center overflow-hidden rounded-xl h-12 px-5 bg-primary hover:bg-primary/90 text-primary-foreground text-base font-bold leading-normal tracking-wide shadow-lg shadow-primary/25 transition-all duration-200 transform active:scale-[0.98] mt-2 group"
                    >
                        <span className="truncate z-10">Send Reset Link</span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    </button>
                </form>

                {/* Back Link */}
                <div className="mt-8 pt-6 border-t border-border w-full flex justify-center">
                    <Link
                        href="/signin"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors group"
                    >
                        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                        Back to Sign In
                    </Link>
                </div>
            </main>

            {/* Copyright */}
            <div className="absolute bottom-4 text-center w-full pointer-events-none">
                <p className="text-xs font-medium text-muted-foreground/50">
                    © oneVone Play 2024
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
