"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BarChart3, TrendingUp, ExternalLink, Trophy, Award, Target, ChevronLeft, ChevronRight } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
    useGetMeQuery,
} from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetMyStatisticsQuery,
    useGetMyCombinedStatisticsQuery,
    useGetMyMatchHistoryQuery,
    useGetHeadToHeadQuery,
    useGetMyCareerTotalsQuery,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyAchievementsQuery } from "@/lib/redux/features/achievements/achievementsApiSlice";
import {
    isDummyDataEnabled,
    DUMMY_MY_STATISTICS,
    DUMMY_COMBINED_STATISTICS,
    DUMMY_CAREER_TOTALS,
    DUMMY_MATCH_HISTORY,
    getDummyHeadToHead,
} from "@/lib/dummy/stats";
import { cn } from "@/lib/utils";
import { getLeaguePath } from "@/types/league";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { AchievementGrid } from "@/components/achievements/AchievementGrid";

export default function StatsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myStats = [] } = useGetMyStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const { data: careerTotals } = useGetMyCareerTotalsQuery(undefined, { pollingInterval: 30_000 });
    const { data: achievements = [] } = useGetMyAchievementsQuery();
    const { data: myMatchHistory = [] } = useGetMyMatchHistoryQuery({ limit: 50 });
    const [selectedOpponentId, setSelectedOpponentId] = useState<string>("");
    const { data: headToHead } = useGetHeadToHeadQuery(selectedOpponentId, { skip: !selectedOpponentId });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const sortedStats = useMemo(() => {
        if (!myStats) return [];
        return [...myStats].sort((a: any, b: any) => {
            const leagueA = a.league;
            const leagueB = b.league;
            
            // Try to sort by season start date, then created at
            const dateA = new Date(leagueA?.seasonStartDate || leagueA?.createdAt || 0).getTime();
            const dateB = new Date(leagueB?.seasonStartDate || leagueB?.createdAt || 0).getTime();
            
            return dateB - dateA;
        });
    }, [myStats]);

    const totalPages = Math.ceil(sortedStats.length / itemsPerPage);
    const paginatedStats = sortedStats.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
    const careerStats = useMemo(() => {
        const totalMatches = combinedStats?.matchesPlayed ?? 0;
        const totalWins = combinedStats?.wins ?? 0;
        const totalGoals = combinedStats?.goalsFor ?? 0;
        const winRate = combinedStats?.winRate ?? 0;
        const goalsPerGame = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(1) : "0";
        const clPlayed = careerTotals?.championsLeaguesPlayed ?? 0;
        const clWon = careerTotals?.championsLeaguesWon ?? 0;
        const leaguesPlayed = careerTotals?.leaguesPlayed ?? 0;
        const leaguesWon = careerTotals?.leaguesWon ?? 0;

        return [
            {
                label: "Win Rate",
                value: `${winRate}%`,
                sub: "Success Rate",
                detail: `${totalMatches} Matches`,
                icon: TrendingUp,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
            },
            {
                label: "Champions League",
                value: `${clPlayed} / ${clWon}`,
                sub: "Played / Won",
                detail: `${clWon} Titles`,
                icon: Trophy,
                color: "text-amber-500",
                bg: "bg-amber-500/10",
            },
            {
                label: "Leagues",
                value: `${leaguesPlayed} / ${leaguesWon}`,
                sub: "Played / Won",
                detail: `${leaguesWon} Titles`,
                icon: Award,
                color: "text-primary",
                bg: "bg-primary/10",
            },
            {
                label: "Goals Scored",
                value: totalGoals.toLocaleString(),
                sub: "Total Goals",
                detail: `${goalsPerGame} / game`,
                icon: Target,
                color: "text-primary",
                bg: "bg-primary/10",
            },
        ];
    }, [combinedStats, careerTotals]);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/stats"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 md:p-10 lg:p-12 flex flex-1 justify-center relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background pointer-events-none" />
                        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

                        <div className="flex flex-col max-w-[1400px] flex-1 relative z-10">
                            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                                <div className="space-y-4">
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest w-fit">
                                        <BarChart3 className="size-4" />
                                        Performance
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tighter font-heading text-foreground">
                                        My Stats
                                    </h1>
                                    <p className="text-muted-foreground text-lg font-medium leading-normal max-w-xl">
                                        Your comprehensive career summary, league-by-league breakdown, and head-to-head records.
                                    </p>
                                </div>
                            </div>

                            {/* Career Summary */}
                            <div className="mb-12">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {careerStats.map((stat, i) => (
                                        <div key={i} className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-[2rem] p-8 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 group relative overflow-hidden">
                                            <div className={cn("absolute -top-10 -right-10 w-40 h-40 blur-[50px] rounded-full pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity", stat.bg.replace('/10', ''))} />
                                            
                                            <div className="flex justify-between items-start mb-6 relative z-10">
                                                <div className={cn("p-4 rounded-[1.25rem] transition-transform group-hover:scale-110 shadow-sm border border-border/50", stat.bg)}>
                                                    <stat.icon className={cn("w-7 h-7", stat.color)} />
                                                </div>
                                            </div>
                                            <div className="relative z-10">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-2">{stat.label}</p>
                                                <div className="flex items-baseline gap-1 mb-2">
                                                    <h3 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground drop-shadow-sm">{stat.value}</h3>
                                                </div>
                                                <div className="flex items-center justify-between pt-4 border-t border-border/50 mt-4">
                                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                                        {stat.sub}
                                                    </p>
                                                    <span className={cn("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg bg-background border border-border/50 text-foreground")}>
                                                        {stat.detail}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mb-12">
                                <div className="mb-6 flex items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-2xl font-black font-heading tracking-tight text-foreground">
                                            Achievements
                                        </h2>
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            Unlock milestones as you play, win, and progress.
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-border/50 bg-card/50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                        {achievements.length} unlocked
                                    </div>
                                </div>
                                <AchievementGrid achievements={achievements} />
                            </div>

                            {/* By league & Head-to-head */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                <div className="lg:col-span-7 bg-card/60 backdrop-blur-xl border border-border/50 rounded-[2.5rem] overflow-hidden shadow-xl flex flex-col">
                                    <div className="bg-gradient-to-r from-muted/50 to-transparent px-8 py-6 border-b border-border/50">
                                        <h3 className="text-2xl font-black flex items-center gap-3 font-heading tracking-tight">
                                            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                                <BarChart3 className="w-5 h-5" />
                                            </div>
                                            League Performance
                                        </h3>
                                    </div>
                                    <div className="p-0 flex-1 overflow-x-auto">
                                        {myStats.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                                                <div className="size-16 rounded-3xl bg-muted/50 flex items-center justify-center mb-4 ring-1 ring-border/50">
                                                    <BarChart3 className="size-8 text-muted-foreground/40" />
                                                </div>
                                                <p className="text-lg font-bold text-muted-foreground">No league stats yet.</p>
                                                <p className="text-sm mt-1 text-muted-foreground/70">Join a league to start building your record.</p>
                                            </div>
                                        ) : (
                                            <>
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="border-b border-border/50 text-left bg-muted/10">
                                                            <th className="py-4 px-8 font-black text-[10px] uppercase tracking-widest text-muted-foreground">League</th>
                                                            <th className="py-4 px-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground">P</th>
                                                            <th className="py-4 px-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground">W-D-L</th>
                                                            <th className="py-4 px-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground">GD</th>
                                                            <th className="py-4 px-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Pts</th>
                                                            <th className="py-4 px-8 w-10" aria-label="Link to league" />
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {paginatedStats.map((s) => {
                                                            const league = s as { league?: { id?: string; name?: string; division?: { name: string }; seasonTier?: { season?: { name: string } }; gameVersion?: string; season?: { name: string } } };
                                                            const leagueName = league.league?.name ?? s.leagueId;
                                                            const leagueHref = getLeaguePath(s.leagueId, league.league ?? {});
                                                            return (
                                                            <tr key={s.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors group">
                                                                <td className="py-2 px-8 font-bold text-foreground truncate max-w-[12rem] md:max-w-[16rem]" title={leagueName}>
                                                                    {leagueName}
                                                                </td>
                                                                <td className="py-2 px-4 font-medium text-muted-foreground">{s.matchesPlayed}</td>
                                                                <td className="py-2 px-4 font-mono font-bold tracking-tight">
                                                                    <span className="text-emerald-500">{s.wins}</span>-
                                                                    <span className="text-muted-foreground">{s.draws}</span>-
                                                                    <span className="text-rose-500">{s.losses}</span>
                                                                </td>
                                                                <td className="py-2 px-4 font-bold">{(s.goalsFor - s.goalsAgainst) >= 0 ? "+" : ""}{s.goalsFor - s.goalsAgainst}</td>
                                                                <td className="py-2 px-4 font-black text-lg">{s.points ?? (s.wins * 3 + s.draws)}</td>
                                                                <td className="py-2 px-8 text-right">
                                                                    <Link
                                                                        href={leagueHref}
                                                                        className="inline-flex size-8 items-center justify-center rounded-full bg-muted/50 text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:scale-110 transition-all shadow-sm"
                                                                        title={`Open ${leagueName}`}
                                                                        aria-label={`Open ${leagueName}`}
                                                                    >
                                                                        <ExternalLink className="size-4 ml-0.5 mb-0.5" />
                                                                    </Link>
                                                                </td>
                                                            </tr>
                                                        );
                                                        })}
                                                    </tbody>
                                                </table>
                                                {sortedStats.length > itemsPerPage && (
                                                    <div className="flex items-center justify-between px-8 py-4 border-t border-border/50 bg-muted/5">
                                                        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                                                            Showing <span className="text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-foreground">{Math.min(currentPage * itemsPerPage, sortedStats.length)}</span> of <span className="text-foreground">{sortedStats.length}</span> results
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                                disabled={currentPage === 1}
                                                                className="p-2 rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-muted-foreground hover:text-foreground"
                                                                title="Previous Page"
                                                            >
                                                                <ChevronLeft className="size-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                                disabled={currentPage === totalPages}
                                                                className="p-2 rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-muted-foreground hover:text-foreground"
                                                                title="Next Page"
                                                            >
                                                                <ChevronRight className="size-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="lg:col-span-5 bg-card/60 backdrop-blur-xl border border-border/50 rounded-[2.5rem] overflow-hidden shadow-xl flex flex-col relative group">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
                                    
                                    <div className="bg-gradient-to-r from-muted/50 to-transparent px-8 py-6 border-b border-border/50 relative z-10">
                                        <h3 className="text-2xl font-black flex items-center gap-3 font-heading tracking-tight">
                                            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                                <TrendingUp className="w-5 h-5" />
                                            </div>
                                            Head-to-Head
                                        </h3>
                                    </div>
                                    <div className="p-8 space-y-8 flex-1 relative z-10">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Opponent</label>
                                            <div className="relative group/select">
                                                <select
                                                    value={selectedOpponentId}
                                                    onChange={(e) => setSelectedOpponentId(e.target.value)}
                                                    className="w-full h-14 rounded-2xl border-2 border-border/50 bg-background pl-4 pr-10 text-base font-bold focus:border-primary focus:ring-0 transition-colors appearance-none cursor-pointer"
                                                >
                                                    <option value="">Choose a rival...</option>
                                                    {Array.from(new Map(myMatchHistory.map((m) => {
                                                        const match = m.match as { player1?: { id: string; profile?: { displayName?: string } }; player2?: { id: string; profile?: { displayName?: string } } } | undefined;
                                                        const opp = match?.player1?.id === m.opponentId ? match?.player1 : match?.player2;
                                                        return [m.opponentId, opp?.profile?.displayName ?? m.opponentId];
                                                    })).entries()).map(([id, name]) => (
                                                        <option key={id} value={id}>{name ?? id}</option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground group-focus-within/select:text-primary transition-colors">
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down size-5"><path d="m6 9 6 6 6-6"/></svg>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {headToHead ? (
                                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                                                <div className="flex gap-4 text-center">
                                                    <div className="flex-1 rounded-[1.5rem] bg-emerald-500/10 border border-emerald-500/20 p-5 flex flex-col items-center justify-center hover:scale-105 transition-transform shadow-sm">
                                                        <p className="text-4xl font-black text-emerald-500 font-heading mb-1">{headToHead.wins}</p>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Wins</p>
                                                    </div>
                                                    <div className="flex-1 rounded-[1.5rem] bg-muted/50 border border-border/50 p-5 flex flex-col items-center justify-center hover:scale-105 transition-transform shadow-sm">
                                                        <p className="text-4xl font-black font-heading mb-1">{headToHead.draws}</p>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Draws</p>
                                                    </div>
                                                    <div className="flex-1 rounded-[1.5rem] bg-rose-500/10 border border-rose-500/20 p-5 flex flex-col items-center justify-center hover:scale-105 transition-transform shadow-sm">
                                                        <p className="text-4xl font-black text-rose-500 font-heading mb-1">{headToHead.losses}</p>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">Losses</p>
                                                    </div>
                                                </div>
                                                
                                                {headToHead.matches?.length > 0 && (
                                                    <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                                                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Last 5 Encounters</p>
                                                        <div className="flex flex-wrap gap-3">
                                                            {headToHead.matches.slice(0, 5).map((m, idx) => (
                                                                <div 
                                                                    key={idx} 
                                                                    className={cn(
                                                                        "h-10 px-4 rounded-xl text-sm font-black border-2 flex items-center gap-2 transition-all hover:scale-105",
                                                                        m.result === "win" 
                                                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30" 
                                                                            : m.result === "loss" 
                                                                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30" 
                                                                                : "bg-muted text-foreground border-border/50"
                                                                    )}
                                                                >
                                                                    <span className="uppercase">{m.result === "win" ? "W" : m.result === "loss" ? "L" : "D"}</span>
                                                                    <div className="w-px h-4 bg-current opacity-20" />
                                                                    <span>{m.score}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : selectedOpponentId ? (
                                            <div className="flex flex-col items-center justify-center py-12 text-center bg-muted/10 rounded-2xl border border-border/50 border-dashed">
                                                <Target className="size-10 text-muted-foreground/30 mb-3" />
                                                <p className="font-bold text-lg text-foreground">No history</p>
                                                <p className="text-sm text-muted-foreground max-w-[200px] mt-1">You haven't played against this opponent yet.</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-12 text-center bg-muted/10 rounded-2xl border border-border/50 border-dashed">
                                                <TrendingUp className="size-10 text-muted-foreground/30 mb-3" />
                                                <p className="font-bold text-lg text-foreground">Select a rival</p>
                                                <p className="text-sm text-muted-foreground max-w-[200px] mt-1">Choose an opponent to view your head-to-head record.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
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
}
