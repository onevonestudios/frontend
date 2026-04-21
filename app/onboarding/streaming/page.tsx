"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Play, Sparkles, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingStreaming = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "streaming" });
    }, []);
    const [twitchLinked, setTwitchLinked] = useState(false);
    const [youtubeLinked, setYoutubeLinked] = useState(true);

    const handleNext = () => {
        router.push("/onboarding/connection");
    };

    return (
        <div className="min-h-screen bg-muted flex flex-col">
            <div className="relative flex h-full grow flex-col">
                {/* Main Layout Container */}
                <div className="flex flex-1 justify-center py-8 px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col w-full max-w-[640px] flex-1 gap-6">
                        {/* Progress Bar */}
                        <div className="flex flex-col gap-3">
                            <div className="flex gap-6 justify-between items-end">
                                <p className="text-base font-medium leading-normal">Step 2 of 4</p>
                                <p className="text-primary text-sm font-medium leading-normal">Streaming Setup</p>
                            </div>
                            <div className="rounded-full bg-[#d1e6df] h-2 overflow-hidden">
                                <div className="h-full rounded-full bg-primary transition-all duration-500 ease-out" style={{ width: "50%" }}></div>
                            </div>
                        </div>

                        {/* Header Section */}
                        <div className="text-center pt-4 pb-2">
                            <h1 className="tracking-tight text-[32px] sm:text-[40px] font-bold leading-tight pb-3">
                                Link Your Stage
                            </h1>
                            <p className="text-muted-foreground text-base font-normal leading-relaxed px-4 max-w-md mx-auto">
                                Connect your streaming account to verify matches and showcase your skills to the community.
                            </p>
                        </div>

                        {/* Mandatory Warning */}
                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex items-start gap-3">
                            <AlertTriangle className="size-5 text-orange-500 mt-0.5 shrink-0" />
                            <div className="flex flex-col">
                                <p className="text-orange-800 text-sm font-bold">Streaming Requirement</p>
                                <p className="text-orange-700 text-sm">Live streaming is mandatory for all competitive matches to ensure fair play.</p>
                            </div>
                        </div>

                        {/* Integration Cards */}
                        <div className="flex flex-col gap-4">
                            {/* Twitch Card */}
                            <div className="flex items-center gap-4 bg-white px-5 py-4 rounded-lg shadow-sm border border-gray-100 justify-between transition-all hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="bg-[#9146FF] aspect-square rounded-full size-14 flex items-center justify-center text-white shrink-0">
                                        <span className="font-bold text-2xl">Tw</span>
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-lg font-bold leading-normal">Twitch</p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <div className={`size-2 rounded-full ${twitchLinked ? "bg-primary shadow-[0_0_8px_rgba(32,223,159,0.6)]" : "bg-gray-300"}`}></div>
                                            <p className={`text-sm font-medium ${twitchLinked ? "text-primary" : "text-gray-500"}`}>
                                                {twitchLinked ? "Linked" : "Not Linked"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0">
                                    {twitchLinked ? (
                                        <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-white border-2 border-primary/20 text-primary text-sm font-bold transition-colors">
                                            <Check className="size-4 mr-1" />
                                            Linked
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => setTwitchLinked(true)}
                                            className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-gray-100 hover:bg-gray-200 text-sm font-bold transition-colors"
                                        >
                                            Connect
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* YouTube Card */}
                            <div className="flex items-center gap-4 bg-white px-5 py-4 rounded-lg shadow-sm border border-gray-100 justify-between transition-all hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="bg-[#FF0000] aspect-square rounded-full size-14 flex items-center justify-center text-white shrink-0">
                                        <Play className="size-8 fill-current" />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-lg font-bold leading-normal">YouTube</p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <div className={`size-2 rounded-full ${youtubeLinked ? "bg-primary shadow-[0_0_8px_rgba(32,223,159,0.6)]" : "bg-gray-300"}`}></div>
                                            <p className={`text-sm font-medium ${youtubeLinked ? "text-primary" : "text-gray-500"}`}>
                                                {youtubeLinked ? "Linked as @GamerPro" : "Not Linked"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0">
                                    {youtubeLinked ? (
                                        <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-white border-2 border-primary/20 text-primary text-sm font-bold transition-colors">
                                            <Check className="size-4 mr-1" />
                                            Linked
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => setYoutubeLinked(true)}
                                            className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-gray-100 hover:bg-gray-200 text-sm font-bold transition-colors"
                                        >
                                            Connect
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Feature Highlight: Automated Overlays */}
                        <div className="mt-2 rounded-lg bg-gradient-to-br from-[#1a2c26] to-[#0e1b16] p-1 shadow-sm overflow-hidden text-white relative group">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Play className="size-28" />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-6 p-5 relative z-10 items-center">
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Sparkles className="size-4 text-primary" />
                                        <p className="text-primary text-xs font-bold uppercase tracking-wider">Premium Feature Included</p>
                                    </div>
                                    <h3 className="text-xl font-bold">Automated Overlays</h3>
                                    <p className="text-gray-300 text-sm leading-relaxed">
                                        We'll automatically inject real-time scoreboards and match stats into your stream. No OBS configuration required.
                                    </p>
                                </div>
                                {/* Preview Graphic */}
                                <div className="shrink-0 w-full sm:w-40 h-24 rounded bg-gray-800 border border-gray-700 relative overflow-hidden shadow-lg transform rotate-1 transition-transform group-hover:rotate-0">
                                    <div className="absolute top-2 left-2 right-2 h-4 bg-black/60 backdrop-blur rounded-sm flex items-center justify-between px-2">
                                        <div className="w-8 h-1.5 bg-primary/80 rounded-full"></div>
                                        <div className="w-4 h-1.5 bg-white/20 rounded-full"></div>
                                    </div>
                                    <div className="absolute bottom-2 left-2 right-2 h-3 bg-black/40 rounded-sm flex items-center px-2 gap-1">
                                        <div className="w-6 h-1 bg-green-400/60 rounded-full"></div>
                                        <div className="w-4 h-1 bg-white/20 rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Action */}
                        <div className="mt-4 pt-4 flex flex-col items-center justify-center w-full gap-4">
                            <button
                                onClick={handleNext}
                                className="w-full sm:w-auto min-w-[200px] h-14 rounded-full bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-lg font-bold shadow-lg shadow-[#FF6B6B]/30 hover:shadow-[#FF6B6B]/50 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
                            >
                                <span>Next Step</span>
                                <ArrowRight className="size-5" />
                            </button>
                            <a className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
                                I'll set this up later (Unranked Mode Only)
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingStreaming;
