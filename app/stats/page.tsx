"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BarChart3, TrendingUp, ExternalLink } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
    useGetMeQuery,
} from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetMyStatisticsQuery,
    useGetMyMatchHistoryQuery,
    useGetHeadToHeadQuery,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { cn } from "@/lib/utils";
import { getLeaguePath } from "@/types/league";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

export default function StatsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myStats = [] } = useGetMyStatisticsQuery(undefined, { pollingInterval: 30_000 });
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
        const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 1000) / 10 : 0;
        const goalsPerGame = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(1) : "0";
        const leaguesOrSeasons = new Set(myStats.map((s) => s.leagueId)).size;
        return [
            { label: "Lifetime Wins", value: totalWins.toLocaleString(), sub: totalMatches > 0 ? `${totalMatches} matches` : "No matches yet", subColor: "text-muted-foreground" },
            { label: "Total Goals", value: totalGoals.toLocaleString(), sub: totalMatches > 0 ? `${goalsPerGame} Goals / Game` : "—", subColor: "text-muted-foreground" },
            { label: "Leagues", value: String(leaguesOrSeasons), sub: "Leagues played", subColor: "text-primary" },
            { label: "Win Rate", value: String(winRate), suffix: "%", progress: Math.round(winRate) },
        ];
    }, [myStats]);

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
                            <div>
                                <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-sm">
                                    <div className="bg-primary/5 px-8 py-5 border-b border-border/50 flex justify-between items-center">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <BarChart3 className="w-5 h-5 text-primary" />
                                            Career Summary
                                        </h3>
                                        <div className="flex gap-4">
                                            <div className="flex items-center gap-1.5 bg-primary/20 px-3 py-1 rounded-full border border-primary/20">
                                                <span className="size-1.5 rounded-full bg-primary"></span>
                                                <span className="text-[10px] font-black uppercase tracking-wider">
                                                    {user?.skillTier || "Unranked"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border/50">
                                        {careerStats.map((stat, i) => (
                                            <div key={i} className="p-10 text-center hover:bg-muted/10 transition-colors">
                                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">{stat.label}</p>
                                                <div className="flex items-baseline justify-center gap-1 mb-2">
                                                    <p className={cn("text-5xl font-black font-heading", i === 0 && "text-primary")}>{stat.value}</p>
                                                    {stat.suffix != null && <p className="text-2xl font-bold opacity-30">{stat.suffix}</p>}
                                                </div>
                                                {stat.sub != null && (
                                                    <p className={cn(
                                                        "text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg inline-block",
                                                        stat.subColor.includes("green") ? "bg-green-500/10" : i === 2 ? "bg-primary/10" : "bg-muted"
                                                    )}>
                                                        {stat.sub}
                                                    </p>
                                                )}
                                                {stat.progress != null && (
                                                    <div className="w-full h-2 bg-muted rounded-full mt-6 overflow-hidden">
                                                        <div className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" style={{ width: `${stat.progress}%` }} />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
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
                                                    <p className="text-xs text-muted-foreground">
                                                        Last matches: {headToHead.matches.slice(0, 5).map((m) => `${m.result === "win" ? "W" : m.result === "loss" ? "L" : "D"} ${m.score}`).join(", ")}
                                                    </p>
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
