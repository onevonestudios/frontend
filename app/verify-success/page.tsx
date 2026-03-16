"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ShieldCheck, Trophy, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function VerifySuccessPage() {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(5);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    router.push("/dashboard");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [router]);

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
                    </div>

                    {/* Card */}
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-b from-emerald-500/10 to-emerald-500/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                        <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10 text-center">
                            {/* Inner Glow effects */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/5 blur-[60px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-500/5 blur-[60px] rounded-full pointer-events-none" />

                            <div className="relative z-10">
                                {/* Success Icon */}
                                <div className="relative mx-auto size-24 mb-6">
                                    <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full animate-pulse" />
                                    <div className="relative size-full bg-white border border-emerald-100 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.1)]">
                                        <CheckCircle2 className="size-12 text-emerald-500" />
                                        <Sparkles className="absolute -top-1 -right-1 size-6 text-emerald-400 animate-bounce" />
                                    </div>
                                </div>

                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-bold uppercase tracking-widest mb-4">
                                    <ShieldCheck className="size-3" />
                                    Clearance Granted
                                </div>

                                <h1 className="text-3xl font-black font-heading tracking-tight text-gray-900 mb-3">
                                    You're Ready <br/> for the Pitch
                                </h1>
                                
                                <p className="text-gray-500 font-medium text-sm mb-8 leading-relaxed">
                                    Identity confirmed. Step into the arena, join a league, and start building your legacy.
                                </p>

                                <div className="space-y-6">
                                    <Button
                                        asChild
                                        className="w-full h-12 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] group"
                                    >
                                        <Link href="/dashboard">
                                            <Trophy className="size-4 mr-2" />
                                            Enter HQ
                                            <ArrowRight className="size-4 ml-2 opacity-50 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </Button>
                                    
                                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                        <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Auto-redirecting in {timeLeft}s
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
