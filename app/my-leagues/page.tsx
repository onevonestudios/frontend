"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    Trophy, Calendar, ChevronRight, Loader2, AlertCircle, User, Clock, ChevronDown, ChevronUp, Radio, LogOut, CalendarPlus
} from "lucide-react";
import { getToken, API_BASE_URL } from "@/lib/redux/api/apiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useWithdrawRegistrationMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { LEAGUE_STATUS_LABELS, getLeaguePath, type LeagueStatus } from "@/types/league";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { format } from "date-fns";
import { toast } from "sonner";

const INITIAL_MATCHES = 2;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, error: leaguesError, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, // Refetch every 30s so live matches that finish (→ COMPLETED) drop off "Live now"
    });
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [expandedLeagues, setExpandedLeagues] = useState<Set<string>>(new Set());
    const [statusFilter, setStatusFilter] = useState<"" | LeagueStatus>("");
    const [isDownloadingCalendar, setIsDownloadingCalendar] = useState(false);

    const handleDownloadCalendar = async () => {
        const token = getToken("accessToken");
        if (!token) {
            toast.error("Please sign in to download calendar");
            return;
        }
        setIsDownloadingCalendar(true);
        try {
            const base = API_BASE_URL || "";
            const res = await fetch(`${base}/api/v1/leagues/me/calendar`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Download failed");
            const text = await res.text();
            const blob = new Blob([text], { type: "text/calendar; charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "onevone-matches.ics";
            a.click();
            URL.revokeObjectURL(url);
            toast.success("Calendar downloaded");
        } catch {
            toast.error("Failed to download calendar");
        } finally {
            setIsDownloadingCalendar(false);
        }
    };

    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !!isNewUser });

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) =>
            h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"
        );
    }, [myMatchHistory]);

    const personalStats = useMemo(() => {
        if (!myStats?.length) return null;
        const total = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const wins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        return { matchesPlayed: total, winRate };
    }, [myStats]);

    const toggleLeagueMatches = (leagueId: string) => {
        setExpandedLeagues((prev) => {
            const next = new Set(prev);
            if (next.has(leagueId)) {
                next.delete(leagueId);
            } else {
                next.add(leagueId);
            }
            return next;
        });
    };

    const handleLeaveLeague = async (registrationId: string) => {
        try {
            await withdrawRegistration(registrationId).unwrap();
            toast.success("You have left the league");
            refetch();
        } catch (err: unknown) {
            const raw = err && typeof err === "object" && "data" in err && (err as { data?: { message?: unknown } }).data?.message;
            const message = typeof raw === "string" ? raw : "Failed to leave league";
            toast.error(message);
        }
    };

    const statusOrder: Record<string, number> = {
        IN_PROGRESS: 0,
        REGISTRATION_CLOSED: 1,
        REGISTRATION_OPEN: 2,
        COMPLETED: 3,
        DRAFT: 4,
        CANCELLED: 5,
    };
    const sortedMyLeagues = useMemo(() => {
        if (!myLeagues?.length) return myLeagues ?? [];
        return [...myLeagues].sort((a, b) => {
            const aStart = a.league.season?.startDate ? new Date(a.league.season.startDate).getTime() : 0;
            const bStart = b.league.season?.startDate ? new Date(b.league.season.startDate).getTime() : 0;
            if (bStart !== aStart) {
                return bStart - aStart;
            }
            const aRank = statusOrder[a.league.status] ?? 99;
            const bRank = statusOrder[b.league.status] ?? 99;
            return aRank - bRank;
        });
    }, [myLeagues]);

    const visibleMyLeagues = useMemo(
        () => sortedMyLeagues.filter(({ league }) => league.status !== "DRAFT"),
        [sortedMyLeagues]
    );

    const filteredMyLeagues = useMemo(() => {
        if (!statusFilter) {
            return visibleMyLeagues;
        }
        return visibleMyLeagues.filter(({ league }) => league.status === statusFilter);
    }, [visibleMyLeagues, statusFilter]);

    const statusFilterOptions = useMemo(
        () => (Object.keys(LEAGUE_STATUS_LABELS) as LeagueStatus[]).filter((s) => s !== "DRAFT"),
        []
    );

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/my-leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex flex-col min-h-screen">
                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
                                    <div className="flex flex-col gap-2">
                                        <h2 className="text-4xl font-black font-heading tracking-tight">My Leagues</h2>
                                        <p className="text-muted-foreground font-medium text-lg">
                                            Your leagues and upcoming matches
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-fit mt-1"
                                            onClick={handleDownloadCalendar}
                                            disabled={isDownloadingCalendar}
                                        >
                                            {isDownloadingCalendar ? <Loader2 className="size-4 mr-2 animate-spin" /> : <CalendarPlus className="size-4 mr-2" />}
                                            Add to calendar (iCal)
                                        </Button>
                                        {!isNewUser && (
                                            <div className="flex flex-wrap items-center gap-4 mt-2">
                                                <div className="flex items-center gap-3 text-sm">
                                                    <span className="text-muted-foreground">Matches:</span>
                                                    <span className="font-bold tabular-nums">
                                                        {personalStats?.matchesPlayed ?? "—"}
                                                    </span>
                                                    <span className="text-muted-foreground">Win %:</span>
                                                    <span className="font-bold tabular-nums text-primary">
                                                        {personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground text-sm">Recent form:</span>
                                                    {recentForm.length > 0 ? (
                                                        <div className="flex gap-1.5">
                                                            {recentForm.map((r, i) => (
                                                                <span
                                                                    key={i}
                                                                    className={cn(
                                                                        "size-8 rounded-lg flex items-center justify-center text-xs font-bold",
                                                                        r === "W" && "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                                                                        r === "L" && "bg-destructive/20 text-destructive",
                                                                        r === "D" && "bg-muted text-muted-foreground"
                                                                    )}
                                                                >
                                                                    {r}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">No recent matches</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {visibleMyLeagues.length > 0 && (
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-sm font-medium text-muted-foreground">Status:</span>
                                            <Select
                                                value={statusFilter || "all"}
                                                onValueChange={(v) => setStatusFilter(v === "all" ? "" : (v as LeagueStatus))}
                                            >
                                                <SelectTrigger className="w-[12rem]">
                                                    <SelectValue placeholder="All statuses" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All statuses</SelectItem>
                                                    {statusFilterOptions.map((status) => (
                                                        <SelectItem key={status} value={status}>
                                                            {LEAGUE_STATUS_LABELS[status]}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>

                                {leaguesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load your leagues</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Something went wrong. Please try again.
                                        </p>
                                        <button
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isLeaguesLoading && (
                                    <div className="flex items-center justify-center py-16">
                                        <Loader2 className="size-12 animate-spin text-primary" />
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && (!myLeagues || myLeagues.length === 0) && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues yet</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Join up to two leagues to see your schedule and next matches here.
                                        </p>
                                        <Link
                                            href="/leagues"
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90"
                                        >
                                            Discover Leagues
                                        </Link>
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && visibleMyLeagues.length > 0 && filteredMyLeagues.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues match this filter</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Try selecting &quot;All statuses&quot; or another status.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setStatusFilter("")}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90"
                                        >
                                            Show all
                                        </button>
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && visibleMyLeagues.length > 0 && filteredMyLeagues.length > 0 && (
                                    <div className="space-y-8">
                                        {filteredMyLeagues.map(({ league, registrationId, registrationStatus, payment, liveMatches = [], upcomingMatches }) => (
                                            <div
                                                key={league.id}
                                                className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-md"
                                            >
                                                <div className="p-6 md:p-8 border-b border-border/30 flex flex-wrap items-center justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                                            <Trophy className="size-7 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-bold tracking-tight">
                                                                {league.name}
                                                            </h3>
                                                            <p className="text-sm text-muted-foreground">
                                                                {league.division.name} · {league.gameVersion}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                                                {league.status === "IN_PROGRESS" && (
                                                                    <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-tighter border border-emerald-500/30">
                                                                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                        <Radio className="size-3 shrink-0" />
                                                                        LIVE
                                                                    </span>
                                                                )}
                                                                <span className={cn(
                                                                    "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                                    registrationStatus === "APPROVED"
                                                                        ? "bg-primary/10 text-primary"
                                                                        : "bg-muted text-muted-foreground"
                                                                )}>
                                                                    {registrationStatus}
                                                                </span>
                                                                {payment?.status === "SUCCEEDED" && (
                                                                    <span className="text-[10px] font-medium text-muted-foreground">
                                                                        Paid ${(payment.amountCents / 100).toFixed(0)}
                                                                    </span>
                                                                )}
                                                                {payment?.status === "PENDING" && (
                                                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                                        Pending payment
                                                                    </span>
                                                                )}
                                                                {league.status && (
                                                                    <span className={cn(
                                                                        "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                                        league.status === "IN_PROGRESS"
                                                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                            : league.status === "CANCELLED"
                                                                                ? "bg-destructive/10 text-destructive"
                                                                                : "bg-muted text-muted-foreground"
                                                                    )}>
                                                                        {LEAGUE_STATUS_LABELS[league.status as keyof typeof LEAGUE_STATUS_LABELS] ?? league.status}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {league.status === "REGISTRATION_OPEN" && registrationId && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleLeaveLeague(registrationId)}
                                                                disabled={isWithdrawing}
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all disabled:opacity-50"
                                                            >
                                                                {isWithdrawing ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
                                                                Leave
                                                            </button>
                                                        )}
                                                        <Link
                                                            href={getLeaguePath(league.id, {
                                                                seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                division: league.division,
                                                                gameVersion: league.gameVersion,
                                                            })}
                                                            className="flex items-center gap-2 text-primary font-bold text-sm hover:underline"
                                                        >
                                                            View league
                                                            <ChevronRight className="size-4" />
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className="p-6 md:p-8 space-y-6">
                                                    {liveMatches.length > 0 && (
                                                        <>
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-2">
                                                                <span className="inline-block size-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                                                                <Radio className="size-4" />
                                                                Live now
                                                            </h4>
                                                            <ul className="space-y-3">
                                                                {liveMatches.map((match) => (
                                                                    <li
                                                                        key={match.id}
                                                                        className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <Clock className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                                            <span className="text-sm font-medium">
                                                                                {format(new Date(match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2">
                                                                            <User className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                                            <span className="text-sm font-bold">
                                                                                vs {match.opponent?.profile?.displayName ?? "Opponent TBD"}
                                                                            </span>
                                                                        </div>
                                                                        <Link
                                                                            href={getLeaguePath(league.id, {
                                                                                seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                                division: league.division,
                                                                                gameVersion: league.gameVersion,
                                                                            })}
                                                                            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                                                                        >
                                                                            Go to match
                                                                        </Link>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </>
                                                    )}

                                                    {upcomingMatches.length > 0 ? (
                                                        <>
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                                                                <Calendar className="size-4" />
                                                                Next matches
                                                            </h4>
                                                            {(() => {
                                                                const isExpanded = expandedLeagues.has(league.id);
                                                                const visibleMatches = isExpanded
                                                                    ? upcomingMatches
                                                                    : upcomingMatches.slice(0, INITIAL_MATCHES);
                                                                const hasMore = upcomingMatches.length > INITIAL_MATCHES;
                                                                return (
                                                                    <>
                                                                        <ul className="space-y-3">
                                                                            {visibleMatches.map((match) => (
                                                                                <li
                                                                                    key={match.id}
                                                                                    className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-muted/50 border border-border/30"
                                                                                >
                                                                                    <div className="flex items-center gap-3">
                                                                                        <Clock className="size-4 text-muted-foreground" />
                                                                                        <span className="text-sm font-medium">
                                                                                            {format(new Date(match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="flex items-center gap-2">
                                                                                        <User className="size-4 text-muted-foreground" />
                                                                                        <span className="text-sm font-bold">
                                                                                            vs {match.opponent?.profile?.displayName ?? "Opponent TBD"}
                                                                                        </span>
                                                                                    </div>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                        {hasMore && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => toggleLeagueMatches(league.id)}
                                                                                className="mt-4 flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                                                                            >
                                                                                {isExpanded ? (
                                                                                    <>
                                                                                        <ChevronUp className="size-4" />
                                                                                        Show less
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <ChevronDown className="size-4" />
                                                                                        Show more ({upcomingMatches.length - INITIAL_MATCHES} more)
                                                                                    </>
                                                                                )}
                                                                            </button>
                                                                        )}
                                                                    </>
                                                                );
                                                            })()}
                                                        </>
                                                    ) : liveMatches.length === 0 && (
                                                        <p className="text-sm text-muted-foreground">
                                                            No upcoming matches scheduled for this league.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
};

export default MyLeaguesPage;
