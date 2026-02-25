"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BarChart3, TrendingUp, ExternalLink, Trophy, Award, Target } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
    useGetMeQuery,
} from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetMyStatisticsQuery,
    useGetMyMatchHistoryQuery,
    useGetHeadToHeadQuery,
    useGetMyCareerTotalsQuery,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { cn } from "@/lib/utils";
import { getLeaguePath } from "@/types/league";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

export default function StatsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myStats = [] } = useGetMyStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const { data: careerTotals } = useGetMyCareerTotalsQuery(undefined, { pollingInterval: 30_000 });
    const { data: myMatchHistory = [] } = useGetMyMatchHistoryQuery({ limit: 50 });
    const [selectedOpponentId, setSelectedOpponentId] = useState<string>("");
    const { data: headToHead } = useGetHeadToHeadQuery(selectedOpponentId, { skip: !selectedOpponentId });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (!myStats?.length) return null;
        const total = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const wins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        return { matchesPlayed: total, winRate };
    }, [myStats]);
    const careerStats = useMemo(() => {
        const totalMatches = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const totalWins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const totalGoals = myStats.reduce((acc, s) => acc + s.goalsFor, 0);
        const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0;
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
                color: "text-blue-500",
                bg: "bg-blue-500/10",
            },
            {
                label: "Goals Scored",
                value: totalGoals.toLocaleString(),
                sub: "Total Goals",
                detail: `${goalsPerGame} / game`,
                icon: Target,
                color: "text-rose-500",
                bg: "bg-rose-500/10",
            },
        ];
    }, [myStats, careerTotals]);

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

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="flex flex-col max-w-[1200px] flex-1">
                            <div className="mb-8">
                                <h1 className="text-4xl font-black leading-tight tracking-tight font-heading">My Stats</h1>
                                <p className="text-muted-foreground text-base font-normal leading-normal mt-1">
                                    Career summary, performance by league, and head-to-head records.
                                </p>
                            </div>

                            {/* Career Summary */}
                            <div className="mb-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {careerStats.map((stat, i) => (
                                        <div key={i} className="bg-card border border-border/50 rounded-2xl p-6 flex flex-col justify-between hover:border-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className={cn("p-3 rounded-xl transition-colors group-hover:bg-opacity-80", stat.bg)}>
                                                    <stat.icon className={cn("w-6 h-6", stat.color)} />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">{stat.label}</p>
                                                <div className="flex items-baseline gap-1 mb-1">
                                                    <h3 className="text-3xl font-black font-heading text-foreground">{stat.value}</h3>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <p className="text-xs font-medium text-muted-foreground">
                                                        {stat.sub}
                                                    </p>
                                                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground")}>
                                                        {stat.detail}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* By league & Head-to-head */}
                            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm">
                                    <div className="bg-muted/30 px-6 py-4 border-b border-border/50">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <BarChart3 className="w-5 h-5 text-primary" />
                                            By league
                                        </h3>
                                    </div>
                                    <div className="p-4 overflow-x-auto">
                                        {myStats.length === 0 ? (
                                            <p className="text-sm text-muted-foreground py-4">No league stats yet.</p>
                                        ) : (
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-border text-left text-muted-foreground">
                                                        <th className="pb-2 pr-4">League</th>
                                                        <th className="pb-2 pr-4">P</th>
                                                        <th className="pb-2 pr-4">W-D-L</th>
                                                        <th className="pb-2 pr-4">GD</th>
                                                        <th className="pb-2 pr-4">Pts</th>
                                                        <th className="pb-2 w-10" aria-label="Link to league" />
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {myStats.slice(0, 10).map((s) => {
                                                        const league = s as { league?: { id?: string; name?: string; division?: { name: string }; seasonTier?: { season?: { name: string } }; gameVersion?: string; season?: { name: string } } };
                                                        const leagueName = league.league?.name ?? s.leagueId;
                                                        const leagueHref = getLeaguePath(s.leagueId, league.league ?? {});
                                                        return (
                                                        <tr key={s.id} className="border-b border-border/50">
                                                            <td className="py-2 pr-4 font-medium truncate max-w-[10rem]" title={leagueName}>
                                                                {leagueName}
                                                            </td>
                                                            <td className="py-2 pr-4">{s.matchesPlayed}</td>
                                                            <td className="py-2 pr-4">{s.wins}-{s.draws}-{s.losses}</td>
                                                            <td className="py-2 pr-4">{(s.goalsFor - s.goalsAgainst) >= 0 ? "+" : ""}{s.goalsFor - s.goalsAgainst}</td>
                                                            <td className="py-2 pr-4">{s.points ?? (s.wins * 3 + s.draws)}</td>
                                                            <td className="py-2">
                                                                <Link
                                                                    href={leagueHref}
                                                                    className="inline-flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                                                                    title={`Open ${leagueName}`}
                                                                    aria-label={`Open ${leagueName}`}
                                                                >
                                                                    <ExternalLink className="size-4" />
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    );
                                                    })}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm">
                                    <div className="bg-muted/30 px-6 py-4 border-b border-border/50">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <TrendingUp className="w-5 h-5 text-primary" />
                                            Head-to-head
                                        </h3>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <select
                                            value={selectedOpponentId}
                                            onChange={(e) => setSelectedOpponentId(e.target.value)}
                                            className="w-full rounded-xl border border-border/50 bg-muted/50 p-3 text-sm"
                                        >
                                            <option value="">Select opponent</option>
                                            {Array.from(new Map(myMatchHistory.map((m) => {
                                                const match = m.match as { player1?: { id: string; profile?: { displayName?: string } }; player2?: { id: string; profile?: { displayName?: string } } } | undefined;
                                                const opp = match?.player1?.id === m.opponentId ? match?.player1 : match?.player2;
                                                return [m.opponentId, opp?.profile?.displayName ?? m.opponentId];
                                            })).entries()).map(([id, name]) => (
                                                <option key={id} value={id}>{name ?? id}</option>
                                            ))}
                                        </select>
                                        {headToHead && (
                                            <>
                                                <div className="flex gap-4 text-center">
                                                    <div className="flex-1 rounded-xl bg-primary/10 border border-primary/20 p-3">
                                                        <p className="text-2xl font-black text-primary">{headToHead.wins}</p>
                                                        <p className="text-xs text-muted-foreground">Wins</p>
                                                    </div>
                                                    <div className="flex-1 rounded-xl bg-muted p-3">
                                                        <p className="text-2xl font-black">{headToHead.draws}</p>
                                                        <p className="text-xs text-muted-foreground">Draws</p>
                                                    </div>
                                                    <div className="flex-1 rounded-xl bg-destructive/10 border border-destructive/20 p-3">
                                                        <p className="text-2xl font-black text-destructive">{headToHead.losses}</p>
                                                        <p className="text-xs text-muted-foreground">Losses</p>
                                                    </div>
                                                </div>
                                                {headToHead.matches?.length > 0 && (
                                                    <div className="mt-4">
                                                        <p className="text-xs font-medium text-muted-foreground mb-2">Last 5 Matches</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {headToHead.matches.slice(0, 5).map((m, idx) => (
                                                                <div 
                                                                    key={idx} 
                                                                    className={cn(
                                                                        "px-2.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5",
                                                                        m.result === "win" 
                                                                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                                                                            : m.result === "loss" 
                                                                                ? "bg-rose-500/10 text-rose-600 border-rose-500/20" 
                                                                                : "bg-muted text-muted-foreground border-border"
                                                                    )}
                                                                >
                                                                    <span className="uppercase">{m.result === "win" ? "W" : m.result === "loss" ? "L" : "D"}</span>
                                                                    <span className="opacity-70">|</span>
                                                                    <span>{m.score}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {selectedOpponentId && !headToHead && (
                                            <p className="text-sm text-muted-foreground">No head-to-head record.</p>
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
