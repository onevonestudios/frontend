"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trophy, Radio, Clock, Users, Video, Megaphone,
    ChevronRight, Send, CheckCircle
} from "lucide-react";
import { useGetAnnouncementsForDashboardQuery } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";

const Dashboard = () => {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000,
    });

    // Redirect admins to their dedicated dashboard
    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [user?.role, router]);

    const nextMatch = useMemo(() => {
        const list: { match: { id: string; scheduledDate: string; opponent: { id: string; profile?: { displayName?: string } | null } | null }; leagueName: string; leagueId: string; isLive?: boolean }[] = [];
        (myLeagues ?? []).forEach((entry) => {
            (entry.liveMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }));
            (entry.upcomingMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }));
        });
        const now = Date.now();
        const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= now || x.isLive);
        const byDate = future.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
        });
        return byDate[0] ?? null;
    }, [myLeagues]);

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
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !!isNewUser });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);
    const { data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, {
        skip: !user,
        refetchOnMountOrArgChange: true,
    });
    const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });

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

    const displayLeagues = useMemo(() => {
        const list = myLeagues ?? [];
        const order: Record<string, number> = {
            IN_PROGRESS: 0,
            REGISTRATION_CLOSED: 1,
            REGISTRATION_OPEN: 2,
            COMPLETED: 3,
            CANCELLED: 4,
        };
        return [...list].sort(
            (a, b) => (order[a.league.status] ?? 99) - (order[b.league.status] ?? 99)
        );
    }, [myLeagues]);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/20 text-foreground selection:bg-primary/20">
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
                        <div className="max-w-7xl mx-auto w-full space-y-8">

                            {/* Global announcements */}
                            {dashboardAnnouncements.length > 0 && (
                                <section className="rounded-2xl border border-primary/20 bg-primary/5 p-4 md:p-6 space-y-3">
                                    <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                                        <Megaphone className="size-3.5" />
                                        Announcements
                                    </p>
                                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {dashboardAnnouncements.map((a) => (
                                            <li key={a.id}>
                                                <AnnouncementCard announcement={a} showLeagueBadge={true} />
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Complete profile prompt for new users */}
                            {isNewUser && (
                                <section>
                                    <Link
                                        href="/profile"
                                        className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:bg-primary/10 transition-colors"
                                    >
                                        <p className="font-medium text-primary">Complete your profile</p>
                                        <p className="text-sm text-muted-foreground mt-0.5">Add a bio so others can get to know you.</p>
                                    </Link>
                                </section>
                            )}

                            {/* Pending match actions: submit result, pending approval, or confirm result */}
                            {(pendingActions.toSubmit.length > 0 || pendingActions.pendingApproval.length > 0 || pendingActions.toConfirm.length > 0) && (
                                <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-xl p-6 md:p-8 shadow-lg group">
                                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/15 transition-colors duration-700" />
                                    <div className="relative z-10">
                                        <h3 className="text-xl font-black font-heading tracking-tight mb-2 flex items-center gap-2 text-amber-800 dark:text-amber-200">
                                            Pending Match Actions
                                        </h3>
                                        <p className="text-sm text-balance text-amber-700/80 dark:text-amber-300/80 mb-6 font-medium">
                                            Submit or confirm results so standings stay up to date. Click a match to open it.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {pendingActions.toSubmit.length > 0 && (
                                                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 shadow-inner">
                                                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Send className="size-4" />
                                                        Submit result ({pendingActions.toSubmit.length})
                                                    </p>
                                                    <p className="text-xs text-amber-700/70 dark:text-amber-300/70 mb-4 font-medium leading-relaxed">
                                                        Match is complete; submit the score so it can be confirmed.
                                                    </p>
                                                    <ul className="space-y-2">
                                                        {pendingActions.toSubmit.map((item) => (
                                                            <li key={item.matchId}>
                                                                <Link
                                                                    href={`/league/${item.leagueId}`}
                                                                    className="group/link flex items-center justify-between gap-2 text-sm font-bold text-amber-900 dark:text-amber-100 hover:text-amber-700 transition-colors"
                                                                >
                                                                    <span className="truncate group-hover/link:underline">{item.leagueName} <span className="text-amber-700/50">vs</span> {item.opponentName}</span>
                                                                    <ChevronRight className="size-4 shrink-0 text-amber-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                                </Link>
                                                                <p className="text-[10px] uppercase font-bold text-amber-700/60 dark:text-amber-300/60 mt-0.5">
                                                                    {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                                </p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            {pendingActions.pendingApproval.length > 0 && (
                                                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 shadow-inner">
                                                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Clock className="size-4" />
                                                        Pending approval ({pendingActions.pendingApproval.length})
                                                    </p>
                                                    <p className="text-xs text-amber-700/70 dark:text-amber-300/70 mb-4 font-medium leading-relaxed">
                                                        You submitted the result; awaiting opponent confirmation.
                                                    </p>
                                                    <ul className="space-y-2">
                                                        {pendingActions.pendingApproval.map((item) => (
                                                            <li key={item.matchId}>
                                                                <Link
                                                                    href={`/league/${item.leagueId}`}
                                                                    className="group/link flex items-center justify-between gap-2 text-sm font-bold text-amber-900 dark:text-amber-100 hover:text-amber-700 transition-colors"
                                                                >
                                                                    <span className="truncate group-hover/link:underline">{item.leagueName} <span className="text-amber-700/50">vs</span> {item.opponentName}</span>
                                                                    <ChevronRight className="size-4 shrink-0 text-amber-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                                </Link>
                                                                <p className="text-[10px] uppercase font-bold text-amber-700/60 dark:text-amber-300/60 mt-0.5">
                                                                    {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                                </p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            {pendingActions.toConfirm.length > 0 && (
                                                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 shadow-inner">
                                                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <CheckCircle className="size-4" />
                                                        Confirm result ({pendingActions.toConfirm.length})
                                                    </p>
                                                    <p className="text-xs text-emerald-700/70 dark:text-emerald-400/70 mb-4 font-medium leading-relaxed">
                                                        Opponent reported a result; confirm or dispute from the league page.
                                                    </p>
                                                    <ul className="space-y-2">
                                                        {pendingActions.toConfirm.map((item) => (
                                                            <li key={item.matchId}>
                                                                <Link
                                                                    href={`/league/${item.leagueId}`}
                                                                    className="group/link flex items-center justify-between gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-100 hover:text-emerald-700 transition-colors"
                                                                >
                                                                    <span className="truncate group-hover/link:underline">{item.leagueName} <span className="text-emerald-700/50">vs</span> {item.opponentName}</span>
                                                                    <ChevronRight className="size-4 shrink-0 text-emerald-600/50 group-hover/link:translate-x-1 transition-transform" />
                                                                </Link>
                                                                <p className="text-[10px] uppercase font-bold text-emerald-700/60 dark:text-emerald-400/60 mt-0.5">
                                                                    Reported {item.score} · {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                                </p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* Upcoming / Live Match hero */}
                            <section>
                                <div className="relative overflow-hidden rounded-3xl bg-card border border-border/30 p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-lg group">
                                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/20 blur-[80px] rounded-full" />
                                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-accent/10 blur-[80px] rounded-full" />

                                    <div className="relative z-10 flex-1">
                                        {nextMatch ? (
                                            <>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                                        nextMatch.isLive ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-primary/20 text-foreground"
                                                    )}>
                                                        {nextMatch.isLive ? "Live now" : "Upcoming Match"}
                                                    </span>
                                                    {nextMatch.isLive && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
                                                    <span className="text-muted-foreground text-xs font-semibold">{nextMatch.leagueName}</span>
                                                </div>
                                                <h2 className="text-3xl font-bold mb-2 font-heading">
                                                    {nextMatch.isLive ? "Live" : "Next match"} vs. {nextMatch.match.opponent?.profile?.displayName ?? "Opponent"}
                                                </h2>
                                                <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
                                                    {nextMatch.isLive
                                                        ? "Your match is in progress. Submit your result after the match ends."
                                                        : `Scheduled ${format(new Date(nextMatch.match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}`}
                                                </p>
                                                <Link href={`/league/${nextMatch.leagueId}`} className="inline-block">
                                                    <span className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all shadow-md">
                                                        <Video className="size-5" />
                                                        {nextMatch.isLive ? "Go to match" : "View league"}
                                                    </span>
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
                                                        Upcoming Match
                                                    </span>
                                                </div>
                                                <h2 className="text-3xl font-bold mb-2 font-heading">No upcoming match</h2>
                                                <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
                                                    Join a league and wait for fixtures to be generated, or check My Leagues for your schedule.
                                                </p>
                                                <Link href="/my-leagues" className="inline-block">
                                                    <span className="inline-flex items-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-bold border border-border/50 transition-all">
                                                        My Leagues
                                                    </span>
                                                </Link>
                                            </>
                                        )}
                                    </div>

                                    {/* Countdown */}
                                    {nextMatch && (
                                        <div className="relative z-10 bg-card/60 backdrop-blur-md p-4 rounded-3xl border border-border/50 w-full max-w-xs shadow-lg">
                                            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">
                                                {countdown?.isLive ? "Match in progress" : "Match begins in"}
                                            </p>
                                            {countdown?.isLive ? (
                                                <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                                                    <span className="inline-block size-3 rounded-full bg-emerald-500 animate-pulse" />
                                                    Live
                                                </div>
                                            ) : countdown ? (
                                                <div className="flex gap-2 justify-center flex-wrap">
                                                    {[
                                                        ...(countdown.days > 0
                                                            ? [{ value: String(countdown.days), label: "Days" }]
                                                            : []),
                                                        { value: String(countdown.hrs).padStart(2, "0"), label: "Hrs" },
                                                        { value: String(countdown.min).padStart(2, "0"), label: "Min" },
                                                        { value: String(countdown.sec).padStart(2, "0"), label: "Sec" },
                                                    ].map((item) => (
                                                        <div key={item.label} className="flex flex-col items-center">
                                                            <div className="w-14 h-14 bg-card flex items-center justify-center rounded-2xl border border-border/50 shadow-sm">
                                                                <p className="text-2xl font-bold tabular-nums">{item.value}</p>
                                                            </div>
                                                            <p className="text-[10px] mt-2 text-muted-foreground font-bold uppercase">{item.label}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Next season eligibility */}
                            {myEligibility && (
                                <section>
                                    <Link
                                        href="/leagues"
                                        className="group relative overflow-hidden flex flex-col md:flex-row items-center justify-between p-6 rounded-3xl border border-primary/30 bg-primary/10 hover:bg-primary/20 transition-all shadow-md backdrop-blur-sm"
                                    >
                                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 blur-[30px] rounded-full pointer-events-none group-hover:bg-primary/30 transition-colors duration-500" />
                                        <div className="relative z-10 w-full">
                                            <p className="font-bold font-heading text-primary text-xl mb-1">
                                                Next season you're eligible for: <span className="font-black -tracking-wider">{myEligibility.label}</span>
                                            </p>
                                            <p className="text-xs text-primary/70 dark:text-primary/80 font-medium">
                                                Browse leagues for {myEligibility.seasonName} and join within your tier.
                                            </p>
                                        </div>
                                        <div className="relative z-10 hidden md:flex h-12 w-12 rounded-full bg-primary/20 items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                            <Trophy className="size-6 text-primary" />
                                        </div>
                                    </Link>
                                </section>
                            )}

                            {/* Recent form & stats */}
                            {!isNewUser && (
                                <section className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-6 md:p-8 shadow-md group">
                                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-muted blur-[40px] rounded-full pointer-events-none group-hover:bg-muted-foreground/10 transition-colors duration-500" />
                                    <div className="relative z-10">
                                        <h3 className="text-xs font-bold font-heading text-muted-foreground uppercase tracking-widest mb-6 border-b border-border/50 pb-2 inline-block">
                                            Personal stats &amp; recent form
                                        </h3>
                                        <div className="flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-12">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground font-bold tracking-wider uppercase mb-1">Matches Played</span>
                                                <span className="text-4xl font-black font-heading tabular-nums">{personalStats?.matchesPlayed ?? "—"}</span>
                                            </div>
                                            <div className="w-px h-12 bg-border/50 hidden md:block" />
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground font-bold tracking-wider uppercase mb-1">Win Rate</span>
                                                <span className="text-4xl font-black font-heading tabular-nums text-primary">
                                                    {personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}
                                                </span>
                                            </div>
                                            <div className="w-px h-12 bg-border/50 hidden md:block" />
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground font-bold tracking-wider uppercase mb-3">Recent form</span>
                                                {recentForm.length > 0 ? (
                                                    <div className="flex gap-2">
                                                        {recentForm.map((r, i) => (
                                                            <span
                                                                key={i}
                                                                className={cn(
                                                                    "size-10 rounded-xl flex items-center justify-center text-sm font-black shadow-inner transition-transform hover:scale-110",
                                                                    r === "W" && "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30",
                                                                    r === "L" && "bg-destructive/20 text-destructive border border-destructive/30",
                                                                    r === "D" && "bg-muted text-muted-foreground border border-border/50"
                                                                )}
                                                            >
                                                                {r}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm font-medium text-muted-foreground/80 py-2">No recent matches</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* Join Community, Browse Leagues, My Leagues */}
                            <section>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Link
                                        href="/community"
                                        className="group relative overflow-hidden flex flex-col items-start p-6 rounded-3xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all shadow-md backdrop-blur-sm"
                                    >
                                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-[30px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-500" />
                                        <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform mb-4">
                                            <Users className="size-6 text-primary" />
                                        </div>
                                        <div className="flex-1 w-full flex justify-between items-center">
                                            <div>
                                                <h3 className="text-lg font-bold font-heading">Join Community</h3>
                                                <p className="text-xs text-muted-foreground mt-1">Connect with players and stay updated.</p>
                                            </div>
                                            <ChevronRight className="size-5 text-primary group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </Link>
                                    <Link
                                        href="/leagues"
                                        className="group relative overflow-hidden flex flex-col items-start p-6 rounded-3xl border border-border/40 bg-card/60 hover:bg-card/80 transition-all shadow-md backdrop-blur-sm"
                                    >
                                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-muted blur-[30px] rounded-full pointer-events-none group-hover:bg-muted-foreground/10 transition-colors duration-500" />
                                        <div className="size-12 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform mb-4">
                                            <Trophy className="size-6 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 w-full flex justify-between items-center">
                                            <div>
                                                <h3 className="text-lg font-bold font-heading">Browse Leagues</h3>
                                                <p className="text-xs text-muted-foreground mt-1">Discover and join leagues.</p>
                                            </div>
                                            <ChevronRight className="size-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </Link>
                                    <Link
                                        href="/my-leagues"
                                        className="group relative overflow-hidden flex flex-col items-start p-6 rounded-3xl border border-border/40 bg-card/60 hover:bg-card/80 transition-all shadow-md backdrop-blur-sm"
                                    >
                                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-muted blur-[30px] rounded-full pointer-events-none group-hover:bg-muted-foreground/10 transition-colors duration-500" />
                                        <div className="size-12 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform mb-4">
                                            <Trophy className="size-6 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 w-full flex justify-between items-center">
                                            <div>
                                                <h3 className="text-lg font-bold font-heading">My Leagues</h3>
                                                <p className="text-xs text-muted-foreground mt-1">Your leagues and schedule.</p>
                                            </div>
                                            <ChevronRight className="size-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </Link>
                                </div>
                            </section>

                            {/* Active Leagues (in progress) */}
                            <section>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold flex items-center gap-2 font-heading">
                                        <Trophy className="size-5 text-accent" />
                                        Active Leagues
                                    </h3>
                                    <Link className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors" href="/my-leagues">
                                        My Leagues
                                    </Link>
                                </div>
                                {isLeaguesLoading ? (
                                    <div className="flex gap-6 overflow-x-auto pb-6 pt-2 px-2 -mx-2">
                                        {[1, 2].map((i) => (
                                            <div key={i} className="flex-none w-72 bg-card/60 rounded-3xl border border-border/40 overflow-hidden animate-pulse backdrop-blur-md">
                                                <div className="h-28 bg-muted/30" />
                                                <div className="p-5 space-y-3">
                                                    <div className="h-5 bg-muted/40 rounded w-3/4" />
                                                    <div className="h-3 bg-muted/40 rounded w-1/2" />
                                                    <div className="h-8 bg-muted/40 rounded-xl" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : displayLeagues.length === 0 ? (
                                    <div className="rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-8 text-center shadow-sm">
                                        <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                                            <Trophy className="size-8 text-muted-foreground/60" />
                                        </div>
                                        <p className="text-muted-foreground font-bold font-heading text-lg">No leagues yet</p>
                                        <p className="text-sm text-balance text-muted-foreground/80 mt-1 max-w-sm mx-auto">Leagues you join will appear here (in progress, registration closed, or open).</p>
                                        <Link href="/leagues" className="inline-block mt-6 px-6 py-3 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                                            Discover Leagues
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex gap-6 overflow-x-auto pb-6 pt-2 px-2 -mx-2">
                                        {displayLeagues.map(({ league, registrationStatus, liveMatches = [], upcomingMatches = [] }) => (
                                            <div
                                                key={league.id}
                                                className="flex-none w-72 bg-card/70 backdrop-blur-xl rounded-3xl border border-border/40 overflow-hidden group hover:-translate-y-1.5 transition-all shadow-md hover:shadow-xl"
                                            >
                                                <div className="h-28 bg-gradient-to-br from-primary/10 via-card to-emerald-500/10 flex items-center justify-center relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[30px] rounded-full" />
                                                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/20 blur-[30px] rounded-full" />
                                                    <Trophy className="size-12 text-primary/40 relative z-10 group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <div className="p-5 relative z-10 bg-gradient-to-b from-card/0 to-card">
                                                    <h4 className="font-bold font-heading mb-1 truncate text-lg">{league.name}</h4>
                                                    <p className="text-xs text-muted-foreground mb-3 font-medium">
                                                        {league.division?.name ?? "—"} <span className="text-border mx-1">|</span> {league.gameVersion}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 mb-5">
                                                        <span className={cn(
                                                            "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                            league.status === "IN_PROGRESS" && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
                                                            league.status === "REGISTRATION_OPEN" && "bg-primary/15 text-primary border border-primary/20",
                                                            (league.status === "REGISTRATION_CLOSED" || league.status === "COMPLETED" || !league.status) && "bg-muted/50 text-muted-foreground border border-border/50"
                                                        )}>
                                                            {league.status === "IN_PROGRESS" ? "In progress" : league.status === "REGISTRATION_OPEN" ? "Registration open" : league.status ?? "—"}
                                                        </span>
                                                        {registrationStatus === "PENDING" && (
                                                            <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                                                Pending approval
                                                            </span>
                                                        )}
                                                    </div>
                                                    {league.status === "IN_PROGRESS" && (
                                                        <div className="space-y-2 mb-5 p-3 rounded-2xl bg-muted/30 border border-border/40">
                                                            {liveMatches.length > 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                                                                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                    <Radio className="size-3.5" />
                                                                    {liveMatches.length} live match{liveMatches.length !== 1 ? "es" : ""}
                                                                </div>
                                                            )}
                                                            {upcomingMatches.length > 0 && liveMatches.length === 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                                                    <Clock className="size-3.5 text-muted-foreground/70" />
                                                                    Next: {format(new Date(upcomingMatches[0].scheduledDate), "EEE, HH:mm")}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    <Link
                                                        href={getLeaguePath(league.id, {
                                                            seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                            division: league.division,
                                                            gameVersion: league.gameVersion,
                                                        })}
                                                        className="block mt-auto"
                                                    >
                                                        <button className="w-full py-2.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 text-xs font-bold rounded-xl transition-colors shadow-sm">
                                                            Enter Hub
                                                        </button>
                                                    </Link>
                                                </div>
                                            </div>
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
        </RouteGuard>
    );
};

export default Dashboard;
