"use client";

import Link from "next/link";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Lock } from "lucide-react";

export function PitchClosed() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-primary/20 selection:text-primary">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
            
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 shadow-[0_0_20px_rgba(var(--primary),0.2)] z-20" />

            <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                <div className="w-full max-w-[500px] space-y-8">
                    {/* Logo */}
                    <div className="text-center space-y-6">
                        <Link href="/" className="inline-block">
                            <Logo size="lg" className="justify-center" />
                        </Link>
                    </div>

                    {/* Card */}
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/10 to-primary/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                        <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10 text-center">
                            {/* Inner Glow effects */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                            <div className="relative z-10 space-y-6 flex flex-col items-center">
                                
                                {/* Creative Football Pitch Graphic */}
                                <div className="relative w-full aspect-[4/3] bg-green-600 rounded-xl overflow-hidden shadow-inner border-4 border-white/20 mb-2 animate-in zoom-in-95 duration-700">
                                    {/* Pitch grass pattern (stripes) */}
                                    <div className="absolute inset-0 flex">
                                        {[...Array(10)].map((_, i) => (
                                            <div key={i} className={`flex-1 ${i % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}`} />
                                        ))}
                                    </div>
                                    
                                    {/* Pitch lines */}
                                    <div className="absolute inset-0 border-2 border-white/40 m-4 rounded-sm" />
                                    {/* Center circle */}
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-2 border-white/40 rounded-full" />
                                    {/* Center spot */}
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/40 rounded-full animate-pulse" />
                                    {/* Center line */}
                                    <div className="absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-0.5 bg-white/40" />
                                    {/* Penalty areas */}
                                    <div className="absolute top-1/2 left-4 -translate-y-1/2 w-16 h-32 border-2 border-white/40 rounded-r-sm border-l-0" />
                                    <div className="absolute top-1/2 right-4 -translate-y-1/2 w-16 h-32 border-2 border-white/40 rounded-l-sm border-r-0" />
                                    {/* Goal areas */}
                                    <div className="absolute top-1/2 left-4 -translate-y-1/2 w-8 h-16 border-2 border-white/40 rounded-r-sm border-l-0" />
                                    <div className="absolute top-1/2 right-4 -translate-y-1/2 w-8 h-16 border-2 border-white/40 rounded-l-sm border-r-0" />
                                    
                                    {/* Animated Ball/Lock */}
                                    <div 
                                        className="absolute z-20 flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.4)] border-2 border-gray-100"
                                        style={{ animation: 'playBall 12s infinite' }}
                                    >
                                        <div className="absolute inset-0 rounded-full opacity-20 bg-[radial-gradient(circle_at_center,transparent_40%,#000_100%)]" />
                                        <Lock className="size-5 text-green-700 relative z-10" />
                                    </div>

                                    <style dangerouslySetInnerHTML={{__html: `
                                        @keyframes playBall {
                                            0% { top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(0deg); animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1); }
                                            15% { top: 20%; left: 15%; transform: translate(-50%, -50%) rotate(-200deg); animation-timing-function: linear; }
                                            20% { top: 20%; left: 15%; transform: translate(-50%, -50%) rotate(-200deg); animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1); }
                                            35% { top: 75%; left: 25%; transform: translate(-50%, -50%) rotate(-400deg); animation-timing-function: linear; }
                                            40% { top: 75%; left: 25%; transform: translate(-50%, -50%) rotate(-400deg); animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1); }
                                            55% { top: 15%; left: 80%; transform: translate(-50%, -50%) rotate(-650deg); animation-timing-function: linear; }
                                            60% { top: 15%; left: 80%; transform: translate(-50%, -50%) rotate(-650deg); animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1); }
                                            75% { top: 80%; left: 85%; transform: translate(-50%, -50%) rotate(-850deg); animation-timing-function: linear; }
                                            80% { top: 80%; left: 85%; transform: translate(-50%, -50%) rotate(-850deg); animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1); }
                                            95% { top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-1080deg); animation-timing-function: linear; }
                                            100% { top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-1080deg); }
                                        }
                                    `}} />
                                </div>
                                
                                <h1 className="text-3xl font-bold text-gray-900 tracking-tight animate-in slide-in-from-bottom-4 fade-in duration-700 delay-150 fill-mode-both">
                                    The Pitch is Closed
                                </h1>
                                
                                <p className="text-gray-500 leading-relaxed max-w-sm mx-auto animate-in slide-in-from-bottom-4 fade-in duration-700 delay-300 fill-mode-both">
                                    We&apos;re currently preparing the field for the next big season. 
                                    Sign-ups and sign-ins are temporarily paused until after the pilot phase.
                                </p>

                                <div className="pt-4 w-full animate-in slide-in-from-bottom-4 fade-in duration-700 delay-500 fill-mode-both">
                                    <Link href="/" className="w-full block">
                                        <Button
                                            className="w-full h-12 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Return to Stadium
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
