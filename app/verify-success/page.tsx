"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ShieldCheck, Trophy, Sparkles } from "lucide-react";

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
        <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden font-display p-4">
            {/* Immersive Background */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/10 via-background to-background pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 w-full max-w-lg">
                <div className="bg-card/40 backdrop-blur-2xl border border-border/50 p-8 sm:p-12 rounded-[3rem] shadow-2xl relative overflow-hidden text-center group">
                    <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    
                    {/* Floating Success Orbs */}
                    <div className="absolute top-10 right-10 size-2 bg-emerald-500 rounded-full animate-ping opacity-50" />
                    <div className="absolute bottom-20 left-10 size-3 bg-emerald-400 rounded-full animate-pulse opacity-30" />
                    
                    {/* Success Icon */}
                    <div className="relative mx-auto size-32 mb-8">
                        <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full animate-pulse" />
                        <div className="relative size-full bg-emerald-500/10 border-2 border-emerald-500/30 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                            <CheckCircle2 className="size-16 text-emerald-500 drop-shadow-md" />
                            <Sparkles className="absolute -top-2 -right-2 size-8 text-emerald-400 animate-bounce" />
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                        <ShieldCheck className="size-3" />
                        Clearance Granted
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-black font-heading tracking-tight text-foreground mb-4">
                        You're Ready <br/> for the Pitch
                    </h1>
                    
                    <p className="text-muted-foreground font-medium text-base sm:text-lg mb-10 max-w-sm mx-auto leading-relaxed">
                        Identity confirmed. Step into the arena, join a league, and start building your legacy.
                    </p>

                    <div className="space-y-4">
                        <Link 
                            href="/dashboard"
                            className="w-full h-16 rounded-2xl bg-primary text-primary-foreground font-black text-sm uppercase tracking-[0.2em] hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 group/btn relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 ease-out" />
                            <Trophy className="size-5 relative z-10" />
                            <span className="relative z-10">Enter HQ</span>
                            <ArrowRight className="size-5 group-hover/btn:translate-x-1 transition-transform relative z-10" />
                        </Link>
                        
                        <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-6">
                            <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Auto-redirecting in {timeLeft}s
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
