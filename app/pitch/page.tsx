"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand";
import {
    ChevronLeft,
    ChevronRight,
    Maximize,
    Gamepad2,
    Shield,
    Zap,
    Globe,
    Target,
    BarChart3,
    Users,
    Trophy,
    ArrowRight,
    TrendingUp,
    Rocket,
    Wallet,
    CheckCircle2,
    DollarSign,
    Layers,
    Clock,
    Video,
    Calendar,
    ArrowUpRight
} from "lucide-react";

// --- Components ---

const Slide = ({ children, isActive, direction }: { children: React.ReactNode, isActive: boolean, direction: number }) => {
    if (!isActive) return null;

    return (
        <div className={`absolute inset-0 w-full h-full overflow-y-auto overflow-x-hidden pt-[calc(4.5rem+env(safe-area-inset-top,0px))] pb-28 sm:pb-32 md:pt-28 md:pb-32 px-4 sm:px-6 md:px-12 lg:px-20 transition-all duration-700 ease-out ${direction > 0 ? 'animate-in fade-in slide-in-from-right-20' : 'animate-in fade-in slide-in-from-left-20'
            }`}>
            <div className="min-h-full flex flex-col items-center justify-center w-full max-w-full py-4 sm:py-6 md:py-0">
                {children}
            </div>
        </div>
    );
};

const PitchDeck = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [direction, setDirection] = useState(0);

    const totalSlides = 13;

    const nextSlide = () => {
        if (currentSlide < totalSlides - 1) {
            setDirection(1);
            setCurrentSlide(prev => prev + 1);
        }
    };

    const prevSlide = () => {
        if (currentSlide > 0) {
            setDirection(-1);
            setCurrentSlide(prev => prev - 1);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") nextSlide();
            if (e.key === "ArrowLeft" || e.key === "Backspace") prevSlide();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [currentSlide]);

    return (
        <div className="fixed inset-0 bg-[#0a0c10] text-white font-sans overflow-hidden overflow-x-hidden selection:bg-primary selection:text-white">
            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[100px] rounded-full" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
            </div>

            {/* Header / Nav */}
            <div className="absolute top-0 left-0 w-full z-50 flex justify-between items-center gap-2 sm:gap-4 px-4 pt-[max(0.5rem,env(safe-area-inset-top,0px))] pb-2 sm:px-6 sm:py-4 md:p-8">
                <Link href="/" className="shrink-0 min-w-0 opacity-95 hover:opacity-100 transition-opacity md:hidden">
                    <Logo size="sm" />
                </Link>
                <Link href="/" className="shrink-0 min-w-0 opacity-95 hover:opacity-100 transition-opacity hidden md:block">
                    <Logo size="md" />
                </Link>
                <div className="flex items-center gap-2 sm:gap-4 md:gap-6 min-w-0">
                    <div className="hidden md:flex gap-1 flex-wrap justify-end max-w-[min(100%,42rem)]">
                        {Array.from({ length: totalSlides }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 transition-all duration-300 rounded-full ${i === currentSlide ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`}
                            />
                        ))}
                    </div>
                    <button type="button" className="p-2 hover:bg-white/10 rounded-full transition-colors shrink-0 touch-manipulation" aria-label="Presentation view">
                        <Maximize className="size-4 sm:size-5 text-white/60" />
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <main className="relative w-full h-full">
                {/* Slide 1: Title / Cover */}
                <Slide isActive={currentSlide === 0} direction={direction}>
                    <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
                        {/* <div className="absolute inset-0 -z-10 rounded-[64px] overflow-hidden opacity-20 blur-sm">
                            <img src="/images/pitch/stadium_background.png" alt="Stadium" className="w-full h-full object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
                        </div> */}
                        <div className="max-w-5xl text-center space-y-4 sm:space-y-6 md:space-y-8 backdrop-ignore px-1">
                            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] border border-primary/20 mb-2 sm:mb-4 animate-in fade-in zoom-in duration-1000">
                                Launching 2026
                            </div>
                            <p className="text-xl sm:text-6xl md:text-8xl font-black tracking-tighter font-heading leading-[0.95] sm:leading-none">
                                oneVone<span className="text-primary">Studios</span>
                            </p>
                            <p className="text-base sm:text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white/90 px-1">
                            The next generation of competitive rewards for EA Sport FC tournaments
                            </p>
                            <p className="text-xs sm:text-lg md:text-xl text-slate-400 font-medium max-w-3xl mx-auto font-display leading-relaxed px-2">
                                Tiered Leagues · Cash Prizes · Sponsor-Backed Events for EA SPORTS FC
                            </p>
                            <p className="text-sm sm:text-xl md:text-2xl font-bold text-primary italic font-heading mt-2 sm:mt-4 px-2">
                                &quot;The Premier League of Online FC&quot;
                            </p>
                            <div className="pt-4 sm:pt-8">
                                <button type="button" onClick={nextSlide} className="group flex items-center gap-2 sm:gap-3 mx-auto bg-white text-black px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-primary hover:text-white transition-all transform active:scale-95 touch-manipulation w-full max-w-xs sm:w-auto justify-center">
                                    Begin Presentation
                                    <ChevronRight className="size-4 sm:size-5 group-hover:translate-x-1 transition-transform shrink-0" />
                                </button>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 2: The Problem */}
                <Slide isActive={currentSlide === 1} direction={direction}>
                    <div className="max-w-6xl w-full mx-auto space-y-8 md:space-y-12">
                        <div className="text-center space-y-4 sm:space-y-6 px-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                The <span className="text-red-500 italic">Problem</span>
                            </h2>
                            <p className="text-sm sm:text-xl md:text-2xl lg:text-3xl text-slate-300 font-medium leading-relaxed max-w-4xl mx-auto">
                                Competitive FC gaming is massive but <span className="text-white font-bold">fragmented</span> and <span className="text-white font-bold">unprofessional</span>.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                                    <Globe className="size-8" />
                                </div>
                                <h3 className="text-base sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">Fragmented Tournaments</h3>
                                <p className="text-slate-400 font-medium text-xs sm:text-lg">Discord servers and random sites.</p>
                            </div>
                            
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                                    <Layers className="size-8" />
                                </div>
                                <h3 className="text-base sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">No Structured Leagues</h3>
                                <p className="text-slate-400 font-medium text-xs sm:text-lg">Lack of consistent progression or seasonal formats.</p>
                            </div>
                            
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                                    <DollarSign className="size-8" />
                                </div>
                                <h3 className="text-base sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">Zero Monetization</h3>
                                <p className="text-slate-400 font-medium text-xs sm:text-lg">Streamers and players struggle to monetize skill.</p>
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/30 bg-primary/10 px-4 sm:px-8 py-6 sm:py-10 text-center mt-6 sm:mt-8">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 animate-pulse" />
                            <p className="relative z-10 text-sm sm:text-xl md:text-2xl lg:text-3xl font-black text-white uppercase tracking-tight leading-snug">
                                Millions of gamers want <span className="text-primary">structured</span>, <span className="text-primary">fair</span>, and <span className="text-primary">rewarding</span> competition.
                            </p>
                        </div>
                    </div>
                </Slide>

                {/* Slide 3: The Solution */}
                <Slide isActive={currentSlide === 2} direction={direction}>
                    <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-center">
                        <div className="flex-1 space-y-6 sm:space-y-8 w-full min-w-0">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                The <span className="text-primary italic">Solution</span>
                            </h2>
                            <p className="text-sm sm:text-lg md:text-xl text-slate-300 font-medium leading-relaxed">
                            oneVoneStudios is a web-based competitive platform for EA Sports FC, built with full cross-play support and a 20-tier league system modeled after real-world football structures.
                            </p>
                            <ul className="space-y-3 sm:space-y-5">
                                {[
                                    { icon: Calendar, title: "Structured, seasonal leagues with promotion and relegation" },
                                    { icon: ArrowUpRight, title: "Promotion battles and relegation survival mechanics" },
                                    { icon: Wallet, title: "Paid-entry competitions with cash prizes (50% platform rake)" },
                                    { icon: Shield, title: "Built-in verification & anti-cheat layers" },
                                    { icon: Trophy, title: "A fully sponsor-backed Elite Champions League" },
                                    { icon: Video, title: "Mandatory live match streaming via Twitch and YouTube" }
                                ].map((item, i) => (
                                    <li key={i} className="flex gap-3 sm:gap-4 items-start group">
                                        <div className="size-9 sm:size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-black transition-colors">
                                            <item.icon className="size-4 sm:size-5" />
                                        </div>
                                        <p className="text-xs sm:text-base md:text-lg font-heading tracking-tight text-slate-200 leading-snug">{item.title}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex-1 w-full flex justify-center lg:justify-end shrink-0">
                            <div className="w-full max-w-[min(100%,20rem)] sm:max-w-md flex flex-col gap-1.5 sm:gap-2 relative mx-auto lg:mx-0">
                                {/* Decorative elements */}
                                <div className="absolute -inset-10 bg-primary/5 blur-3xl rounded-full -z-10" />
                                <div className="absolute -right-4 -top-4 size-24 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 -z-10" />
                                
                                {/* Pyramid */}
                                <div className="bg-primary text-black p-3 sm:p-5 rounded-t-2xl sm:rounded-t-3xl text-center font-black uppercase text-sm sm:text-xl shadow-[0_0_30px_rgba(var(--primary),0.3)] transform hover:-translate-y-1 transition-transform cursor-default">
                                    League 1 (Elite)
                                </div>
                                <div className="bg-primary/90 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-lg mx-1.5 sm:mx-2 transform hover:-translate-y-1 transition-transform cursor-default">
                                    League 2
                                </div>
                                <div className="bg-primary/70 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-base mx-2 sm:mx-4 transform hover:-translate-y-1 transition-transform cursor-default">
                                    League 3
                                </div>
                                <div className="bg-white/20 text-white p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-3 sm:mx-6">
                                    ...
                                </div>
                                <div className="bg-white/10 text-white p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-4 sm:mx-8">
                                    League 19
                                </div>
                                <div className="bg-white/5 text-white p-4 sm:p-5 rounded-b-2xl sm:rounded-b-3xl text-center font-medium uppercase border border-white/10 mx-5 sm:mx-10 text-xs sm:text-sm text-slate-400">
                                    League 20 (Free Entry)
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 4: How It Works */}
                <Slide isActive={currentSlide === 3} direction={direction}>
                    <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-14 items-stretch lg:items-center">
                        <div className="flex-1 min-w-0 space-y-6 sm:space-y-8 w-full lg:max-w-2xl order-2 lg:order-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                How It <span className="text-primary italic">Works</span>
                            </h2>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                                {[
                                    {
                                        step: "01",
                                        icon: Users,
                                        title: "Sign Up & Join",
                                        desc: "Start free in League 20 or enter paid tiers (League 1: $150 → League 19: $20)."
                                    },
                                    {
                                        step: "02",
                                        icon: Gamepad2,
                                        title: "Play Your Season",
                                        desc: "20 players, 19 matches. Automated scheduling & EA cross-play result tracking."
                                    },
                                    {
                                        step: "03",
                                        icon: Video,
                                        title: "Stream & Verify",
                                        desc: "Mandatory live-streaming. EA verification + VOD reviews ensure 100% integrity."
                                    },
                                    {
                                        step: "04",
                                        icon: Trophy,
                                        title: "Earn & Progress",
                                        desc: "Top 3 promote, bottom 3 drop. Win cash prizes and qualify for the $5K+ Champions League."
                                    }
                                ].map((item, i) => (
                                    <div key={i} className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-10 font-black text-4xl sm:text-6xl font-heading group-hover:opacity-20 group-hover:text-primary transition-all">
                                            {item.step}
                                        </div>
                                        <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                                            <item.icon className="size-5 sm:size-6" />
                                        </div>
                                        <h4 className="text-sm sm:text-xl font-bold font-heading uppercase tracking-tight text-white mb-1 sm:mb-2">{item.title}</h4>
                                        <p className="text-[11px] sm:text-sm text-slate-400 font-medium leading-relaxed relative z-10">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div className="w-full flex justify-center lg:justify-end lg:flex-1 lg:min-w-0 order-1 lg:order-2">
                            <div className="relative w-full max-w-md sm:max-w-xl lg:max-w-2xl rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(var(--primary),0.15)] group">
                                <img src="/images/home.png" alt="Dashboard Mockup" className="w-full h-auto object-cover object-top transform group-hover:scale-[1.02] transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/40 to-transparent opacity-90" />
                                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8">
                                    <div className="px-3 sm:px-4 py-1 sm:py-1.5 bg-primary text-black text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-full inline-block mb-2 sm:mb-3">Live Dashboard</div>
                                    <p className="text-xs sm:text-lg md:text-xl font-bold text-white leading-tight">Automated League Tables & Match Scheduling</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 5: Market Opportunity */}
                <Slide isActive={currentSlide === 4} direction={direction}>
                    <div className="max-w-6xl w-full space-y-8 md:space-y-16">
                        <div className="text-center space-y-4 px-1">
                            <h2 className="text-2xl sm:text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading">
                                Market <span className="text-primary italic">Opportunity</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                            <div className="space-y-6 md:space-y-8">
                                <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10">
                                    <h3 className="text-xl sm:text-3xl md:text-4xl font-black text-primary mb-2">~$9.9B+</h3>
                                    <p className="text-sm sm:text-lg md:text-xl font-bold uppercase">Global eSports Market (2026)</p>
                                    <p className="text-slate-400 mt-2 text-xs sm:text-base">Growing rapidly with 16-21% CAGR across reports.</p>
                                </div>
                                <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10">
                                    <h3 className="text-xl sm:text-3xl md:text-4xl font-black text-primary mb-2">Tens of Millions</h3>
                                    <p className="text-sm sm:text-lg md:text-xl font-bold uppercase">Active FC Players Worldwide</p>
                                    <p className="text-slate-400 mt-2 text-xs sm:text-base">Strong concurrent peaks on Steam/PC/console. Football simulation remains one of the most consistent and engaged genres.</p>
                                </div>
                            </div>
                            <div className="space-y-6 md:space-y-8 flex flex-col justify-center">
                                <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-primary/10 border border-primary/20">
                                    <h3 className="text-lg sm:text-2xl font-black uppercase text-white mb-3 sm:mb-4">The Gap</h3>
                                    <p className="text-xs sm:text-base md:text-lg text-slate-300">No dedicated, trusted league platform with built-in streaming monetization and integrity tools.</p>
                                </div>
                                <div className="flex justify-center items-center py-4">
                                    <ArrowRight className="size-12 text-primary rotate-90 md:rotate-0" />
                                </div>
                                <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-primary text-black">
                                    <h3 className="text-lg sm:text-2xl font-black uppercase mb-3 sm:mb-4">The Opportunity</h3>
                                    <p className="text-xs sm:text-base md:text-lg font-bold">Capture semi-pro and aspiring competitive players + creators in a high-engagement niche.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 6: Business Model & Revenue Streams */}
                <Slide isActive={currentSlide === 5} direction={direction}>
                    <div className="max-w-7xl flex flex-col md:flex-row gap-8 md:gap-12 w-full min-w-0">
                        <div className="flex-1 space-y-8 md:space-y-12 min-w-0">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                Business <span className="text-primary italic">Model</span>
                            </h2>
                            <div className="space-y-6">
                                <div className="p-4 sm:p-6 rounded-2xl bg-primary/10 border border-primary/30">
                                    <h4 className="text-lg sm:text-xl font-bold font-heading uppercase text-primary mb-2">Primary Revenue</h4>
                                    <p className="text-base sm:text-lg font-bold">50% rake on entry fees</p>
                                    <p className="text-sm text-slate-400">(League 1: $100 → League 19: $10)</p>
                                </div>
                                <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4">
                                    <h4 className="text-lg sm:text-xl font-bold font-heading uppercase mb-2">Secondary Revenue</h4>
                                    <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
                                        <li className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-white/10 pb-2">
                                            <span className="font-medium pr-2">Streaming Rev Share</span>
                                            <span className="font-bold text-primary shrink-0">20-30%</span>
                                        </li>
                                        <li className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-white/10 pb-2">
                                            <span className="font-medium pr-2">Premium Subscriptions</span>
                                            <span className="font-bold text-primary shrink-0">$9.99/mo</span>
                                        </li>
                                        <li className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-white/10 pb-2">
                                            <span className="font-medium pr-2">In-app Ads & Merch</span>
                                            <span className="font-bold text-primary shrink-0">Variable</span>
                                        </li>
                                        <li className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-white/10 pb-2">
                                            <span className="font-medium pr-2">Anonymized Data Sales</span>
                                            <span className="font-bold text-primary shrink-0">Variable</span>
                                        </li>
                                        <li className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                                            <span className="font-medium pr-2">Champions League Sponsorships</span>
                                            <span className="font-bold text-primary shrink-0 text-right">100% Prize Funding</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[48px] md:rounded-[64px] bg-white text-black space-y-6 sm:space-y-8 flex flex-col justify-center min-w-0">
                            <TrendingUp className="size-12 sm:size-16 text-primary" />
                            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase font-heading leading-tight">Projections</h3>
                            <div className="text-center p-5 sm:p-8 bg-black/5 rounded-2xl sm:rounded-3xl">
                                <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-black/60 mb-2">Year 1 Revenue</p>
                                <p className="text-2xl sm:text-5xl md:text-6xl font-black text-primary">~$200K+</p>
                                <p className="text-xs sm:text-sm font-bold text-black/60 mt-4">Scaling with user growth</p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm font-bold bg-black text-white p-3 sm:p-4 rounded-2xl text-center">
                                <span>Free League 20</span>
                                <ArrowRight className="size-4 text-primary hidden sm:block" />
                                <span className="sm:hidden">→</span>
                                <span>Acquisition</span>
                                <ArrowRight className="size-4 text-primary hidden sm:block" />
                                <span className="sm:hidden">→</span>
                                <span>Ad Revenue</span>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 7: Traction & Go-to-Market */}
                <Slide isActive={currentSlide === 6} direction={direction}>
                    <div className="max-w-7xl w-full min-w-0">
                        <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading text-center mb-8 md:mb-16 px-1">
                            Go-to-Market <span className="text-primary italic">Strategy</span>
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-8 md:mb-12">
                            <div className="space-y-6">
                                <h3 className="text-lg sm:text-2xl font-bold font-heading uppercase border-b border-white/10 pb-3 sm:pb-4">Launch Plan</h3>
                                <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base">
                                    <li className="flex gap-3"><CheckCircle2 className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>Start with Leagues 11-20 (up to 200 players)</span></li>
                                    <li className="flex gap-3"><CheckCircle2 className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>Expand to full 20 tiers</span></li>
                                    <li className="flex gap-3"><CheckCircle2 className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>3 seasons per year (2-3 months each)</span></li>
                                </ul>
                            </div>
                            <div className="space-y-6">
                                <h3 className="text-lg sm:text-2xl font-bold font-heading uppercase border-b border-white/10 pb-3 sm:pb-4">Acquisition</h3>
                                <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base">
                                    <li className="flex gap-3"><Target className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>Free League 20 + 20% conversion target to paid</span></li>
                                    <li className="flex gap-3"><Target className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>Creator partnerships & social campaigns</span></li>
                                    <li className="flex gap-3"><Target className="size-5 sm:size-6 text-primary shrink-0 mt-0.5" /> <span>Referral programs</span></li>
                                </ul>
                            </div>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row justify-around items-center gap-6 md:gap-8 text-center">
                            <div>
                                <p className="text-2xl sm:text-4xl font-black text-white mb-2">200</p>
                                <p className="text-xs sm:text-sm font-bold uppercase text-primary leading-tight">Active Players (First 3 Months)</p>
                            </div>
                            <ArrowRight className="size-8 text-white/20 hidden md:block" />
                            <div>
                                <p className="text-2xl sm:text-4xl font-black text-white mb-2">400+</p>
                                <p className="text-xs sm:text-sm font-bold uppercase text-primary">By End of Year 1</p>
                            </div>
                            <ArrowRight className="size-8 text-white/20 hidden md:block" />
                            <div>
                                <p className="text-2xl sm:text-4xl font-black text-white mb-2">70%</p>
                                <p className="text-xs sm:text-sm font-bold uppercase text-primary leading-tight">Season-over-Season Retention</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 8: Product Highlights */}
                <Slide isActive={currentSlide === 7} direction={direction}>
                    <div className="max-w-7xl w-full space-y-8 md:space-y-16 min-w-0">
                        <div className="text-center px-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                Product <span className="text-primary italic">Highlights</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4">
                                <Layers className="size-10 text-primary" />
                                <h3 className="text-base sm:text-xl font-bold font-heading uppercase">League Structure</h3>
                                <p className="text-slate-400 font-medium text-xs sm:text-base">20 players/league, full round-robin (38 matches), auto promotion/relegation.</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4">
                                <Gamepad2 className="size-10 text-primary" />
                                <h3 className="text-lg sm:text-xl font-bold font-heading uppercase">Match Execution</h3>
                                <p className="text-slate-400 font-medium text-sm sm:text-base">EA cross-play pairing + automated verification.</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4">
                                <Video className="size-10 text-primary" />
                                <h3 className="text-lg sm:text-xl font-bold font-heading uppercase">Streaming</h3>
                                <p className="text-slate-400 font-medium text-sm sm:text-base">Required + automated overlays, dual-stream support.</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4">
                                <Users className="size-10 text-primary" />
                                <h3 className="text-lg sm:text-xl font-bold font-heading uppercase">User Experience</h3>
                                <p className="text-slate-400 font-medium text-sm sm:text-base">Custom profiles, leaderboards, notifications, moderated community.</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 space-y-3 sm:space-y-4 lg:col-span-2">
                                <Shield className="size-10 text-primary" />
                                <h3 className="text-lg sm:text-xl font-bold font-heading uppercase">Integrity</h3>
                                <p className="text-slate-400 font-medium text-sm sm:text-base">Disputes resolved &lt;48h with VODs/EA logs.</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 9: Target Audience & Personas */}
                <Slide isActive={currentSlide === 8} direction={direction}>
                    <div className="max-w-7xl w-full space-y-8 md:space-y-12 min-w-0">
                        <div className="text-center px-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                Target <span className="text-primary italic">Audience</span>
                            </h2>
                        </div>
                        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center text-center">
                            <div className="bg-primary/20 text-primary px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm">Primary: Competitive FC players 18+</div>
                            <div className="bg-white/10 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm">Secondary: Streamers/Creators</div>
                            <div className="bg-white/5 text-slate-400 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm">Tertiary: Casual players</div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 pt-4 md:pt-8">
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-3 sm:space-y-4">
                                <div className="size-20 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 mb-2">
                                    <Trophy className="size-10" />
                                </div>
                                <h3 className="text-xl font-bold font-heading uppercase">Alex</h3>
                                <p className="text-sm font-bold text-primary uppercase tracking-widest">Competitive Pro</p>
                                <p className="text-slate-400 italic">"I want fair play and guaranteed payouts when I win."</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-3 sm:space-y-4">
                                <div className="size-20 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-500 mb-2">
                                    <Video className="size-10" />
                                </div>
                                <h3 className="text-xl font-bold font-heading uppercase">Jordan</h3>
                                <p className="text-sm font-bold text-primary uppercase tracking-widest">Aspiring Streamer</p>
                                <p className="text-slate-400 italic">"I need automated tools to monetize my audience easily."</p>
                            </div>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-3 sm:space-y-4">
                                <div className="size-20 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 mb-2">
                                    <Gamepad2 className="size-10" />
                                </div>
                                <h3 className="text-xl font-bold font-heading uppercase">Sam</h3>
                                <p className="text-sm font-bold text-primary uppercase tracking-widest">Newbie</p>
                                <p className="text-slate-400 italic">"I want a fun, safe onboarding experience to try competing."</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 10: Competitive Landscape */}
                <Slide isActive={currentSlide === 9} direction={direction}>
                    <div className="max-w-7xl flex flex-col md:flex-row gap-8 md:gap-12 items-center min-w-0">
                        <div className="flex-1 space-y-6 md:space-y-8 w-full min-w-0 order-2 md:order-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                Competitive <span className="text-primary italic">Edge</span>
                            </h2>
                            <p className="text-base sm:text-lg md:text-xl text-slate-300 font-medium">
                                General platforms (ESL, FACEIT) lack FC-specific depth. EA modes focus on gameplay, not leagues/monetization.
                            </p>
                            <div className="space-y-3 sm:space-y-4 pt-2 md:pt-4">
                                <h3 className="text-xl sm:text-2xl font-bold font-heading uppercase text-primary">Our Differentiation</h3>
                                <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base">
                                    <li className="flex gap-3 items-start"><CheckCircle2 className="size-5 sm:size-6 text-white shrink-0 mt-0.5" /> <span className="leading-snug">FC-focused tiered system with promotion/relegation</span></li>
                                    <li className="flex gap-3 items-start"><CheckCircle2 className="size-5 sm:size-6 text-white shrink-0 mt-0.5" /> <span className="leading-snug">Mandatory streaming + revenue sharing</span></li>
                                    <li className="flex gap-3 items-start"><CheckCircle2 className="size-5 sm:size-6 text-white shrink-0 mt-0.5" /> <span className="leading-snug">EA-integrated anti-cheat and verification</span></li>
                                    <li className="flex gap-3 items-start"><CheckCircle2 className="size-5 sm:size-6 text-white shrink-0 mt-0.5" /> <span className="leading-snug">Sponsor-backed elite events</span></li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex-1 w-full min-h-[220px] sm:min-h-[280px] md:aspect-square md:max-h-[500px] relative border-l-2 border-b-2 border-white/20 p-3 sm:p-4 overflow-hidden order-1 md:order-2">
                            <div className="hidden md:block absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-sm font-bold uppercase tracking-widest text-white/60">FC-Specific Depth</div>
                            <div className="hidden md:block absolute bottom-[-40px] left-1/2 -translate-x-1/2 text-sm font-bold uppercase tracking-widest text-white/60">Monetization Depth</div>
                            <p className="md:hidden text-center text-[10px] font-bold uppercase tracking-wider text-white/50 mb-2">FC-specific ↑ · Monetization →</p>
                            
                            <div className="absolute bottom-6 left-4 sm:bottom-10 sm:left-10 p-2 sm:p-4 bg-white/10 rounded-lg sm:rounded-xl text-center max-w-[42%]">
                                <span className="font-bold text-xs sm:text-base">EA Modes</span>
                            </div>
                            <div className="absolute top-1/2 right-4 sm:right-10 -translate-y-1/2 p-2 sm:p-4 bg-white/10 rounded-lg sm:rounded-xl text-center max-w-[42%]">
                                <span className="font-bold text-xs sm:text-base">ESL / FACEIT</span>
                            </div>
                            <div className="absolute top-4 right-4 sm:top-10 sm:right-10 p-3 sm:p-6 bg-primary text-black rounded-xl sm:rounded-2xl text-center shadow-2xl shadow-primary/20 animate-pulse">
                                <span className="font-black text-sm sm:text-xl">onevone</span>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 11: Financial Projections & Ask */}
                <Slide isActive={currentSlide === 10} direction={direction}>
                    <div className="max-w-7xl flex flex-col md:flex-row gap-8 md:gap-12 min-w-0">
                        <div className="flex-1 space-y-6 md:space-y-8 min-w-0">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                The <span className="text-primary italic">Ask</span>
                            </h2>
                            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-primary text-black space-y-3 sm:space-y-4">
                                <h3 className="text-xl sm:text-3xl font-black uppercase">Investment Need</h3>
                                <p className="text-2xl sm:text-4xl md:text-5xl font-black break-words">$500K - $750K</p>
                                <p className="text-sm sm:text-base md:text-lg font-bold">For MVP development, marketing, partnerships, and compliance (4-6 month build).</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <p className="text-2xl sm:text-3xl font-black text-white mb-1">40%</p>
                                    <p className="text-xs sm:text-sm font-bold uppercase text-slate-400">Development</p>
                                </div>
                                <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <p className="text-2xl sm:text-3xl font-black text-white mb-1">20%</p>
                                    <p className="text-xs sm:text-sm font-bold uppercase text-slate-400">Marketing</p>
                                </div>
                                <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10 col-span-2">
                                    <p className="text-xl sm:text-3xl font-black text-white mb-1">40%</p>
                                    <p className="text-xs sm:text-sm font-bold uppercase text-slate-400 leading-snug">Operations, Legal, Partnerships & Prize Pool Buffer</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 space-y-6 md:space-y-8 min-w-0">
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-heading uppercase">Financial Projections</h3>
                            <div className="space-y-6">
                                <div className="border-l-4 border-primary pl-6 py-2">
                                    <h4 className="text-lg sm:text-xl font-bold uppercase mb-1">Year 1</h4>
                                    <p className="text-slate-300">~200-400 users, $200K+ revenue target.</p>
                                    <p className="text-primary font-bold text-sm mt-2">Break-even at ~300 paid users.</p>
                                </div>
                                <div className="border-l-4 border-white/20 pl-6 py-2">
                                    <h4 className="text-lg sm:text-xl font-bold uppercase mb-1">3-Year Outlook</h4>
                                    <p className="text-slate-300">Scaling to $1M+ (20%+ YoY growth) via organic + sponsorships.</p>
                                </div>
                            </div>
                            <div className="h-36 sm:h-48 mt-6 sm:mt-8 flex items-end gap-2 sm:gap-4 border-b border-white/20 pb-3 sm:pb-4 px-1">
                                <div className="w-1/3 bg-white/20 h-1/4 rounded-t-lg relative group">
                                    <div className="absolute -top-8 w-full text-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">$200K</div>
                                    <div className="absolute -bottom-8 w-full text-center text-xs uppercase text-slate-400">Yr 1</div>
                                </div>
                                <div className="w-1/3 bg-primary/50 h-2/4 rounded-t-lg relative group">
                                    <div className="absolute -top-8 w-full text-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">$500K</div>
                                    <div className="absolute -bottom-8 w-full text-center text-xs uppercase text-slate-400">Yr 2</div>
                                </div>
                                <div className="w-1/3 bg-primary h-full rounded-t-lg relative group">
                                    <div className="absolute -top-8 w-full text-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">$1M+</div>
                                    <div className="absolute -bottom-8 w-full text-center text-xs uppercase text-slate-400">Yr 3</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 12: Team & Next Steps */}
                <Slide isActive={currentSlide === 11} direction={direction}>
                    <div className="max-w-7xl w-full space-y-10 md:space-y-16 min-w-0">
                        <div className="text-center px-1">
                            <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                Team & <span className="text-primary italic">Next Steps</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                            <div className="space-y-6 md:space-y-8">
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-heading uppercase border-b border-white/10 pb-3 sm:pb-4">The Team</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="size-16 rounded-full bg-white/10 flex items-center justify-center">
                                            <Users className="size-8 text-white/50" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold">Founding Team</h4>
                                            <p className="text-slate-400">Deep experience in gaming, esports, and software engineering.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="size-16 rounded-full bg-white/10 flex items-center justify-center">
                                            <Shield className="size-8 text-white/50" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold">Advisors</h4>
                                            <p className="text-slate-400">Legal and gaming industry experts.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-6 md:space-y-8">
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-heading uppercase border-b border-white/10 pb-3 sm:pb-4">Next Steps</h3>
                                <div className="relative border-l-2 border-primary pl-6 sm:pl-8 space-y-6 sm:space-y-8">
                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-1 size-5 rounded-full bg-primary" />
                                        <h4 className="text-lg sm:text-xl font-bold">Wireframes & Design</h4>
                                        <p className="text-slate-400">Finalizing user flows and platform architecture.</p>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-1 size-5 rounded-full bg-primary" />
                                        <h4 className="text-lg sm:text-xl font-bold">MVP Build</h4>
                                        <p className="text-slate-400">4-6 months of core development.</p>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-1 size-5 rounded-full bg-white/20" />
                                        <h4 className="text-lg sm:text-xl font-bold">Beta Launch</h4>
                                        <p className="text-slate-400">Onboarding 50-100 creators for initial testing.</p>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-1 size-5 rounded-full bg-white/20" />
                                        <h4 className="text-lg sm:text-xl font-bold">Full Public Launch</h4>
                                        <p className="text-slate-400">Opening League 20 and activating paid tiers.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 13: Thank You / Contact */}
                <Slide isActive={currentSlide === 12} direction={direction}>
                    <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
                        {/* <div className="absolute inset-0 -z-10 rounded-[64px] overflow-hidden opacity-30 blur-sm">
                            <img src="/images/pitch/stadium_background.png" alt="Stadium" className="w-full h-full object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
                        </div> */}
                        <div className="text-center space-y-6 sm:space-y-8 px-4 py-8 sm:p-12 backdrop-ignore w-full max-w-4xl mx-auto">
                            <h2 className="text-2xl sm:text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading leading-[0.9] sm:leading-[0.85]">
                                Let&apos;s Build the <br /> <span className="text-primary italic">Future</span> of FC
                            </h2>
                            <p className="text-sm sm:text-xl md:text-2xl text-white font-bold max-w-2xl mx-auto font-display mb-8 sm:mb-12 px-1">
                                Interested in investing or partnering? Let&apos;s talk.
                            </p>
                            <div className="p-5 sm:p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl inline-block text-left space-y-3 sm:space-y-4 w-full max-w-md mx-auto">
                                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                    <Globe className="size-5 sm:size-6 text-primary shrink-0" />
                                    <span className="text-xs sm:text-lg md:text-xl font-bold break-all">onevonestudios.com</span>
                                </div>
                                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                    <Users className="size-5 sm:size-6 text-primary shrink-0" />
                                    <span className="text-xs sm:text-lg md:text-xl font-bold break-all">founders@onevonestudios.com</span>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center pt-6 sm:pt-8">
                                <button type="button" className="px-8 sm:px-10 py-4 sm:py-5 bg-white text-black rounded-2xl sm:rounded-3xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-primary hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10 touch-manipulation">
                                    Contact Founders
                                </button>
                            </div>
                            <div className="pt-12 sm:pt-20 text-[10px] sm:text-xs font-black uppercase tracking-[0.35em] sm:tracking-[0.5em] text-white/40 leading-relaxed">
                                Version 1.0 | January 2026 | Confidential
                            </div>
                        </div>
                    </div>
                </Slide>
            </main>

            {/* Footer Navigation */}
            <div className="absolute bottom-0 left-0 w-full z-50 flex justify-between items-center gap-2 sm:gap-4 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-2 sm:px-6 sm:py-4 md:p-8 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/95 to-transparent md:bg-none">
                <div className="text-[10px] sm:text-xs font-black uppercase tracking-wider sm:tracking-widest text-white/40 font-heading min-w-0 truncate pr-2">
                    Slide {currentSlide + 1} <span className="mx-1 sm:mx-2">/</span> {totalSlides}
                </div>
                <div className="flex gap-2 sm:gap-4 shrink-0">
                    <button
                        type="button"
                        onClick={prevSlide}
                        disabled={currentSlide === 0}
                        className="size-11 sm:size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed group touch-manipulation"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="size-5 sm:size-6 text-white group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        type="button"
                        onClick={nextSlide}
                        disabled={currentSlide === totalSlides - 1}
                        className="size-11 sm:size-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all group touch-manipulation"
                        aria-label="Next slide"
                    >
                        <ChevronRight className="size-5 sm:size-6 text-white group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PitchDeck;
