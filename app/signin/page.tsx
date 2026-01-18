"use client";

import Link from "next/link";
import { Gamepad2 } from "lucide-react";

const SignIn = () => {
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
                        Sign In to <span className="text-primary">Pro</span>
                    </h1>
                    <p className="text-muted-foreground">Welcome back to the arena</p>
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
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Or sign in with email</span>
                    <div className="flex-1 h-px bg-border" />
                </div>

                {/* Form */}
                <form className="space-y-4">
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
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                Password
                            </label>
                            <Link href="/forgot-password" className="text-sm text-primary hover:underline font-medium">
                                Forgot password?
                            </Link>
                        </div>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full btn-primary py-4 rounded-lg text-lg font-bold uppercase tracking-wider"
                    >
                        Sign In
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center mt-6 text-muted-foreground">
                    Don't have an account?{" "}
                    <Link href="/signup" className="text-primary font-bold hover:underline">
                        Create Pro Account
                    </Link>
                </p>
            </div>

            {/* Legal */}
            <div className="flex gap-4 mt-6 text-sm text-muted-foreground">
                <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            </div>
        </div>
    );
};

export default SignIn;
