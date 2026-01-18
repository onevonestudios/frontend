"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2 } from "lucide-react";

const SignUp = () => {
    const [agreed, setAgreed] = useState(false);

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 mb-8">
                <div className="bg-primary p-2 rounded shadow-sm">
                    <Gamepad2 className="size-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight font-heading">
                    <span className="text-primary">one</span>V<span className="text-primary">one</span> Play
                </h2>
            </Link>

            {/* Card */}
            <div className="w-full max-w-md bg-card rounded-2xl shadow-xl border border-border p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold font-heading uppercase tracking-tight mb-2">
                        Join the <span className="text-primary">Pro League</span>
                    </h1>
                    <p className="text-muted-foreground">Enter the arena. Prove your worth.</p>
                </div>

                {/* Social Buttons */}
                <div className="space-y-3 mb-6">
                    <button className="w-full flex items-center justify-center gap-3 bg-[#003791] hover:bg-[#002d7a] text-white font-bold py-3 px-4 rounded-lg transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9.5 7.5v9l7-4.5-7-4.5z" />
                        </svg>
                        Continue with PlayStation
                    </button>
                    <button className="w-full flex items-center justify-center gap-3 bg-[#9147FF] hover:bg-[#7c2ff2] text-white font-bold py-3 px-4 rounded-lg transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                        </svg>
                        Continue with Twitch
                    </button>
                    <button className="w-full flex items-center justify-center gap-3 bg-[#FF4747] hover:bg-[#e63e3e] text-white font-bold py-3 px-4 rounded-lg transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="12" r="10" />
                        </svg>
                        Continue with EA
                    </button>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Or with email</span>
                    <div className="flex-1 h-px bg-border" />
                </div>

                {/* Form */}
                <form className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-muted-foreground mb-2 uppercase tracking-wider">
                            Call Sign (Username)
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="ProGamer99"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-muted-foreground mb-2 uppercase tracking-wider">
                            Email Address
                        </label>
                        <input
                            type="email"
                            className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="pro@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-muted-foreground mb-2 uppercase tracking-wider">
                            Password
                        </label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    {/* Terms Checkbox */}
                    <div className="flex items-start gap-3">
                        <input
                            type="checkbox"
                            id="terms"
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                            className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <label htmlFor="terms" className="text-sm text-muted-foreground">
                            I agree to the{" "}
                            <a href="#" className="text-primary hover:underline">Terms of Service</a>
                            {" "}and{" "}
                            <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={!agreed}
                        className="w-full btn-primary py-4 rounded-lg text-lg font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Create Account
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center mt-6 text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/signin" className="text-primary font-bold hover:underline">
                        Sign In
                    </Link>
                </p>
            </div>

            {/* Legal */}
            <p className="mt-6 text-sm text-muted-foreground">
                © 2023 oneVone Play. Pro Edition.
            </p>
        </div>
    );
};

export default SignUp;
