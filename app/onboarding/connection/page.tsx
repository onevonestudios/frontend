"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle, Wifi, Upload, ArrowRight, ArrowLeft } from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingConnection = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "connection" });
    }, []);

    const handleContinue = () => {
        router.push("/onboarding/ready");
    };

    const handleBack = () => {
        router.push("/onboarding/streaming");
    };

    return (
        <div className="min-h-screen bg-muted flex flex-col">
            {/* Top Navigation */}
            <header className="w-full border-b border-[#e8f3ef] bg-white/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="size-8 text-primary">
                            <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor"></path>
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight">oneVoneStudios</h2>
                    </Link>
                    <div className="flex items-center gap-6">
                        <button className="text-sm font-medium text-gray-500 hover:text-primary transition-colors">Help & Support</button>
                        <div className="size-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 border-2 border-white shadow-sm"></div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
                <div className="w-full max-w-2xl bg-white rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
                    {/* Progress Header */}
                    <div className="px-8 pt-8 pb-4">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Step 3 of 4</span>
                            <span className="text-sm font-bold text-primary">75%</span>
                        </div>
                        <div className="h-2 w-full bg-[#d1e6df] rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-3/4 rounded-full shadow-[0_0_10px_rgba(32,223,159,0.5)]"></div>
                        </div>
                    </div>

                    {/* Content Body */}
                    <div className="px-8 py-6 flex flex-col gap-8">
                        {/* Text Header */}
                        <div className="text-center space-y-2">
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Connection Check</h1>
                            <p className="text-muted-foreground text-lg max-w-md mx-auto">
                                Let's ensure your network is ready for ranked matches.
                            </p>
                        </div>

                        {/* Hero: Success State */}
                        <div className="flex flex-col items-center justify-center py-6">
                            <div className="relative group cursor-default">
                                {/* Outer Glow */}
                                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl transform scale-125 animate-pulse"></div>
                                {/* Main Circle Badge */}
                                <div className="relative size-48 rounded-full bg-muted border-4 border-primary flex flex-col items-center justify-center gap-2 shadow-2xl z-10">
                                    <CheckCircle className="size-12 text-primary" />
                                    <div className="text-center">
                                        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-0.5">Status</p>
                                        <p className="text-lg font-bold text-primary leading-tight">Certified for<br />Pro Play</p>
                                    </div>
                                </div>
                                {/* Orbiting Dot */}
                                <div className="absolute top-0 right-0 size-4 bg-primary rounded-full border-2 border-white shadow-lg z-20"></div>
                            </div>
                            <button className="mt-6 text-sm text-gray-400 hover:text-primary underline decoration-primary/30 underline-offset-4 transition-colors">
                                Run test again
                            </button>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Ping Stat */}
                            <div className="flex items-center gap-4 p-5 rounded-xl border border-primary/30 bg-primary/5 relative overflow-hidden group">
                                <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Wifi className="size-16 text-primary" />
                                </div>
                                <div className="size-12 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm text-primary">
                                    <Wifi className="size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Ping (Latency)</p>
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-2xl font-bold">24ms</p>
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">GOOD</span>
                                    </div>
                                </div>
                            </div>

                            {/* Upload Stat */}
                            <div className="flex items-center gap-4 p-5 rounded-xl border border-primary/30 bg-primary/5 relative overflow-hidden group">
                                <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Upload className="size-16 text-primary" />
                                </div>
                                <div className="size-12 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm text-primary">
                                    <Upload className="size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Upload Speed</p>
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-2xl font-bold">12 Mbps</p>
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">GOOD</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <button
                            onClick={handleBack}
                            className="text-gray-500 font-medium hover:text-foreground transition-colors px-4 py-2 flex items-center gap-2"
                        >
                            <ArrowLeft className="size-4" />
                            Back
                        </button>
                        <div className="flex items-center gap-4 w-full sm:w-auto">
                            <a className="hidden sm:block text-xs font-medium text-gray-400 hover:text-gray-600 cursor-pointer">Why do I need this?</a>
                            <button
                                onClick={handleContinue}
                                className="flex-1 sm:flex-none h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground text-base font-bold rounded-full shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all transform active:scale-95"
                            >
                                <span>Continue</span>
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                        <a className="sm:hidden text-xs font-medium text-gray-400 mt-2 cursor-pointer">Why do I need this?</a>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OnboardingConnection;
