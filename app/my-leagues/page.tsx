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
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { format } from "date-fns";
import { toast } from "sonner";

const INITIAL_MATCHES = 2;
const INITIAL_LEAGUES_TO_SHOW = 3;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, error: leaguesError, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, // Refetch every 30s so live matches that finish (→ COMPLETED) drop off "Live now"
    });
    const {
        data: myChampionsLeagues = [],
        isLoading: isChampionsLeaguesLoading,
        error: championsLeaguesError,
        refetch: refetchChampionsLeagues,
    } = useGetMyChampionsLeaguesQuery(undefined, { skip: !user, pollingInterval: 30_000 });
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [expandedLeagues, setExpandedLeagues] = useState<Set<string>>(new Set());
    const [statusFilter, setStatusFilter] = useState<"" | LeagueStatus>("");
    const [visibleLeaguesCount, setVisibleLeaguesCount] = useState(INITIAL_LEAGUES_TO_SHOW);
    const [isDownloadingCalendar, setIsDownloadingCalendar] = useState(false);
    const [leaveConfirm, setLeaveConfirm] = useState<{ registrationId: string; leagueName: string } | null>(null);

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
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) =>
            h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"
        );
    }, [myMatchHistory]);

    const personalStats = useMemo(() => {
        if (!combinedStats) return null;
        return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
    }, [combinedStats]);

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
            setLeaveConfirm(null);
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

    const displayedLeagues = useMemo(() => {
        return filteredMyLeagues.slice(0, visibleLeaguesCount);
    }, [filteredMyLeagues, visibleLeaguesCount]);

    const handleLoadMoreLeagues = () => {
        setVisibleLeaguesCount((prev) => prev + 3);
    };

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
                                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                                    <div className="flex flex-col gap-3">
                                        <h2 className="text-2xl font-black font-heading tracking-tight flex items-center gap-3">
                                            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                                <Trophy className="size-6" />
                                            </div>
                                            My Competitions
                                        </h2>
                                        <p className="text-muted-foreground font-medium text-lg">
                                            Track your fixtures, match history, and real-time form.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleDownloadCalendar}
                                            disabled={isDownloadingCalendar}
                                            className="font-bold h-10 px-4 rounded-xl border-border/40 shadow-sm"
                                        >
                                            {isDownloadingCalendar ? <Loader2 className="size-4 mr-2 animate-spin" /> : <CalendarPlus className="size-4 mr-2" />}
                                            Add to calendar
                                        </Button>
                                    </div>
                                </div>

                                {!isNewUser && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
                                        <div className="col-span-1 md:col-span-2 lg:col-span-2 rounded-xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm">
                                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Matches Played</p>
                                            <p className="text-3xl font-black font-heading mt-1">{personalStats?.matchesPlayed ?? "—"}</p>
                                        </div>
                                        <div className="col-span-1 md:col-span-2 lg:col-span-2 rounded-xl border border-primary/20 bg-primary/5 p-5 shadow-sm">
                                            <p className="text-[11px] font-bold text-primary/70 uppercase tracking-widest">Global Win Rate</p>
                                            <p className="text-3xl font-black font-heading mt-1 text-primary">{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</p>
                                        </div>
                                        <div className="col-span-2 md:col-span-4 lg:col-span-2 rounded-xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm flex flex-col justify-center">
                                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Recent Form</p>
                                            <div className="flex gap-2">
                                                {recentForm.length > 0 ? recentForm.map((r, i) => (
                                                    <span key={i} className={cn("size-6 rounded flex items-center justify-center text-[10px] font-extrabold", r === "W" ? "bg-emerald-500/10 text-emerald-500" : r === "L" ? "bg-rose-500/10 text-rose-500" : "bg-muted text-muted-foreground")}>{r}</span>
                                                )) : <span className="text-xs text-muted-foreground font-medium">No matches recently</span>}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Champions League: always show for logged-in user (outside !isNewUser so it's visible even without display name) */}
                                {user && (isChampionsLeaguesLoading || championsLeaguesError || myChampionsLeagues.length > 0 || (myLeagues?.length ?? 0) > 0) && (
                                    <div className="space-y-4 mb-10">
                                        <h3 className="text-lg font-bold font-heading flex items-center gap-2 uppercase tracking-tight text-amber-600 dark:text-amber-400">
                                            <Trophy className="size-5" />
                                            Champions League
                                        </h3>
                                        {isChampionsLeaguesLoading && (
                                            <div className="flex items-center justify-center py-8 rounded-[1.25rem] border border-amber-500/20 bg-amber-500/5">
                                                <Loader2 className="size-8 animate-spin text-amber-500" />
                                            </div>
                                        )}
                                        {!isChampionsLeaguesLoading && championsLeaguesError && (
                                            <div className="flex flex-col items-center justify-center py-8 text-center rounded-[1.25rem] border border-amber-500/20 bg-amber-500/5">
                                                <p className="text-sm text-muted-foreground mb-3">Could not load Champions League</p>
                                                <Button variant="outline" size="sm" onClick={() => refetchChampionsLeagues()} className="rounded-xl">
                                                    Try again
                                                </Button>
                                            </div>
                                        )}
                                        {!isChampionsLeaguesLoading && !championsLeaguesError && myChampionsLeagues.length === 0 && (myLeagues?.length ?? 0) > 0 && (
                                            <div className="flex items-center justify-between gap-4 py-4 px-6 rounded-[1.25rem] border border-amber-500/20 bg-amber-500/5">
                                                <p className="text-sm text-muted-foreground">You are not in any active Champions League.</p>
                                                <Link
                                                    href="/champions-league/bracket"
                                                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 hover:text-amber-500"
                                                >
                                                    View bracket
                                                    <ChevronRight className="size-3.5" />
                                                </Link>
                                            </div>
                                        )}
                                        {!isChampionsLeaguesLoading && !championsLeaguesError && myChampionsLeagues.length > 0 && (
                                            <div className="space-y-6">
                                                {myChampionsLeagues.map((entry) => {
                                                    const league = entry.championsLeague;
                                                    const matches = entry.matches ?? [];
                                                    const prizeCents = league.grandPrizeCents ?? 0;
                                                    return (
                                                        <div
                                                            key={league.id}
                                                            className="bg-card/60 backdrop-blur-xl border border-amber-500/20 rounded-[1.25rem] overflow-hidden shadow-sm group hover:-translate-y-1 transition-all duration-300 flex flex-col"
                                                        >
                                                            <div className="p-6 md:p-8 flex items-start justify-between gap-4 border-b border-border/30 bg-amber-500/5 shrink-0">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="size-12 rounded-xl bg-amber-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                                        <Trophy className="size-5 text-amber-500" />
                                                                    </div>
                                                                    <div>
                                                                        <h3 className="text-xl font-bold font-heading tracking-tight mb-1">
                                                                            {league.name}
                                                                        </h3>
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            <span className={cn(
                                                                                "inline-flex text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border",
                                                                                league.status === "IN_PROGRESS" && "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                                                                                league.status === "OPEN" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                                                            )}>
                                                                                {league.status === "IN_PROGRESS" ? "In progress" : "Open"}
                                                                            </span>
                                                                            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                                Prize ${(prizeCents / 100).toLocaleString()}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <Link
                                                                    href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 hover:text-amber-500 transition-colors bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded-lg border border-amber-500/20"
                                                                >
                                                                    View Bracket
                                                                    <ChevronRight className="size-3.5" />
                                                                </Link>
                                                            </div>
                                                            {matches.length > 0 && (
                                                                <div className="p-6 md:p-8">
                                                                    <div className="flex items-center gap-2 mb-4">
                                                                        <Calendar className="size-4 text-muted-foreground" />
                                                                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Scheduled matches</h4>
                                                                    </div>
                                                                    <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                                                        {matches.slice(0, 5).map((m) => {
                                                                            const opp = m.player1Id === user?.id ? m.player2 : m.player1;
                                                                            return (
                                                                                <li
                                                                                    key={m.id}
                                                                                    className="flex items-center gap-4 p-4 rounded-xl border border-border/40 bg-card/40"
                                                                                >
                                                                                    <div className="size-10 rounded-lg bg-muted/30 border border-border/30 flex items-center justify-center shrink-0">
                                                                                        <User className="size-4 text-muted-foreground" />
                                                                                    </div>
                                                                                    <div>
                                                                                        <p className="font-bold font-heading text-sm">
                                                                                            vs {opp?.profile?.displayName ?? "TBD"}
                                                                                        </p>
                                                                                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 font-medium">
                                                                                            <Clock className="size-3" />
                                                                                            {m.scheduledDate
                                                                                                ? format(new Date(m.scheduledDate), "MMM d · HH:mm")
                                                                                                : "TBD"}
                                                                                        </p>
                                                                                    </div>
                                                                                </li>
                                                                            );
                                                                        })}
                                                                    </ul>
                                                                    {matches.length > 5 && (
                                                                        <Link
                                                                            href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                                            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                                                                        >
                                                                            View all in bracket
                                                                            <ChevronRight className="size-3.5" />
                                                                        </Link>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}


                                {(isLeaguesLoading || leaguesError || (myLeagues?.length ?? 0) > 0 || myChampionsLeagues.length > 0) && (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-4">
                                            <h3 className="text-lg font-bold font-heading flex items-center gap-2 uppercase tracking-tight text-foreground">
                                            <Trophy className="size-5" />
                                            Leagues
                                        </h3>
                                        {visibleMyLeagues.length > 0 && (
                                            <div className="flex items-center gap-3 shrink-0">
                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest hidden sm:inline-block">Filter:</span>
                                                <Select
                                                    value={statusFilter || "all"}
                                                    onValueChange={(v) => setStatusFilter(v === "all" ? "" : (v as LeagueStatus))}
                                                >
                                                    <SelectTrigger className="w-[14rem] rounded-xl border-border/40 h-9 font-medium text-xs">
                                                        <SelectValue placeholder="All statuses" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-xl border-border/40">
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


                                {!isLeaguesLoading && !leaguesError && (!myLeagues || myLeagues.length === 0) && myChampionsLeagues.length > 0 && (
                                    <div className="flex flex-col items-center justify-center py-12 text-center rounded-[1.25rem] border border-border/40 bg-muted/5 border-dashed">
                                        <Trophy className="size-12 text-muted-foreground/50 mb-3" />
                                        <h3 className="text-lg font-bold mb-1">No regular leagues</h3>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Join a league to compete in season matches.
                                        </p>
                                        <Link
                                            href="/leagues"
                                            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:bg-primary/90"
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
                                        {displayedLeagues.map(({ league, registrationId, registrationStatus, payment, liveMatches = [], upcomingMatches }) => (
                                            <div
                                                key={league.id}
                                                className="bg-card/60 backdrop-blur-xl border border-border/40 rounded-[1.25rem] overflow-hidden shadow-sm group hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                                            >
                                                <div className="p-6 md:p-8 flex items-start justify-between gap-4 border-b border-border/30 bg-muted/10 shrink-0">
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                            <Trophy className="size-5 text-primary" />
                                                        </div>
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-3 mb-1">
                                                                <h3 className="text-xl font-bold font-heading tracking-tight">
                                                                    {league.name}
                                                                </h3>
                                                                <span
                                                                    className={cn(
                                                                        "inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border",
                                                                        league.status === "IN_PROGRESS" && "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                                                                        league.status === "COMPLETED" && "bg-muted text-muted-foreground border-border/50",
                                                                        league.status === "REGISTRATION_OPEN" && "bg-primary/10 text-primary border-primary/20",
                                                                        league.status === "REGISTRATION_CLOSED" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                                                                        league.status === "CANCELLED" && "bg-destructive/10 text-destructive border-destructive/20",
                                                                        league.status === "DRAFT" && "bg-muted/50 text-muted-foreground border-border/30"
                                                                    )}
                                                                >
                                                                    {league.status === "IN_PROGRESS" && <span className="size-1 rounded-full bg-emerald-500 animate-pulse" />}
                                                                    {LEAGUE_STATUS_LABELS[league.status]}
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                    {league.division.name}
                                                                </span>
                                                                <span className="size-1 bg-border rounded-full" />
                                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                    {league.gameVersion}
                                                                </span>
                                                                <span className="size-1 bg-border rounded-full" />
                                                                <span className={cn(
                                                                    "text-[10px] font-bold uppercase tracking-widest",
                                                                    registrationStatus === "APPROVED"
                                                                        ? "text-primary/70"
                                                                        : "text-muted-foreground"
                                                                )}>
                                                                    {registrationStatus}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                                        <Link
                                                            href={getLeaguePath(league.id, {
                                                                seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                division: league.division,
                                                                gameVersion: league.gameVersion,
                                                            })}
                                                            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-lg border border-primary/10"
                                                        >
                                                            Hub
                                                            <ChevronRight className="size-3.5" />
                                                        </Link>
                                                        {league.status === "REGISTRATION_OPEN" && registrationId && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setLeaveConfirm({ registrationId, leagueName: league.name })}
                                                                disabled={isWithdrawing}
                                                                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-destructive hover:text-destructive/80 transition-colors bg-destructive/10 hover:bg-destructive/20 px-3 py-1.5 rounded-lg border border-destructive/10 disabled:opacity-50"
                                                            >
                                                                {isWithdrawing ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
                                                                Leave
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="p-6 md:p-8 space-y-8 flex-1">
                                                    {liveMatches.length > 0 && (
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                                                                <h4 className="text-[11px] font-bold uppercase tracking-widest text-emerald-500">Live Mission</h4>
                                                            </div>
                                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                                                {liveMatches.map((match) => (
                                                                    <Link
                                                                        key={match.id}
                                                                        href={getLeaguePath(league.id, {
                                                                            seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                            division: league.division,
                                                                            gameVersion: league.gameVersion,
                                                                        })}
                                                                        className="group/match flex items-center justify-between gap-4 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:-translate-y-0.5 transition-all w-full"
                                                                    >
                                                                        <div className="flex gap-4">
                                                                            <div className="size-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover/match:scale-110 transition-transform">
                                                                                <Radio className="size-4 text-emerald-500" />
                                                                            </div>
                                                                            <div>
                                                                                <p className="font-bold font-heading">
                                                                                    vs {match.opponent?.profile?.displayName ?? "TBD"}
                                                                                </p>
                                                                                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 font-medium">
                                                                                    <Clock className="size-3" />
                                                                                    Started {format(new Date(match.scheduledDate), "HH:mm")}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <ChevronRight className="size-4 text-emerald-500/50 group-hover/match:translate-x-1 group-hover/match:text-emerald-500 transition-all shrink-0" />
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {upcomingMatches.length > 0 ? (
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <Calendar className="size-4 text-muted-foreground" />
                                                                <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Upcoming</h4>
                                                            </div>
                                                            {(() => {
                                                                const isExpanded = expandedLeagues.has(league.id);
                                                                const visibleMatches = isExpanded
                                                                    ? upcomingMatches
                                                                    : upcomingMatches.slice(0, INITIAL_MATCHES);
                                                                const hasMore = upcomingMatches.length > INITIAL_MATCHES;
                                                                return (
                                                                    <>
                                                                        <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                                                            {visibleMatches.map((match) => (
                                                                                <li
                                                                                    key={match.id}
                                                                                    className="flex items-center gap-4 p-4 rounded-xl border border-border/40 bg-card/40"
                                                                                >
                                                                                    <div className="size-10 rounded-lg bg-muted/30 border border-border/30 flex items-center justify-center shrink-0">
                                                                                        <User className="size-4 text-muted-foreground" />
                                                                                    </div>
                                                                                    <div>
                                                                                        <p className="font-bold font-heading text-sm">
                                                                                            vs {match.opponent?.profile?.displayName ?? "TBD"}
                                                                                        </p>
                                                                                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 font-medium">
                                                                                            <Clock className="size-3" />
                                                                                            {format(new Date(match.scheduledDate), "MMM d · HH:mm")}
                                                                                        </p>
                                                                                    </div>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                        {hasMore && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => toggleLeagueMatches(league.id)}
                                                                                className="mt-4 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                                                                            >
                                                                                {isExpanded ? (
                                                                                    <>
                                                                                        <ChevronUp className="size-3" />
                                                                                        Collapse
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <ChevronDown className="size-3" />
                                                                                        +{upcomingMatches.length - INITIAL_MATCHES} More
                                                                                    </>
                                                                                )}
                                                                            </button>
                                                                        )}
                                                                    </>
                                                                );
                                                            })()}
                                                        </div>
                                                    ) : liveMatches.length === 0 && (
                                                        <div className="flex items-center gap-3 p-4 rounded-xl border border-border/40 bg-muted/10 h-full">
                                                            <div className="size-10 rounded-lg bg-muted flex items-center justify-center">
                                                                <Clock className="size-4 text-muted-foreground" />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold font-heading text-sm">Schedule clear</p>
                                                                <p className="text-xs text-muted-foreground mt-0.5">No upcoming matches at the moment.</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {visibleLeaguesCount < filteredMyLeagues.length && (
                                            <div className="flex justify-center pt-4">
                                                <Button
                                                    variant="outline"
                                                    onClick={handleLoadMoreLeagues}
                                                    className="rounded-xl border-border/40 font-bold"
                                                >
                                                    Show More Leagues
                                                    <ChevronDown className="ml-2 size-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                </div>
                                )}

                                {!isLeaguesLoading && !isChampionsLeaguesLoading && !leaguesError && !championsLeaguesError && (!myLeagues || myLeagues.length === 0) && myChampionsLeagues.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues yet</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Join a league to see your schedule and next matches here.
                                        </p>
                                        <Link
                                            href="/leagues"
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90"
                                        >
                                            Discover Leagues
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>

            <Dialog open={!!leaveConfirm} onOpenChange={(open) => !open && setLeaveConfirm(null)}>
                <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-heading">Leave league?</DialogTitle>
                        <DialogDescription asChild>
                            <p className="text-muted-foreground text-sm pt-1">
                                {leaveConfirm
                                    ? `You will be removed from ${leaveConfirm.leagueName}. You can join another league after leaving.`
                                    : ""}
                            </p>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0 pt-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setLeaveConfirm(null)}
                            className="rounded-xl"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isWithdrawing}
                            onClick={() => leaveConfirm && handleLeaveLeague(leaveConfirm.registrationId)}
                            className="rounded-xl"
                        >
                            {isWithdrawing ? <Loader2 className="size-4 animate-spin mr-2" /> : <LogOut className="size-4 mr-2" />}
                            Leave league
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard >
    );
};

export default MyLeaguesPage;
