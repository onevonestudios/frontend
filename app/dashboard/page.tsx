"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trophy, Clock, Users, Video, Megaphone,
    ChevronRight, Send, CheckCircle, Activity, Pin,
    ArrowRight,
    Gamepad2,
    Calendar,
    Medal,
    Wallet,
    Sparkles,
    Swords,
    TrendingUp,
    Zap,
    AlertCircle,
    ArrowUpRight,
    ListOrdered
} from "lucide-react";
import { useGetAnnouncementsForDashboardQuery, type Announcement } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { useGetNotificationsQuery } from "@/lib/redux/features/notifications/notificationsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery, useGetLeagueStandingsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { useGetWalletQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { cn } from "@/lib/utils";
import {
    isDummyDataEnabled,
    DUMMY_NEXT_MATCH,
    DUMMY_ELIGIBILITY,
    DUMMY_RECENT_FORM,
    DUMMY_PERSONAL_STATS,
    getDummyStandingsWithUser,
    DUMMY_STANDINGS_LEAGUE,
} from "@/lib/dummy/dashboard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const ONBOARDING_TUTORIAL_SEEN_KEY = "onboarding_tutorial_seen";

const Dashboard = () => {
    const router = useRouter();
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [showOnboardingModal, setShowOnboardingModal] = useState(false);
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !user });
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, { pollingInterval: 30_000 });
    const { data: myChampionsLeagues } = useGetMyChampionsLeaguesQuery(undefined, { pollingInterval: 30_000, skip: !user });

    // Redirect admins
    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [user?.role, router]);

    // Onboarding check
    useEffect(() => {
        if (!user || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") return;
        if (typeof window !== "undefined" && !window.localStorage.getItem(ONBOARDING_TUTORIAL_SEEN_KEY)) {
            setShowOnboardingModal(true);
        }
    }, [user]);

    const setTutorialSeenAndClose = () => {
        if (typeof window !== "undefined") window.localStorage.setItem(ONBOARDING_TUTORIAL_SEEN_KEY, "true");
        setShowOnboardingModal(false);
    };

    // Data Aggregation
    const nextMatch = useMemo(() => {
        const list: { match: any; leagueName: string; leagueId: string; isLive?: boolean; isChampionsLeague?: boolean; championsLeagueId?: string }[] = [];
        (myLeagues ?? []).forEach((entry) => {
            (entry.liveMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }));
            (entry.upcomingMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }));
        });
        (myChampionsLeagues ?? []).forEach((entry) => {
            if (entry.nextMatch?.scheduledDate) {
                list.push({
                    match: entry.nextMatch,
                    leagueName: entry.championsLeague.name,
                    leagueId: entry.championsLeague.id,
                    isLive: entry.nextMatch.status === 'IN_PLAY',
                    isChampionsLeague: true,
                    championsLeagueId: entry.championsLeague.id
                });
            }
        });
        const now = Date.now();
        const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= now || x.isLive);
        const realNextMatch = future.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
        })[0] ?? null;

        return realNextMatch ?? (isDummyDataEnabled() ? DUMMY_NEXT_MATCH : null);
    }, [myLeagues, myChampionsLeagues]);

    const [countdownNow, setCountdownNow] = useState(() => Date.now());
    useEffect(() => {
        if (!nextMatch) return;
        const t = setInterval(() => setCountdownNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [nextMatch?.match?.id]);

    const countdown = useMemo(() => {
        if (!nextMatch?.match?.scheduledDate) return null;
        const end = new Date(nextMatch.match.scheduledDate).getTime();
        const diff = Math.max(0, end - countdownNow);
        return {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hrs: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            min: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            sec: Math.floor((diff % (1000 * 60)) / 1000),
            isLive: diff <= 0
        };
    }, [nextMatch?.match?.scheduledDate, countdownNow]);

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);
    const { data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, { skip: !user, refetchOnMountOrArgChange: true });
    const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });
    const { data: notifications = [] } = useGetNotificationsQuery({ limit: 10 }, { skip: !user });
    
    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) {
            return isDummyDataEnabled() ? DUMMY_RECENT_FORM : [];
        }
        return myMatchHistory.slice(0, 5).map((h) => h.result === "win" ? "W" : h.result === "loss" ? "L" : "D");
    }, [myMatchHistory]);

    const personalStats = useMemo(
        () => combinedStats ? { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate } : (isDummyDataEnabled() ? DUMMY_PERSONAL_STATS : null),
        [combinedStats]
    );

    const displayEligibility = myEligibility ?? (isDummyDataEnabled() ? DUMMY_ELIGIBILITY : null);

    // Primary league for Current Standing (prefer nextMatch league, else first myLeague)
    const primaryLeague = useMemo(() => {
        const isDummy = nextMatch?.leagueId === "dummy-league-id";
        if (!isDummy && nextMatch) {
            const entry = (myLeagues ?? []).find((e) => e.league.id === nextMatch.leagueId);
            if (entry) return {
                leagueId: entry.league.id,
                leagueName: entry.league.name,
                seasonId: entry.league.season?.id,
                leagueForPath: { division: entry.league.division, gameVersion: entry.league.gameVersion, season: entry.league.season },
            };
        }
        const first = (myLeagues ?? [])[0];
        if (first) return {
            leagueId: first.league.id,
            leagueName: first.league.name,
            seasonId: first.league.season?.id,
            leagueForPath: { division: first.league.division, gameVersion: first.league.gameVersion, season: first.league.season },
        };
        if (isDummyDataEnabled()) {
            return { leagueId: DUMMY_STANDINGS_LEAGUE.id, leagueName: DUMMY_STANDINGS_LEAGUE.name, seasonId: undefined, leagueForPath: null };
        }
        return { leagueId: "", leagueName: "No league", seasonId: undefined, leagueForPath: null };
    }, [nextMatch, myLeagues]);

    const { data: standingsData } = useGetLeagueStandingsQuery(
        { leagueId: primaryLeague.leagueId, seasonId: primaryLeague.seasonId },
        { skip: primaryLeague.leagueId === "dummy-league-id" || !primaryLeague.leagueId }
    );

    const condensedStandings = useMemo(() => {
        if (standingsData?.standings && standingsData.standings.length > 0) {
            const all = standingsData.standings;
            const userRow = all.find((r) => r.player.id === user?.id);
            const top3 = all.slice(0, 3);
            const bottom2 = all.length >= 2 ? all.slice(-2) : [];
            const rows: typeof all = [...top3];
            if (userRow && userRow.position > 3 && userRow.position < all.length - 1) {
                rows.push(userRow);
            }
            if (bottom2.length > 0 && userRow && userRow.position >= all.length - 1) rows.push(userRow);
            rows.push(...bottom2.filter((r) => r.player.id !== user?.id));
            return [...new Map(rows.map((r) => [r.player.id, r])).values()].sort((a, b) => a.position - b.position);
        }
        return isDummyDataEnabled() ? getDummyStandingsWithUser(user?.id) : [];
    }, [standingsData?.standings, user?.id]);

    const getTimeGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20 font-display">
                <DashboardSidebar isCollapsed={isLeftCollapsed} setIsCollapsed={setIsLeftCollapsed} isNewUser={isNewUser} activePath="/dashboard" />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className="flex-1 p-6 lg:p-10 space-y-10 max-w-[1800px] mx-auto w-full">
                        
                        {/* Greeting & Header */}
                        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-3xl md:text-4xl font-black font-heading tracking-tight text-foreground">
                                    {getTimeGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">{user?.profile?.displayName ?? "Player"}</span>
                                </h1>
                                <p className="text-muted-foreground font-medium">Here's what's happening in your arena today.</p>
                            </div>
                            
                            {/* <div className="flex gap-3">
                                <Link href="/leagues" className="group flex items-center gap-2 px-5 py-2.5 bg-card border border-border/50 rounded-xl shadow-sm hover:border-primary/30 transition-all">
                                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <Trophy className="size-4" />
                                    </div>
                                    <span className="text-sm font-bold">Find League</span>
                                </Link>
                                <Link href="/wallet" className="group flex items-center gap-2 px-5 py-2.5 bg-card border border-border/50 rounded-xl shadow-sm hover:border-emerald-500/30 transition-all">
                                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                        <Wallet className="size-4" />
                                    </div>
                                    <span className="text-sm font-bold">${((wallet?.balanceCents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                                </Link>
                            </div> */}
                        </div>

                        {/* Bento Grid Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            
                            {/* LEFT COLUMN (Span 8) */}
                            <div className="lg:col-span-8 flex flex-col gap-6">
                                {/* Primary Action Card */}
                                <div className={cn(
                                    "relative overflow-hidden rounded-[2.5rem] p-8 flex-1 min-h-[340px] flex flex-col justify-between shadow-2xl transition-all group",
                                    nextMatch?.isLive 
                                        ? "bg-emerald-950 border-emerald-500/30"
                                        : pendingActions.toSubmit.length > 0
                                            ? "bg-amber-950 border-amber-500/30"
                                            : "bg-slate-950 border-slate-800"
                                )}>
                                    {/* Dynamic Backgrounds */}
                                    <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 pointer-events-none" />
                                    <div className={cn(
                                        "absolute -top-24 -right-24 w-96 h-96 blur-[100px] rounded-full pointer-events-none transition-colors duration-700",
                                        nextMatch?.isLive ? "bg-emerald-500/20" : pendingActions.toSubmit.length > 0 ? "bg-amber-500/20" : "bg-primary/20"
                                    )} />
                                    
                                    <div className="relative z-10 flex items-start justify-between">
                                        <div className="space-y-4">
                                            {nextMatch?.isLive ? (
                                                <Badge className="bg-emerald-500 text-white border-none animate-pulse px-3 py-1 text-xs uppercase tracking-widest">Live Match</Badge>
                                            ) : pendingActions.toSubmit.length > 0 ? (
                                                <Badge className="bg-amber-500 text-white border-none px-3 py-1 text-xs uppercase tracking-widest">Action Required</Badge>
                                            ) : nextMatch ? (
                                                <Badge variant="outline" className="text-white border-white/20 px-3 py-1 text-xs uppercase tracking-widest">Upcoming</Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-white/10 text-white border-none px-3 py-1 text-xs uppercase tracking-widest">Status</Badge>
                                            )}
                                            
                                            <div className="space-y-2">
                                                <h2 className="text-4xl sm:text-5xl font-black font-heading text-white tracking-tight leading-none">
                                                    {nextMatch?.isLive ? "Match in Progress" 
                                                     : pendingActions.toSubmit.length > 0 ? "Pending Results" 
                                                     : nextMatch ? "Next Match" 
                                                     : "Ready to Compete"}
                                                </h2>
                                                <p className="text-white/60 font-medium max-w-lg text-lg">
                                                    {nextMatch?.isLive ? "Focus up! Play your sets and report the score immediately after." 
                                                     : pendingActions.toSubmit.length > 0 ? `You have ${pendingActions.toSubmit.length} match result(s) waiting to be reported.` 
                                                     : nextMatch ? `Scheduled against ${nextMatch.match.opponent?.profile?.displayName} in ${nextMatch.leagueName}.` 
                                                     : "No active matches scheduled. Join a league to start your journey."}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {/* Dynamic Icon/Graphic */}
                                        <div className="hidden sm:block">
                                            {nextMatch?.isLive ? (
                                                <div className="size-20 rounded-full bg-emerald-500/20 flex items-center justify-center animate-pulse">
                                                    <Swords className="size-10 text-emerald-400" />
                                                </div>
                                            ) : pendingActions.toSubmit.length > 0 ? (
                                                <div className="size-20 rounded-full bg-amber-500/20 flex items-center justify-center">
                                                    <AlertCircle className="size-10 text-amber-400" />
                                                </div>
                                            ) : (
                                                <div className="size-20 rounded-full bg-white/10 flex items-center justify-center">
                                                    <Gamepad2 className="size-10 text-white/80" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Area */}
                                    <div className="relative z-10 pt-8">
                                        {nextMatch ? (
                                            <div className="flex flex-wrap items-center gap-4">
                                                <Button className={cn("h-14 px-8 rounded-2xl font-black uppercase tracking-wide text-sm shadow-xl hover:-translate-y-1 transition-all", nextMatch.isLive ? "bg-emerald-500 hover:bg-emerald-400 text-white" : "bg-white text-black hover:bg-white/90")} asChild>
                                                    <Link href={nextMatch.isChampionsLeague ? `/champions-league/bracket?championsLeagueId=${nextMatch.championsLeagueId}` : `/league/${nextMatch.leagueId}`}>
                                                        {nextMatch.isLive ? "Enter Match Hub" : "View Match Details"}
                                                    </Link>
                                                </Button>
                                                {!nextMatch.isLive && countdown && (
                                                    <div className="flex gap-2 text-white/80 font-mono text-sm bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                                                        <Clock className="size-4" />
                                                        <span>{countdown.days}d {countdown.hrs}h {countdown.min}m</span>
                                                    </div>
                                                )}
                                            </div>
                                        ) : pendingActions.toSubmit.length > 0 ? (
                                            <Button className="h-14 px-8 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-black uppercase tracking-wide text-sm shadow-xl shadow-amber-900/20 hover:-translate-y-1 transition-all" asChild>
                                                <Link href={`/league/${pendingActions.toSubmit[0].leagueId}`}>
                                                    Resolve Actions <ArrowRight className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button className="h-14 px-8 rounded-2xl bg-white text-black hover:bg-white/90 font-black uppercase tracking-wide text-sm shadow-xl hover:-translate-y-1 transition-all" asChild>
                                                <Link href="/leagues">
                                                    Browse Leagues <Trophy className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Active Leagues & Recent Form Strip */}
                                <div className="flex flex-col md:flex-row gap-4 shrink-0">
                                    {(myLeagues || []).slice(0, 2).map(({ league, liveMatches }) => (
                                        <Link 
                                            key={league.id} 
                                            href={getLeaguePath(league.id, { seasonTier: league.season ? { season: { name: league.season.name } } : undefined, division: league.division, gameVersion: league.gameVersion })}
                                            className="group flex-1 relative flex flex-col justify-center p-6 rounded-[2rem] bg-gradient-to-br from-card to-card/50 border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden min-h-[120px] min-w-0"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10 transition-colors group-hover:bg-primary/20 pointer-events-none" />
                                            
                                            <div className="flex items-center justify-between mb-4 relative z-10">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary shadow-inner">
                                                        <Trophy className="size-4" />
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground truncate max-w-[120px]">{league.division.name}</span>
                                                </div>
                                                {liveMatches && liveMatches.length > 0 && (
                                                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[9px] font-black uppercase tracking-wider animate-pulse shrink-0 shadow-sm">
                                                        <span className="size-1.5 rounded-full bg-emerald-500" /> Live
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <div className="flex items-center justify-between relative z-10 gap-4">
                                                <h3 className="font-black font-heading text-xl leading-tight truncate group-hover:text-primary transition-colors">{league.name}</h3>
                                                <div className="size-8 rounded-full bg-muted/50 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-sm">
                                                    <ArrowRight className="size-4" />
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                    
                                    {/* Recent Form */}
                                    <div className="flex-1 relative p-6 rounded-[2rem] bg-gradient-to-br from-card to-card/50 border border-border/50 shadow-sm flex flex-col justify-center min-h-[120px] overflow-hidden min-w-0">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
                                        
                                        <div className="flex items-center justify-between mb-4 relative z-10">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 shadow-inner">
                                                    <TrendingUp className="size-4" />
                                                </div>
                                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Recent Form</h4>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center justify-between gap-2 relative z-10">
                                            {recentForm.length > 0 ? recentForm.map((r, i) => (
                                                <div key={i} className={cn(
                                                    "flex-1 h-10 rounded-xl flex items-center justify-center text-xs font-black shadow-sm transition-transform hover:scale-105",
                                                    r === "W" ? "bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border border-emerald-500/50" : 
                                                    r === "L" ? "bg-gradient-to-b from-red-400 to-red-600 text-white border border-red-500/50" : 
                                                    "bg-gradient-to-b from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-300 border border-border"
                                                )}>
                                                    {r}
                                                </div>
                                            )) : <span className="text-xs text-muted-foreground w-full text-center py-2">No recent matches</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT COLUMN (Span 4) */}
                            <div className="lg:col-span-4 flex flex-col gap-6">
                                {/* League Table / Current Standing */}
                                <div className="relative overflow-hidden rounded-[2.5rem] bg-card border border-border/50 shadow-2xl flex flex-col flex-1 min-h-[420px]">
                                    {/* Header Background */}
                                    <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
                                    
                                    <div className="p-6 pb-4 flex flex-col gap-4 shrink-0 relative z-10">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                                                    <Trophy className="size-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-black font-heading tracking-tight leading-none">Standings</h3>
                                                    <p className="text-xs text-muted-foreground font-medium mt-1 truncate max-w-[150px]" title={primaryLeague.leagueName}>
                                                        {primaryLeague.leagueName}
                                                    </p>
                                                </div>
                                            </div>
                                            <Link
                                                href={primaryLeague.leagueId && primaryLeague.leagueId !== "dummy-league-id" ? getLeaguePath(primaryLeague.leagueId, { seasonTier: primaryLeague.seasonId ? { season: { id: primaryLeague.seasonId } } : undefined } as any) : "/leagues"}
                                                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/50 hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-colors border border-transparent hover:border-border/50"
                                            >
                                                Full <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="flex-1 px-6 pb-2 overflow-y-auto scrollbar-hide relative z-10 flex flex-col gap-1.5">
                                        {/* List Header */}
                                        <div className="flex items-center px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                            <div className="w-8 text-center">#</div>
                                            <div className="flex-1 px-3">Player</div>
                                            <div className="w-10 text-right">Pts</div>
                                        </div>

                                        {condensedStandings.length > 0 ? (
                                            condensedStandings.map((row) => {
                                                const isYou = row.player.id === user?.id || row.player.displayName === "You";
                                                return (
                                                    <div 
                                                        key={`${row.position}-${row.player.id}`}
                                                        className={cn(
                                                            "flex items-center p-2 rounded-[1rem] transition-all",
                                                            isYou ? "bg-primary/10 border border-primary/20 shadow-sm" : 
                                                            row.isPromotionZone ? "bg-emerald-500/5 hover:bg-emerald-500/10 border border-transparent" :
                                                            row.isRelegationZone ? "bg-red-500/5 hover:bg-red-500/10 border border-transparent" :
                                                            "hover:bg-muted/50 border border-transparent"
                                                        )}
                                                    >
                                                        <div className="w-8 flex justify-center">
                                                            <span className={cn(
                                                                "flex items-center justify-center size-6 rounded-lg text-[11px] font-black",
                                                                row.position === 1 ? "bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-sm" :
                                                                row.position === 2 ? "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 shadow-sm" :
                                                                row.position === 3 ? "bg-gradient-to-br from-orange-300 to-orange-500 text-orange-950 shadow-sm" :
                                                                isYou ? "bg-primary text-primary-foreground" :
                                                                "text-muted-foreground bg-muted"
                                                            )}>
                                                                {row.position}
                                                            </span>
                                                        </div>
                                                        <div className="flex-1 flex items-center gap-3 px-3 min-w-0">
                                                            {row.player.avatarUrl ? (
                                                                <img src={row.player.avatarUrl} alt="" className="size-7 rounded-full object-cover ring-2 ring-background shadow-sm" />
                                                            ) : (
                                                                <div className={cn(
                                                                    "size-7 rounded-full flex items-center justify-center text-[10px] font-black ring-2 ring-background shadow-sm", 
                                                                    isYou ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                                                )}>
                                                                    {row.player.displayName.charAt(0).toUpperCase()}
                                                                </div>
                                                            )}
                                                            <span className={cn("text-sm font-bold truncate", isYou ? "text-primary" : "text-foreground")}>
                                                                {isYou ? (user?.profile?.displayName ?? "You") : row.player.displayName}
                                                            </span>
                                                        </div>
                                                        <div className="w-10 text-right pr-1">
                                                            <span className="text-sm font-black tabular-nums">{row.points}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                                                <ListOrdered className="size-8 text-muted-foreground/20 mb-3" />
                                                <p className="text-sm font-bold text-muted-foreground">No standings yet</p>
                                                <p className="text-xs text-muted-foreground/60 mt-1">Join a league to compete</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer Stats */}
                                    <div className="p-6 pt-2 shrink-0 relative z-10">
                                        <div className="p-4 rounded-[1.25rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                                            <div className="flex-1">
                                                <div className="flex justify-between items-end mb-2.5">
                                                    <div className="flex items-center gap-1.5">
                                                        <Activity className="size-3.5 text-primary" />
                                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Win Rate</p>
                                                    </div>
                                                    <p className="text-sm font-black text-foreground">{personalStats?.winRate ?? 0}%</p>
                                                </div>
                                                <Progress value={personalStats?.winRate ?? 0} className="h-1.5 bg-border/50" />
                                            </div>
                                            <div className="w-px h-10 bg-border/50" />
                                            <div className="px-2 text-center shrink-0">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Matches</p>
                                                <p className="text-xl font-black leading-none">{personalStats?.matchesPlayed ?? 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Mini Announcements */}
                                {dashboardAnnouncements.length > 0 && (
                                    <div className="bg-orange-500/5 rounded-[1.5rem] border border-orange-500/10 p-5 shrink-0">
                                        <div className="flex items-center gap-2 mb-3 text-orange-600 dark:text-orange-400">
                                            <Megaphone className="size-4" />
                                            <h4 className="text-xs font-bold uppercase tracking-widest">Latest News</h4>
                                        </div>
                                        <div className="space-y-3">
                                            {dashboardAnnouncements.slice(0, 2).map(a => (
                                                <div key={a.id} onClick={() => setSelectedAnnouncement(a)} className="cursor-pointer hover:bg-orange-500/5 p-2 -mx-2 rounded-lg transition-colors">
                                                    <p className="text-sm font-bold text-foreground line-clamp-1">{a.title}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-0.5">{format(new Date(a.createdAt), "MMM d")}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Access Footer */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { icon: Users, label: "Community", desc: "Find players", href: "/community", color: "text-blue-500", bg: "bg-blue-500/10" },
                                { icon: Trophy, label: "Tournaments", desc: "View brackets", href: "/champions-league", color: "text-amber-500", bg: "bg-amber-500/10" },
                                { icon: Video, label: "Streams", desc: "Watch live", href: "/community", color: "text-purple-500", bg: "bg-purple-500/10" },
                                { icon: Zap, label: "Support", desc: "Get help", href: "/support", color: "text-rose-500", bg: "bg-rose-500/10" },
                            ].map((item, i) => (
                                <Link key={i} href={item.href} className="group p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/20 hover:shadow-lg transition-all flex items-center gap-4 h-full">
                                    <div className={cn("size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", item.bg, item.color)}>
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{item.label}</p>
                                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                                    </div>
                                    <ArrowUpRight className="ml-auto size-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                </Link>
                            ))}
                        </div>

                    </div>
                </main>

                <DashboardRightSidebar isCollapsed={isRightCollapsed} setIsCollapsed={setIsRightCollapsed} isNewUser={isNewUser} recentForm={recentForm} personalStats={personalStats} nextSeasonEligibility={displayEligibility?.label} />
            </div>

            {/* Announcement Modal */}
            <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
                <DialogContent className="max-w-2xl bg-card/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-8">
                    {selectedAnnouncement && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center gap-2 mb-2 text-orange-500">
                                    <Megaphone className="size-5" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Announcement</span>
                                </div>
                                <DialogTitle className="text-3xl font-black font-heading">{selectedAnnouncement.title}</DialogTitle>
                                <DialogDescription>{format(new Date(selectedAnnouncement.createdAt), "MMMM do, yyyy")}</DialogDescription>
                            </DialogHeader>
                            <div className="prose prose-sm dark:prose-invert max-w-none mt-4">
                                <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{selectedAnnouncement.body}</p>
                            </div>
                            <div className="mt-8 flex justify-end">
                                <Button onClick={() => setSelectedAnnouncement(null)} className="rounded-xl font-bold">Dismiss</Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Onboarding Modal */}
            <Dialog open={showOnboardingModal} onOpenChange={(open) => !open && setTutorialSeenAndClose()}>
                <DialogContent className="max-w-md bg-card border-border/50 rounded-[2rem] p-8 text-center">
                    <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 text-primary">
                        <Trophy className="size-10" />
                    </div>
                    <DialogTitle className="text-2xl font-black font-heading mb-2">Welcome to the Arena</DialogTitle>
                    <DialogDescription className="mb-8">Your competitive journey starts here. Join a league to begin.</DialogDescription>
                    <Button onClick={() => { setTutorialSeenAndClose(); router.push("/leagues"); }} className="w-full h-12 rounded-xl font-black uppercase tracking-wide shadow-lg shadow-primary/25">Find a League</Button>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default Dashboard;