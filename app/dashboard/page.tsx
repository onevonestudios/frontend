"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trophy, Radio, Clock, Users, Video, Megaphone,
    ChevronRight, Send, CheckCircle, Activity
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
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20">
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
                                <div className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5 p-8 lg:p-10 shadow-lg group flex-1">
                                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none">
                                        <Trophy className="w-64 h-64 text-primary" />
                                    </div>
                                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />

                                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                                        <div className="flex-1 space-y-6 text-center lg:text-left">
                                            {nextMatch ? (
                                                <>
                                                    <div className="inline-flex items-center justify-center lg:justify-start gap-4">
                                                        <span className={cn(
                                                            "px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.25em] shadow-sm backdrop-blur-md",
                                                            nextMatch.isLive ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-primary/20 text-primary border border-primary/30"
                                                        )}>
                                                            {nextMatch.isLive ? "Live now" : "Upcoming Match"}
                                                        </span>
                                                        {nextMatch.isLive && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-[ping_1.5s_ease-in-out_infinite]" />}
                                                        <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">{nextMatch.leagueName}</span>
                                                    </div>
                                                    <h2 className="text-4xl sm:text-6xl font-black mb-2 font-heading text-foreground tracking-wide uppercase">
                                                        {nextMatch.isLive ? "Live" : "vs."} <span className="text-transparent bg-clip-text bg-gradient-to-r from-foreground to-muted-foreground">{nextMatch.match.opponent?.profile?.displayName ?? "TBD"}</span>
                                                    </h2>
                                                    <p className="text-muted-foreground max-w-md mx-auto lg:mx-0 text-sm font-medium leading-relaxed">
                                                        {nextMatch.isLive
                                                            ? "Your match is currently in progress. Play your sets and report the final result."
                                                            : `Scheduled for ${format(new Date(nextMatch.match.scheduledDate), "EEEE, MMMM do · HH:mm")}`}
                                                    </p>
                                                    <div className="pt-2">
                                                        <Link href={`/league/${nextMatch.leagueId}`} className="inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-wide rounded-2xl shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-primary/30 uppercase text-sm">
                                                            <Video className="size-5" />
                                                            {nextMatch.isLive ? "Enter Match Hub" : "Match Details"}
                                                        </Link>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-center lg:justify-start gap-4">
                                                        <span className="px-5 py-2 rounded-full bg-card/60 text-muted-foreground text-[10px] font-black uppercase tracking-[0.25em] border border-border/40 backdrop-blur-md">
                                                            Standby
                                                        </span>
                                                    </div>
                                                    <h2 className="text-4xl sm:text-5xl font-black font-heading text-foreground mb-4 tracking-tight">
                                                        No Matches <span className="text-muted-foreground">Scheduled</span>
                                                    </h2>
                                                    <p className="text-sm lg:text-base text-muted-foreground max-w-md mx-auto lg:mx-0 mb-10 leading-relaxed font-medium">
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
                                            <div className="relative z-10 bg-card/60 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl border border-border/40 w-full max-w-sm shrink-0 shadow-lg group hover:-translate-y-1 transition-all">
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
                                                                <div className="w-14 h-16 sm:w-16 sm:h-20 bg-muted/30 flex items-center justify-center rounded-2xl border border-border/50 shadow-inner">
                                                                    <p className="text-3xl sm:text-4xl font-black font-heading tracking-tight">{item.value}</p>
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
                                            className="group relative overflow-hidden rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-sm flex flex-col justify-center h-full hover:shadow-md hover:-translate-y-1 transition-all"
                                        >
                                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 blur-[40px] rounded-full pointer-events-none group-hover:bg-primary/30 transition-colors duration-500" />

                                            <div className="relative z-10 w-full flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                        <Trophy className="size-6 text-primary" />
                                                    </div>
                                                    <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Season Eligibility</span>
                                                </div>
                                                <ChevronRight className="size-5 text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all" />
                                            </div>

                                            <div className="relative z-10 w-full mt-auto">
                                                <p className="font-bold font-heading text-foreground text-2xl mb-2 tracking-tight">
                                                    Tier: <span className="font-black text-primary px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20">{myEligibility.label}</span>
                                                </p>
                                                <p className="text-sm text-muted-foreground font-medium line-clamp-2">
                                                    Next season is <span className="text-foreground font-bold">{myEligibility.seasonName}</span>. Browse and join leagues within your tier.
                                                </p>
                                            </div>
                                        </Link>
                                    </section>
                                )}

                                {/* Recent form & stats */}
                                {!isNewUser && (
                                    <section className="h-full">
                                        <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-8 shadow-sm group h-full flex flex-col justify-between hover:-translate-y-1 transition-all">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-accent-purple/20 transition-colors duration-500" />
                                            <div className="relative z-10">
                                                <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-6">
                                                    Personal Stats & Form
                                                </h3>
                                                <div className="grid grid-cols-2 gap-6 mb-8">
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Matches</span>
                                                        <span className="text-3xl font-black font-heading tracking-tight text-foreground drop-shadow-sm">{personalStats?.matchesPlayed ?? "—"}</span>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Win Rate</span>
                                                        <span className="text-3xl font-black font-heading tracking-tight text-primary drop-shadow-sm">
                                                            {personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10">
                                                    <h3 className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-3">Recent form</h3>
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
                            </div>

                            {/* Quick Links Section */}
                            <section>
                                <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
                                    <Activity className="size-5 text-muted-foreground" />
                                    Quick Links
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <Link href="/community" className="group flex items-center gap-4 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-emerald-500/5 hover:border-emerald-500/30">
                                        <div className="size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Users className="size-6 text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5">Community</p>
                                            <p className="text-xs text-muted-foreground">Stay updated & connect</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                    <Link href="/leagues" className="group flex items-center gap-4 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-blue-500/5 hover:border-blue-500/30">
                                        <div className="size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Trophy className="size-6 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5">Browse Leagues</p>
                                            <p className="text-xs text-muted-foreground">Discover competitions</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                    <Link href="/my-leagues" className="group flex items-center gap-4 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 hover:bg-purple-500/5 hover:border-purple-500/30">
                                        <div className="size-12 rounded-2xl bg-purple-500/10 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                                            <Clock className="size-6 text-purple-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold font-heading mb-0.5">My Leagues</p>
                                            <p className="text-xs text-muted-foreground">Your active timeline</p>
                                        </div>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
                                    </Link>
                                </div>
                            </section>

                            {/* Active Leagues (in progress) */}
                            {/* Active Leagues */}
                            <section>
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-2xl font-black font-heading flex items-center gap-3">
                                            <div className="p-2 bg-primary/20 rounded-xl">
                                                <Trophy className="size-6 text-primary" />
                                            </div>
                                            Active Leagues
                                        </h3>
                                        <p className="text-sm text-muted-foreground mt-1 font-medium">Manage and track your ongoing competitions.</p>
                                    </div>
                                    <Link className="text-sm font-bold text-primary bg-primary/10 border border-primary/20 hover:bg-primary hover:text-primary-foreground px-5 py-2.5 rounded-xl transition-all shadow-sm" href="/my-leagues">
                                        View All
                                    </Link>
                                </div>
                                {isLeaguesLoading ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="bg-card/60 md:h-[300px] rounded-[2rem] border border-border/40 overflow-hidden animate-pulse backdrop-blur-md flex flex-col">
                                                <div className="h-32 bg-muted/30" />
                                                <div className="p-6 space-y-4 flex-1">
                                                    <div className="h-6 bg-muted/40 rounded w-3/4" />
                                                    <div className="h-4 bg-muted/40 rounded w-1/2" />
                                                    <div className="mt-auto pt-4">
                                                        <div className="h-10 bg-muted/40 rounded-xl" />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : displayLeagues.length === 0 ? (
                                    <div className="rounded-[2.5rem] border border-border/40 bg-card/40 backdrop-blur-3xl p-12 text-center shadow-lg relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />

                                        <div className="size-24 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                            <Trophy className="size-10 text-muted-foreground/50" />
                                        </div>
                                        <p className="text-foreground font-black font-heading text-2xl mb-2 relative z-10">No leagues yet</p>
                                        <p className="text-base text-muted-foreground font-medium mt-1 max-w-md mx-auto relative z-10">Leagues you join will appear here. Find an active competition to get started.</p>
                                        <Link href="/leagues" className="inline-flex relative z-10 items-center justify-center mt-8 px-8 py-4 bg-primary text-primary-foreground font-black uppercase tracking-wider text-sm rounded-2xl hover:bg-primary/90 transition-all shadow-xl hover:shadow-primary/20 hover:-translate-y-1">
                                            Discover Leagues
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                        {displayLeagues.map(({ league, registrationStatus, liveMatches = [], upcomingMatches = [] }) => (
                                            <Link
                                                href={getLeaguePath(league.id, {
                                                    seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                                    division: league.division,
                                                    gameVersion: league.gameVersion,
                                                })}
                                                key={league.id}
                                                className="group relative flex flex-col bg-card/40 backdrop-blur-2xl rounded-[2rem] border border-border/50 overflow-hidden hover:-translate-y-2 transition-all duration-300 shadow-lg hover:shadow-primary/10 flex-1 h-full"
                                            >
                                                {/* Card Header/Banner */}
                                                <div className="h-32 xl:h-40 relative overflow-hidden bg-gradient-to-br from-primary/10 via-card to-emerald-500/10 flex items-center justify-center border-b border-border/50 shrink-0">
                                                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 blur-[50px] rounded-full group-hover:bg-primary/30 transition-colors duration-700" />
                                                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/20 blur-[50px] rounded-full group-hover:bg-emerald-500/30 transition-colors duration-700" />
                                                    <Trophy className="size-16 text-primary/30 relative z-10 group-hover:scale-110 group-hover:text-primary/50 transition-all duration-500 drop-shadow-md" />

                                                    {/* Floating status badge */}
                                                    <div className="absolute top-4 right-4 z-20">
                                                        <span className={cn(
                                                            "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] border backdrop-blur-md shadow-sm",
                                                            league.status === "IN_PROGRESS" && "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
                                                            league.status === "REGISTRATION_OPEN" && "bg-primary/20 text-primary border-primary/40",
                                                            (league.status === "REGISTRATION_CLOSED" || league.status === "COMPLETED" || !league.status) && "bg-card/80 text-muted-foreground border-border/50"
                                                        )}>
                                                            {league.status === "IN_PROGRESS" ? "In progress" : league.status === "REGISTRATION_OPEN" ? "Registration open" : league.status ?? "—"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Card Content */}
                                                <div className="p-6 relative z-10 flex-1 flex flex-col bg-gradient-to-b from-card/0 to-card">
                                                    <div className="mb-4">
                                                        <h4 className="font-black font-heading text-xl truncate text-foreground group-hover:text-primary transition-colors">{league.name}</h4>
                                                        <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider flex items-center gap-2 truncate">
                                                            {league.division?.name ?? "—"} <span className="size-1 bg-border rounded-full shrink-0" /> <span className="truncate">{league.gameVersion}</span>
                                                        </p>
                                                    </div>

                                                    {registrationStatus === "PENDING" && (
                                                        <div className="mb-4 inline-flex">
                                                            <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] bg-amber-500/10 text-amber-500 border border-amber-500/30">
                                                                Pending approval
                                                            </span>
                                                        </div>
                                                    )}

                                                    <div className="mt-auto">
                                                        {league.status === "IN_PROGRESS" && (
                                                            <div className="space-y-3 p-4 rounded-[1.2rem] bg-card/60 border border-border/50 shadow-inner group-hover:border-primary/20 transition-colors mb-6">
                                                                {liveMatches.length > 0 ? (
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="relative flex items-center justify-center size-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 shrink-0">
                                                                            <span className="absolute inline-flex h-full w-full rounded-xl bg-emerald-500/40 opacity-75 animate-ping" />
                                                                            <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-[10px] text-muted-foreground font-black tracking-widest uppercase">Action required</p>
                                                                            <p className="text-sm font-black text-emerald-500">{liveMatches.length} Live Match{liveMatches.length !== 1 ? "es" : ""}</p>
                                                                        </div>
                                                                    </div>
                                                                ) : upcomingMatches.length > 0 ? (
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                                                                            <Clock className="size-5 text-primary" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-[10px] text-muted-foreground font-black tracking-[0.1em] uppercase">Next Match</p>
                                                                            <p className="text-sm font-black text-foreground">{format(new Date(upcomingMatches[0].scheduledDate), "MMM do, HH:mm")}</p>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="flex items-center justify-center size-10 rounded-xl bg-muted border border-border/50 text-muted-foreground shrink-0">
                                                                            <Clock className="size-5" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-[10px] text-muted-foreground font-black tracking-[0.1em] uppercase">Schedule</p>
                                                                            <p className="text-sm font-black text-foreground">Waiting for fixtures</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Bottom Action */}
                                                        <div className="flex items-center justify-between border-t border-border/50 pt-4 mt-auto">
                                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">Enter Hub</span>
                                                            <div className="size-8 rounded-full bg-card border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all shadow-sm">
                                                                <ChevronRight className="size-4" />
                                                            </div>
                                                        </div>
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
        </RouteGuard>
    );
};

export default Dashboard;
