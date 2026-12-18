"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Trophy, Users, Grid3X3, GitBranch, CalendarClock, ArrowRight, ChevronRight } from "lucide-react";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    useGetMyChampionsLeaguesQuery,
    type ChampionsLeagueRound,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import LandingNav from "@/components/landing/LandingNav";
import ChampionsStory from "@/components/landing/ChampionsStory";
import s from "@/components/landing/story.module.css";
import Footer from "@/components/Footer";
import { PlayerProfileQuickActions } from "@/components/social/PlayerProfileQuickActions";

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
    const { data: user } = useGetMeQuery();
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
        <div className="overflow-x-clip selection:bg-primary selection:text-foreground">
            <LandingNav />
            <main className={s.story}>
                <ChampionsStory league={activeCl} />
                <div className="relative z-10 mx-auto max-w-7xl px-6">
                    {/* Your upcoming matches */}
                    {upcomingForUser.length > 0 && (
                        <section className="py-14 scroll-mt-20">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="size-2.5 bg-primary rounded-full" />
                                <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter">
                                    Your next match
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
                                                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-primary hover:bg-foreground hover:text-white text-sm font-bold rounded-full transition-colors"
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
                        <section className="py-14 scroll-mt-20" id="schedule">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="size-2.5 bg-primary rounded-full" />
                                        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter">
                                            Tournament schedule
                                        </h2>
                                    </div>
                                    <p className="text-muted-foreground font-medium ml-5">All times shown in {userTimezone}.</p>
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
                                                        ? "bg-foreground border-foreground shadow-lg"
                                                        : "bg-white border-slate-200 hover:border-primary",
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
                                                    "text-2xl font-bold tracking-tight mb-2",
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
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-foreground hover:text-white rounded-full font-bold transition-colors"
                                        >
                                            View Bracket <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    )}
                                </div>
                            )}
                        </section>
                    )}


                    {/* Partners Bar */}
                    <section className="py-12 border-t border-slate-200">
                        <p className="text-center text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-10">
                            Official Partners
                        </p>
                        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 text-foreground">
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
