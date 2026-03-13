"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Play, Trophy, Users, Grid3X3, GitBranch, CalendarClock } from "lucide-react";
import { format } from "date-fns";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    useGetMyChampionsLeaguesQuery,
    type ChampionsLeagueRound,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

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

const ChampionsLeague = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: clList = [] } = useGetChampionsLeaguesQuery(undefined, { pollingInterval: 30_000 });
    const clListForUser = useMemo(() => clList.filter((c) => c.status !== "DRAFT"), [clList]);
    const activeCl = clListForUser.find((c) => c.status === "OPEN" || c.status === "IN_PROGRESS") ?? clListForUser[0];
    const { data: bracketData } = useGetChampionsLeagueByIdQuery(activeCl?.id ?? "", { skip: !activeCl?.id, pollingInterval: 30_000 });
    const { data: myChampionsLeagues = [] } = useGetMyChampionsLeaguesQuery(undefined, { skip: !user, pollingInterval: 30_000 });
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !user });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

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
                    ? `${format(minDate, "MMM d, HH:mm")} – ${format(maxDate, "MMM d, HH:mm")}`
                    : format(minDate, "MMM d, HH:mm")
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
    }, [bracketData?.matches]);

    const upcomingForUser = useMemo(() => {
        const out: { leagueName: string; leagueId: string; round: string; opponent: string; scheduledDate: string | null; isLive: boolean }[] = [];
        for (const entry of myChampionsLeagues) {
            const next = entry.nextMatch;
            if (!next) continue;
            if (next.scheduledDate || next.status === "IN_PLAY") {
                out.push({
                    leagueName: entry.championsLeague.name,
                    leagueId: entry.championsLeague.id,
                    round: ROUND_LABELS[next.round],
                    opponent: next.opponent?.profile?.displayName ?? "TBD",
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
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/champions-league"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="max-w-[1200px] mx-auto px-8 lg:px-12 py-12">
                        {/* Hero Section */}
                        <section className="py-12 lg:py-16">
                            <div className="flex flex-col lg:flex-row gap-16 items-center">
                                <div className="w-full lg:w-1/2 flex flex-col gap-10">
                                    <div className="flex items-center gap-4">
                                        <span className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                                            Sponsor-Backed
                                        </span>
                                        <span className="px-4 py-1.5 bg-accent/10 text-accent text-[10px] font-black uppercase tracking-widest rounded-full border border-accent/20">
                                            Free Entry
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-6">
                                        <h1 className="text-6xl lg:text-8xl font-black leading-tight tracking-tighter font-heading uppercase">
                                            CHAMPIONS <br />
                                            <span className="text-primary italic">LEAGUE</span>
                                        </h1>
                                        <p className="text-xl text-muted-foreground max-w-lg font-medium leading-relaxed">
                                            The pinnacle of oneVone Play. The top players from our elite leagues qualify for this prestigious showdown. Zero buy-in, ultimate glory.
                                        </p>
                                    </div>

                                    {/* Stats / Prize Pool Display */}
                                    <div className="flex flex-wrap gap-6">
                                        <div className="flex-1 min-w-[240px] p-8 rounded-3xl bg-card border border-border/50 shadow-xl relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 relative z-10">Grand Prize</p>
                                            <p className="text-5xl font-black bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] text-transparent bg-clip-text animate-pulse relative z-10">
                                                {activeCl ? `$${(activeCl.grandPrizeCents / 100).toLocaleString()}` : "$5,000"}
                                            </p>
                                        </div>
                                        <div className="flex-1 min-w-[240px] p-8 rounded-3xl bg-card border border-border/50 shadow-xl relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent"></div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 relative z-10">Qualification</p>
                                            <p className="text-2xl font-black relative z-10 leading-tight">Elite Tier <br />Top Performers</p>
                                        </div>
                                    </div>
                                    {activeCl?.startDate != null && activeCl?.endDate != null && (
                                        <p className="text-sm font-medium text-muted-foreground">
                                            Competition window:{" "}
                                            {new Date(activeCl.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                                            {" – "}
                                            {new Date(activeCl.endDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-6">
                                        <a href="#live" className="flex items-center gap-3 min-w-[180px] justify-center rounded-2xl h-16 px-10 bg-primary text-primary-foreground text-lg font-black shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all">
                                            <Play className="w-6 h-6 fill-current" />
                                            Watch Live
                                        </a>
                                        <Link
                                            href={activeCl ? `/champions-league/bracket?championsLeagueId=${activeCl.id}` : "/champions-league/bracket"}
                                            className="flex items-center gap-3 min-w-[180px] justify-center rounded-2xl h-16 px-10 bg-card border border-border/50 text-foreground text-lg font-black hover:bg-muted/50 transition-all shadow-lg"
                                        >
                                            View Bracket
                                        </Link>
                                    </div>
                                </div>

                                <div className="w-full lg:w-1/2 relative group">
                                    <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl rotate-3 group-hover:rotate-0 transition-all duration-700 border-[12px] border-card bg-gradient-to-br from-primary/30 to-accent/30 p-2">
                                        <div className="w-full h-full rounded-2xl bg-cover bg-center shadow-inner" style={{ backgroundImage: `url("https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=60")` }}></div>
                                    </div>
                                    {/* Floating Badge */}
                                    <div className="absolute -bottom-8 -left-8 bg-card/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl flex items-center gap-6 animate-bounce border border-primary/20">
                                        <div className="bg-primary/20 p-4 rounded-2xl shadow-inner">
                                            <Trophy className="w-8 h-8 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Season Peak</p>
                                            <p className="text-2xl font-black font-heading">Global Top 0.1%</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Your upcoming matches */}
                        {upcomingForUser.length > 0 && (
                            <section className="py-10">
                                <h2 className="text-2xl font-black tracking-tight font-heading uppercase mb-6 flex items-center gap-2">
                                    <CalendarClock className="size-6 text-amber-500" />
                                    Your next match
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {upcomingForUser.slice(0, 2).map((item, idx) => (
                                        <Link
                                            key={idx}
                                            href={`/champions-league/bracket?championsLeagueId=${item.leagueId}`}
                                            className="group flex items-center justify-between gap-4 p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all shadow-lg"
                                        >
                                            <div>
                                                <p className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-1">{item.leagueName}</p>
                                                <p className="text-lg font-black font-heading uppercase">{item.round} · vs {item.opponent}</p>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {item.isLive ? "Live now" : item.scheduledDate ? format(new Date(item.scheduledDate), "EEEE, MMM d · HH:mm") : "TBD"}
                                                </p>
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 group-hover:text-amber-500">
                                                View bracket →
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Tournament Schedule */}
                        <section className="py-24" id="schedule">
                            <div className="flex items-center justify-between mb-12">
                                <hgroup>
                                    <h2 className="text-4xl font-black tracking-tight font-heading uppercase mb-2">Tournament Schedule</h2>
                                    <p className="text-muted-foreground font-medium uppercase text-[10px] tracking-[0.2em]">Don&apos;t miss a single match</p>
                                </hgroup>
                                {roundSchedule && roundSchedule.some((r) => r.hasDate) && (
                                    <div className="text-primary font-black text-[10px] tracking-widest bg-primary/10 border border-primary/20 px-6 py-2.5 rounded-full uppercase">LIVE UPDATES</div>
                                )}
                            </div>
                            {roundSchedule && roundSchedule.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {roundSchedule.map((item) => (
                                        <div
                                            key={item.round}
                                            className={cn(
                                                "group relative flex flex-col gap-6 p-8 rounded-2xl bg-card shadow-xl transition-all hover:-translate-y-2 border border-border/50",
                                                item.hasDate ? "border-l-8 border-l-primary" : "border-l-8 border-l-muted",
                                                item.highlight ? "bg-primary/5 border-primary/20 shadow-primary/5" : ""
                                            )}
                                        >
                                            <div className={cn(
                                                "size-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 shadow-lg",
                                                item.hasDate ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                            )}>
                                                <item.icon className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <p className={cn(
                                                    "text-[10px] font-black uppercase tracking-widest mb-2",
                                                    item.highlight ? "text-primary" : "text-muted-foreground"
                                                )}>{item.date}</p>
                                                <p className="text-2xl font-black font-heading uppercase mb-3">{item.title}</p>
                                                <p className="text-sm text-muted-foreground font-medium underline-offset-4 decoration-primary/30 group-hover:underline">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-border/50 bg-card/60 p-10 text-center">
                                    <p className="text-muted-foreground font-medium">Schedule will be set when the bracket is published. Check back soon or view the bracket for updates.</p>
                                    {activeCl && (
                                        <Link
                                            href={`/champions-league/bracket?championsLeagueId=${activeCl.id}`}
                                            className="inline-flex items-center gap-2 mt-4 text-primary font-bold hover:underline"
                                        >
                                            View Bracket
                                            <span aria-hidden>→</span>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Live Stream Section */}
                        <section className="py-24 scroll-mt-24" id="live">
                            <div className="flex flex-col gap-8">
                                <div className="flex items-center gap-6">
                                    <span className="flex size-4 rounded-full bg-accent animate-pulse shadow-[0_0_15px_rgba(var(--accent),0.8)]"></span>
                                    <h2 className="text-4xl font-black font-heading uppercase tracking-tight text-foreground">Live Global Feed</h2>
                                </div>
                                <div className="aspect-video w-full rounded-[3rem] bg-black overflow-hidden shadow-2xl relative border-[12px] border-card group">
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/60 backdrop-blur-md transition-all group-hover:backdrop-blur-none cursor-pointer z-10">
                                        <div className="size-24 rounded-full bg-primary flex items-center justify-center shadow-2xl group-hover:scale-125 transition-all duration-500">
                                            <Play className="w-10 h-10 text-primary-foreground fill-current ml-1" />
                                        </div>
                                        <p className="mt-8 text-white font-black text-2xl uppercase tracking-[0.2em]">Stream Offline</p>
                                        <p className="text-white/60 font-bold uppercase text-[10px] tracking-widest mt-2">
                                            {activeCl?.startDate ? `Broadcast starts ${format(new Date(activeCl.startDate), "MMM d, HH:mm")}` : "Broadcast starts when competition opens"}
                                        </p>
                                    </div>
                                    <div className="w-full h-full bg-cover bg-center transition-transform duration-[2s] group-hover:scale-110" style={{ backgroundImage: `url("https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=60")` }}></div>
                                </div>
                            </div>
                        </section>

                        {/* Partners Bar */}
                        <section className="py-20 border-t border-border/50">
                            <p className="text-center text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] mb-12">Exclusive Partners</p>
                            <div className="flex flex-wrap justify-center items-center gap-16 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                                {[1, 2, 3, 4, 5].map((_, i) => (
                                    <div key={i} className="h-12 w-40 bg-card border border-border/50 rounded-2xl flex items-center justify-center text-[10px] font-black text-muted-foreground group hover:border-primary/30 transition-all cursor-pointer">
                                        <span className="group-hover:text-primary transition-colors">PARTNER {i + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <footer className="border-t border-border/50 bg-card/50 py-20 mt-12">
                        <div className="max-w-[1200px] mx-auto px-10">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
                                <div className="space-y-6">
                                    <h3 className="text-2xl font-black font-heading italic text-primary">oneVone <span className="font-light text-foreground">Play</span></h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">The ultimate platform for competitive 1v1 football. Join the leagues, master the meta, and rise to global glory.</p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em] mb-8">Tournament</h4>
                                    <ul className="space-y-4 text-sm font-bold text-muted-foreground">
                                        <li><a href="#" className="hover:text-primary transition-colors">Hall of Fame</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Official Rulebook</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Prize Pool Structure</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Competitive Integrity</a></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em] mb-8">Community</h4>
                                    <ul className="space-y-4 text-sm font-bold text-muted-foreground">
                                        <li><a href="#" className="hover:text-primary transition-colors">Discord Headquarters</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Twitter / X</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Instagram Premium</a></li>
                                        <li><a href="#" className="hover:text-primary transition-colors">Twitch Official</a></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em] mb-8">Season Updates</h4>
                                    <p className="text-sm text-muted-foreground mb-6 font-medium">Get exclusive notifications about upcoming seasons and drops.</p>
                                    <div className="flex gap-2">
                                        <input type="email" placeholder="Join the list" className="flex-1 px-5 py-3 rounded-xl border border-border/50 bg-muted text-sm font-bold focus:ring-2 focus:ring-primary shadow-inner" />
                                        <button className="px-5 py-3 bg-primary text-primary-foreground rounded-xl font-black shadow-lg shadow-primary/20 hover:scale-105 transition-all">→</button>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-20 pt-10 border-t border-border/30 text-center">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">
                                    © 2024 oneVone Studios. All Rights Reserved. Not affiliated with EA Sports.
                                </p>
                            </div>
                        </div>
                    </footer>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        recentForm={recentForm}
                        personalStats={personalStats}
                    />
                )}
            </div>
        </RouteGuard>
    );
};

export default ChampionsLeague;
