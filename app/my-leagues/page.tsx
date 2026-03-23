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
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import { LEAGUE_STATUS_LABELS, getLeaguePath, type LeagueStatus } from "@/types/league";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PlayerProfileQuickActions } from "@/components/social/PlayerProfileQuickActions";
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
import { isDummyDataEnabled } from "@/lib/dummy/dashboard";
import {
    DUMMY_MY_LEAGUES,
    DUMMY_MY_CHAMPIONS_LEAGUES,
} from "@/lib/dummy/my-leagues";
import { DUMMY_RECENT_FORM, DUMMY_PERSONAL_STATS } from "@/lib/dummy/dashboard";

const INITIAL_MATCHES = 2;
const INITIAL_LEAGUES_TO_SHOW = 3;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: following } = useGetMyFollowingQuery(undefined, { skip: !user });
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
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();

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
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) {
            return isDummyDataEnabled() ? DUMMY_RECENT_FORM : [];
        }
        return myMatchHistory.slice(0, 5).map((h) =>
            h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"
        );
    }, [myMatchHistory]);

    const personalStats = useMemo(() => {
        if (combinedStats) return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
        return isDummyDataEnabled() ? DUMMY_PERSONAL_STATS : null;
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
        const source = isDummyDataEnabled() && (!myLeagues || myLeagues.length === 0)
            ? DUMMY_MY_LEAGUES
            : (myLeagues ?? []);
        if (!source.length) return source;
        return [...source].sort((a, b) => {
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

    const displayChampionsLeagues = isDummyDataEnabled() && myChampionsLeagues.length === 0
        ? DUMMY_MY_CHAMPIONS_LEAGUES
        : myChampionsLeagues;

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
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
                            <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
                            <div className="flex flex-col gap-4 relative z-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest w-fit">
                                    <Trophy className="size-4" />
                                    League Center
                                </div>
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tighter">
                                    My Competitions
                                </h1>
                                <p className="text-muted-foreground font-medium text-base max-w-2xl">
                                    Track your fixtures, match history, and real-time form across all your active leagues.
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={handleDownloadCalendar}
                                disabled={isDownloadingCalendar}
                                className="h-14 px-8 rounded-[1rem] border-border/50 font-black uppercase tracking-wider text-xs gap-3 bg-card/50 backdrop-blur-xl hover:bg-card transition-all hover:scale-105 relative z-10"
                            >
                                {isDownloadingCalendar ? <Loader2 className="size-5 animate-spin" /> : <CalendarPlus className="size-5" />}
                                Sync Calendar
                            </Button>
                        </div>

                        {/* Stats Overview */}
                        {!isNewUser && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="relative overflow-hidden rounded-[2rem] bg-card border border-border/50 p-6 group hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center min-h-[140px]">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[50px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors" />
                                    <div className="flex items-center gap-3 text-muted-foreground mb-3 relative z-10">
                                        <div className="p-2.5 bg-card border border-border/50 rounded-xl text-primary group-hover:scale-110 transition-transform">
                                            <Medal className="size-5" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Matches Played</span>
                                    </div>
                                    <p className="text-4xl font-black font-heading text-foreground relative z-10 drop-shadow-sm">{personalStats?.matchesPlayed ?? "—"}</p>
                                </div>
                                
                                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 p-6 group hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center min-h-[140px]">
                                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 blur-[50px] rounded-full pointer-events-none group-hover:bg-primary/30 transition-colors" />
                                    <div className="flex items-center gap-3 text-primary/80 mb-3 relative z-10">
                                        <div className="p-2.5 bg-primary border border-primary-foreground/20 rounded-xl text-primary-foreground group-hover:scale-110 transition-transform">
                                            <Trophy className="size-5" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Global Win Rate</span>
                                    </div>
                                    <p className="text-4xl font-black font-heading text-primary relative z-10 drop-shadow-sm">{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</p>
                                </div>

                                <div className="col-span-1 md:col-span-2 relative overflow-hidden rounded-[2rem] bg-card border border-border/50 p-6 flex flex-col justify-center gap-4 min-h-[140px]">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-[50px] rounded-full pointer-events-none" />
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-3 text-muted-foreground">
                                            <div className="p-2.5 bg-card border border-border/50 rounded-xl text-orange-500">
                                                <Activity className="size-5" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Recent Form</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 relative z-10">
                                        {recentForm.length > 0 ? recentForm.map((r, i) => (
                                            <span 
                                                key={i} 
                                                className={cn(
                                                    "flex-1 h-12 rounded-[1rem] flex items-center justify-center text-sm font-black transition-transform hover:scale-105",
                                                    r === "W" ? "bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border border-emerald-500/50" : 
                                                    r === "L" ? "bg-gradient-to-b from-red-400 to-red-600 text-white border border-red-500/50" : 
                                                    "bg-gradient-to-b from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-300 border border-border"
                                                )}
                                            >
                                                {r}
                                            </span>
                                        )) : <span className="text-sm text-muted-foreground font-medium italic py-2">No matches recently</span>}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Champions League Section */}
                        {user && (isChampionsLeaguesLoading && !isDummyDataEnabled() || championsLeaguesError || myChampionsLeagues.length > 0 || (myLeagues?.length ?? 0) > 0 || (isDummyDataEnabled() && (DUMMY_MY_CHAMPIONS_LEAGUES.length > 0 || visibleMyLeagues.length > 0))) && (
                            <section className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-gradient-to-b from-amber-400 to-amber-600 rounded-full" />
                                    <h3 className="text-2xl font-black font-heading uppercase tracking-tight text-foreground flex items-center gap-3">
                                        Champions League
                                        <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest pointer-events-none">Elite</Badge>
                                    </h3>
                                </div>

                                {isChampionsLeaguesLoading && !isDummyDataEnabled() && (
                                    <div className="flex items-center justify-center py-12 rounded-[2rem] border border-border/50 bg-card/50">
                                        <Loader2 className="size-8 animate-spin text-amber-500" />
                                    </div>
                                )}

                                {(!isChampionsLeaguesLoading || isDummyDataEnabled()) && displayChampionsLeagues.length > 0 && (
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                        {displayChampionsLeagues.map((entry) => {
                                            const league = entry.championsLeague;
                                            const matches = entry.matches ?? [];
                                            const prizeCents = league.grandPrizeCents ?? 0;
                                            return (
                                                <div
                                                    key={league.id}
                                                    className="bg-card/80 backdrop-blur-xl border border-amber-500/30 rounded-[2rem] overflow-hidden group hover:-translate-y-1 transition-all duration-500 flex flex-col relative"
                                                >
                                                    <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/20 transition-colors duration-700" />
                                                    <div className="absolute bottom-0 left-0 w-60 h-60 bg-yellow-500/5 blur-[60px] rounded-full pointer-events-none" />
                                                    
                                                    <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-transparent relative z-10">
                                                        <div className="flex items-center gap-5">
                                                            <div className="size-16 rounded-[1.25rem] bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                                                                <Trophy className="size-8 text-white drop-shadow-md" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-2xl font-black font-heading tracking-tight text-foreground mb-1">
                                                                    {league.name}
                                                                </h3>
                                                                <div className="flex flex-wrap items-center gap-3">
                                                                    <Badge variant="outline" className={cn(
                                                                        "text-[10px] font-black uppercase tracking-widest border px-2.5 py-1 rounded-lg",
                                                                        league.status === "IN_PROGRESS" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                                                    )}>
                                                                        <span className="relative flex size-2 mr-2 inline-block">
                                                                          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", league.status === "IN_PROGRESS" ? "bg-emerald-400" : "bg-amber-400")}></span>
                                                                          <span className={cn("relative inline-flex rounded-full size-2", league.status === "IN_PROGRESS" ? "bg-emerald-500" : "bg-amber-500")}></span>
                                                                        </span>
                                                                        {league.status === "IN_PROGRESS" ? "Live Now" : "Open"}
                                                                    </Badge>
                                                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                                                        Prize Pool: <span className="text-amber-500 font-black">${(prizeCents / 100).toLocaleString()}</span>
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Link
                                                            href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-900 dark:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 px-5 py-3 rounded-xl border border-amber-500/30 transition-all hover:scale-105 shrink-0"
                                                        >
                                                            View Bracket
                                                            <ChevronRight className="size-4" />
                                                        </Link>
                                                    </div>

                                                    <div className="p-6 md:p-8 relative z-10 flex-1 flex flex-col bg-card/40">
                                                        {matches.length > 0 ? (
                                                            <div className="space-y-5 flex-1">
                                                                <div className="flex items-center gap-2 text-muted-foreground mb-4">
                                                                    <div className="p-1.5 bg-muted/50 rounded-lg">
                                                                        <Calendar className="size-4" />
                                                                    </div>
                                                                    <h4 className="text-[11px] font-black uppercase tracking-widest">Upcoming Fixtures</h4>
                                                                </div>
                                                                <div className="grid grid-cols-1 gap-3">
                                                                    {matches.slice(0, 3).map((m) => {
                                                                        const opp = m.player1Id === user?.id ? m.player2 : m.player1;
                                                                        return (
                                                                            <div key={m.id} className="group/match flex items-center justify-between p-4 rounded-[1.25rem] border border-border/50 bg-background/50 hover:bg-background/80 hover:border-amber-500/30 transition-all duration-300">
                                                                                <div className="flex items-center gap-4">
                                                                                    <div className="size-12 rounded-xl bg-muted flex items-center justify-center shrink-0 border border-border/50 group-hover/match:border-amber-500/20 transition-colors">
                                                                                        <User className="size-5 text-muted-foreground group-hover/match:text-amber-500/70 transition-colors" />
                                                                                    </div>
                                                                                    <div>
                                                                                        <p className="font-black font-heading text-sm group-hover/match:text-amber-500 transition-colors">
                                                                                            vs {opp?.profile?.displayName ?? "TBD"}
                                                                                        </p>
                                                                                        <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-1 font-bold uppercase tracking-wider">
                                                                                            <Clock className="size-3" />
                                                                                            {m.scheduledDate ? formatInTimezone(m.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBD"}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                                <Button size="icon" variant="ghost" className="rounded-full opacity-0 group-hover/match:opacity-100 transition-opacity -mr-2 text-amber-500">
                                                                                    <ChevronRight className="size-5" />
                                                                                </Button>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 bg-muted/5 rounded-[1.5rem] border border-dashed border-border/50">
                                                                <div className="size-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                                                                    <Clock className="size-6 text-muted-foreground/50" />
                                                                </div>
                                                                <p className="text-sm font-bold text-muted-foreground">No matches scheduled yet.</p>
                                                                <p className="text-xs text-muted-foreground/70 mt-1">Check back later for your bracket.</p>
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
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-6 relative">
                                <div className="absolute bottom-0 left-0 w-1/3 h-px bg-gradient-to-r from-primary/50 to-transparent" />
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-gradient-to-b from-primary to-emerald-500 rounded-full" />
                                    <h3 className="text-2xl font-black font-heading uppercase tracking-tight text-foreground">
                                        All Leagues
                                    </h3>
                                </div>
                                {visibleMyLeagues.length > 0 && (
                                    <Select
                                        value={statusFilter || "all"}
                                        onValueChange={(v) => setStatusFilter(v === "all" ? "" : (v as LeagueStatus))}
                                    >
                                        <SelectTrigger className="w-[180px] rounded-xl border-border/50 h-12 font-bold text-sm bg-card/50 backdrop-blur-sm hover:bg-card transition-colors">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-border/50 bg-card/95 backdrop-blur-xl">
                                            <SelectItem value="all" className="font-bold">All statuses</SelectItem>
                                            {statusFilterOptions.map((status) => (
                                                <SelectItem key={status} value={status} className="font-medium">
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
                                <div className="relative overflow-hidden flex flex-col items-center justify-center py-32 text-center rounded-[2.5rem] border border-border/50 bg-gradient-to-br from-card to-card/50">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
                                    <div className="relative z-10 size-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 ring-1 ring-primary/20">
                                        <Trophy className="size-12 text-primary" />
                                    </div>
                                    <h3 className="text-3xl font-black font-heading mb-3 relative z-10">No active leagues</h3>
                                    <p className="text-muted-foreground font-medium mb-10 max-w-md relative z-10 text-lg leading-relaxed">
                                        Your competitive journey awaits. Find a league that matches your skill level and start climbing the ranks.
                                    </p>
                                    <Link href="/leagues" className="relative z-10">
                                        <Button className="h-14 px-10 rounded-[1rem] font-black uppercase tracking-wider text-sm bg-primary hover:bg-primary/90 hover:-translate-y-1 transition-all duration-300">
                                            Discover Leagues
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6">
                                    {displayedLeagues.map(({ league, registrationId, registrationStatus, liveMatches = [], upcomingMatches }) => (
                                        <div
                                            key={league.id}
                                            className="bg-card/80 backdrop-blur-xl border border-border/50 rounded-[2rem] overflow-hidden hover:-translate-y-1 transition-all duration-500 group flex flex-col lg:flex-row relative"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                                            
                                            <div className="p-6 md:p-8 flex-1 lg:border-r border-border/50 bg-gradient-to-br from-card to-muted/10 relative z-10 flex flex-col">
                                                <div className="flex items-start justify-between gap-4 mb-8">
                                                    <div className="flex items-center gap-5">
                                                        <div className="size-16 rounded-[1.25rem] bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-105 transition-all duration-500 ring-1 ring-primary/20">
                                                            <Trophy className="size-8 text-primary drop-shadow-sm" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-black font-heading tracking-tight mb-2 text-foreground group-hover:text-primary transition-colors">{league.name}</h3>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <Badge variant="outline" className={cn(
                                                                    "text-[10px] font-black uppercase tracking-widest border px-2.5 py-1 rounded-lg",
                                                                    league.status === "IN_PROGRESS" && "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                                                                    league.status === "REGISTRATION_OPEN" && "bg-blue-500/10 text-blue-500 border-blue-500/20",
                                                                    league.status === "COMPLETED" && "bg-muted text-muted-foreground border-border/50"
                                                                )}>
                                                                    {league.status === "IN_PROGRESS" && (
                                                                        <span className="relative flex size-2 mr-2 inline-block">
                                                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
                                                                          <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
                                                                        </span>
                                                                    )}
                                                                    {LEAGUE_STATUS_LABELS[league.status]}
                                                                </Badge>
                                                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-3 py-1 rounded-lg border border-border/50">
                                                                    {league.division.name} • {league.gameVersion}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-3 mt-auto">
                                                    <Link
                                                        href={getLeaguePath(league.id, {
                                                            seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                            division: league.division,
                                                            gameVersion: league.gameVersion,
                                                        })}
                                                        className="flex-1 sm:flex-none"
                                                    >
                                                        <Button variant="default" className="w-full h-12 px-6 rounded-[1rem] font-black uppercase tracking-wider text-xs hover:-translate-y-0.5 transition-transform">
                                                            League Hub <ChevronRight className="size-4 ml-2" />
                                                        </Button>
                                                    </Link>
                                                    {league.status === "REGISTRATION_OPEN" && registrationId && (
                                                        <Button
                                                            variant="destructive"
                                                            className="flex-1 sm:flex-none h-12 px-6 rounded-[1rem] font-bold bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all group/btn"
                                                            onClick={() => setLeaveConfirm({ registrationId, leagueName: league.name })}
                                                            disabled={isWithdrawing}
                                                        >
                                                            {isWithdrawing ? <Loader2 className="size-4 animate-spin mr-2" /> : <LogOut className="size-4 mr-2 group-hover/btn:-translate-x-1 transition-transform" />}
                                                            Leave League
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="p-6 md:p-8 flex-1 lg:max-w-[400px] xl:max-w-[500px] bg-card/40 relative z-10 flex flex-col">
                                                {liveMatches.length > 0 ? (
                                                    <div className="space-y-4 flex-1">
                                                        <div className="flex items-center gap-2 text-emerald-500 mb-2">
                                                            <div className="relative flex size-3">
                                                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
                                                              <span className="relative inline-flex rounded-full size-3 bg-emerald-500"></span>
                                                            </div>
                                                            <h4 className="text-[11px] font-black uppercase tracking-widest">Live Now</h4>
                                                        </div>
                                                        <div className="space-y-3">
                                                            {liveMatches.map((match) => (
                                                                <div
                                                                    key={match.id}
                                                                    className="flex items-center justify-between gap-4 p-4 rounded-[1.25rem] border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 hover:from-emerald-500/20 hover:to-emerald-500/10 transition-all group/live"
                                                                >
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="font-black font-heading text-sm group-hover/live:text-emerald-500 transition-colors">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                        <p className="text-[11px] font-bold text-emerald-600/80 dark:text-emerald-400/80 uppercase tracking-wider mt-1 flex items-center gap-1.5">
                                                                            <Activity className="size-3" /> Started {formatInTimezone(match.scheduledDate, userTimezone, { hour: "2-digit", minute: "2-digit" })}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 shrink-0">
                                                                        <PlayerProfileQuickActions
                                                                            playerId={match.opponent?.id}
                                                                            playerName={match.opponent?.profile?.displayName}
                                                                            isFollowing={following?.followedPlayerIds.includes(match.opponent?.id ?? "") ?? false}
                                                                            showFollow={match.opponent?.id !== user?.id}
                                                                        />
                                                                        <Button
                                                                            asChild
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="size-8 rounded-full bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/25 hover:text-emerald-600 dark:text-emerald-400"
                                                                        >
                                                                            <Link
                                                                                href={getLeaguePath(league.id, {
                                                                                    seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                                    division: league.division,
                                                                                    gameVersion: league.gameVersion,
                                                                                })}
                                                                            >
                                                                                <ChevronRight className="size-4" />
                                                                            </Link>
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : upcomingMatches.length > 0 ? (
                                                    <div className="space-y-4 flex-1">
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-2">
                                                            <div className="p-1.5 bg-muted/50 rounded-lg">
                                                                <Calendar className="size-4" />
                                                            </div>
                                                            <h4 className="text-[11px] font-black uppercase tracking-widest">Next Matches</h4>
                                                        </div>
                                                        <div className="space-y-3">
                                                            {upcomingMatches.slice(0, 2).map((match) => (
                                                                <div key={match.id} className="flex items-center gap-4 p-4 rounded-[1.25rem] border border-border/50 bg-background/50 hover:bg-background/80 transition-colors">
                                                                    <div className="size-12 rounded-xl bg-muted flex items-center justify-center shrink-0 border border-border/50">
                                                                        <User className="size-5 text-muted-foreground" />
                                                                    </div>
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="font-black font-heading text-sm">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                        <p className="text-[11px] text-muted-foreground mt-1 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                                                            <Clock className="size-3" />
                                                                            {formatInTimezone(match.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                                        </p>
                                                                    </div>
                                                                    <PlayerProfileQuickActions
                                                                        playerId={match.opponent?.id}
                                                                        playerName={match.opponent?.profile?.displayName}
                                                                        isFollowing={following?.followedPlayerIds.includes(match.opponent?.id ?? "") ?? false}
                                                                        showFollow={match.opponent?.id !== user?.id}
                                                                        className="shrink-0"
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center text-center py-8 bg-muted/5 rounded-[1.5rem] border border-dashed border-border/50">
                                                        <div className="size-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                                                            <Clock className="size-5 text-muted-foreground/50" />
                                                        </div>
                                                        <p className="text-sm font-bold text-muted-foreground">No upcoming fixtures</p>
                                                        <p className="text-xs text-muted-foreground/70 mt-1 max-w-[200px]">Your schedule is currently clear.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {visibleLeaguesCount < filteredMyLeagues.length && (
                                        <div className="flex justify-center pt-8 pb-4">
                                            <Button
                                                variant="outline"
                                                onClick={handleLoadMoreLeagues}
                                                className="h-14 px-10 rounded-[1rem] font-black uppercase tracking-wider text-sm border-border/50 hover:bg-muted/50 hover:border-primary/50 hover:text-primary transition-all"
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
                <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-0 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-red-600" />
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="size-16 rounded-[1.5rem] bg-rose-500/10 flex items-center justify-center mb-6 text-rose-500 mx-auto ring-1 ring-rose-500/20">
                                <AlertCircle className="size-8" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading text-center">Leave League?</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-center pt-3 text-sm font-medium leading-relaxed">
                                    {leaveConfirm
                                        ? `Are you sure you want to withdraw from `
                                        : ""}
                                    {leaveConfirm && <span className="font-bold text-foreground">{leaveConfirm.leagueName}</span>}
                                    {leaveConfirm ? "? This action cannot be undone once registration closes." : ""}
                                </p>
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-3 sm:gap-4 flex-col sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLeaveConfirm(null)}
                                className="flex-1 rounded-[1rem] font-black uppercase tracking-wider text-xs h-14 border-border/50 hover:bg-muted"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isWithdrawing}
                                onClick={() => leaveConfirm && handleLeaveLeague(leaveConfirm.registrationId)}
                                className="flex-1 rounded-[1rem] font-black uppercase tracking-wider text-xs h-14 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 border-none"
                            >
                                {isWithdrawing ? <Loader2 className="size-5 animate-spin" /> : "Confirm Leave"}
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default MyLeaguesPage;