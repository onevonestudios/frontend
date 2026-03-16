"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Bell, CheckCircle, Trophy, Calendar, Wifi, Users, TrendingUp, TrendingDown, Play, ArrowUp } from "lucide-react";

const HowItWorks = () => {
    return (
        <div className="min-h-screen bg-muted">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Hero Section */}
                <div className="text-center mb-20">
                    <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-bold mb-4 border border-primary/20">
                        HOW IT WORKS
                    </span>
                    {/* <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Your Journey to <span className="text-primary">Champions Glory</span>
                    </h1> */}
                    <h2 className="text-5xl md:text-7xl font-bold leading-[0.85] tracking-tighter mb-6 uppercase font-heading">
                        Your Journey to <br /> <span className="text-primary">Champions Glory</span>
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-16">
                        Quickly advance from signup to professional status. Access elite leagues, monetize your gameplay, and compete for top-tier rewards.
                    </p>

                    {/* Progress Steps */}
                    <div className="relative max-w-5xl mx-auto px-4">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-border -translate-y-1/2 rounded-full -z-10"></div>
                        <div className="grid grid-cols-5 gap-4">
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-12 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center text-lg shadow-lg shadow-primary/30 z-10 relative ring-4 ring-muted">
                                    1
                                </div>
                                <div className="text-sm font-bold uppercase tracking-wider hidden md:block">Setup</div>
                            </div>
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-12 rounded-full bg-background border-2 border-primary text-primary font-bold flex items-center justify-center text-lg shadow-sm z-10 relative ring-4 ring-muted">
                                    2
                                </div>
                                <div className="text-sm font-bold uppercase tracking-wider text-muted-foreground hidden md:block">Entry</div>
                            </div>
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-12 rounded-full bg-white border-2 border-border text-muted-foreground font-bold flex items-center justify-center text-lg shadow-sm z-10 relative ring-4 ring-muted">
                                    3
                                </div>
                                <div className="text-sm font-bold uppercase tracking-wider text-muted-foreground hidden md:block">Compete</div>
                            </div>
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-12 rounded-full bg-white border-2 border-border text-muted-foreground font-bold flex items-center justify-center text-lg shadow-sm z-10 relative ring-4 ring-muted">
                                    4
                                </div>
                                <div className="text-sm font-bold uppercase tracking-wider text-muted-foreground hidden md:block">Stream</div>
                            </div>
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-12 rounded-full bg-white border-2 border-border text-muted-foreground font-bold flex items-center justify-center text-lg shadow-sm z-10 relative ring-4 ring-muted">
                                    <Trophy className="size-5" />
                                </div>
                                <div className="text-sm font-bold uppercase tracking-wider text-muted-foreground hidden md:block">Prizes</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Steps Content */}
                <div className="space-y-24">
                    {/* Step 1 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="order-2 lg:order-1">
                            <div className="bg-white/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
                                <div className="space-y-6 relative z-10">
                                    <div className="text-center mb-6">
                                        <h3 className="font-bold text-xl mb-1">Create Account</h3>
                                        <p className="text-xs text-muted-foreground">Select authentication provider</p>
                                    </div>
                                    <div className="flex gap-4 justify-center mb-8">
                                        <button className="flex-1 py-3 px-4 rounded-xl bg-[#6441a5] text-white text-sm font-bold shadow-md hover:scale-105 transition-transform flex items-center justify-center gap-2">
                                            <Play className="size-4" /> Twitch
                                        </button>
                                        <button className="flex-1 py-3 px-4 rounded-xl bg-[#ff4747] text-white text-sm font-bold shadow-md hover:scale-105 transition-transform flex items-center justify-center gap-2">
                                            EA ID
                                        </button>
                                        <button className="flex-1 py-3 px-4 rounded-xl bg-white border border-gray-200 text-gray-700 text-sm font-bold shadow-md hover:scale-105 transition-transform flex items-center justify-center gap-2">
                                            Google
                                        </button>
                                    </div>
                                    <div className="bg-white rounded-2xl p-4 border border-border">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm font-bold flex items-center gap-2">
                                                <Wifi className="size-4 text-primary" /> Connection Status
                                            </span>
                                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-md font-bold">Optimal</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-muted rounded-xl p-3 text-center">
                                                <p className="text-xs text-muted-foreground mb-1">Latency</p>
                                                <p className="text-lg font-black">12 ms</p>
                                            </div>
                                            <div className="bg-muted rounded-xl p-3 text-center">
                                                <p className="text-xs text-muted-foreground mb-1">Bandwidth</p>
                                                <p className="text-lg font-black">45 Mbps</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="order-1 lg:order-2 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wide">
                                Step 01
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black">
                                Instant Setup & <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-primary">Reliable Connection</span>
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Authenticate via existing gaming IDs for immediate access. Our automated diagnostic tool validates your network performance to guarantee lag-free competitive integrity.
                            </p>
                            <ul className="space-y-3">
                                <li className="flex items-center gap-3 font-medium">
                                    <CheckCircle className="size-5 text-primary" />
                                    One-click Twitch & EA account linking
                                </li>
                                <li className="flex items-center gap-3 font-medium">
                                    <CheckCircle className="size-5 text-primary" />
                                    Real-time latency and stability verification
                                </li>
                                <li className="flex items-center gap-3 font-medium">
                                    <CheckCircle className="size-5 text-primary" />
                                    Active skill-level and anti-cheat validation
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Step 2 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-xs font-bold uppercase tracking-wide">
                                Step 02
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black">
                                Tiered Competition <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">Structured Leagues</span>
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Progress through competitive leagues designed to match your skill level. Increase potential earnings by participating in multiple concurrent league seasons.
                            </p>
                            <div className="flex gap-4 pt-4">
                                <div className="bg-white border border-border p-4 rounded-xl flex items-center gap-3">
                                    <Trophy className="size-8 text-primary" />
                                    <div>
                                        <p className="text-xs text-muted-foreground">Entry Level</p>
                                        <p className="font-bold">$5.00 Buy-in</p>
                                    </div>
                                </div>
                                <div className="bg-white border border-border p-4 rounded-xl flex items-center gap-3">
                                    <div className="size-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                        <Users className="size-5 text-purple-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Participation</p>
                                        <p className="font-bold">Unlimited Slots</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="bg-white/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-sm relative flex flex-col items-center justify-center min-h-[320px]">
                                <div className="w-full flex flex-col items-center gap-1.5 relative z-10">
                                    <div className="w-1/4 h-12 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-lg shadow-lg shadow-yellow-500/20 flex items-center justify-center relative group cursor-pointer hover:scale-110 transition-transform">
                                        <Trophy className="size-5 text-white drop-shadow-md" />
                                    </div>
                                    <div className="w-2/5 h-10 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg opacity-80 flex items-center justify-center">
                                        <span className="text-xs font-bold text-white uppercase">Intermediate Tiers</span>
                                    </div>
                                    <div className="w-3/5 h-10 bg-gradient-to-r from-orange-300 to-orange-400 rounded-lg opacity-60 flex items-center justify-center">
                                        <span className="text-xs font-bold text-white uppercase">Development Tiers</span>
                                    </div>
                                    <div className="w-4/5 h-10 bg-gradient-to-r from-primary/60 to-primary rounded-lg opacity-40 flex items-center justify-center relative">
                                        <span className="text-xs font-bold text-background uppercase">Entry Tiers</span>
                                        <div className="absolute -left-4 -bottom-4 bg-white text-foreground px-3 py-1 rounded-full text-xs font-bold shadow-md border border-border flex items-center gap-1">
                                            Join Level <ArrowUp className="size-3" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Step 3 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="order-2 lg:order-1">
                            <div className="bg-white/80 backdrop-blur-xl border border-border rounded-3xl p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h4 className="font-bold flex items-center gap-2">
                                        <Calendar className="size-5 text-primary" /> Match List
                                    </h4>
                                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Active Season</span>
                                </div>
                                <div className="space-y-3">
                                    <div className="bg-white p-4 rounded-xl border border-border flex items-center justify-between opacity-60">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-gray-200"></div>
                                            <span className="font-bold text-sm">vs. Player_A</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold">2 - 1</span>
                                            <CheckCircle className="size-4 text-green-500" />
                                        </div>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border-l-4 border-l-primary border-y border-r border-border flex items-center justify-between shadow-md transform scale-[1.02]">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">P2</div>
                                            <div>
                                                <span className="font-bold text-sm block">vs. Challenger_X</span>
                                                <span className="text-[10px] text-red-500 font-bold uppercase animate-pulse">Available</span>
                                            </div>
                                        </div>
                                        <button className="px-3 py-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-lg shadow-sm hover:bg-primary/90">
                                            Connect
                                        </button>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-border flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs">K</div>
                                            <div>
                                                <span className="font-bold text-sm block">vs. Master_B</span>
                                                <span className="text-[10px] text-muted-foreground">Confirmed Oct 24</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="order-1 lg:order-2 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wide">
                                Step 03
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black">
                                Automated Fixtures & <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">Verified Outcomes</span>
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Eliminate manual coordination. Our system generates match schedules automatically with built-in rescheduling flexibility. Results are validated instantly via direct game API data.
                            </p>
                        </div>
                    </section>

                    {/* Step 4 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wide">
                                Step 04
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black">
                                Stream Revenue & <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-blue-600">Performance Earnings</span>
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Turn your matches into a consistent income stream. Use these to grow your social presence and monetize your gameplay across Twitch, Reels, and YouTube..
                            </p>
                            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                                <h5 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                                    💰 Prize Pool Allocation
                                </h5>
                                <div className="w-full bg-white h-2 rounded-full overflow-hidden flex">
                                    <div className="w-[60%] bg-indigo-500 h-full"></div>
                                    <div className="w-[40%] bg-gray-200 h-full"></div>
                                </div>
                                <div className="flex justify-between text-xs mt-1 font-medium">
                                    <span>60% to Prize Pool</span>
                                    <span>40% Platform Fee</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-800 relative aspect-video group">
                                <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                                    <Wifi className="size-16 text-gray-700" />
                                </div>
                                <div className="absolute top-4 left-4 flex gap-2">
                                    <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">BROADCASTING</span>
                                    <span className="bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur-sm">
                                        <Users className="size-3" /> 1.2k
                                    </span>
                                </div>
                                <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-black to-transparent flex items-end p-4">
                                    <div className="flex items-center gap-3 w-full">
                                        <div className="size-10 rounded-full border-2 border-primary bg-gray-800"></div>
                                        <div className="flex-1">
                                            <p className="text-white text-sm font-bold shadow-black drop-shadow-md">Pro Division Final</p>
                                            <p className="text-primary text-xs shadow-black drop-shadow-md">Official oneVoneStudios Event</p>
                                        </div>
                                        <div className="w-24 h-8 bg-white/90 rounded flex items-center justify-center">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">Revenue Unit</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Step 5 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="order-2 lg:order-1 relative">
                            <div className="absolute inset-0 bg-yellow-400/20 blur-[100px] rounded-full"></div>
                            <div className="bg-white/80 backdrop-blur-xl border border-yellow-200 rounded-3xl p-8 shadow-lg relative z-10 text-center">
                                <Trophy className="size-16 text-yellow-500 mx-auto mb-4 drop-shadow-sm" />
                                <h3 className="text-2xl font-black mb-2">Champions Glory</h3>
                                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-yellow-400 mb-6">
                                    $5,000 CASH POOL
                                </p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                        <TrendingUp className="size-8 text-green-500 mx-auto mb-2" />
                                        <p className="font-bold text-sm text-green-700">Promotion</p>
                                        <p className="text-xs text-muted-foreground">Top 3 Advance</p>
                                    </div>
                                    <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                                        <TrendingDown className="size-8 text-red-500 mx-auto mb-2" />
                                        <p className="font-bold text-sm text-red-700">Relegation</p>
                                        <p className="text-xs text-muted-foreground">Bottom 3 Drop</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="order-1 lg:order-2 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-50 text-yellow-600 text-xs font-bold uppercase tracking-wide">
                                Step 05
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black">
                                Master the Ranks & <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500">Claim Rewards</span>
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Climb the leaderboard to secure your share of the league's prize pool. Rewards are split among the top 8 players in each tier. The elite tier features monthly $5,000 tournaments for the world's highest-ranked players.
                            </p>
                            <div className="flex items-center gap-4">
                                <Link href="/signup" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 px-8 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5">
                                    Start Competing
                                </Link>
                                {/* <a href="#" className="font-semibold hover:text-primary transition-colors">
                                    Payout Structure
                                </a> */}
                            </div>
                        </div>
                    </section>
                </div>

                {/* CTA */}
                <div className="mt-32 text-center bg-gradient-to-b from-transparent to-primary/5 rounded-3xl p-12 border border-border">
                    <h2 className="text-3xl font-bold mb-4">Start your climb today</h2>
                    <p className="text-muted-foreground mb-8">Competitive gaming with guaranteed payouts and verified fair play.</p>
                    <Link href="/signup" className="bg-foreground text-background font-bold py-4 px-10 rounded-full hover:scale-105 transition-transform shadow-xl inline-block">
                        Register Now
                    </Link>
                </div>
            </main>
        </div>
    );
};

export default HowItWorks;
