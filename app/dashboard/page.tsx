"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trophy, Radio, Clock, Users, Video, Megaphone,
    ChevronRight, Send, CheckCircle, Activity, Pin,
    ArrowRight,
    Gamepad2
} from "lucide-react";
import { useGetAnnouncementsForDashboardQuery, type Announcement } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { useGetNotificationsQuery } from "@/lib/redux/features/notifications/notificationsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ONBOARDING_TUTORIAL_SEEN_KEY = "onboarding_tutorial_seen";

const Dashboard = () => {
    const router = useRouter();
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [showOnboardingModal, setShowOnboardingModal] = useState(false);
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000,
    });
    const { data: myChampionsLeagues } = useGetMyChampionsLeaguesQuery(undefined, {
        pollingInterval: 30_000,
        skip: !user,
    });

    // Redirect admins to their dedicated dashboard
    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [user?.role, router]);

    // First-time onboarding modal: show when user hasn't seen the tutorial
    useEffect(() => {
        if (!user || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            return;
        }
        if (typeof window === "undefined") {
            return;
        }
        const seen = window.localStorage.getItem(ONBOARDING_TUTORIAL_SEEN_KEY);
        if (!seen) {
            setShowOnboardingModal(true);
        }
    }, [user]);

    const setTutorialSeenAndClose = () => {
        if (typeof window !== "undefined") {
            window.localStorage.setItem(ONBOARDING_TUTORIAL_SEEN_KEY, "true");
        }
        setShowOnboardingModal(false);
    };

    const handleGoToGettingStarted = () => {
        setTutorialSeenAndClose();
        router.push("/getting-started");
    };

    const handleBrowseLeagues = () => {
        setTutorialSeenAndClose();
        router.push("/leagues");
    };

    const nextMatch = useMemo(() => {
        const list: { match: { id: string; scheduledDate: string; opponent: { id: string; profile?: { displayName?: string | null } | null } | null }; leagueName: string; leagueId: string; isLive?: boolean; isChampionsLeague?: boolean; championsLeagueId?: string }[] = [];
        (myLeagues ?? []).forEach((entry) => {
            (entry.liveMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }));
            (entry.upcomingMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }));
        });

        (myChampionsLeagues ?? []).forEach((entry) => {
            if (entry.nextMatch) {
                const m = entry.nextMatch;
                if (m.scheduledDate) {
                    list.push({
                        match: { id: m.id, scheduledDate: m.scheduledDate, opponent: m.opponent },
                        leagueName: entry.championsLeague.name,
                        leagueId: entry.championsLeague.id,
                        isLive: m.status === 'IN_PLAY',
                        isChampionsLeague: true,
                        championsLeagueId: entry.championsLeague.id
                    });
                }
            }
        });

        const now = Date.now();
        const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= now || x.isLive);
        const byDate = future.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
        });
        return byDate[0] ?? null;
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
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hrs = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const min = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const sec = Math.floor((diff % (1000 * 60)) / 1000);
        return { days, hrs, min, sec, isLive: diff <= 0 };
    }, [nextMatch?.match?.scheduledDate, countdownNow]);

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);
    const { data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, {
        skip: !user,
        refetchOnMountOrArgChange: true,
    });
    const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });
    const { data: notifications = [] } = useGetNotificationsQuery({ limit: 10 }, { skip: !user });
    
    const clNotifications = useMemo(() => 
        notifications.filter(n => n.type === 'LEAGUE_STARTING' && !n.readAt),
    [notifications]);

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

    const displayLeagues = useMemo(() => {
        const list = myLeagues ?? [];
        const order: Record<string, number> = {
            IN_PROGRESS: 0,
            REGISTRATION_CLOSED: 1,
            REGISTRATION_OPEN: 2,
            COMPLETED: 3,
            CANCELLED: 4,
        };
        return [...list]
            .sort((a, b) => (order[a.league.status] ?? 99) - (order[b.league.status] ?? 99))
            .slice(0, 3);
    }, [myLeagues]);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0 lg:pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 md:p-8 space-y-8 flex-1">
                        <div className="max-w-[1600px] mx-auto w-full space-y-8">

                            {/* Champions League Qualifications */}
                            {clNotifications.length > 0 && (
                                <section>
                                    <div className="flex flex-col gap-3">
                                        {clNotifications.map((n) => (
                                            <div 
                                                key={n.id}
                                                className="relative overflow-hidden rounded-[1.25rem] border border-emerald-500/30 bg-emerald-500/10 p-6 shadow-lg shadow-emerald-500/5"
                                            >
                                                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                                                    <Trophy className="size-32 text-emerald-500" />
                                                </div>
                                                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest shadow-sm">
                                                                Qualified
                                                            </span>
                                                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                                                                Champions League
                                                            </span>
                                                        </div>
                                                        <h3 className="text-xl sm:text-2xl font-black font-heading tracking-tight text-foreground">
                                                            {n.title}
                                                        </h3>
                                                        <p className="text-sm text-muted-foreground font-medium max-w-xl leading-relaxed">
                                                            {n.body}
                                                        </p>
                                                    </div>
                                                    <Link 
                                                        href={n.linkUrl || "/champions-league/bracket"}
                                                        className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black tracking-widest rounded-xl transition-all hover:-translate-y-1 shadow-md shadow-emerald-500/20 uppercase text-[10px]"
                                                    >
                                                        <Trophy className="size-4" />
                                                        View Bracket
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Global announcements */}
                            {dashboardAnnouncements.length > 0 && (
                                <section>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-orange-500/10 rounded-xl border border-orange-500/20 shrink-0 shadow-inner">
                                            <Megaphone className="size-5 text-orange-500" />
                                        </div>
                                        <h3 className="text-xl sm:text-2xl font-black tracking-tight font-heading uppercase text-foreground">
                                            Announcements
                                        </h3>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        {dashboardAnnouncements.map((a) => (
                                            <div
                                                key={a.id}
                                                onClick={() => setSelectedAnnouncement(a)}
                                                className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card/60 backdrop-blur-xl border border-orange-500/10 hover:border-orange-500/30 rounded-[1.25rem] p-4 sm:px-5 cursor-pointer transition-all duration-300 hover:bg-card/80 shadow-sm hover:shadow-md hover:shadow-orange-500/5 hover:-translate-y-0.5 overflow-hidden"
                                            >
                                                {/* Hover Glow */}
                                                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-orange-500/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                                <div className="flex items-center gap-4 relative z-10 w-full min-w-0">
                                                    <div className={cn(
                                                        "flex items-center justify-center size-10 rounded-full shrink-0 border transition-colors",
                                                        a.pinned
                                                            ? "bg-orange-500/10 text-orange-500 border-orange-500/30"
                                                            : "bg-muted text-muted-foreground border-border/50 group-hover:bg-orange-500/5 group-hover:text-orange-400 group-hover:border-orange-500/20"
                                                    )}>
                                                        {a.pinned ? <Pin className="size-4 rotate-45" /> : <Megaphone className="size-4" />}
                                                    </div>

                                                    <div className="flex flex-col min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-orange-400/80 transition-colors">
                                                                {format(new Date(a.createdAt), "MMM d, yyyy")}
                                                            </span>
                                                            {a.pinned && (
                                                                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest px-1.5 h-5 bg-orange-500/10 text-orange-500 border-orange-500/20">
                                                                    Pinned
                                                                </Badge>
                                                            )}
                                                            {a.scope === 'LEAGUE' && a.league && (
                                                                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest px-1.5 h-5 bg-muted text-muted-foreground border-border">
                                                                    {a.league.name}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <h4 className={cn(
                                                            "text-base font-bold truncate transition-colors",
                                                            a.pinned ? "text-foreground" : "text-foreground/80 group-hover:text-foreground"
                                                        )}>
                                                            {a.title}
                                                        </h4>
                                                    </div>

                                                    <div className="hidden sm:flex shrink-0">
                                                        <div className="size-8 rounded-full bg-card border border-border/50 flex items-center justify-center text-muted-foreground group-hover:text-orange-400 group-hover:border-orange-500/30 group-hover:bg-orange-500/10 transition-all shadow-sm">
                                                            <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Complete profile prompt for new users */}
                            {isNewUser && (
                                <section>
                                    <Link
                                        href="/profile"
                                        className="block rounded-2xl border border-primary/30 bg-primary/5 p-6 hover:bg-primary/10 transition-colors backdrop-blur-sm"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <Users className="size-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg text-primary mb-1">Complete your profile</p>
                                                <p className="text-sm text-muted-foreground">Add a bio and customize your profile so others can get to know you.</p>
                                            </div>
                                            <ArrowRight className="size-5 text-primary ml-auto" />
                                        </div>
                                    </Link>
                                </section>
                            )}

                            {/* Pending match actions */}
                            {(pendingActions.toSubmit.length > 0 || pendingActions.pendingApproval.length > 0 || pendingActions.toConfirm.length > 0) && (
                                <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-xl p-6 md:p-8 shadow-lg group">
                                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/15 transition-colors duration-700" />
                                    <div className="relative z-10">
                                        <h3 className="text-xl font-black font-heading tracking-tight mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-200">
                                            <Clock className="size-5" />
                                            Pending Match Actions
                                        </h3>
                                        <p className="text-sm text-balance text-amber-700/80 dark:text-amber-300/80 mb-6 font-medium">
                                            Submit or confirm results so standings stay up to date. Click a match to open it.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {pendingActions.toSubmit.map((item) => (
                                                <div key={item.matchId} className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 shadow-inner hover:bg-amber-500/20 transition-colors">
                                                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Send className="size-3.5" />
                                                        Submit result
                                                    </p>
                                                    <Link href={`/league/${item.leagueId}`} className="block group/link">
                                                        <p className="text-sm font-bold text-amber-900 dark:text-amber-100 group-hover/link:underline mb-1 truncate">
                                                            {item.leagueName}
                                                        </p>
                                                        <p className="text-xs text-amber-800/70 dark:text-amber-200/70 mb-2 truncate">
                                                            vs {item.opponentName}
                                                        </p>
                                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-amber-500/20">
                                                            <span className="text-[10px] font-bold text-amber-700/60 dark:text-amber-300/60 uppercase">
                                                                {format(new Date(item.scheduledDate), "MMM d")}
                                                            </span>
                                                            <ChevronRight className="size-3.5 text-amber-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                        </div>
                                                    </Link>
                                                </div>
                                            ))}
                                            
                                            {pendingActions.pendingApproval.map((item) => (
                                                <div key={item.matchId} className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 shadow-inner">
                                                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Clock className="size-3.5" />
                                                        Pending approval
                                                    </p>
                                                    <Link href={`/league/${item.leagueId}`} className="block group/link">
                                                        <p className="text-sm font-bold text-amber-900 dark:text-amber-100 group-hover/link:underline mb-1 truncate">
                                                            {item.leagueName}
                                                        </p>
                                                        <p className="text-xs text-amber-800/70 dark:text-amber-200/70 mb-2 truncate">
                                                            vs {item.opponentName}
                                                        </p>
                                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-amber-500/20">
                                                            <span className="text-[10px] font-bold text-amber-700/60 dark:text-amber-300/60 uppercase">
                                                                Submitted
                                                            </span>
                                                            <ChevronRight className="size-3.5 text-amber-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                        </div>
                                                    </Link>
                                                </div>
                                            ))}

                                            {pendingActions.toConfirm.map((item) => (
                                                <div key={item.matchId} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 shadow-inner hover:bg-emerald-500/10 transition-colors">
                                                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <CheckCircle className="size-3.5" />
                                                        Confirm result
                                                    </p>
                                                    <Link href={`/league/${item.leagueId}`} className="block group/link">
                                                        <p className="text-sm font-bold text-emerald-900 dark:text-emerald-100 group-hover/link:underline mb-1 truncate">
                                                            {item.leagueName}
                                                        </p>
                                                        <p className="text-xs text-emerald-800/70 dark:text-emerald-200/70 mb-2 truncate">
                                                            vs {item.opponentName}
                                                        </p>
                                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-emerald-500/20">
                                                            <span className="text-[10px] font-bold text-emerald-700/60 dark:text-emerald-300/60 uppercase">
                                                                Reported: {item.score}
                                                            </span>
                                                            <ChevronRight className="size-3.5 text-emerald-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                        </div>
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* Upcoming / Live Match hero */}
                            <section>
                                <div className={cn(
                                    "relative overflow-hidden rounded-[2rem] border p-8 lg:p-10 shadow-lg group flex-1 transition-all duration-500",
                                    nextMatch?.isChampionsLeague 
                                        ? "border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-card to-amber-500/5" 
                                        : "border-primary/20 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5"
                                )}>
                                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none">
                                        <Trophy className={cn("w-64 h-64", nextMatch?.isChampionsLeague ? "text-amber-500" : "text-primary")} />
                                    </div>
                                    <div className={cn(
                                        "absolute -bottom-24 -left-24 w-80 h-80 blur-[80px] rounded-full pointer-events-none transition-colors duration-500",
                                        nextMatch?.isChampionsLeague ? "bg-amber-500/10" : "bg-primary/10"
                                    )} />

                                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                                        <div className="flex-1 space-y-6 text-center lg:text-left">
                                            {nextMatch ? (
                                                <>
                                                    <div className="inline-flex items-center justify-center lg:justify-start gap-4">
                                                        <span className={cn(
                                                            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm backdrop-blur-md border",
                                                            nextMatch.isLive 
                                                                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30" 
                                                                : nextMatch.isChampionsLeague
                                                                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30"
                                                                    : "bg-primary/20 text-primary border-primary/30"
                                                        )}>
                                                            {nextMatch.isLive ? "Live now" : "Upcoming Match"}
                                                        </span>
                                                        {nextMatch.isLive && <span className="size-2.5 rounded-full bg-emerald-500 animate-[ping_1.5s_ease-in-out_infinite]" />}
                                                        <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">{nextMatch.leagueName}</span>
                                                    </div>
                                                    <h2 className="text-4xl sm:text-6xl font-black mb-2 font-heading text-foreground tracking-tight uppercase leading-none">
                                                        {nextMatch.isLive ? "Live" : "vs"} <span className="text-transparent bg-clip-text bg-gradient-to-r from-foreground to-muted-foreground">{nextMatch.match.opponent?.profile?.displayName ?? "TBD"}</span>
                                                    </h2>
                                                    <p className="text-muted-foreground max-w-md mx-auto lg:mx-0 text-sm font-medium leading-relaxed">
                                                        {nextMatch.isLive
                                                            ? "Your match is currently in progress. Play your sets and report the final result."
                                                            : `Scheduled for ${format(new Date(nextMatch.match.scheduledDate), "EEEE, MMMM do · HH:mm")}`}
                                                    </p>
                                                    <div className="pt-2">
                                                        <Link 
                                                            href={nextMatch.isChampionsLeague ? `/champions-league/bracket?championsLeagueId=${nextMatch.championsLeagueId}` : `/league/${nextMatch.leagueId}`} 
                                                            className={cn(
                                                                "inline-flex items-center gap-3 px-8 py-4 font-black tracking-wide rounded-2xl shadow-xl transition-all hover:-translate-y-1 uppercase text-sm",
                                                                nextMatch.isChampionsLeague
                                                                    ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20 hover:shadow-amber-500/30"
                                                                    : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20 hover:shadow-primary/30"
                                                            )}
                                                        >
                                                            <Video className="size-5" />
                                                            {nextMatch.isLive ? "Enter Match Hub" : "Match Details"}
                                                        </Link>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-center lg:justify-start gap-4">
                                                        <span className="px-4 py-1.5 rounded-full bg-card/60 text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] border border-border/40 backdrop-blur-md">
                                                            Standby
                                                        </span>
                                                    </div>
                                                    <h2 className="text-4xl sm:text-5xl font-black font-heading text-foreground mb-4 tracking-tight">
                                                        No Matches <span className="text-muted-foreground">Scheduled</span>
                                                    </h2>
                                                    <p className="text-sm lg:text-base text-muted-foreground max-w-md mx-auto lg:mx-0 mb-8 leading-relaxed font-medium">
                                                        You don&apos;t have any upcoming fixtures. Join a league or wait for the next season&apos;s schedule to be generated.
                                                    </p>
                                                    <div className="pt-2">
                                                        <Link href="/leagues" className="inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-wide rounded-2xl shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-primary/30 uppercase text-sm">
                                                            <Trophy className="size-5" />
                                                            Discover Leagues
                                                        </Link>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {/* Countdown */}
                                        {nextMatch && (
                                            <div className={cn(
                                                "relative z-10 bg-card/60 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border w-full max-w-sm shrink-0 shadow-lg group hover:-translate-y-1 transition-all",
                                                nextMatch.isChampionsLeague ? "border-amber-500/20" : "border-border/40"
                                            )}>
                                                <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">
                                                    {countdown?.isLive ? "Match in Progress" : "Match Begins In"}
                                                </p>
                                                {countdown?.isLive ? (
                                                    <div className="flex items-center justify-center gap-3 text-emerald-500 font-bold text-xl tracking-widest uppercase py-4">
                                                        <span className="inline-block size-4 rounded-full bg-emerald-500 animate-[ping_1.5s_ease-in-out_infinite]" />
                                                        Action Time
                                                    </div>
                                                ) : countdown ? (
                                                    <div className="flex gap-3 sm:gap-4 justify-center">
                                                        {[
                                                            ...(countdown.days > 0 ? [{ value: String(countdown.days).padStart(2, "0"), label: "Days" }] : []),
                                                            { value: String(countdown.hrs).padStart(2, "0"), label: "Hrs" },
                                                            { value: String(countdown.min).padStart(2, "0"), label: "Min" },
                                                            { value: String(countdown.sec).padStart(2, "0"), label: "Sec" },
                                                        ].map((item, idx) => (
                                                            <div key={item.label + idx} className="flex flex-col items-center">
                                                                <div className={cn(
                                                                    "w-14 h-16 sm:w-16 sm:h-20 bg-muted/30 flex items-center justify-center rounded-2xl border shadow-inner",
                                                                    nextMatch.isChampionsLeague ? "border-amber-500/20" : "border-border/50"
                                                                )}>
                                                                    <p className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-foreground">{item.value}</p>
                                                                </div>
                                                                <p className="text-[10px] mt-3 font-bold text-muted-foreground uppercase tracking-widest">{item.label}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : null}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Next season eligibility */}
                                {myEligibility && (
                                    <section className="h-full">
                                        <Link
                                            href="/leagues"
                                            className="group relative overflow-hidden rounded-[2rem] border border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-sm flex flex-col justify-center h-full hover:shadow-md hover:-translate-y-1 transition-all"
                                        >
                                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 blur-[40px] rounded-full pointer-events-none group-hover:bg-primary/30 transition-colors duration-500" />

                                            <div className="relative z-10 w-full flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                        <Trophy className="size-6 text-primary" />
                                                    </div>
                                                    <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Season Eligibility</span>
                                                </div>
                                                <div className="size-8 rounded-full bg-card border border-border/50 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors shadow-sm">
                                                    <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                                                </div>
                                            </div>

                                            <div className="relative z-10 w-full mt-auto">
                                                <p className="font-bold font-heading text-foreground text-2xl mb-2 tracking-tight flex items-center gap-3">
                                                    Tier: <span className="font-black text-primary px-3 py-1 rounded-xl bg-primary/10 border border-primary/20 text-lg uppercase tracking-wide">{myEligibility.label}</span>
                                                </p>
                                                <p className="text-sm text-muted-foreground font-medium line-clamp-2 leading-relaxed">
                                                    Next season is <strong className="text-foreground">{myEligibility.seasonName}</strong>. You are eligible to compete in the {myEligibility.label} tier.
                                                </p>
                                            </div>
                                        </Link>
                                    </section>
                                )}

                                {/* Recent form & stats */}
                                {!isNewUser && (
                                    <section className="h-full">
                                        <div className="relative overflow-hidden rounded-[2rem] border border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-sm group h-full flex flex-col justify-between hover:-translate-y-1 transition-all">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-accent-purple/20 transition-colors duration-500" />
                                            <div className="relative z-10">
                                                <div className="flex items-center gap-3 mb-6">
                                                    <div className="h-12 w-12 rounded-2xl bg-accent-purple/10 flex items-center justify-center shrink-0">
                                                        <Activity className="size-6 text-accent-purple" />
                                                    </div>
                                                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                                        Performance Stats
                                                    </h3>
                                                </div>
                                                
                                                <div className="grid grid-cols-2 gap-6 mb-8">
                                                    <div className="flex flex-col p-4 rounded-2xl bg-card/50 border border-border/50">
                                                        <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Matches</span>
                                                        <span className="text-3xl font-black font-heading tracking-tight text-foreground drop-shadow-sm">{personalStats?.matchesPlayed ?? "—"}</span>
                                                    </div>
                                                    <div className="flex flex-col p-4 rounded-2xl bg-accent-purple/5 border border-accent-purple/20">
                                                        <span className="text-[10px] text-accent-purple/70 font-bold tracking-widest uppercase mb-1">Win Rate</span>
                                                        <span className="text-3xl font-black font-heading tracking-tight text-accent-purple drop-shadow-sm">
                                                            {personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10">
                                                    <h3 className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-3">Recent Form</h3>
                                                    {recentForm.length > 0 ? (
                                                        <div className="flex gap-2">
                                                            {recentForm.map((r, i) => (
                                                                <span
                                                                    key={i}
                                                                    className={cn(
                                                                        "size-10 rounded-xl flex items-center justify-center text-sm font-black shadow-sm transition-transform hover:scale-110 cursor-default border",
                                                                        r === "W" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
                                                                        r === "L" && "bg-destructive/10 text-destructive border-destructive/30",
                                                                        r === "D" && "bg-muted text-muted-foreground border-border/50"
                                                                    )}
                                                                >
                                                                    {r}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="p-3 rounded-xl bg-muted/30 border border-border/50 text-center">
                                                            <span className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wide">No recent matches</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* Quick Links Section */}
                            <section>
                                <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2 px-1">
                                    <Gamepad2 className="size-5 text-muted-foreground" />
                                    Quick Access
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <Link href="/community" className="group flex items-center gap-4 rounded-[1.5rem] border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-emerald-500/5 hover:border-emerald-500/30">
                                        <div className="size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Users className="size-6 text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5 text-foreground">Community</p>
                                            <p className="text-xs text-muted-foreground font-medium">Connect with players</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                    <Link href="/leagues" className="group flex items-center gap-4 rounded-[1.5rem] border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-blue-500/5 hover:border-blue-500/30">
                                        <div className="size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Trophy className="size-6 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5 text-foreground">All Leagues</p>
                                            <p className="text-xs text-muted-foreground font-medium">Find competitions</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                    <Link href="/my-leagues" className="group flex items-center gap-4 rounded-[1.5rem] border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-purple-500/5 hover:border-purple-500/30">
                                        <div className="size-12 rounded-2xl bg-purple-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Clock className="size-6 text-purple-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5 text-foreground">My Leagues</p>
                                            <p className="text-xs text-muted-foreground font-medium">Your active seasons</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                </div>
                            </section>

                            {/* Active Leagues */}
                            <section>
                                <div className="flex items-center justify-between gap-4 mb-6 px-1">
                                    <div className="flex items-center gap-2">
                                        <Trophy className="size-5 text-primary" />
                                        <h2 className="text-lg font-bold font-heading flex items-center gap-2 uppercase">Active Leagues</h2>
                                    </div>
                                    <Link className="text-[10px] font-black text-primary bg-primary/10 border border-transparent hover:border-primary/20 hover:bg-primary/20 px-4 py-2 rounded-xl transition-all shadow-sm uppercase tracking-widest shrink-0" href="/my-leagues">
                                        View All
                                    </Link>
                                </div>
                                {isLeaguesLoading ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="bg-card/60 backdrop-blur-xl h-48 rounded-[1.5rem] border border-border/40 overflow-hidden animate-pulse flex flex-col p-6">
                                                <div className="h-6 bg-muted/40 rounded w-2/3 mb-3" />
                                                <div className="h-3 bg-muted/40 rounded w-1/3 mb-auto" />
                                                <div className="h-10 bg-muted/40 rounded-xl w-full" />
                                            </div>
                                        ))}
                                    </div>
                                ) : displayLeagues.length === 0 ? (
                                    <div className="bg-card/40 backdrop-blur-2xl rounded-[2rem] border border-border/50 shadow-lg p-12 text-center relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
                                        <div className="size-20 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                            <Trophy className="size-8 text-muted-foreground/50" />
                                        </div>
                                        <h3 className="text-xl font-black mb-2 font-heading relative z-10 uppercase text-foreground">No Active Leagues</h3>
                                        <p className="text-muted-foreground text-sm font-medium max-w-md mx-auto relative z-10 mb-8">
                                            Leagues you join will appear here. Find an active competition to get started.
                                        </p>
                                        <div className="relative z-10">
                                            <Link href="/leagues" className="inline-flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-widest rounded-xl transition-all hover:-translate-y-1 shadow-lg shadow-primary/20 uppercase text-[10px]">
                                                <Trophy className="size-4" />
                                                Discover Leagues
                                            </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                        {displayLeagues.map(({ league, registrationStatus, liveMatches = [], upcomingMatches = [] }) => (
                                            <Link
                                                href={getLeaguePath(league.id, {
                                                    seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                    division: league.division,
                                                    gameVersion: league.gameVersion,
                                                })}
                                                key={league.id}
                                                className="group relative flex flex-col justify-between bg-card/60 backdrop-blur-xl rounded-[1.5rem] border border-border/40 p-6 hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-primary/5 flex-1 h-full min-h-[180px]"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-[1.5rem]" />

                                                <div>
                                                    <div className="flex items-start justify-between gap-4 mb-3">
                                                        <h3 className="text-lg sm:text-xl font-black tracking-tight font-heading group-hover:text-primary transition-colors line-clamp-2 uppercase text-foreground">
                                                            {league.name}
                                                        </h3>
                                                        <div className="flex flex-col items-end gap-1.5 shrink-0 mt-0.5">
                                                            <Badge variant="outline" className={cn(
                                                                "text-[9px] font-black uppercase tracking-widest border shrink-0 px-2 py-0.5",
                                                                league.status === "IN_PROGRESS"
                                                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                                                    : league.status === "REGISTRATION_OPEN"
                                                                        ? "bg-primary/10 text-primary border-primary/20"
                                                                        : "bg-muted text-muted-foreground border-border/50"
                                                            )}>
                                                                {league.status === "IN_PROGRESS" ? "In progress" : league.status === "REGISTRATION_OPEN" ? "Open" : league.status ?? "—"}
                                                            </Badge>
                                                            {registrationStatus === "PENDING" && (
                                                                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0 px-2 py-0.5">
                                                                    Pending
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="font-bold text-muted-foreground uppercase tracking-[0.1em] text-[10px]">
                                                        {league.division?.name ?? "—"} <span className="mx-2 text-border">•</span> {league.gameVersion}
                                                    </p>
                                                </div>

                                                <div className="mt-6 flex items-center justify-between border-t border-border/30 pt-4">
                                                    <div className="flex items-center gap-2">
                                                        {league.status === "IN_PROGRESS" ? (
                                                            liveMatches.length > 0 ? (
                                                                <>
                                                                    <span className="inline-block size-2 rounded-full bg-emerald-500 shrink-0 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                                                                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                                                                        {liveMatches.length} Live{liveMatches.length !== 1 ? "s" : ""}
                                                                    </span>
                                                                </>
                                                            ) : upcomingMatches.length > 0 ? (
                                                                <>
                                                                    <Clock className="size-3.5 text-primary shrink-0" />
                                                                    <span className="text-[10px] font-bold text-foreground uppercase tracking-widest">
                                                                        Next: {format(new Date(upcomingMatches[0].scheduledDate), "MMM d, HH:mm")}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                    No fixtures
                                                                </span>
                                                            )
                                                        ) : (
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                {league.status === "COMPLETED"
                                                                    ? "Season ended"
                                                                    : league.status === "CANCELLED"
                                                                        ? "Cancelled"
                                                                        : "Awaiting start"}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="size-8 rounded-lg bg-card border border-border/50 flex flex-col items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all">
                                                        <ChevronRight className="size-4" />
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </section>

                        </div>
                    </div>
                </main>

                <DashboardRightSidebar
                    isCollapsed={isRightCollapsed}
                    setIsCollapsed={setIsRightCollapsed}
                    isNewUser={isNewUser}
                    recentForm={recentForm}
                    personalStats={personalStats}
                    nextSeasonEligibility={myEligibility?.label}
                />
            </div>

            <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
                <DialogContent className="max-w-2xl bg-card/90 backdrop-blur-2xl border-border/50 shadow-[0_0_50px_-12px_rgba(249,115,22,0.25)] overflow-hidden rounded-[2rem] p-0">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />
                    {selectedAnnouncement && (
                        <div className="relative z-10 p-8 sm:p-10">
                            <DialogHeader className="mb-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-orange-500/10 text-orange-400 border border-orange-500/30">
                                        Announcement
                                    </span>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                                        <Clock className="size-3.5" />
                                        {format(new Date(selectedAnnouncement.createdAt), "MMM do, yyyy")}
                                    </span>
                                </div>
                                <DialogTitle className="text-2xl sm:text-4xl font-black font-heading tracking-tight leading-tight text-foreground">
                                    {selectedAnnouncement.title}
                                </DialogTitle>
                            </DialogHeader>
                            <DialogDescription asChild>
                                <div className="prose prose-orange dark:prose-invert max-w-none prose-p:leading-relaxed prose-p:text-base prose-p:text-muted-foreground">
                                    <p className="whitespace-pre-wrap">{selectedAnnouncement.body}</p>
                                </div>
                            </DialogDescription>
                            <div className="mt-10 pt-6 border-t border-border/40 flex justify-end">
                                <Button
                                    onClick={() => setSelectedAnnouncement(null)}
                                    className="px-8 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[10px] transition-all shadow-md hover:shadow-orange-500/25 hover:-translate-y-0.5"
                                >
                                    Dismiss
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* First-time onboarding tutorial modal */}
            <Dialog open={showOnboardingModal} onOpenChange={(open) => !open && setTutorialSeenAndClose()}>
                <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl rounded-[2rem] p-8">
                    <DialogHeader>
                        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 mx-auto border border-primary/20">
                            <Trophy className="size-8 text-primary" />
                        </div>
                        <DialogTitle className="text-2xl font-black font-heading text-center mb-2">
                            Welcome to <span className="text-primary">oneVone Play</span>
                        </DialogTitle>
                        <DialogDescription asChild>
                            <div className="space-y-4 text-center">
                                <p className="text-muted-foreground font-medium">Ready to dominate the league? Here is how to get started:</p>
                                <div className="bg-muted/30 rounded-xl p-4 text-left space-y-3 border border-border/50 text-sm">
                                    <div className="flex gap-3">
                                        <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 font-bold text-primary text-xs border border-primary/20">1</div>
                                        <p className="text-foreground/80"><strong className="text-foreground">Discover Leagues</strong> to join a competition.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 font-bold text-primary text-xs border border-primary/20">2</div>
                                        <p className="text-foreground/80">Track your matches in <strong className="text-foreground">My Leagues</strong>.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 font-bold text-primary text-xs border border-primary/20">3</div>
                                        <p className="text-foreground/80">Check <strong className="text-foreground">Getting Started</strong> for help.</p>
                                    </div>
                                </div>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3 pt-4">
                        <Button onClick={handleGoToGettingStarted} className="w-full font-bold h-12 rounded-xl text-base shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                            Go to Getting Started
                        </Button>
                        <Button onClick={handleBrowseLeagues} variant="outline" className="w-full font-bold h-12 rounded-xl border-border/50 hover:bg-muted/50">
                            Browse Leagues
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default Dashboard;