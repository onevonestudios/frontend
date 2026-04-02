"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    Trophy, Calendar, ChevronRight, Loader2, AlertCircle, User, Clock, ChevronDown, ChevronUp, Radio, LogOut, CalendarPlus, Medal, Activity, Swords, Upload
} from "lucide-react";
import { getToken, API_BASE_URL } from "@/lib/redux/api/apiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useWithdrawRegistrationMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { LEAGUE_STATUS_LABELS, getLeaguePath, type LeagueStatus } from "@/types/league";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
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
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { isDummyDataEnabled } from "@/lib/dummy/dashboard";
import { MATCH_ROOM_JOIN_WINDOW_MS } from "@/lib/constants/match-room";
import {
    DUMMY_MY_LEAGUES,
    DUMMY_MY_CHAMPIONS_LEAGUES,
} from "@/lib/dummy/my-leagues";
import { DUMMY_RECENT_FORM, DUMMY_PERSONAL_STATS } from "@/lib/dummy/dashboard";

const INITIAL_MATCHES = 2;
const INITIAL_LEAGUES_TO_SHOW = 3;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, error: leaguesError, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, 
    });
    const { data: myChampionsLeagues = [], isLoading: isChampionsLeaguesLoading } = useGetMyChampionsLeaguesQuery(
        undefined,
        { skip: !user, pollingInterval: 30_000 },
    );
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [expandedLeagues, setExpandedLeagues] = useState<Set<string>>(new Set());
    const [statusFilter, setStatusFilter] = useState<"" | LeagueStatus>("");
    const [visibleLeaguesCount, setVisibleLeaguesCount] = useState(INITIAL_LEAGUES_TO_SHOW);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    const [leaveConfirm, setLeaveConfirm] = useState<{ registrationId: string; leagueName: string } | null>(null);
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();

    const getCalendarUrls = () => {
        const token = getToken("accessToken") || "";
        const base = (API_BASE_URL || window.location.origin).replace(/\/$/, '');
        const feedUrl = `${base}/api/v1/leagues/me/calendar?token=${token}`;
        const webcalUrl = feedUrl.replace(/^https?:\/\//i, 'webcal://');
        
        return {
            apple: webcalUrl,
            google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(feedUrl)}`,
            outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}&name=OneVOne`,
            download: feedUrl,
        };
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

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1400px] mx-auto w-full">
                        {/* Header Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-border/50">
                            <div>
                                <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight mb-2">
                                    My Leagues
                                </h1>
                                <p className="text-muted-foreground font-medium text-sm max-w-lg">
                                    Track your fixtures, match history, and real-time form across all your active competitions.
                                </p>
                            </div>
                            <Button
                                onClick={() => setIsCalendarModalOpen(true)}
                                className="h-12 px-6 rounded-xl font-bold gap-2 bg-card border border-border/50 hover:bg-muted text-foreground transition-all shrink-0 shadow-sm"
                            >
                                <CalendarPlus className="size-4 text-primary" />
                                Sync Calendar
                            </Button>
                        </div>

                        {/* Stats Overview */}
                        {!isNewUser && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                        <Medal className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Matches Played</p>
                                        <p className="text-2xl font-black font-heading leading-none">{personalStats?.matchesPlayed ?? "—"}</p>
                                    </div>
                                </div>
                                
                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                                        <Trophy className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Global Win Rate</p>
                                        <p className="text-2xl font-black font-heading leading-none">{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</p>
                                    </div>
                                </div>

                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
                                        <Activity className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Recent Form</p>
                                        <div className="flex gap-1.5">
                                            {recentForm.length > 0 ? recentForm.map((r, i) => (
                                                <span 
                                                    key={i} 
                                                    className={cn(
                                                        "w-6 h-6 rounded flex items-center justify-center text-[10px] font-black",
                                                        r === "W" ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : 
                                                        r === "L" ? "bg-red-500/20 text-red-600 dark:text-red-400" : 
                                                        "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                                    )}
                                                >
                                                    {r}
                                                </span>
                                            )) : <span className="text-xs text-muted-foreground italic">No matches</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Champions League Section — only while loading (live API) or when there are entries */}
                        {user &&
                            (displayChampionsLeagues.length > 0 ||
                                (isChampionsLeaguesLoading && !isDummyDataEnabled())) && (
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
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {displayChampionsLeagues.map((entry) => {
                                            const league = entry.championsLeague;
                                            const matches = entry.matches ?? [];
                                            const prizeCents = league.grandPrizeCents ?? 0;
                                            const nextMatch = matches[0];
                                            const opp = nextMatch ? (nextMatch.player1Id === user?.id ? nextMatch.player2 : nextMatch.player1) : null;
                                            return (
                                                <div
                                                    key={league.id}
                                                    className="bg-card border border-amber-500/30 rounded-2xl p-5 hover:border-amber-500/50 transition-all flex flex-col gap-4 shadow-sm"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                                                                <Trophy className="size-5" />
                                                            </div>
                                                            <div>
                                                                <h3 className="font-black text-lg leading-tight">{league.name}</h3>
                                                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-1">
                                                                    Prize Pool: <span className="text-amber-500">${(prizeCents / 100).toLocaleString()}</span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {nextMatch ? (
                                                        <div className="p-3 bg-muted/50 rounded-xl flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <User className="size-4 text-muted-foreground" />
                                                                <span className="text-sm font-bold">vs {opp?.profile?.displayName ?? "TBD"}</span>
                                                            </div>
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                                                {nextMatch.scheduledDate ? formatInTimezone(nextMatch.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBD"}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="p-3 bg-muted/30 rounded-xl text-center">
                                                            <p className="text-xs font-medium text-muted-foreground">No upcoming fixtures</p>
                                                        </div>
                                                    )}

                                                    <Link
                                                        href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                        className="mt-auto"
                                                    >
                                                        <Button variant="ghost" className="w-full h-8 text-xs font-bold text-amber-600 hover:text-amber-700 hover:bg-amber-500/10">
                                                            View Bracket
                                                        </Button>
                                                    </Link>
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
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {displayedLeagues.map(({ league, registrationId, liveMatches: rawLiveMatches = [], upcomingMatches }) => {
                                        const GRACE_MS = 20 * 60 * 1000;
                                        const ROOM_GRACE_MS = 10 * 60 * 1000;
                                        const isRoomEffectivelyExpired = (mr: NonNullable<(typeof rawLiveMatches)[number]["matchRoom"]>) => {
                                            const expired = mr.status === "EXPIRED" || new Date(mr.expiresAt).getTime() < Date.now();
                                            if (!expired) return false;
                                            if (mr.matchStartedAt && !mr.matchEndedAt) {
                                                return new Date(mr.expiresAt).getTime() + ROOM_GRACE_MS < Date.now();
                                            }
                                            return true;
                                        };
                                        const liveMatches = rawLiveMatches.filter((m) => {
                                            if (m.status !== "PENDING_PROOF") return true;
                                            if (m.matchRoom?.reviewDecision === "INFO_REQUESTED") return true;
                                            if (m.matchRoom?.userProofSubmitted) return false;
                                            const pd = m.matchRoom?.proofDeadline;
                                            if (!pd) return true;
                                            return (new Date(pd).getTime() + GRACE_MS) > Date.now();
                                        });

                                        return (
                                        <div
                                            key={league.id}
                                            className="bg-card border border-border/50 rounded-2xl p-5 hover:border-border transition-all flex flex-col gap-4 shadow-sm group"
                                        >
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="flex gap-3 items-center">
                                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                                        <Trophy className="size-5" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black text-lg leading-tight group-hover:text-primary transition-colors">{league.name}</h3>
                                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-1">
                                                            {league.division.name} • {league.gameVersion}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-6 md:p-10 flex-1 lg:max-w-[400px] xl:max-w-[500px] bg-card/40 relative z-10 flex flex-col">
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
                                                                    className={`flex items-center justify-between p-4 rounded-[1.25rem] border group/live ${
                                                                        match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                                                            ? "border-rose-500/30 bg-gradient-to-r from-rose-500/10 to-rose-500/5"
                                                                            : match.status === "PENDING_PROOF" && !match.matchRoom?.userProofSubmitted
                                                                              ? "border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-amber-500/5"
                                                                              : match.status === "PENDING_PROOF" && match.matchRoom?.userProofSubmitted
                                                                                ? "border-sky-500/30 bg-gradient-to-r from-sky-500/10 to-sky-500/5"
                                                                                : "border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5"
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="size-10 shrink-0 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/30 shadow-sm">
                                                                            <User className="size-4 text-emerald-600/70 dark:text-emerald-400/70" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-black font-heading text-sm">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                            <p className={`text-[11px] font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5 ${
                                                                                match.matchRoom?.reviewDecision === "INFO_REQUESTED" ? "text-rose-600/80 dark:text-rose-400/80"
                                                                                    : match.status === "PENDING_PROOF" ? "text-amber-600/80 dark:text-amber-400/80"
                                                                                    : "text-emerald-600/80 dark:text-emerald-400/80"
                                                                            }`}>
                                                                                <Activity className="size-3" />
                                                                                {match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                                                                    ? "More info requested"
                                                                                    : match.status === "PENDING_PROOF"
                                                                                      ? (match.matchRoom?.userProofSubmitted ? "Proof submitted" : "Awaiting proof")
                                                                                      : match.status === "SCHEDULED"
                                                                                        ? "Room open — match starting soon"
                                                                                        : `Started ${formatInTimezone(match.scheduledDate, userTimezone, { hour: "2-digit", minute: "2-digit" })}`}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    {match.matchRoom?.reviewDecision === "INFO_REQUESTED" && match.matchRoom?.roomCode ? (
                                                                        <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                                                            <Button size="sm" className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-rose-600 hover:bg-rose-500">
                                                                                <Upload className="size-3" /> Upload More Proof
                                                                            </Button>
                                                                        </Link>
                                                                    ) : match.status === "PENDING_PROOF" && match.matchRoom?.userProofSubmitted ? (
                                                                        <Button size="sm" disabled className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-70 bg-emerald-600/50">
                                                                            <Swords className="size-3" /> Proof Sent
                                                                        </Button>
                                                                    ) : match.status === "PENDING_PROOF" && match.matchRoom?.roomCode ? (
                                                                        <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                                                            <Button size="sm" className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-amber-600 hover:bg-amber-500">
                                                                                <Swords className="size-3" /> Submit Proof
                                                                            </Button>
                                                                        </Link>
                                                                    ) : match.matchRoom?.roomCode && match.matchRoom && isRoomEffectivelyExpired(match.matchRoom) ? (
                                                                        <Button size="sm" disabled className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-60">
                                                                            <Clock className="size-3" /> Room Expired
                                                                        </Button>
                                                                    ) : match.matchRoom?.roomCode ? (
                                                                        <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                                                            <Button size="sm" className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500">
                                                                                <Swords className="size-3" /> Join Room
                                                                            </Button>
                                                                        </Link>
                                                                    ) : match.status === "SCHEDULED" &&
                                                                      new Date(match.scheduledDate).getTime() - Date.now() <=
                                                                        MATCH_ROOM_JOIN_WINDOW_MS ? (
                                                                        <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                                                            <Button size="sm" className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500">
                                                                                <Swords className="size-3" /> Join Match Room
                                                                            </Button>
                                                                        </Link>
                                                                    ) : (
                                                                        <Link href={getLeaguePath(league.id, {
                                                                            seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                                            division: league.division,
                                                                            gameVersion: league.gameVersion,
                                                                        })}>
                                                                            <div className="size-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center hover:scale-110 transition-transform">
                                                                                <ChevronRight className="size-4" />
                                                                            </div>
                                                                        </Link>
                                                                    )}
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
                                                                <div key={match.id} className="flex items-center gap-4 p-4 rounded-[1.25rem] border border-border/50 bg-background/50 hover:bg-background/80 transition-colors group/match">
                                                                    <div className="size-12 shrink-0 rounded-xl bg-muted flex items-center justify-center border border-border/50 group-hover/match:border-primary/20 transition-colors shadow-sm">
                                                                        <User className="size-5 text-muted-foreground group-hover/match:text-primary/70 transition-colors" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-black font-heading text-sm group-hover/match:text-primary transition-colors">vs {match.opponent?.profile?.displayName ?? "TBD"}</p>
                                                                        <p className="text-[11px] text-muted-foreground mt-1 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                                                            <Clock className="size-3" />
                                                                            {formatInTimezone(match.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                                        </p>
                                                                    </div>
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

                                            <div className="flex items-center gap-2 mt-auto pt-2">
                                                <Link
                                                    href={getLeaguePath(league.id, {
                                                        seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                        division: league.division,
                                                        gameVersion: league.gameVersion,
                                                    })}
                                                    className="flex-1"
                                                >
                                                    <Button variant="ghost" className="w-full h-8 text-xs font-bold text-muted-foreground hover:text-primary">
                                                        League Hub
                                                    </Button>
                                                </Link>
                                                {league.status === "REGISTRATION_OPEN" && registrationId && (
                                                    <Button
                                                        variant="ghost"
                                                        className="flex-1 h-8 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                                                        onClick={() => setLeaveConfirm({ registrationId, leagueName: league.name })}
                                                        disabled={isWithdrawing}
                                                    >
                                                        {isWithdrawing ? <Loader2 className="size-3 animate-spin mr-2" /> : <LogOut className="size-3 mr-2" />}
                                                        Leave
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        );
                                    })}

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

            <Dialog open={isCalendarModalOpen} onOpenChange={setIsCalendarModalOpen}>
                <DialogContent className="max-w-md bg-card border-border/50 rounded-3xl p-0 overflow-hidden shadow-xl">
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary mx-auto">
                                <CalendarPlus className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading text-center">Sync Calendar</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-center pt-3 text-sm font-medium leading-relaxed">
                                    Subscribe to your match schedule to see upcoming fixtures directly in your preferred calendar app.
                                </p>
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                            {(() => {
                                const urls = getCalendarUrls();
                                return (
                                    <>
                                        <a href={urls.apple} className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                            <div className="size-8 rounded-lg bg-foreground text-background flex items-center justify-center shrink-0">🍎</div>
                                            <span>Apple Calendar</span>
                                            <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                        </a>
                                        <a href={urls.google} target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                            <div className="size-8 rounded-lg bg-[#4285F4] text-white flex items-center justify-center shrink-0">G</div>
                                            <span>Google Calendar</span>
                                            <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                        </a>
                                        <a href={urls.outlook} target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                            <div className="size-8 rounded-lg bg-[#0078D4] text-white flex items-center justify-center shrink-0">O</div>
                                            <span>Outlook</span>
                                            <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                        </a>
                                        <div className="pt-4 mt-4 border-t border-border/50">
                                            <a href={urls.download} className="w-full flex items-center justify-center gap-2 p-3 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">
                                                Download .ics file directly
                                            </a>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default MyLeaguesPage;