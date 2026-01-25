"use client";

import React, { useState, useEffect } from "react";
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
    Clock
} from "lucide-react";

// --- Components ---

const Slide = ({ children, isActive, direction }: { children: React.ReactNode, isActive: boolean, direction: number }) => {
    if (!isActive) return null;

    return (
        <div className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center p-8 md:p-20 transition-all duration-700 ease-out ${direction > 0 ? 'animate-in fade-in slide-in-from-right-20' : 'animate-in fade-in slide-in-from-left-20'
            }`}>
            {children}
        </div>
    );
};

const PitchDeck = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [direction, setDirection] = useState(0);

    const totalSlides = 10;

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
        <div className="fixed inset-0 bg-[#0a0c10] text-white font-sans overflow-hidden selection:bg-primary selection:text-white">
            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[100px] rounded-full" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
            </div>

            {/* Header / Nav */}
            <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-50">
                <div className="flex items-center gap-3">
                    <div className="bg-primary p-2 rounded-lg shadow-lg shadow-primary/20">
                        <Gamepad2 className="size-6 text-white" />
                    </div>
                    <span className="text-xl font-black uppercase tracking-tighter font-heading">oneVone <span className="text-primary italic">Play</span></span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex gap-1">
                        {Array.from({ length: totalSlides }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 transition-all duration-300 rounded-full ${i === currentSlide ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`}
                            />
                        ))}
                    </div>
                    <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <Maximize className="size-5 text-white/60" />
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <main className="relative w-full h-full">
                {/* 1. Title Slide */}
                <Slide isActive={currentSlide === 0} direction={direction}>
                    <div className="max-w-4xl text-center space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-[0.2em] border border-primary/20 mb-4 animate-in fade-in zoom-in duration-1000">
                            Investor Presentation 2026
                        </div>
                        <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase leading-[0.85] font-heading">
                            The <span className="text-primary italic">Future</span> of <br /> Competitive <br /> Football
                        </h1>
                        <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto font-display leading-relaxed">
                            Global Infrastructure for Elite 1v1 Play. Automated. Secure. Professional.
                        </p>
                        <div className="pt-8">
                            <button onClick={nextSlide} className="group flex items-center gap-3 mx-auto bg-white text-black px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-all transform active:scale-95">
                                Begin Presentation
                                <ChevronRight className="size-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </Slide>

                {/* 2. The Hook */}
                <Slide isActive={currentSlide === 1} direction={direction}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center max-w-7xl">
                        <div className="space-y-8">
                            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                The <span className="text-primary italic">1v1</span> Vacuum
                            </h2>
                            <p className="text-xl text-slate-400 font-medium font-display leading-relaxed">
                                Esports is a $1.4B market, but it's dominated by 5v5 team play.
                                <br /><br />
                                The most popular sport in the world—Football—has no dedicated home for its most common competitive format: <span className="text-white font-bold">The 1v1 Matchup.</span>
                            </p>
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
                                <span className="text-primary font-black uppercase tracking-widest text-xs">Market Insight</span>
                                <p className="text-lg font-bold">30M+ FC 25 players are currently fragmented across unverified Discord servers and telegram groups.</p>
                            </div>
                        </div>
                        <div className="relative aspect-square bg-gradient-to-br from-primary/20 to-blue-500/20 rounded-[40px] border border-white/10 overflow-hidden flex items-center justify-center group">
                            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2000')] bg-cover bg-center grayscale opacity-40 group-hover:grayscale-0 transition-all duration-1000" />
                            <div className="relative z-10 text-center space-y-2">
                                <span className="text-6xl font-black">70%</span>
                                <p className="text-xs uppercase font-black tracking-widest text-white/60">of players prefer 1v1 over team play</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* 3. The Problem */}
                <Slide isActive={currentSlide === 2} direction={direction}>
                    <div className="max-w-5xl space-y-16">
                        <div className="text-center">
                            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                Fragmentation & <span className="text-red-500 italic">Fraud</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { icon: Shield, title: "Cheating", desc: "Scripting and connection tampering destroy competitive integrity." },
                                { icon: Zap, title: "Latency", desc: "No standardized server matching leads to unfair lag advantages." },
                                { icon: Users, title: "Trust", desc: "P2P payments are high-risk. Winnings are often withheld." }
                            ].map((item, i) => (
                                <div key={i} className="p-10 rounded-[40px] bg-white/5 border border-white/10 space-y-6 hover:bg-white/10 transition-all">
                                    <div className="size-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                                        <item.icon className="size-8" />
                                    </div>
                                    <h3 className="text-2xl font-bold font-heading uppercase tracking-tight">{item.title}</h3>
                                    <p className="text-slate-400 font-display font-medium leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </Slide>

                {/* 4. The Solution */}
                <Slide isActive={currentSlide === 3} direction={direction}>
                    <div className="max-w-7xl flex flex-col items-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-[0.2em] border border-primary/20 mb-8">
                            The Solution
                        </div>
                        <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading text-center mb-16">
                            Verified <span className="text-primary italic">Infrastructure</span>
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                            <div className="p-12 rounded-[48px] bg-primary text-black space-y-8 flex flex-col justify-between">
                                <h3 className="text-4xl font-black uppercase font-heading leading-tight">Pro-Grade <br /> Anti-Cheat</h3>
                                <p className="text-lg font-bold opacity-80">Automated EA server verification combined with AI-powered VOD analysis ensures 100% competitive integrity.</p>
                                <div className="flex -space-x-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="size-12 rounded-full border-4 border-primary bg-black/20" />
                                    ))}
                                    <div className="size-12 rounded-full border-4 border-primary bg-white flex items-center justify-center font-black text-sm">+2k</div>
                                </div>
                            </div>
                            <div className="p-12 rounded-[48px] bg-white/5 border border-white/10 space-y-8 flex flex-col justify-between">
                                <h3 className="text-4xl font-black uppercase font-heading leading-tight text-white">50% Rake <br /> Payout Protocol</h3>
                                <p className="text-lg font-bold text-slate-400">Automated prize distribution via Stripe with a 50% platform rake. Transparent, fast, and fully compliant.</p>
                                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl w-fit border border-white/10">
                                    <Shield className="size-4 text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">20-Tier League System</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* 5. Product: The Professional Suite */}
                <Slide isActive={currentSlide === 4} direction={direction}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-7xl">
                        <div className="order-2 md:order-1">
                            <div className="relative rounded-[40px] overflow-hidden border border-white/10 shadow-2xl shadow-primary/10">
                                <img src="/images/pitch/product_mockup.png" alt="Product Mockup" className="w-full h-auto" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-6 left-6 flex gap-2">
                                    <div className="px-3 py-1 bg-primary text-black text-[10px] font-black uppercase rounded-full">Live Beta</div>
                                    <div className="px-3 py-1 bg-white/20 text-white text-[10px] font-black uppercase rounded-full backdrop-blur">v2.4.0</div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-8 order-1 md:order-2">
                            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                The <span className="text-primary italic">Pro</span> Suite
                            </h2>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">From League 20 (Free) to League 1 ($100 Entry) - 20 Tiers of Competition</p>
                            <ul className="space-y-6">
                                {[
                                    { icon: Layers, title: "Lobby System", desc: "Automated match orchestration, EA server selection, and anti-cheat integration." },
                                    { icon: BarChart3, title: "Advanced Stats", desc: "Deep performance metrics, Elo-based rankings, and player profiles." },
                                    { icon: Wallet, title: "Virtual Wallet", desc: "Seamless entry fees, instant prize withdrawals, and secure transactions." }
                                ].map((item, i) => (
                                    <li key={i} className="flex gap-4 items-start">
                                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <item.icon className="size-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold font-heading uppercase tracking-tight">{item.title}</h4>
                                            <p className="text-slate-400 font-display font-medium text-sm">{item.desc}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </Slide>

                {/* 6. Market Opportunity */}
                <Slide isActive={currentSlide === 5} direction={direction}>
                    <div className="max-w-6xl w-full space-y-20">
                        <div className="text-center space-y-4">
                            <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading">
                                Massive <span className="text-primary italic">Upside</span>
                            </h2>
                            <p className="text-xl text-slate-400 font-medium">Targeting the most engaged football gaming community in the world.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            <div className="text-center space-y-2">
                                <div className="text-8xl font-black font-heading text-white">20%</div>
                                <div className="text-primary font-black uppercase tracking-widest text-xs">Conversion Target</div>
                                <p className="text-slate-400 text-sm">Targeted conversion from free League 20 to paid tiers.</p>
                            </div>
                            <div className="text-center space-y-2">
                                <div className="text-8xl font-black font-heading text-white">1000+</div>
                                <div className="text-primary font-black uppercase tracking-widest text-xs">Year 1 Goal</div>
                                <p className="text-slate-400 text-sm">Active competitive players by end of Year 1.</p>
                            </div>
                            <div className="text-center space-y-2">
                                <div className="text-8xl font-black font-heading text-white">100M+</div>
                                <div className="text-primary font-black uppercase tracking-widest text-xs">Total Addressable Market</div>
                                <p className="text-slate-400 text-sm">EA Sports FC player base globally.</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* 7. Business Model */}
                <Slide isActive={currentSlide === 6} direction={direction}>
                    <div className="max-w-7xl flex flex-col md:flex-row gap-12">
                        <div className="flex-1 space-y-12">
                            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                                The <span className="text-primary italic">Flywheel</span>
                            </h2>
                            <div className="space-y-4">
                                {[
                                    { title: "Entry Fee Rake", val: "50%", desc: "Primary revenue driver from all paid competitions." },
                                    { title: "oneVone Play Premium", val: "$9.99/mo", desc: "Advanced stats, priority support, and lower withdrawal fees." },
                                    { title: "Champions League Payouts", val: "100%", desc: "Sponsor-backed prize pools for elite seasonal events." }
                                ].map((row, i) => (
                                    <div key={i} className="flex justify-between items-center p-6 rounded-2xl bg-white/5 border border-white/10 group hover:bg-white/10 transition-all">
                                        <div>
                                            <h4 className="text-xl font-bold font-heading uppercase">{row.title}</h4>
                                            <p className="text-xs text-slate-400 font-bold">{row.desc}</p>
                                        </div>
                                        <div className="text-2xl font-black text-primary group-hover:scale-110 transition-transform">{row.val}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex-1 p-12 rounded-[64px] bg-white text-black space-y-8">
                            <TrendingUp className="size-16 text-primary" />
                            <h3 className="text-4xl font-black uppercase font-heading leading-tight">Projected Revenue</h3>
                            <div className="space-y-4 pt-4">
                                <div className="flex justify-between items-center border-b border-black/10 pb-2">
                                    <span className="font-bold uppercase text-xs tracking-widest opacity-60">Year 1</span>
                                    <span className="text-2xl font-black">$200,000+</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-black/10 pb-2">
                                    <span className="font-bold uppercase text-xs tracking-widest opacity-60">Year 2</span>
                                    <span className="text-2xl font-black">$500,000+</span>
                                </div>
                                <div className="flex justify-between items-center pb-2">
                                    <span className="font-bold uppercase text-xs tracking-widest opacity-60">Year 3</span>
                                    <span className="text-2xl font-black">$1,000,000+</span>
                                </div>
                            </div>
                            <p className="text-lg font-bold opacity-70">Break-even targeted within 12-18 months at ~300 active paid users.</p>
                        </div>
                    </div>
                </Slide>

                {/* 8. Traction & Roadmap */}
                <Slide isActive={currentSlide === 7} direction={direction}>
                    <div className="max-w-7xl w-full">
                        <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading text-center mb-20">
                            The <span className="text-primary italic">Roadmap</span>
                        </h2>
                        <div className="relative">
                            <div className="absolute top-1/2 left-0 w-full h-1 bg-white/10 -translate-y-1/2 hidden md:block" />
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                {[
                                    { step: "01", title: "MVP Launch", date: "Q2 2026", desc: "Lanes 11-20 live with 200 player capacity." },
                                    { step: "02", title: "Leagues 1-10", date: "Q3 2026", desc: "Elite league activation and 400+ user scaling." },
                                    { step: "03", title: "Sponsorships", date: "Q4 2026", desc: "100% funded Champions League seasonal events." },
                                    { step: "04", title: "Expand", date: "2027", desc: "Horizontal expansion into Madden, NBA2K, & FPS titles." }
                                ].map((item, i) => (
                                    <div key={i} className="relative z-10 bg-[#0a0c10] p-8 rounded-3xl border border-white/10 space-y-4 hover:border-primary/50 transition-all">
                                        <div className="size-10 rounded-xl bg-white/5 flex items-center justify-center font-black text-xs text-primary">{item.step}</div>
                                        <h4 className="text-xl font-bold font-heading uppercase">{item.title}</h4>
                                        <p className="text-xs font-black text-white/40 mb-2">{item.date}</p>
                                        <p className="text-sm text-slate-400 font-medium font-display leading-relaxed">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* 9. Why Now? */}
                <Slide isActive={currentSlide === 8} direction={direction}>
                    <div className="max-w-5xl text-center space-y-16">
                        <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading">
                            Why <span className="text-primary italic">Now?</span>
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="p-12 rounded-[48px] bg-white/5 border border-white/10 space-y-6 text-left">
                                <Clock className="size-12 text-primary" />
                                <h3 className="text-3xl font-bold font-heading uppercase">The Pro-Am Transition</h3>
                                <p className="text-lg text-slate-400 font-medium font-display leading-relaxed">Casual gaming is evolving into competitive career paths. Players are demanding professional tools for their hobby.</p>
                            </div>
                            <div className="p-12 rounded-[48px] bg-white/5 border border-white/10 space-y-6 text-left">
                                <Globe className="size-12 text-primary" />
                                <h3 className="text-3xl font-bold font-heading uppercase">Global Connectivity</h3>
                                <p className="text-lg text-slate-400 font-medium font-display leading-relaxed">Low-latency infrastructure and fintech advancements finally allow for seamless global competitive play.</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* 10. The Ask & Closing */}
                <Slide isActive={currentSlide === 9} direction={direction}>
                    <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
                        <div className="absolute inset-0 -z-10 rounded-[64px] overflow-hidden opacity-30 blur-sm">
                            <img src="/images/pitch/stadium_background.png" alt="Stadium" className="w-full h-full object-cover" />
                        </div>
                        <div className="text-center space-y-8 p-12 backdrop-ignore">
                            <div className="bg-primary px-4 py-2 rounded-lg text-black font-black uppercase tracking-tighter text-sm mb-4 inline-block">Join the league</div>
                            <h2 className="text-7xl md:text-9xl font-black tracking-tighter uppercase font-heading leading-[0.85]">
                                Own the <br /> <span className="text-primary italic">Battle</span>
                            </h2>
                            <p className="text-xl md:text-2xl text-white font-bold max-w-2xl mx-auto font-display mb-12">
                                We're raising a <span className="text-primary">$500K - $750K Seed Round</span> to build, market, and dominate the 1v1 landscape.
                            </p>
                            <div className="flex flex-col md:flex-row gap-6 justify-center pt-8">
                                <button className="px-10 py-5 bg-white text-black rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10">
                                    Contact Founders
                                </button>
                                <button className="px-10 py-5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-white/20 transition-all">
                                    View Detailed BRD
                                </button>
                            </div>
                            <div className="pt-20 text-xs font-black uppercase tracking-[0.5em] text-white/40">
                                © 2026 oneVone Play. Confidential.
                            </div>
                        </div>
                    </div>
                </Slide>
            </main>

            {/* Footer Navigation */}
            <div className="absolute bottom-0 left-0 w-full p-8 flex justify-between items-center z-50">
                <div className="text-xs font-black uppercase tracking-widest text-white/40 font-heading">
                    Slide {currentSlide + 1} <span className="mx-2">/</span> {totalSlides}
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={prevSlide}
                        disabled={currentSlide === 0}
                        className="size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed group"
                    >
                        <ChevronLeft className="size-6 text-white group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        onClick={nextSlide}
                        disabled={currentSlide === totalSlides - 1}
                        className="size-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all group"
                    >
                        <ChevronRight className="size-6 text-white group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PitchDeck;
