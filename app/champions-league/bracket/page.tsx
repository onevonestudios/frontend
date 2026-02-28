"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Share2, Trophy, BarChart3, Loader2, Crown, ChevronDown, ChevronUp, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    type ChampionsLeagueMatchDto,
    type ChampionsLeagueRound,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

const ROUND_LABELS: Record<ChampionsLeagueRound, string> = {
    ROUND_OF_16: "Round of 16",
    QUARTER_FINAL: "Round of 8 (Quarter-Finals)",
    SEMI_FINAL: "Semi-Finals",
    FINAL: "Final",
};

const ROUND_ORDER: ChampionsLeagueRound[] = ["ROUND_OF_16", "QUARTER_FINAL", "SEMI_FINAL", "FINAL"];

function formatMatchDate(iso: string | null | undefined): string {
    if (!iso) return "TBD";
    try {
        const d = new Date(iso);
        return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    } catch {
        return "TBD";
    }
}

function MatchCard({ m, currentUserId }: { m: ChampionsLeagueMatchDto; currentUserId?: string }) {
    const p1Name = m.player1?.profile?.displayName ?? "TBD";
    const p2Name = m.player2?.profile?.displayName ?? "TBD";
    const p1Initials = p1Name.slice(0, 2).toUpperCase();
    const p2Initials = p2Name.slice(0, 2).toUpperCase();
    const isComplete = m.status === "COMPLETED";
    const p1Won = isComplete && m.winnerId === m.player1Id;
    const p2Won = isComplete && m.winnerId === m.player2Id;

    const isMe1 = currentUserId && m.player1Id === currentUserId;
    const isMe2 = currentUserId && m.player2Id === currentUserId;
    const isMyMatch = isMe1 || isMe2;

    return (
        <div className={cn(
            "bg-card border shadow-sm rounded-xl overflow-hidden transition-all hover:shadow-md min-w-[240px]",
            isComplete ? "border-l-4 border-l-primary" : isMyMatch ? "border-l-4 border-l-emerald-500 ring-2 ring-emerald-500/20" : "border-border/50"
        )}>
            <div className={cn(
                "flex items-center justify-between px-4 py-3 border-b border-border/30",
                p1Won ? "bg-primary/5" : isMe1 ? "bg-emerald-500/10" : "opacity-90"
            )}>
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "size-6 rounded-md flex items-center justify-center text-[10px] font-bold",
                        p1Won ? "bg-primary text-primary-foreground" : isMe1 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {p1Initials}
                    </div>
                    <span className={cn(
                        "font-medium text-sm truncate max-w-[120px]",
                        p1Won && "text-primary font-bold",
                        isMe1 && !p1Won && "text-emerald-600 dark:text-emerald-400 font-bold"
                    )}>
                        {p1Name} {isMe1 && <span className="text-[9px] ml-1 opacity-70">(You)</span>}
                    </span>
                </div>
                <span className={cn("text-sm font-bold tabular-nums", p1Won ? "text-primary" : "text-muted-foreground")}>
                    {m.player1Score != null
                        ? (m.player1PenaltyScore != null && m.player2PenaltyScore != null
                            ? `${m.player1Score} (${m.player1PenaltyScore})`
                            : String(m.player1Score))
                        : "—"}
                </span>
            </div>
            <div className={cn(
                "flex items-center justify-between px-4 py-3",
                p2Won ? "bg-primary/5" : isMe2 ? "bg-emerald-500/10" : "opacity-90"
            )}>
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "size-6 rounded-md flex items-center justify-center text-[10px] font-bold",
                        p2Won ? "bg-primary text-primary-foreground" : isMe2 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {p2Initials}
                    </div>
                    <span className={cn(
                        "font-medium text-sm truncate max-w-[120px]",
                        p2Won && "text-primary font-bold",
                        isMe2 && !p2Won && "text-emerald-600 dark:text-emerald-400 font-bold"
                    )}>
                        {p2Name} {isMe2 && <span className="text-[9px] ml-1 opacity-70">(You)</span>}
                    </span>
                </div>
                <span className={cn("text-sm font-bold tabular-nums", p2Won ? "text-primary" : "text-muted-foreground")}>
                    {m.player2Score != null
                        ? (m.player2PenaltyScore != null && m.player1PenaltyScore != null
                            ? `${m.player2Score} (${m.player2PenaltyScore})`
                            : String(m.player2Score))
                        : "—"}
                </span>
            </div>
            <div className="px-4 py-2 border-t border-border/30 bg-muted/20">
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                    {formatMatchDate(m.scheduledDate ?? null)}
                </p>
            </div>
        </div>
    );
}

const ChampionsLeagueBracket = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlClId = searchParams.get("championsLeagueId");

    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !user });
    const { data: clList = [] } = useGetChampionsLeaguesQuery();
    const selectedClId = urlClId ?? (clList.length > 0 ? clList[0].id : null);
    const { data: cl, isLoading: clLoading } = useGetChampionsLeagueByIdQuery(selectedClId ?? "", { skip: !selectedClId });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isNewUser = user?.profile?.displayName == null;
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

    const matchesByRound = useMemo(() => {
        if (!cl?.matches?.length) return {} as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
        const map: Record<string, ChampionsLeagueMatchDto[]> = {};
        for (const r of ROUND_ORDER) {
            map[r] = [];
        }
        for (const m of cl.matches) {
            if (!map[m.round]) map[m.round] = [];
            map[m.round].push(m);
        }
        for (const r of ROUND_ORDER) {
            (map[r] as ChampionsLeagueMatchDto[]).sort((a, b) => a.matchOrder - b.matchOrder);
        }
        return map as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
    }, [cl?.matches]);

    const champion = useMemo(() => {
        const finalMatch = matchesByRound["FINAL"]?.[0];
        if (finalMatch?.status === "COMPLETED" && finalMatch.winnerId && finalMatch.winner) {
            return finalMatch.winner;
        }
        return null;
    }, [matchesByRound]);

    // Bracket visibility state
    // If there is a champion, default to hidden (false). If in progress (no champion), default to visible (true).
    // We use a useEffect to set this once data is loaded to avoid hydration mismatch if we guessed.
    const [showBracket, setShowBracket] = useState(true);

    // Effect to auto-hide bracket if there is a champion when data loads
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    if (champion && isInitialLoad) {
        setShowBracket(false);
        setIsInitialLoad(false);
    }

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/champions-league/bracket"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="max-w-[1200px] w-full px-4">
                            <div className="flex flex-wrap justify-between items-end gap-3 p-4">
                                <div className="flex min-w-72 flex-col gap-3">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">Elite Series</span>
                                        {clList.length > 1 && (
                                            <select
                                                className="rounded-xl border border-border/50 bg-card px-3 py-1.5 text-sm font-bold text-foreground"
                                                value={selectedClId ?? ""}
                                                onChange={(e) => {
                                                    const id = e.target.value;
                                                    if (id) router.push(`/champions-league/bracket?championsLeagueId=${id}`);
                                                }}
                                            >
                                                {clList.map((c) => (
                                                    <option key={c.id} value={c.id}>{c.name}</option>
                                                ))}
                                            </select>
                                        )}
                                    </div>
                                    <h1 className="text-5xl font-black leading-tight tracking-tight font-heading">
                                        {cl ? cl.name : "Champions League"}
                                    </h1>
                                    <p className="text-muted-foreground text-base font-medium leading-normal max-w-2xl">
                                        Elite knockout for the top 16 players. Progression is tracked live.
                                    </p>
                                </div>
                                <div className="flex gap-4">
                                    <button className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-card border border-border/50 text-foreground text-sm font-bold shadow-sm hover:shadow-md transition-all gap-2">
                                        <Share2 className="w-4 h-4" /> Share
                                    </button>
                                    <Link href="/rules" className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-card border border-border/50 text-foreground text-sm font-bold shadow-sm hover:shadow-md transition-all">
                                        View Rules
                                    </Link>
                                </div>
                            </div>

                            {clLoading && (
                                <div className="flex justify-center py-16">
                                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                </div>
                            )}

                            {!clLoading && cl && (
                                <>
                                    {/* Champion Celebration Banner */}
                                    {champion && (
                                        <div className="mb-12 relative overflow-hidden rounded-[2rem] border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-8 sm:p-12 text-center shadow-2xl shadow-amber-500/10">
                                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent blur-3xl pointer-events-none" />
                                            <div className="relative z-10 flex flex-col items-center justify-center gap-6">
                                                <div className="relative">
                                                    <div className="absolute -inset-4 bg-amber-500/20 blur-xl rounded-full animate-pulse" />
                                                    <Trophy className="size-24 text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                                                    <Crown className="absolute -top-6 left-1/2 -translate-x-1/2 size-12 text-amber-400 fill-amber-400 rotate-12" />
                                                </div>
                                                
                                                <div className="space-y-2">
                                                    <p className="text-sm font-black uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400">
                                                        The Champion
                                                    </p>
                                                    <h2 className="text-4xl sm:text-6xl font-black font-heading tracking-tight text-foreground">
                                                        {champion.profile?.displayName ?? "Champion"}
                                                    </h2>
                                                    <div className="flex items-center justify-center gap-2 mt-4">
                                                        <span className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-lg font-black tracking-tight shadow-sm">
                                                            {cl ? `$${(cl.grandPrizeCents / 100).toLocaleString()} USD` : "—"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {champion.profile?.avatarUrl && (
                                                    <div className="relative size-24 rounded-2xl overflow-hidden border-4 border-amber-500/30 shadow-xl">
                                                        <Image 
                                                            src={champion.profile.avatarUrl} 
                                                            alt={champion.profile.displayName ?? "Champion"}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Bracket Toggle (only if champion exists) */}
                                    {champion && (
                                        <div className="flex justify-center mb-8">
                                            <button
                                                onClick={() => setShowBracket(!showBracket)}
                                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-card border border-border/50 hover:bg-muted/50 hover:border-primary/30 transition-all shadow-sm font-bold text-sm group"
                                            >
                                                {showBracket ? (
                                                    <>
                                                        <EyeOff className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                        Hide Bracket
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                        View Tournament Bracket
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}

                                    {/* Bracket: rounds as columns */}
                                    {showBracket && (
                                    <div className="relative w-full overflow-x-auto pb-16 custom-scrollbar pt-8 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <div className="flex justify-center gap-16 min-w-max px-8">
                                            {ROUND_ORDER.map((round, roundIndex) => {
                                                const matches = matchesByRound[round] ?? [];
                                                if (matches.length === 0) return null;
                                                const isFinal = round === "FINAL";
                                                return (
                                                    <div key={round} className="flex flex-col items-center gap-8 relative">
                                                        <div className="flex items-center justify-center mb-4">
                                                            <div className="px-4 py-1.5 rounded-full bg-muted/50 border border-border/50 text-[10px] font-black text-muted-foreground uppercase tracking-[0.15em] shadow-sm">
                                                                {ROUND_LABELS[round]}
                                                            </div>
                                                        </div>
                                                        <div className={cn(
                                                            "flex flex-col justify-center h-full gap-8",
                                                            isFinal && "py-4"
                                                        )}>
                                                            {matches.map((m, i) => (
                                                                <div key={m.id} className={cn(
                                                                    "relative flex items-center",
                                                                    isFinal ? "p-1 rounded-[1.5rem] bg-gradient-to-br from-primary/20 via-accent/10 to-primary/20 shadow-xl" : ""
                                                                )}>
                                                                    {/* Connector to next round (right side) - skip for Final */}
                                                                    {!isFinal && (
                                                                        <div className="absolute -right-8 top-1/2 w-8 h-px bg-border/50 hidden md:block" />
                                                                    )}
                                                                    
                                                                    {isFinal ? (
                                                                        <div className="bg-card rounded-2xl p-3 w-[280px]">
                                                                            <div className="flex items-center justify-center gap-2 mb-3">
                                                                                <Trophy className="size-5 text-primary" />
                                                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Grand Final</span>
                                                                            </div>
                                                                            <MatchCard m={m} currentUserId={user?.id} />
                                                                        </div>
                                                                    ) : (
                                                                        <MatchCard m={m} currentUserId={user?.id} />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {/* Champion Column (if exists) */}
                                            {champion && (
                                                <div className="flex flex-col items-center gap-8 relative">
                                                    <div className="flex items-center justify-center mb-4">
                                                        <div className="px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.15em] shadow-sm">
                                                            Champion
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col justify-center h-full py-4">
                                                        <div className="relative flex items-center p-1 rounded-[1.5rem] bg-gradient-to-br from-amber-500/20 via-yellow-500/10 to-amber-500/20 shadow-xl shadow-amber-500/10">
                                                            {/* Connector from Final */}
                                                            <div className="absolute -left-8 top-1/2 w-8 h-px bg-border/50 hidden md:block" />
                                                            
                                                            <div className="bg-card rounded-2xl p-6 w-[280px] flex flex-col items-center gap-4 text-center">
                                                                <div className="relative">
                                                                    <Trophy className="size-12 text-amber-500" />
                                                                    <Crown className="absolute -top-4 -right-4 size-8 text-amber-400 fill-amber-400 rotate-12 animate-bounce" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">Winner</p>
                                                                    <p className="text-xl font-black font-heading text-foreground">{champion.profile?.displayName ?? "Champion"}</p>
                                                                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-1">
                                                                        {cl ? `$${(cl.grandPrizeCents / 100).toLocaleString()}` : ""}
                                                                    </p>
                                                                </div>
                                                                {champion.profile?.avatarUrl && (
                                                                    <div className="relative size-16 rounded-xl overflow-hidden border-2 border-amber-500/30">
                                                                        <Image 
                                                                            src={champion.profile.avatarUrl} 
                                                                            alt={champion.profile.displayName ?? "Champion"}
                                                                            fill
                                                                            className="object-cover"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )}
                                </>
                            )}

                            {!clLoading && !cl && selectedClId && (
                                <div className="py-16 text-center text-muted-foreground font-medium">Competition not found.</div>
                            )}

                            {!clLoading && !selectedClId && clList.length === 0 && (
                                <div className="py-16 text-center text-muted-foreground font-medium">No Champions League competition yet. Check back later.</div>
                            )}

                            {/* Footer / Status bar */}
                            <div className="mt-20 border-t border-border/50 py-12 flex flex-wrap gap-12 items-center justify-between px-4">
                                <div className="flex items-center gap-12">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Grand Prize</span>
                                        <span className="text-3xl font-black text-primary">
                                            {cl ? `$${(cl.grandPrizeCents / 100).toLocaleString()} USD` : "—"}
                                        </span>
                                    </div>
                                    <div className="h-16 w-px bg-border/50"></div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Participants</span>
                                        <span className="text-3xl font-black">
                                            {cl?.participants?.length ?? cl?._count?.participants ?? 0} Elite Players
                                        </span>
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
};

export default ChampionsLeagueBracket;
