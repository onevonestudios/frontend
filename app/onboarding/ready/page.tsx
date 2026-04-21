"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Info, ArrowUp, ArrowDown, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingReady = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "ready" });
    }, []);
    const [selectedLeague, setSelectedLeague] = useState<"rookie" | "competitor">("rookie");

    const handleGotoDashboard = () => {
        router.push("/dashboard");
    };

    return (
        <div className="min-h-screen bg-muted flex flex-col items-center justify-center p-4 relative overflow-x-hidden">
            {/* Background Decoration */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#d1e6df]/50 rounded-full blur-[100px]"></div>
                {/* Pattern Overlay */}
                <div
                    className="absolute inset-0 z-0 opacity-60"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2320df9f' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                    }}
                ></div>
            </div>

            {/* Main Container */}
            <main className="relative z-10 w-full max-w-[1024px] bg-white rounded-xl shadow-2xl border border-border/50 flex flex-col md:flex-row overflow-hidden my-8">
                {/* Sidebar */}
                <aside className="bg-[#f0fdf9] p-6 md:p-8 md:w-[280px] flex flex-col justify-between border-b md:border-b-0 md:border-r border-border/50">
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">1</div>
                            <span className="font-bold text-lg">oneVoneStudios</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            <p className="text-sm font-medium leading-normal">Step 4 of 4</p>
                            <div className="rounded-full bg-[#d1e6df] h-2 w-full overflow-hidden">
                                <div className="h-full rounded-full bg-primary w-full"></div>
                            </div>
                        </div>
                        <div className="mt-8 hidden md:block">
                            <h3 className="font-bold text-xl mb-2">Final Step!</h3>
                            <p className="text-muted-foreground text-sm">You are just one click away from your personalized dashboard.</p>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <div className="p-4 bg-white rounded-lg border border-primary/20">
                            <div className="flex items-center gap-2 text-primary font-bold text-sm mb-1">
                                <CheckCircle className="size-4" />
                                Verified
                            </div>
                            <p className="text-xs text-muted-foreground">Account setup complete.</p>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1 flex flex-col p-6 md:p-10 lg:p-12">
                    {/* Header */}
                    <div className="mb-8">
                        <p className="text-primary text-sm font-bold uppercase tracking-wider mb-2">You're Ready to Play!</p>
                        <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">Choose Your First League</h1>
                        <p className="text-muted-foreground mt-2 text-base">Select your starting tier. You can change your preferences later in settings.</p>
                    </div>

                    {/* League Cards */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
                        {/* Rookie Option */}
                        <label className="relative cursor-pointer group">
                            <input
                                type="radio"
                                name="league"
                                className="peer sr-only"
                                checked={selectedLeague === "rookie"}
                                onChange={() => setSelectedLeague("rookie")}
                            />
                            <div className="h-full flex flex-col gap-4 rounded-xl border-2 border-transparent bg-muted p-6 transition-all peer-checked:border-primary peer-checked:bg-[#e8f3ef] peer-checked:shadow-lg hover:bg-gray-50">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-bold">Rookie</h3>
                                        <p className="text-muted-foreground text-sm font-medium">League 20</p>
                                    </div>
                                </div>
                                <div className="mt-auto">
                                    <span className="text-3xl font-black block mb-1">Free</span>
                                    <span className="text-xs font-bold text-muted-foreground bg-gray-200 px-2 py-1 rounded">Always Free</span>
                                </div>
                                <ul className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-200">
                                    <li className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="size-5 text-primary" />
                                        Risk-free practice
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="size-5 text-primary" />
                                        No stakes
                                    </li>
                                </ul>
                            </div>
                            {/* Radio Visual */}
                            <div className="absolute top-6 right-6 w-6 h-6 rounded-full border-2 border-gray-300 group-has-[:checked]:border-primary group-has-[:checked]:bg-primary flex items-center justify-center pointer-events-none">
                                <div className="w-2.5 h-2.5 rounded-full bg-white opacity-0 group-has-[:checked]:opacity-100 transition-opacity"></div>
                            </div>
                        </label>

                        {/* Competitor Option */}
                        <label className="relative cursor-pointer group">
                            <input
                                type="radio"
                                name="league"
                                className="peer sr-only"
                                checked={selectedLeague === "competitor"}
                                onChange={() => setSelectedLeague("competitor")}
                            />
                            <div className="h-full flex flex-col gap-4 rounded-xl border-2 border-transparent bg-muted p-6 transition-all peer-checked:border-primary peer-checked:bg-[#e8f3ef] peer-checked:shadow-lg hover:bg-gray-50 pt-8">
                                {/* Recommended Badge */}
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow-sm z-10">
                                    Recommended
                                </div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-bold">Competitor</h3>
                                        <p className="text-muted-foreground text-sm font-medium">Pro Tiers (1-19)</p>
                                    </div>
                                </div>
                                <div className="mt-auto">
                                    <span className="text-3xl font-black block mb-1">Competitive</span>
                                    <span className="text-xs font-bold text-muted-foreground bg-gray-200 px-2 py-1 rounded">Entry Fee Required</span>
                                </div>
                                <ul className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-200">
                                    <li className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="size-5 text-primary" />
                                        Prize pools & rankings
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="size-5 text-primary" />
                                        Competitive play
                                    </li>
                                </ul>
                            </div>
                            {/* Radio Visual */}
                            <div className="absolute top-6 right-6 w-6 h-6 rounded-full border-2 border-gray-300 group-has-[:checked]:border-primary group-has-[:checked]:bg-primary flex items-center justify-center pointer-events-none">
                                <div className="w-2.5 h-2.5 rounded-full bg-white opacity-0 group-has-[:checked]:opacity-100 transition-opacity"></div>
                            </div>
                        </label>
                    </div>

                    {/* How It Works */}
                    <div className="bg-muted p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 border border-border">
                        <div className="flex-1">
                            <h4 className="font-bold mb-1 flex items-center gap-2">
                                <Info className="size-5 text-primary" />
                                How It Works
                            </h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Win matches to promote to higher leagues. Lose matches and risk relegation. Finish in the top 8 of your league to claim your share of the prize pool. The higher the league, the bigger the rewards.
                            </p>
                        </div>
                        {/* Visual Infographic */}
                        <div className="flex items-center gap-4 bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                            <div className="flex flex-col items-center gap-1">
                                <ArrowUp className="size-5 text-primary font-bold" />
                                <span className="text-[10px] font-bold uppercase text-primary tracking-wide">Promote</span>
                            </div>
                            <div className="h-8 w-[1px] bg-gray-200"></div>
                            <div className="flex flex-col items-center gap-1">
                                <ArrowDown className="size-5 text-red-400 font-bold" />
                                <span className="text-[10px] font-bold uppercase text-red-400 tracking-wide">Relegate</span>
                            </div>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-auto">
                        <button
                            onClick={handleGotoDashboard}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-bold py-4 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3 group"
                        >
                            Go to Dashboard
                            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                        </button>
                        <p className="text-center text-xs text-muted-foreground mt-4">
                            By entering, you agree to our Terms of Service & Fair Play Policy.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OnboardingReady;
