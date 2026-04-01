"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle2, Trophy, Wifi, Users, TrendingUp, TrendingDown, Play, ArrowRight, ShieldCheck, Ticket, Video, DollarSign } from "lucide-react";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";

const HowItWorks = () => {
    return (
        <div className="min-h-screen bg-white selection:bg-primary selection:text-white font-display overflow-x-hidden">
            <Navbar />

            {/* Background Pattern */}
            <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
                <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]" />
            </div>

            <main className="relative z-10">
                {/* Hero Section */}
                <section className="pt-24 pb-16 md:pt-32 md:pb-24 px-6 max-w-7xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-widest uppercase mb-8">
                        The Playbook
                    </div>
                    <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-black leading-[0.9] tracking-tighter mb-8 uppercase font-heading text-slate-900">
                        From Lobby To <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-purple">Legend</span>
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                        No endless waiting. No complicated setups. Just pure competition. Here is exactly how you go from signing up to claiming your share of the prize pool.
                    </p>
                </section>

                {/* Steps Container */}
                <div className="max-w-7xl mx-auto px-6 pb-32">
                    <div className="space-y-32">
                        
                        {/* Step 1: Setup */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="order-2 lg:order-1 relative">
                                <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full" />
                                <div className="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-800 relative z-10 transform transition-transform hover:-translate-y-2 duration-500">
                                    <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                                        <div>
                                            <h3 className="text-white font-bold text-xl font-heading tracking-wide">Account Link</h3>
                                            <p className="text-slate-400 text-sm">Verify your identity</p>
                                        </div>
                                        <ShieldCheck className="w-8 h-8 text-emerald-500" />
                                    </div>
                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-[#ff4747]/20 flex items-center justify-center">
                                                    <span className="text-[#ff4747] font-black font-heading">EA</span>
                                                </div>
                                                <span className="text-white font-bold">EA Sports ID</span>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                        </div>
                                        <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-[#9146FF]/20 flex items-center justify-center">
                                                    <Play className="w-5 h-5 text-[#9146FF]" />
                                                </div>
                                                <span className="text-white font-bold">Twitch Account</span>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                        </div>
                                    </div>
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Wifi className="w-5 h-5 text-emerald-500" />
                                            <span className="text-emerald-500 font-bold text-sm">Connection Optimal</span>
                                        </div>
                                        <span className="text-emerald-400 font-mono text-sm">12ms Ping</span>
                                    </div>
                                </div>
                            </div>
                            <div className="order-1 lg:order-2 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 01
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Instant Setup & <br />
                                    <span className="text-blue-600">Verification</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Authenticate via your existing EA ID for immediate access. Our automated diagnostic tool validates your network performance to guarantee lag-free competitive integrity.
                                </p>
                                <ul className="space-y-4 pt-4">
                                    <li className="flex items-start gap-3">
                                        <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0" />
                                        <span className="text-slate-700 font-medium">One-click EA account linking</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0" />
                                        <span className="text-slate-700 font-medium">Real-time latency and stability checks</span>
                                    </li>
                                </ul>
                            </div>
                        </section>

                        {/* Step 2: Join League */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 02
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Join a <br />
                                    <span className="text-purple-600">Tier League</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Progress through competitive leagues designed to match your skill level. Start in the free open qualifiers or buy-in directly to higher tiers.
                                </p>
                                <ul className="space-y-4 pt-4">
                                    <li className="flex items-start gap-3">
                                        <Trophy className="w-6 h-6 text-purple-600 shrink-0" />
                                        <span className="text-slate-700 font-medium">Multiple divisions for all skill levels</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Users className="w-6 h-6 text-purple-600 shrink-0" />
                                        <span className="text-slate-700 font-medium">Skill-based matchmaking ensures fair play</span>
                                    </li>
                                </ul>
                            </div>
                            <div className="relative flex justify-center lg:justify-end">
                                <div className="absolute inset-0 bg-purple-500/10 blur-[100px] rounded-full" />
                                <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 relative z-10 w-full max-w-md transform transition-transform hover:-translate-y-2 duration-500">
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-2xl border-2 border-purple-500 bg-purple-50/50 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                                    <Trophy className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 font-heading uppercase">Elite Division</h4>
                                                    <p className="text-xs text-purple-600 font-bold">$50 Buy-in</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between opacity-70">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                                                    <Trophy className="w-5 h-5 text-slate-500" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 font-heading uppercase">Contender</h4>
                                                    <p className="text-xs text-slate-500 font-bold">$10 Buy-in</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between opacity-50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                                                    <Trophy className="w-5 h-5 text-slate-500" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 font-heading uppercase">Amateur</h4>
                                                    <p className="text-xs text-slate-500 font-bold">Free Entry</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Step 3: Compete */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="order-2 lg:order-1 relative">
                                <div className="absolute inset-0 bg-orange-500/10 blur-[100px] rounded-full" />
                                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-200 relative z-10">
                                    <div className="flex items-center justify-between mb-6">
                                        <h4 className="font-bold text-xl font-heading uppercase tracking-wider text-slate-900">Match Room</h4>
                                        <span className="text-xs bg-orange-100 text-orange-600 font-bold px-3 py-1 rounded-full uppercase tracking-widest">Live</span>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">YOU</div>
                                                <span className="font-bold text-slate-900">AndaX</span>
                                            </div>
                                            <span className="text-2xl font-black font-heading">3</span>
                                        </div>
                                        <div className="flex justify-center">
                                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">VS</span>
                                        </div>
                                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center font-bold text-red-500">OPP</div>
                                                <span className="font-bold text-slate-900">CyberDemon</span>
                                            </div>
                                            <span className="text-2xl font-black font-heading text-slate-400">1</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-slate-100">
                                        <button className="w-full bg-slate-900 text-white font-bold font-heading uppercase tracking-widest py-4 rounded-xl flex items-center justify-center gap-2">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                            Match Verified
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="order-1 lg:order-2 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 03
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Play & <br />
                                    <span className="text-orange-500">Report</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Enter the match room, connect with your opponent, and play your fixture. Our system automatically verifies the final score via direct game API data. No disputes, just gameplay.
                                </p>
                            </div>
                        </section>

                        {/* Step 4: Stream */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 04
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Stream & <br />
                                    <span className="text-accent-purple">Validate</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Stream your matches directly to our platform. Our AI-powered streaming rooms automatically detect gameplay events and ensure absolute fair play.
                                </p>
                                <div className="p-5 bg-accent-purple/5 rounded-2xl border border-accent-purple/10">
                                    <h5 className="font-bold text-slate-900 mb-3 flex items-center gap-2 font-heading uppercase tracking-wider">
                                        <Video className="w-5 h-5 text-accent-purple" />
                                        AI Detection Active
                                    </h5>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Scoreboard tracking
                                        </div>
                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Disconnect monitoring
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-0 bg-accent-purple/10 blur-[100px] rounded-full" />
                                <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 relative aspect-video group">
                                    <div className="absolute inset-0 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuBNO1ULrWeCppVm-zzweHcKyKaZFLBfUyo2A60EScz5R1kmlrnzcQQM6rIgb5iIFj1EKzQn1X2V1mgxjPAmUrxQ3zvLkXfIbJnbBacAo4tbrzVhtaw3m2XiFg6N9d-Rcg8ynLJThFOhKsZ3fE1_BdarOXEJLBpw27-iHEnlbZGbbv3IiXDTp1Dn57dT99FkGl4byBWsot-pgOcJT62TZtDTzL0vepRe-TvZmz4TizzcToEmMcD7yuVZtytL3nwxqBElvdWMwjKQDx0')] bg-cover bg-center opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        <span className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> LIVE
                                        </span>
                                        <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                                            <Users className="w-3 h-3" /> 1.2k
                                        </span>
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                                            <Play className="w-6 h-6 text-white ml-1" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Step 5: Mint Access Pass */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="order-2 lg:order-1 relative w-full min-h-[320px] sm:min-h-[440px]">
                                <div className="pointer-events-none absolute inset-0 bg-primary/10 blur-[100px] rounded-full" />
                                <div className="relative z-10 mx-auto grid w-full max-w-xl grid-cols-1 gap-6 sm:max-w-none sm:grid-cols-2 sm:gap-6 lg:mx-0">
                                    <div className="transition-transform duration-500 hover:-translate-y-2">
                                        <PromotionalCardVIP
                                            skillTier="ELITE"
                                            tierType="PREMIER"
                                            valueCents={5000}
                                            currency="USD"
                                            status="OWNED"
                                            label="Elite Tier Premier Division Access"
                                            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
                                        />
                                    </div>
                                    <div className="transition-transform duration-500 hover:-translate-y-2 sm:translate-y-10 sm:hover:translate-y-8">
                                        <PromotionalCardVIP
                                            skillTier="CHAMPIONS"
                                            tierType="LEAGUE"
                                            valueCents={15000}
                                            currency="USD"
                                            status="LISTED"
                                            label="Exclusive Champions League Pass"
                                            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="order-1 lg:order-2 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 05
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Mint Your <br />
                                    <span className="text-primary">Access Pass</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Ready for the big leagues? Mint a Promotional Card to buy-in directly to the Pro Tiers. These digital assets are your ticket to premium events.
                                </p>
                                <ul className="space-y-4 pt-4">
                                    <li className="flex items-start gap-3">
                                        <Ticket className="w-6 h-6 text-primary shrink-0" />
                                        <span className="text-slate-700 font-medium">Mint cards to enter premium divisions</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <TrendingUp className="w-6 h-6 text-primary shrink-0" />
                                        <span className="text-slate-700 font-medium">Surrender cards to rank up to the next tier</span>
                                    </li>
                                </ul>
                            </div>
                        </section>

                        {/* Step 6: Prizes */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase">
                                    Step 06
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black uppercase font-heading tracking-tighter text-slate-900">
                                    Climb & <br />
                                    <span className="text-yellow-500">Conquer</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    Finish at the top of your division to earn promotion and claim your share of the prize pool. The ultimate goal? The invite-only Champions League.
                                </p>
                                <div className="flex items-center gap-4 pt-4">
                                    <div className="flex items-center gap-2 text-slate-700 font-bold">
                                        <DollarSign className="w-5 h-5 text-emerald-500" />
                                        Instant Stripe Payouts
                                    </div>
                                </div>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-0 bg-[#FFD700]/20 blur-[100px] rounded-full" />
                                <div className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-yellow-200 relative z-10 text-center transform transition-transform hover:-translate-y-2 duration-500">
                                    <div className="w-20 h-20 mx-auto bg-yellow-100 rounded-2xl flex items-center justify-center mb-6">
                                        <Trophy className="w-10 h-10 text-yellow-600" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2 font-heading uppercase tracking-wider text-slate-900">Champions Glory</h3>
                                    <p className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-yellow-400 mb-8 font-heading tracking-tighter">
                                        $15,000 POOL
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                                            <TrendingUp className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                                            <p className="font-bold text-sm text-emerald-700 uppercase tracking-widest font-heading">Promotion</p>
                                            <p className="text-xs text-emerald-600/70 font-medium mt-1">Top 20% Advance</p>
                                        </div>
                                        <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                                            <TrendingDown className="w-6 h-6 text-red-500 mx-auto mb-2" />
                                            <p className="font-bold text-sm text-red-700 uppercase tracking-widest font-heading">Relegation</p>
                                            <p className="text-xs text-red-600/70 font-medium mt-1">Bottom 20% Drop</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                    </div>
                </div>

                {/* Final CTA */}
                <section className="py-24 bg-slate-900 relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/10 blur-[120px] rounded-full scale-150" />
                    <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
                        <h2 className="text-4xl md:text-6xl font-black uppercase font-heading tracking-tighter text-white mb-6">
                            Start your climb <span className="text-primary">today</span>
                        </h2>
                        <p className="text-xl text-slate-300 font-medium mb-10 max-w-2xl mx-auto">
                            Join thousands of players competing for real stakes in a verified, cheat-free environment.
                        </p>
                        <Link 
                            href="/signup" 
                            className="btn-primary px-10 py-5 rounded-xl text-xl skew-btn group inline-block"
                        >
                            <span>
                                <div className="flex items-center justify-center gap-2 whitespace-nowrap">
                                    Create Free Account
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
                                </div>
                            </span>
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default HowItWorks;
