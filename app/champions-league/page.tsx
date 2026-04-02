"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Play, Trophy, Users, Grid3X3, GitBranch, CalendarClock, ArrowRight, ShieldCheck, DollarSign, ChevronRight, Ticket } from "lucide-react";
import { format } from "date-fns";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    useGetMyChampionsLeaguesQuery,
    type ChampionsLeagueRound,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PlayerProfileQuickActions } from "@/components/social/PlayerProfileQuickActions";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";

const ROUND_ORDER: ChampionsLeagueRound[] = ["ROUND_OF_16", "QUARTER_FINAL", "SEMI_FINAL", "FINAL"];
const ROUND_LABELS: Record<ChampionsLeagueRound, string> = {
    ROUND_OF_16: "Round of 16",
    QUARTER_FINAL: "Quarter-Finals",
    SEMI_FINAL: "Semi-Finals",
    FINAL: "Final",
};
const ROUND_DESC: Record<ChampionsLeagueRound, string> = {
    ROUND_OF_16: "8 matches",
    QUARTER_FINAL: "4 matches",
    SEMI_FINAL: "2 matches",
    FINAL: "The Ultimate Showdown",
};
const ROUND_ICONS: Record<ChampionsLeagueRound, typeof Users> = {
    ROUND_OF_16: Users,
    QUARTER_FINAL: Grid3X3,
    SEMI_FINAL: GitBranch,
    FINAL: Trophy,
};

function TwitchIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
        </svg>
    );
}

function EASportsIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M12 1L2 7v10l10 6 10-6V7L12 1zm0 2.5l7.5 4.5v9L12 21.5l-7.5-4.5v-9L12 3.5zM12 7l-4.5 2.7v5.6L12 18l4.5-2.7V9.7L12 7z" />
        </svg>
    );
}

function YoutubeIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
    );
}

const ChampionsLeague = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: following } = useGetMyFollowingQuery(undefined, { skip: !user });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();
    const { data: clList = [] } = useGetChampionsLeaguesQuery(undefined, {
        skip: !user,
        pollingInterval: 30_000,
    });
    const clListForUser = useMemo(() => clList.filter((c) => c.status !== "DRAFT"), [clList]);
    const activeCl = clListForUser.find((c) => c.status === "OPEN" || c.status === "IN_PROGRESS") ?? clListForUser[0];
    const { data: bracketData } = useGetChampionsLeagueByIdQuery(activeCl?.id ?? "", {
        skip: !user || !activeCl?.id,
        pollingInterval: 30_000,
    });
    const { data: myChampionsLeagues = [] } = useGetMyChampionsLeaguesQuery(undefined, { skip: !user, pollingInterval: 30_000 });
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !user });

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (!combinedStats) return null;
        return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
    }, [combinedStats]);

    const roundSchedule = useMemo(() => {
        const matches = bracketData?.matches ?? [];
        if (matches.length === 0) return null;
        const byRound: Record<string, { minDate: Date | null; maxDate: Date | null; count: number }> = {};
        for (const r of ROUND_ORDER) {
            byRound[r] = { minDate: null, maxDate: null, count: 0 };
        }
        for (const m of matches) {
            const r = m.round;
            if (!byRound[r]) byRound[r] = { minDate: null, maxDate: null, count: 0 };
            byRound[r].count += 1;
            if (m.scheduledDate) {
                const d = new Date(m.scheduledDate);
                if (!byRound[r].minDate || d.getTime() < byRound[r].minDate!.getTime()) byRound[r].minDate = d;
                if (!byRound[r].maxDate || d.getTime() > byRound[r].maxDate!.getTime()) byRound[r].maxDate = d;
            }
        }
        return ROUND_ORDER.map((round) => {
            const { minDate, maxDate } = byRound[round];
            const dateLabel = minDate
                ? maxDate && maxDate.getTime() !== minDate.getTime()
                    ? `${formatInTimezone(minDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} – ${formatInTimezone(maxDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
                    : formatInTimezone(minDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                : "TBD";
            return {
                round,
                icon: ROUND_ICONS[round],
                date: dateLabel,
                title: ROUND_LABELS[round],
                desc: ROUND_DESC[round],
                highlight: round === "FINAL",
                hasDate: !!minDate,
            };
        });
    }, [bracketData?.matches, userTimezone]);

    const upcomingForUser = useMemo(() => {
        const out: { leagueName: string; leagueId: string; round: string; opponent: string; opponentId: string | null; scheduledDate: string | null; isLive: boolean }[] = [];
        for (const entry of myChampionsLeagues) {
            const next = entry.nextMatch;
            if (!next) continue;
            if (next.scheduledDate || next.status === "IN_PLAY") {
                out.push({
                    leagueName: entry.championsLeague.name,
                    leagueId: entry.championsLeague.id,
                    round: ROUND_LABELS[next.round],
                    opponent: next.opponent?.profile?.displayName ?? "TBD",
                    opponentId: next.opponent?.id ?? null,
                    scheduledDate: next.scheduledDate,
                    isLive: next.status === "IN_PLAY",
                });
            }
        }
        return out.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            if (!a.scheduledDate) return 1;
            if (!b.scheduledDate) return -1;
            return new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime();
        });
    }, [myChampionsLeagues]);

    return (
        <div className="min-h-screen bg-white font-display selection:bg-primary/30 selection:text-primary">
            <Navbar />

            <main className="overflow-x-hidden relative pb-24">
                {/* Global Background Pattern (from Landing Page) */}
                <div className="absolute inset-0 grid-pattern opacity-[0.03] pointer-events-none z-0" />

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    
                    {/* Hero Section */}
                    <section className="pt-24 pb-16 md:pt-32 md:pb-24">
                        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                            <div className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left items-center lg:items-start">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-widest uppercase mb-2">
                                    <Trophy className="w-4 h-4" />
                                    <span>Sponsor-Backed Tournament</span>
                                </div>
                                
                                <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-black leading-[0.9] tracking-tighter uppercase font-heading text-slate-900">
                                    Champions <br />
                                    <span className="text-primary">
                                        League
                                    </span>
                                </h1>
                                
                                <p className="text-lg md:text-xl text-muted-foreground max-w-xl font-medium leading-relaxed mt-2">
                                    The ultimate showdown. The top players from our elite leagues qualify for this prestigious, sponsor-backed event. Zero buy-in, ultimate glory.
                                </p>

                                {activeCl?.startDate != null && activeCl?.endDate != null && (
                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600 bg-slate-50 px-5 py-3 rounded-xl border border-slate-200 mt-4">
                                        <CalendarClock className="w-5 h-5 text-primary" />
                                        <span>
                                            {new Date(activeCl.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                                            {" – "}
                                            {new Date(activeCl.endDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="lg:col-span-5 flex justify-center lg:justify-end relative mt-12 lg:mt-0">
                                {/* Background Glow */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-gradient-to-tr from-primary/20 to-accent-purple/20 blur-[80px] rounded-full pointer-events-none" />
                                
                                {/* Decorative Elements Container */}
                                <div className="relative w-full max-w-md flex justify-center items-center">
                                    
                                    {/* Card Stack Effect - Background Card */}
                                    <div className="absolute top-0 right-0 w-full max-w-sm transform rotate-[8deg] translate-x-4 translate-y-4 scale-95 opacity-30 blur-[1px] pointer-events-none">
                                        <PromotionalCardVIP
                                            skillTier="ELITE"
                                            tierType="LEAGUE"
                                            valueCents={0}
                                            currency="USD"
                                            status="QUALIFIED"
                                            label="Elite Tier Pass"
                                        />
                                    </div>

                                    {/* Main Card */}
                                    <div className="relative z-10 w-full max-w-sm transform transition-all duration-500 rotate-[-2deg] hover:rotate-0 hover:-translate-y-2 shadow-2xl shadow-primary/20 rounded-[2rem]">
                                        <PromotionalCardVIP
                                            skillTier="CHAMPIONS"
                                            tierType="LEAGUE"
                                            valueCents={activeCl ? activeCl.grandPrizeCents : 1500000}
                                            currency="USD"
                                            status="INVITE ONLY"
                                            label="Champions League Qualification Pass"
                                        />
                                    </div>

                                    {/* Floating Badge 1: Prize Pool */}
                                    <div className="absolute -top-8 -right-4 md:-right-10 z-20 hover:scale-105 transition-transform cursor-default">
                                        <div className="bg-slate-900 border border-slate-700 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-4 transform rotate-6">
                                            <div className="w-12 h-12 rounded-full bg-[#FFD700]/20 flex items-center justify-center border border-[#FFD700]/30">
                                                <Trophy className="w-6 h-6 text-[#FFD700]" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Prize Pool</p>
                                                <p className="text-xl font-black font-heading text-[#FFD700] leading-none">
                                                    {activeCl ? `$${(activeCl.grandPrizeCents / 100).toLocaleString()}` : "$15,000"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Floating Badge 2: Qualification */}
                                    <div className="absolute -bottom-6 -left-4 md:-left-12 z-20 hover:scale-105 transition-transform cursor-default">
                                        <div className="bg-white border border-slate-200 px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-4 transform -rotate-3">
                                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                                                <ShieldCheck className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
                                                <p className="text-lg font-black font-heading text-slate-900 uppercase leading-none">
                                                    Elite Verified
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Floating Badge 3: Players */}
                                    <div className="absolute top-1/2 -translate-y-1/2 -left-8 md:-left-16 z-20 hover:scale-105 transition-transform cursor-default hidden sm:block">
                                        <div className="bg-white border border-slate-200 p-3 rounded-2xl shadow-xl flex flex-col items-center gap-2 transform -rotate-6">
                                            <div className="flex -space-x-3">
                                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                                                    {/* Using a simple generic avatar pattern */}
                                                    <div className="w-full h-full bg-accent-purple/20 flex items-center justify-center text-accent-purple font-bold">P1</div>
                                                </div>
                                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                                                    <div className="w-full h-full bg-primary/20 flex items-center justify-center text-primary font-bold">P2</div>
                                                </div>
                                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-900 flex items-center justify-center text-white text-xs font-bold">
                                                    16
                                                </div>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Top Players</p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Stats Bar */}
                    <section className="py-12 border-y border-slate-200 mb-24">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div className="flex flex-col items-center text-center gap-2">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Prize Pool</span>
                                <span className="text-3xl md:text-4xl font-black font-heading text-primary">
                                    {activeCl ? `$${(activeCl.grandPrizeCents / 100).toLocaleString()}` : "$15,000"}
                                </span>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Entry Fee</span>
                                <span className="text-3xl md:text-4xl font-black font-heading text-slate-900">Free</span>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Format</span>
                                <span className="text-3xl md:text-4xl font-black font-heading text-slate-900">Knockout</span>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Qualification</span>
                                <span className="text-3xl md:text-4xl font-black font-heading text-slate-900">Elite Top 4</span>
                            </div>
                        </div>
                    </section>

                    {/* THE ULTIMATE SHOWDOWN (Sticky Scroll Infographic) */}
                    <section className="mb-32 relative">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center gap-3 mb-4">
                                <div className="w-12 h-1 bg-primary rounded-full" />
                                <h2 className="text-3xl md:text-5xl font-black tracking-tighter font-heading uppercase text-slate-900">
                                    The Ultimate Showdown
                                </h2>
                                <div className="w-12 h-1 bg-primary rounded-full" />
                            </div>
                            <p className="text-muted-foreground font-medium text-lg max-w-2xl mx-auto">
                                The path to glory and the biggest prize pool on the platform.
                            </p>
                        </div>
                        
                        <div className="relative max-w-6xl mx-auto px-4 mt-8">
                            {/* Vertical Connecting Line (Desktop) */}
                            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-1 bg-slate-100 -translate-x-1/2" />

                            <div className="flex flex-col gap-24">
                                {/* Step 1: Qualification */}
                                <div className="relative flex flex-col lg:flex-row items-center gap-12 lg:gap-24 group">
                                    {/* Number Badge */}
                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white border-4 border-slate-100 rounded-full hidden lg:flex items-center justify-center font-black text-2xl font-heading text-slate-300 group-hover:border-primary group-hover:text-primary transition-colors z-20 shadow-sm">
                                        1
                                    </div>
                                    
                                    {/* Text Content (Left) */}
                                    <div className="lg:w-1/2 text-center lg:text-right relative z-10">
                                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 mx-auto lg:ml-auto lg:mr-0">
                                            <Trophy className="w-7 h-7 text-primary" />
                                        </div>
                                        <h3 className="text-3xl font-black uppercase font-heading text-slate-900 mb-4">Qualification</h3>
                                        <p className="text-lg text-slate-600 font-medium leading-relaxed">
                                            Finish in the <strong className="text-slate-900">top 4</strong> of the Elite Tier Divisions to earn your exclusive Champions League pass.
                                        </p>
                                    </div>
                                    
                                    {/* Creative Graphic Side (Right) */}
                                    <div className="lg:w-1/2 w-full">
                                        <div className="bg-slate-900 rounded-[2.5rem] relative min-h-[300px] p-8 overflow-hidden flex items-center justify-center shadow-xl shadow-slate-200/50 group-hover:shadow-primary/20 transition-all duration-500">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50" />
                                            {/* Floating Leaderboard */}
                                            <div className="relative z-10 w-full max-w-[240px] space-y-3 transform rotate-[-2deg] group-hover:rotate-0 group-hover:scale-105 transition-transform duration-500">
                                                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between text-white shadow-lg transform -translate-x-4">
                                                    <div className="flex items-center gap-3"><span className="font-black text-primary w-4">1</span><div className="w-8 h-8 bg-slate-500 rounded-full"/><span className="font-bold text-sm">Player One</span></div>
                                                    <ShieldCheck className="w-5 h-5 text-primary" />
                                                </div>
                                                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between text-white shadow-lg">
                                                    <div className="flex items-center gap-3"><span className="font-black text-primary w-4">2</span><div className="w-8 h-8 bg-slate-500 rounded-full"/><span className="font-bold text-sm">Player Two</span></div>
                                                    <ShieldCheck className="w-5 h-5 text-primary" />
                                                </div>
                                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between text-white/40 shadow-lg transform translate-x-4">
                                                    <div className="flex items-center gap-3"><span className="font-black w-4">5</span><div className="w-8 h-8 bg-slate-800 rounded-full"/><span className="font-bold text-sm">Eliminated</span></div>
                                                </div>
                                                {/* Floating Elite Badge */}
                                                <div className="absolute -right-8 -top-8 bg-primary text-slate-900 font-black uppercase tracking-widest text-[10px] px-4 py-2 rounded-full transform rotate-12 shadow-xl border-2 border-slate-900">
                                                    Top 4 Qualify
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Step 2: Entry & Trade */}
                                <div className="relative flex flex-col lg:flex-row-reverse items-center gap-12 lg:gap-24 group">
                                    {/* Number Badge */}
                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white border-4 border-slate-100 rounded-full hidden lg:flex items-center justify-center font-black text-2xl font-heading text-slate-300 group-hover:border-accent-purple group-hover:text-accent-purple transition-colors z-20 shadow-sm">
                                        2
                                    </div>
                                    
                                    {/* Text Content (Right) */}
                                    <div className="lg:w-1/2 text-center lg:text-left relative z-10">
                                        <div className="w-14 h-14 rounded-2xl bg-accent-purple/10 flex items-center justify-center mb-6 mx-auto lg:ml-0 lg:mr-auto">
                                            <Ticket className="w-7 h-7 text-accent-purple" />
                                        </div>
                                        <h3 className="text-3xl font-black uppercase font-heading text-slate-900 mb-4">Entry & Trade</h3>
                                        <p className="text-lg text-slate-600 font-medium leading-relaxed">
                                            Surrender your pass to enter. Or, Elite players can <strong className="text-slate-900">purchase a pass</strong> from the store if a qualified player trades theirs.
                                        </p>
                                    </div>
                                    
                                    {/* Creative Graphic Side (Left) */}
                                    <div className="lg:w-1/2 w-full">
                                        <div className="bg-slate-100 rounded-[2.5rem] relative min-h-[300px] p-8 overflow-hidden flex items-center justify-center shadow-xl shadow-slate-200/50 group-hover:shadow-accent-purple/20 transition-all duration-500 border border-slate-200">
                                            <div className="absolute inset-0 bg-gradient-to-tr from-accent-purple/10 to-transparent opacity-50" />
                                            
                                            <div className="relative z-10 flex items-center justify-center w-full h-full">
                                                {/* Pass 1 (Surrender) */}
                                                <div className="absolute transform -rotate-12 -translate-x-12 hover:z-20 transition-transform hover:scale-110 duration-500">
                                                    <div className="w-36 h-48 bg-slate-900 rounded-2xl border-4 border-slate-800 shadow-2xl p-4 flex flex-col items-center justify-between">
                                                        <div className="w-full text-center border-b border-slate-700 pb-3"><Trophy className="w-6 h-6 text-primary mx-auto mb-2"/><span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Pass</span></div>
                                                        <div className="bg-red-500/20 text-red-500 text-[10px] font-black uppercase px-4 py-1.5 rounded-full border border-red-500/30">Surrender</div>
                                                    </div>
                                                </div>
                                                {/* Pass 2 (Trade) */}
                                                <div className="absolute transform rotate-12 translate-x-12 translate-y-4 hover:z-20 transition-transform hover:scale-110 duration-500">
                                                    <div className="w-36 h-48 bg-white rounded-2xl border-4 border-slate-200 shadow-2xl p-4 flex flex-col items-center justify-between">
                                                        <div className="w-full text-center border-b border-slate-200 pb-3"><DollarSign className="w-6 h-6 text-accent-purple mx-auto mb-2"/><span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Market</span></div>
                                                        <div className="bg-accent-purple/10 text-accent-purple text-[10px] font-black uppercase px-4 py-1.5 rounded-full border border-accent-purple/20">Trade</div>
                                                    </div>
                                                </div>
                                                {/* Exchange Icon */}
                                                <div className="absolute z-30 w-14 h-14 bg-white rounded-full shadow-xl border border-slate-200 flex items-center justify-center text-slate-400">
                                                    <ArrowRight className="w-6 h-6" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Step 3: The Prize */}
                                <div className="relative flex flex-col lg:flex-row items-center gap-12 lg:gap-24 group">
                                    {/* Number Badge */}
                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white border-4 border-slate-100 rounded-full hidden lg:flex items-center justify-center font-black text-2xl font-heading text-slate-300 group-hover:border-[#FFD700] group-hover:text-[#FFD700] transition-colors z-20 shadow-sm">
                                        3
                                    </div>
                                    
                                    {/* Text Content (Left) */}
                                    <div className="lg:w-1/2 text-center lg:text-right relative z-10">
                                        <div className="w-14 h-14 rounded-2xl bg-[#FFD700]/10 flex items-center justify-center mb-6 mx-auto lg:ml-auto lg:mr-0">
                                            <DollarSign className="w-7 h-7 text-[#FFD700]" />
                                        </div>
                                        <h3 className="text-3xl font-black uppercase font-heading text-slate-900 mb-4">The Prize</h3>
                                        <p className="text-lg text-slate-600 font-medium leading-relaxed">
                                            Zero buy-in. Compete for massive sponsor-backed prize pools, with the ultimate winner taking home <strong className="text-slate-900">70%</strong> of the total pool.
                                        </p>
                                    </div>
                                    
                                    {/* Creative Graphic Side (Right) */}
                                    <div className="lg:w-1/2 w-full">
                                        <div className="bg-slate-900 rounded-[2.5rem] relative min-h-[300px] p-8 overflow-hidden flex items-center justify-center shadow-xl shadow-slate-200/50 group-hover:shadow-[#FFD700]/20 transition-all duration-500">
                                            <div className="absolute inset-0 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuBNO1ULrWeCppVm-zzweHcKyKaZFLBfUyo2A60EScz5R1kmlrnzcQQM6rIgb5iIFj1EKzQn1X2V1mgxjPAmUrxQ3zvLkXfIbJnbBacAo4tbrzVhtaw3m2XiFg6N9d-Rcg8ynLJThFOhKsZ3fE1_BdarOXEJLBpw27-iHEnlbZGbbv3IiXDTp1Dn57dT99FkGl4byBWsot-pgOcJT62TZtDTzL0vepRe-TvZmz4TizzcToEmMcD7yuVZtytL3nwxqBElvdWMwjKQDx0')] bg-cover bg-center opacity-20 mix-blend-overlay" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                                            
                                            <div className="relative z-10 w-full flex justify-center items-center">
                                                {/* Giant 70% Graphic */}
                                                <div className="relative transform group-hover:scale-110 transition-transform duration-700">
                                                    <div className="absolute inset-0 bg-[#FFD700] blur-3xl opacity-20 rounded-full" />
                                                    <div className="w-48 h-48 rounded-full border-8 border-slate-800 flex items-center justify-center relative bg-slate-900/50 backdrop-blur-sm">
                                                        {/* Fake Pie Chart SVG */}
                                                        <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                                            <circle cx="50" cy="50" r="46" fill="transparent" stroke="#FFD700" strokeWidth="8" strokeDasharray="202 289" strokeLinecap="round" />
                                                        </svg>
                                                        <div className="text-center">
                                                            <span className="text-5xl font-black font-heading text-white">70%</span>
                                                            <span className="block text-[10px] font-bold text-[#FFD700] uppercase tracking-widest mt-1">To Winner</span>
                                                        </div>
                                                    </div>
                                                    {/* Floating Money Badge */}
                                                    <div className="absolute -bottom-4 -right-8 bg-white text-slate-900 px-6 py-3 rounded-2xl shadow-2xl border border-slate-200 font-black font-heading text-2xl transform rotate-6">
                                                        {activeCl ? `$${(activeCl.grandPrizeCents * 0.7 / 100).toLocaleString()}` : "$10,500"}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Your upcoming matches */}
                    {upcomingForUser.length > 0 && (
                        <section className="mb-24">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-2 h-8 bg-primary rounded-full" />
                                <h2 className="text-3xl md:text-4xl font-black tracking-tighter font-heading uppercase text-slate-900">
                                    Your Next Match
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {upcomingForUser.slice(0, 2).map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white hover:border-primary/30 transition-colors p-8 shadow-sm"
                                    >
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                                        
                                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                            <div>
                                                <div className="flex items-center gap-2 mb-3">
                                                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest rounded-md">
                                                        {item.leagueName}
                                                    </span>
                                                    {item.isLive && (
                                                        <span className="px-2.5 py-1 bg-red-500/10 text-red-600 text-[10px] font-bold uppercase tracking-widest rounded-md flex items-center gap-1.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> Live
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-2xl font-black font-heading uppercase text-slate-900 mb-1">
                                                    {item.round}
                                                </h3>
                                                <p className="text-muted-foreground font-medium">
                                                    vs <span className="text-slate-900 font-bold">{item.opponent}</span>
                                                </p>
                                                <p className="text-sm text-slate-500 mt-3 flex items-center gap-2">
                                                    <CalendarClock className="w-4 h-4" />
                                                    {item.isLive ? "Happening right now" : item.scheduledDate ? formatInTimezone(item.scheduledDate, userTimezone, { weekday: "long", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Schedule TBD"}
                                                </p>
                                            </div>
                                            
                                            <div className="flex flex-col gap-3 shrink-0">
                                                <PlayerProfileQuickActions
                                                    playerId={item.opponentId}
                                                    playerName={item.opponent}
                                                    isFollowing={item.opponentId ? (following?.followedPlayerIds.includes(item.opponentId) ?? false) : false}
                                                    showFollow={item.opponentId !== user?.id && !isAdmin}
                                                />
                                                <Link
                                                    href={`/champions-league/bracket?championsLeagueId=${item.leagueId}`}
                                                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold rounded-xl transition-colors"
                                                >
                                                    View Bracket <ChevronRight className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Tournament Schedule - logged in users only */}
                    {user && (
                        <section className="mb-24" id="schedule">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-2 h-8 bg-primary rounded-full" />
                                        <h2 className="text-3xl md:text-4xl font-black tracking-tighter font-heading uppercase text-slate-900">
                                            Tournament Schedule
                                        </h2>
                                    </div>
                                    <p className="text-muted-foreground font-medium ml-5">The road to the ultimate showdown.</p>
                                </div>
                                {roundSchedule && roundSchedule.some((r) => r.hasDate) && (
                                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs font-bold uppercase tracking-widest">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        Live Updates
                                    </div>
                                )}
                            </div>

                            {roundSchedule && roundSchedule.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {roundSchedule.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <div
                                                key={item.round}
                                                className={cn(
                                                    "relative p-8 rounded-3xl border transition-all duration-300 group",
                                                    item.highlight 
                                                        ? "bg-slate-900 border-slate-800 shadow-xl" 
                                                        : "bg-slate-50 border-slate-200 hover:border-primary/30",
                                                    item.hasDate && !item.highlight && "border-t-4 border-t-primary/50"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-14 h-14 rounded-2xl flex items-center justify-center mb-6",
                                                    item.highlight ? "bg-white/10 text-white" : "bg-primary/10 text-primary"
                                                )}>
                                                    <Icon className="w-7 h-7" />
                                                </div>
                                                <p className={cn(
                                                    "text-[10px] font-bold uppercase tracking-widest mb-2",
                                                    item.highlight ? "text-slate-400" : "text-slate-500"
                                                )}>
                                                    {item.date}
                                                </p>
                                                <h3 className={cn(
                                                    "text-2xl font-black font-heading uppercase mb-2",
                                                    item.highlight ? "text-white" : "text-slate-900"
                                                )}>
                                                    {item.title}
                                                </h3>
                                                <p className={cn(
                                                    "text-sm font-medium",
                                                    item.highlight ? "text-slate-300" : "text-muted-foreground"
                                                )}>
                                                    {item.desc}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
                                    <CalendarClock className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">Schedule Pending</h3>
                                    <p className="text-muted-foreground font-medium max-w-md mx-auto mb-6">
                                        The match schedule will be generated once the bracket is published and players are seeded.
                                    </p>
                                    {activeCl && (
                                        <Link
                                            href={`/champions-league/bracket?championsLeagueId=${activeCl.id}`}
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-bold transition-colors"
                                        >
                                            View Bracket <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    )}
                                </div>
                            )}
                        </section>
                    )}


                    {/* Partners Bar */}
                    <section className="py-16 border-t border-slate-200">
                        <p className="text-center text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-10">
                            Official Partners
                        </p>
                        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                            <div className="flex items-center gap-2 group cursor-default">
                                <YoutubeIcon className="w-8 h-8 text-slate-800 group-hover:text-[#FF0000] transition-colors" />
                                <span className="font-black text-xl tracking-tighter font-heading text-slate-800">YOUTUBE</span>
                            </div>

                            <div className="flex items-center gap-2 group cursor-default">
                                <TwitchIcon className="w-8 h-8 text-slate-800 group-hover:text-[#9146FF] transition-colors" />
                                <span className="font-black text-xl tracking-tighter font-heading text-slate-800">TWITCH</span>
                            </div>

                            <div className="flex items-center gap-2 group cursor-default">
                                <EASportsIcon className="w-8 h-8 text-slate-800 group-hover:text-[#00FF00] transition-colors" />
                                <span className="font-black text-xl tracking-tighter font-heading text-slate-800">EA SPORTS FC</span>
                            </div>
                        </div>
                    </section>

                </div>
            </main>
            
            <Footer />
        </div>
    );
};

export default ChampionsLeague;
