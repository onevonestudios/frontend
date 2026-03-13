"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    Trophy, Calendar, ChevronRight, Loader2, AlertCircle, User, Clock, ChevronDown, ChevronUp, Radio, LogOut, CalendarPlus, Medal, Activity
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
import { Badge } from "@/components/ui/badge";

const INITIAL_MATCHES = 2;
const INITIAL_LEAGUES_TO_SHOW = 3;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, error: leaguesError, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, 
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
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/my-leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="flex flex-col gap-3">
                                <h1 className="text-3xl font-black font-heading tracking-tight flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Trophy className="size-6" />
                                    </div>
                                    My Competitions
                                </h1>
                                <p className="text-muted-foreground font-medium text-sm max-w-2xl">
                                    Track your fixtures, match history, and real-time form across all active leagues.
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={handleDownloadCalendar}
                                disabled={isDownloadingCalendar}
                                className="h-12 px-6 rounded-xl border-border/50 shadow-sm font-bold gap-2 bg-background hover:bg-muted/50"
                            >
                                {isDownloadingCalendar ? <Loader2 className="size-4 animate-spin" /> : <CalendarPlus className="size-4" />}
                                Sync Calendar
                            </Button>
                        </div>

                        {/* Stats Overview */}
                        {!isNewUser && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="rounded-[1.5rem] border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm flex flex-col gap-2">
                                    <div className="flex items-center gap-3 text-muted-foreground">
                                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                            <Medal className="size-4" />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-widest">Matches Played</span>
                                    </div>
                                    <p className="text-3xl font-black font-heading mt-2">{personalStats?.matchesPlayed ?? "—"}</p>
                                </div>
                                <div className="rounded-[1.5rem] border border-primary/20 bg-primary/5 p-6 shadow-sm flex flex-col gap-2">
                                    <div className="flex items-center gap-3 text-primary/80">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <Trophy className="size-4" />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-widest">Global Win Rate</span>
                                    </div>
                                    <p className="text-3xl font-black font-heading mt-2 text-primary">{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</p>
                                </div>
                                <div className="col-span-1 md:col-span-2 rounded-[1.5rem] border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm flex flex-col justify-center gap-4">
                                    <div className="flex items-center gap-3 text-muted-foreground">
                                        <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500">
                                            <Activity className="size-4" />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-widest">Recent Form</span>
                                    </div>
                                    <div className="flex gap-2">
                                        {recentForm.length > 0 ? recentForm.map((r, i) => (
                                            <span 
                                                key={i} 
                                                className={cn(
                                                    "size-10 rounded-xl flex items-center justify-center text-sm font-black shadow-sm border",
                                                    r === "W" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : 
                                                    r === "L" ? "bg-rose-500/10 text-rose-600 border-rose-500/20" : 
                                                    "bg-muted text-muted-foreground border-border/50"
                                                )}
                                            >
                                                {r}
                                            </span>
                                        )) : <span className="text-sm text-muted-foreground font-medium italic">No matches recently</span>}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Champions League Section */}
                        {user && (isChampionsLeaguesLoading || championsLeaguesError || myChampionsLeagues.length > 0 || (myLeagues?.length ?? 0) > 0) && (
                            <section className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-amber-500 rounded-full" />
                                    <h3 className="text-xl font-bold font-heading uppercase tracking-tight text-foreground">
                                        Champions League
                                    </h3>
                                </div>

                                {isChampionsLeaguesLoading && (
                                    <div className="flex items-center justify-center py-12 rounded-[1.5rem] border border-border/50 bg-card/50">
                                        <Loader2 className="size-8 animate-spin text-amber-500" />
                                    </div>
                                )}

                                {!isChampionsLeaguesLoading && myChampionsLeagues.length > 0 && (
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                        {myChampionsLeagues.map((entry) => {
                                            const league = entry.championsLeague;
                                            const matches = entry.matches ?? [];
                                            const prizeCents = league.grandPrizeCents ?? 0;
                                            return (
                                                <div
                                                    key={league.id}
                                                    className="bg-card/80 backdrop-blur-xl border border-amber-500/20 rounded-[1.5rem] overflow-hidden shadow-sm group hover:shadow-md transition-all duration-300 flex flex-col relative"
                                                >
                                                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/10 transition-colors" />
                                                    
                                                    <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-amber-500/10 bg-amber-500/5 relative z-10">
                                                        <div className="flex items-center gap-4">
                                                            <div className="size-14 rounded-2xl bg-amber-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-1 ring-amber-500/20 shadow-sm">
                                                                <Trophy className="size-7 text-amber-600 dark:text-amber-400" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-xl font-black font-heading tracking-tight text-foreground mb-1">
                                                                    {league.name}
                                                                </h3>
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <Badge variant="outline" className={cn(
                                                                        "text-[10px] font-black uppercase tracking-widest border px-2 py-0.5",
                                                                        league.status === "IN_PROGRESS" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                                                    )}>
                                                                        {league.status === "IN_PROGRESS" ? "In progress" : "Open"}
                                                                    </Badge>
                                                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                                                                        Prize: <span className="text-foreground">${(prizeCents / 100).toLocaleString()}</span>
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Link
                                                            href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-4 py-2 rounded-xl border border-amber-500/20 transition-all shadow-sm hover:-translate-y-0.5"
                                                        >
                                                            View Bracket
                                                            <ChevronRight className="size-3.5" />
                                                        </Link>
                                                    </div>

                                                    <div className="p-6 md:p-8 relative z-10">
                                                        {matches.length > 0 ? (
                                                            <div className="space-y-4">
                                                                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                                                                    <Calendar className="size-4" />
                                                                    <h4 className="text-xs font-bold uppercase tracking-widest">Upcoming Fixtures</h4>
                                                                </div>
                                                                <div className="space-y-3">
                                                                    {matches.slice(0, 3).map((m) => {
                                                                        const opp = m.player1Id === user?.id ? m.player2 : m.player1;
                                                                        return (
                                                                            <div key={m.id} className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/50 hover:bg-card/80 transition-colors">
                                                                                <div className="size-10 rounded-xl bg-muted flex items-center justify-center shrink-0 border border-border/50">
                                                                                    <User className="size-4 text-muted-foreground" />
                                                                                </div>
                                                                                <div className="flex-1 min-w-0">
                                                                                    <p className="font-bold font-heading text-sm truncate">
                                                                                        vs {opp?.profile?.displayName ?? "TBD"}
                                                                                    </p>
                                                                                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1 font-medium">
                                                                                        <Clock className="size-3" />
                                                                                        {m.scheduledDate ? format(new Date(m.scheduledDate), "MMM d · HH:mm") : "TBD"}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="text-center py-8 text-muted-foreground">
                                                                <p className="text-sm">No matches scheduled yet.</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Regular Leagues */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-primary rounded-full" />
                                    <h3 className="text-xl font-bold font-heading uppercase tracking-tight text-foreground">
                                        All Leagues
                                    </h3>
                                </div>
                                {visibleMyLeagues.length > 0 && (
                                    <Select
                                        value={statusFilter || "all"}
                                        onValueChange={(v) => setStatusFilter(v === "all" ? "" : (v as LeagueStatus))}
                                    >
                                        <SelectTrigger className="w-[180px] rounded-xl border-border/50 h-10 font-medium text-sm bg-background">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-border/50">
                                            <SelectItem value="all">All statuses</SelectItem>
                                            {statusFilterOptions.map((status) => (
                                                <SelectItem key={status} value={status}>
                                                    {LEAGUE_STATUS_LABELS[status]}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>

                            {isLeaguesLoading ? (
                                <div className="flex justify-center py-20">
                                    <Loader2 className="size-10 animate-spin text-primary" />
                                </div>
                            ) : visibleMyLeagues.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-24 text-center rounded-[2rem] border border-dashed border-border/50 bg-muted/5">
                                    <div className="size-20 rounded-full bg-muted/30 flex items-center justify-center mb-6">
                                        <Trophy className="size-10 text-muted-foreground/40" />
                                    </div>
                                    <h3 className="text-xl font-black font-heading mb-2">No leagues found</h3>
                                    <p className="text-muted-foreground mb-8 max-w-md">
                                        You haven&apos;t joined any leagues yet. Start your competitive journey now.
                                    </p>
                                    <Link href="/leagues">
                                        <Button className="h-12 px-8 rounded-xl font-bold shadow-lg shadow-primary/20">
                                            Discover Leagues
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {displayedLeagues.map(({ league, registrationId, registrationStatus, liveMatches = [], upcomingMatches }) => (
                                        <div
                                            key={league.id}
                                            className="bg-card/80 backdrop-blur-xl border border-border/50 rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col md:flex-row"
                                        >
                                            <div className="p-6 md:p-8 flex-1 border-b md:border-b-0 md:border-r border-border/50 bg-muted/5">
                                                <div className="flex items-start justify-between gap-4 mb-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-1 ring-primary/20">
                                                            <Trophy className="size-7 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-black font-heading tracking-tight mb-1.5">{league.name}</h3>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <Badge variant="outline" className={cn(
                                                                    "text-[10px] font-black uppercase tracking-widest border px-2 py-0.5",
                                                                    league.status === "IN_PROGRESS" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                                                                    league.status === "REGISTRATION_OPEN" && "bg-blue-500/10 text-blue-600 border-blue-500/20",
                                                                    league.status === "COMPLETED" && "bg-muted text-muted-foreground"
                                                                )}>
                                                                    {LEAGUE_STATUS_LABELS[league.status]}
                                                                </Badge>
                                                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                                                    {league.division.name} • {league.gameVersion}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-3 mt-auto">
                                                    <Link
                                                        href={getLeaguePath(league.id, {
                                                            seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                            division: league.division,
                                                            gameVersion: league.gameVersion,
                                                        })}
                                                    >
                                                        <Button variant="default" className="h-10 px-5 rounded-xl font-bold shadow-sm">
                                                            League Hub <ChevronRight className="size-4 ml-2" />
                                                        </Button>
                                                    </Link>
                                                    {league.status === "REGISTRATION_OPEN" && registrationId && (
                                                        <Button
                                                            variant="destructive"
                                                            className="h-10 px-5 rounded-xl font-bold bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20 shadow-none"
                                                            onClick={() => setLeaveConfirm({ registrationId, leagueName: league.name })}
                                                            disabled={isWithdrawing}
                                                        >
                                                            {isWithdrawing ? <Loader2 className="size-4 animate-spin mr-2" /> : <LogOut className="size-4 mr-2" />}
                                                            Leave
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="p-6 md:p-8 flex-1 md:max-w-md lg:max-w-lg bg-card/40">
                                                {liveMatches.length > 0 ? (
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-2 text-emerald-500 animate-pulse">
                                                            <Radio className="size-4" />
                                                            <h4 className="text-xs font-bold uppercase tracking-widest">Live Now</h4>
                                                        </div>
                                                        {liveMatches.map((match) => (
                                                            <Link
                                                                key={match.id}
                                                                href={getLeaguePath(league.id, {
                                                                    seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                    division: league.division,
                                                                    gameVersion: league.gameVersion,
                                                                })}
                                                                className="flex items-center justify-between p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors"
                                                            >
                                                                <div>
                                                                    <p className="font-bold text-sm">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                    <p className="text-xs text-muted-foreground mt-1">Started {format(new Date(match.scheduledDate), "HH:mm")}</p>
                                                                </div>
                                                                <Button size="icon" variant="ghost" className="rounded-full text-emerald-500">
                                                                    <ChevronRight className="size-5" />
                                                                </Button>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                ) : upcomingMatches.length > 0 ? (
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-2 text-muted-foreground">
                                                            <Calendar className="size-4" />
                                                            <h4 className="text-xs font-bold uppercase tracking-widest">Upcoming</h4>
                                                        </div>
                                                        <div className="space-y-3">
                                                            {upcomingMatches.slice(0, 2).map((match) => (
                                                                <div key={match.id} className="flex items-center gap-4 p-3 rounded-xl border border-border/50 bg-background/50">
                                                                    <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border/50">
                                                                        <User className="size-4 text-muted-foreground" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-bold text-sm">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                        <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(match.scheduledDate), "MMM d · HH:mm")}</p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-4">
                                                        <Clock className="size-8 mb-2 opacity-50" />
                                                        <p className="text-sm font-medium">No active fixtures</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {visibleLeaguesCount < filteredMyLeagues.length && (
                                        <div className="flex justify-center pt-8">
                                            <Button
                                                variant="outline"
                                                onClick={handleLoadMoreLeagues}
                                                className="h-12 px-8 rounded-xl font-bold border-border/50 hover:bg-muted/50"
                                            >
                                                Load More Leagues
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </div>

            <Dialog open={!!leaveConfirm} onOpenChange={(open) => !open && setLeaveConfirm(null)}>
                <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-[1.5rem] p-6">
                    <DialogHeader>
                        <div className="size-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4 text-destructive mx-auto">
                            <AlertCircle className="size-6" />
                        </div>
                        <DialogTitle className="text-xl font-black font-heading text-center">Leave League?</DialogTitle>
                        <DialogDescription asChild>
                            <p className="text-muted-foreground text-center pt-2">
                                {leaveConfirm
                                    ? `Are you sure you want to leave ${leaveConfirm.leagueName}? This action cannot be undone immediately if registration closes.`
                                    : ""}
                            </p>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 sm:gap-0 pt-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setLeaveConfirm(null)}
                            className="flex-1 rounded-xl font-bold h-12"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isWithdrawing}
                            onClick={() => leaveConfirm && handleLeaveLeague(leaveConfirm.registrationId)}
                            className="flex-1 rounded-xl font-bold h-12 shadow-lg shadow-destructive/20"
                        >
                            {isWithdrawing ? <Loader2 className="size-4 animate-spin mr-2" /> : "Confirm Leave"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard >
    );
};

export default MyLeaguesPage;