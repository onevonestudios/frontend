"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
    Trophy, BarChart3, ShieldCheck, Layers, Radio, Clock, Users, Video,
    ChevronRight, CalendarDays, Scale, ArrowUpDown, DollarSign, PieChart, Send, CheckCircle, Megaphone
} from "lucide-react";
import { useGetAnnouncementsForDashboardQuery } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery, useGetAllUsersQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetDisputesQuery, useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { useGetAnalyticsOverviewQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";

const Dashboard = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000,
    });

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
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const { data: leaguesMeta } = useGetLeaguesQuery({ limit: 1 }, { skip: !isAdmin });
    const { data: leaguesInProgressMeta } = useGetLeaguesQuery({ status: "IN_PROGRESS", limit: 1 }, { skip: !isAdmin });
    const { data: leaguesRegistrationOpenMeta } = useGetLeaguesQuery({ status: "REGISTRATION_OPEN", limit: 1 }, { skip: !isAdmin });
    const { data: usersMeta } = useGetAllUsersQuery({ limit: 1 }, { skip: !isAdmin });
    const { data: leaguesPage } = useGetLeaguesQuery({ limit: 100 }, { skip: !isAdmin });
    const { data: disputes = [] } = useGetDisputesQuery(undefined, { skip: !isAdmin });
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !!isNewUser });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined, { skip: isAdmin });
    const { data: analyticsOverview } = useGetAnalyticsOverviewQuery(undefined, { skip: !isAdmin });
    const { data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, {
        skip: !user || isAdmin,
        refetchOnMountOrArgChange: true,
    });
    const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });

    const pendingRegistrationsCount = useMemo(() => {
        if (!leaguesPage?.data?.length) return 0;
        return leaguesPage.data.reduce((sum, league) => sum + (league.pendingApprovalCount ?? 0), 0);
    }, [leaguesPage?.data]);
    const leaguesWithPending = useMemo(() => {
        if (!leaguesPage?.data?.length) return [];
        return leaguesPage.data.filter((league) => (league.pendingApprovalCount ?? 0) > 0);
    }, [leaguesPage?.data]);
    const openDisputesCount = useMemo(
        () => disputes.filter((d) => d.status === "PENDING").length,
        [disputes]
    );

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
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 space-y-8">
                            {/* Announcements (global; visible to all authenticated users) */}
                            {dashboardAnnouncements.length > 0 && (
                                <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3">
                                    <h3 className="text-sm font-bold font-heading flex items-center gap-2 text-primary">
                                        <Megaphone className="size-4" />
                                        Announcements
                                    </h3>
                                    <ul className="space-y-3">
                                        {dashboardAnnouncements.map((a) => (
                                            <li
                                                key={a.id}
                                                className={cn(
                                                    "rounded-xl border border-border/50 bg-card p-4",
                                                    a.pinned && "border-primary/30 bg-primary/5"
                                                )}
                                            >
                                                <p className="font-medium">{a.title}</p>
                                                <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{a.body}</p>
                                                {a.league?.name && (
                                                    <p className="text-xs text-muted-foreground mt-2">League: {a.league.name}</p>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Admin: Manage Leagues at top (visible to ADMIN / SUPER_ADMIN); no complete-profile prompt for admins */}
                            {isAdmin && (
                                <section>
                                    <Link
                                        href="/admin/leagues"
                                        className="block relative overflow-hidden rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 p-8 hover:bg-amber-500/15 transition-colors group"
                                    >
                                        <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/20 blur-[60px] rounded-full" />
                                        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                            <div className="flex items-center gap-4">
                                                <div className="size-14 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                                                    <ShieldCheck className="size-8" />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-black font-heading text-amber-800 dark:text-amber-200 mb-1">
                                                        Manage Leagues
                                                    </h2>
                                                    <p className="text-sm text-amber-700/80 dark:text-amber-300/80">
                                                        View all leagues, registrations, standings, and fixtures. Approve or reject sign-ups.
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-amber-950 font-bold rounded-xl shadow-md group-hover:bg-amber-400 transition-colors shrink-0">
                                                <Layers className="size-5" />
                                                Go to Leagues
                                            </span>
                                        </div>
                                    </Link>
                                </section>
                            )}

                            {/* Admin: Payment overview */}
                            {isAdmin && (
                                <section>
                                    <Link
                                        href="/admin/analytics"
                                        className="block relative overflow-hidden rounded-3xl bg-emerald-500/10 border-2 border-emerald-500/30 p-8 hover:bg-emerald-500/15 transition-colors group"
                                    >
                                        <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-500/20 blur-[60px] rounded-full" />
                                        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                            <div className="flex items-center gap-4">
                                                <div className="size-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                                                    <DollarSign className="size-8" />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-black font-heading text-emerald-800 dark:text-emerald-200 mb-1">
                                                        Payment overview
                                                    </h2>
                                                    <div className="flex flex-wrap gap-4 text-sm mt-2">
                                                        <span className="text-emerald-700 dark:text-emerald-300">
                                                            Total revenue: <strong>${((analyticsOverview?.totalRevenueCents ?? 0) / 100).toLocaleString()}</strong>
                                                        </span>
                                                        <span className="text-emerald-700 dark:text-emerald-300">
                                                            This season: <strong>${((analyticsOverview?.revenueThisSeasonCents ?? 0) / 100).toLocaleString()}</strong>
                                                        </span>
                                                        <span className="text-emerald-700 dark:text-emerald-300">
                                                            Paid registrations: <strong>{analyticsOverview?.paidRegistrationCount ?? 0}</strong>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 text-emerald-950 font-bold rounded-xl shadow-md group-hover:bg-emerald-400 transition-colors shrink-0">
                                                <PieChart className="size-5" />
                                                Analytics
                                            </span>
                                        </div>
                                    </Link>
                                </section>
                            )}

                            {/* Admin: Pending actions */}
                            {isAdmin && (pendingRegistrationsCount > 0 || openDisputesCount > 0) && (
                                <section>
                                    <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
                                        Pending actions
                                    </h3>
                                    <div className="flex flex-wrap gap-4 mb-6">
                                        {pendingRegistrationsCount > 0 && (
                                            <div className="rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 p-5 flex flex-col gap-3">
                                                <Link href="/admin/leagues" className="flex items-center gap-4 hover:opacity-90">
                                                    <span className="text-2xl font-black tabular-nums text-amber-600 dark:text-amber-400">
                                                        {pendingRegistrationsCount}
                                                    </span>
                                                    <span className="text-sm font-bold">Registration{pendingRegistrationsCount !== 1 ? "s" : ""} to review</span>
                                                </Link>
                                                <p className="text-xs text-amber-700/80 dark:text-amber-300/80">
                                                    Use Approve all on each league page to approve in bulk.
                                                </p>
                                                {leaguesWithPending.length > 0 && (
                                                    <ul className="flex flex-col gap-2 mt-2">
                                                        {leaguesWithPending.map((league) => (
                                                            <li key={league.id}>
                                                                <Link
                                                                    href={getLeaguePath(league.id, league)}
                                                                    className="text-sm font-medium text-amber-800 dark:text-amber-200 hover:underline"
                                                                >
                                                                    {league.name} — {league.pendingApprovalCount} pending
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        )}
                                        {openDisputesCount > 0 && (
                                            <Link
                                                href="/admin/disputes"
                                                className="rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 p-5 hover:bg-amber-500/15 transition-colors flex items-center gap-4"
                                            >
                                                <span className="text-2xl font-black tabular-nums text-amber-600 dark:text-amber-400">
                                                    {openDisputesCount}
                                                </span>
                                                <span className="text-sm font-bold">Open dispute{openDisputesCount !== 1 ? "s" : ""}</span>
                                            </Link>
                                        )}
                                    </div>
                                </section>
                            )}

                            {/* Admin: Application overview (stats + quick links) */}
                            {isAdmin && (
                                <section>
                                    <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
                                        <BarChart3 className="size-5 text-muted-foreground" />
                                        Application overview
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total users</p>
                                            <p className="text-2xl font-black tabular-nums">{usersMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total leagues</p>
                                            <p className="text-2xl font-black tabular-nums">{leaguesMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">In progress</p>
                                            <p className="text-2xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">{leaguesInProgressMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Registration open</p>
                                            <p className="text-2xl font-black tabular-nums text-primary">{leaguesRegistrationOpenMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <Link
                                            href="/admin/leagues"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <Layers className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Manage Leagues</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Fixtures, registrations, status</p>
                                        </Link>
                                        <Link
                                            href="/admin/users"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <Users className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Manage Users</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Roles, skill tier</p>
                                        </Link>
                                        <Link
                                            href="/admin/seasons"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <CalendarDays className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Seasons</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Manage seasons</p>
                                        </Link>
                                        <Link
                                            href="/admin/disputes"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <Scale className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Disputes</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Review and resolve</p>
                                        </Link>
                                        <Link
                                            href="/admin/promotion-relegation"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <ArrowUpDown className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Promotion & Relegation</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Process season end, view history</p>
                                        </Link>
                                    </div>
                                </section>
                            )}

                            {/* Upcoming Match, Join Community, Browse Leagues, Active Leagues (users only) */}
                            {!isAdmin && (
                            <>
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
                            {!isAdmin && (pendingActions.toSubmit.length > 0 || pendingActions.pendingApproval.length > 0 || pendingActions.toConfirm.length > 0) && (
                                <section className="rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 p-5">
                                    <h3 className="text-sm font-bold font-heading mb-3 flex items-center gap-2 text-amber-800 dark:text-amber-200">
                                        Pending match actions
                                    </h3>
                                    <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mb-4">
                                        Submit or confirm results so standings stay up to date. Click a match to open it.
                                    </p>
                                    <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
                                        {pendingActions.toSubmit.length > 0 && (
                                            <div className="flex-1 min-w-[200px] rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                                                <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                    <Send className="size-3.5" />
                                                    Submit result ({pendingActions.toSubmit.length})
                                                </p>
                                                <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mb-2">
                                                    Match is complete; submit the score so it can be confirmed.
                                                </p>
                                                <ul className="space-y-2">
                                                    {pendingActions.toSubmit.map((item) => (
                                                        <li key={item.matchId}>
                                                            <Link
                                                                href={`/league/${item.leagueId}`}
                                                                className="flex items-center justify-between gap-2 text-sm font-medium text-amber-900 dark:text-amber-100 hover:underline"
                                                            >
                                                                <span className="truncate">{item.leagueName} · vs {item.opponentName}</span>
                                                                <ChevronRight className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                                            </Link>
                                                            <p className="text-xs text-amber-700/80 dark:text-amber-300/80 ml-0.5">
                                                                {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                            </p>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {pendingActions.pendingApproval.length > 0 && (
                                            <div className="flex-1 min-w-[200px] rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                                                <p className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                    <Clock className="size-3.5" />
                                                    Pending approval ({pendingActions.pendingApproval.length})
                                                </p>
                                                <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mb-2">
                                                    You submitted the result; awaiting opponent confirmation.
                                                </p>
                                                <ul className="space-y-2">
                                                    {pendingActions.pendingApproval.map((item) => (
                                                        <li key={item.matchId}>
                                                            <Link
                                                                href={`/league/${item.leagueId}`}
                                                                className="flex items-center justify-between gap-2 text-sm font-medium text-amber-900 dark:text-amber-100 hover:underline"
                                                            >
                                                                <span className="truncate">{item.leagueName} · vs {item.opponentName}</span>
                                                                <ChevronRight className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                                            </Link>
                                                            <p className="text-xs text-amber-700/80 dark:text-amber-300/80 ml-0.5">
                                                                {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                            </p>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {pendingActions.toConfirm.length > 0 && (
                                            <div className="flex-1 min-w-[200px] rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                                                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                    <CheckCircle className="size-3.5" />
                                                    Confirm result ({pendingActions.toConfirm.length})
                                                </p>
                                                <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mb-2">
                                                    Opponent reported a result; confirm or dispute from the league page.
                                                </p>
                                                <ul className="space-y-2">
                                                    {pendingActions.toConfirm.map((item) => (
                                                        <li key={item.matchId}>
                                                            <Link
                                                                href={`/league/${item.leagueId}`}
                                                                className="flex items-center justify-between gap-2 text-sm font-medium text-emerald-900 dark:text-emerald-100 hover:underline"
                                                            >
                                                                <span className="truncate">{item.leagueName} · vs {item.opponentName}</span>
                                                                <ChevronRight className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                            </Link>
                                                            <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 ml-0.5">
                                                                Reported {item.score} · {format(new Date(item.scheduledDate), "EEE, MMM d")}
                                                            </p>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            )}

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

                            {/* Next season eligibility (players only) */}
                            {!isAdmin && myEligibility && (
                                <section>
                                    <Link
                                        href="/leagues"
                                        className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:bg-primary/10 transition-colors"
                                    >
                                        <p className="text-sm font-medium text-primary">
                                            Next season you&apos;re eligible for: <span className="font-bold">{myEligibility.label}</span>
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Browse leagues for {myEligibility.seasonName} and join within your tier.
                                        </p>
                                    </Link>
                                </section>
                            )}

                            {/* Recent form & stats (visible in main content for non-admin) */}
                            {!isAdmin && !isNewUser && (
                                <section className="rounded-2xl border border-border/50 bg-card p-5">
                                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
                                        Personal stats &amp; recent form
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-6">
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-muted-foreground">Matches:</span>
                                            <span className="font-bold tabular-nums">{personalStats?.matchesPlayed ?? "—"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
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
                                </section>
                            )}

                            {/* Join Community, Browse Leagues, My Leagues */}
                            <section>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Link
                                        href="/community"
                                        className="flex-1 flex items-center gap-4 p-6 rounded-2xl border-2 border-primary/40 bg-primary/10 hover:bg-primary/15 transition-colors group"
                                    >
                                        <div className="size-14 rounded-2xl bg-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Users className="size-7 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold font-heading">Join Community</h3>
                                            <p className="text-sm text-muted-foreground">Connect with players and stay updated.</p>
                                        </div>
                                        <ChevronRight className="size-5 text-primary shrink-0" />
                                    </Link>
                                    <Link
                                        href="/leagues"
                                        className="flex-1 flex items-center gap-4 p-6 rounded-2xl border border-border/50 bg-card hover:bg-muted/30 transition-colors group"
                                    >
                                        <div className="size-14 rounded-2xl bg-muted flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Trophy className="size-7 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold font-heading">Browse Leagues</h3>
                                            <p className="text-sm text-muted-foreground">Discover and join leagues.</p>
                                        </div>
                                        <ChevronRight className="size-5 text-muted-foreground shrink-0" />
                                    </Link>
                                    <Link
                                        href="/my-leagues"
                                        className="flex-1 flex items-center gap-4 p-6 rounded-2xl border border-border/50 bg-card hover:bg-muted/30 transition-colors group"
                                    >
                                        <div className="size-14 rounded-2xl bg-muted flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Trophy className="size-7 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold font-heading">My Leagues</h3>
                                            <p className="text-sm text-muted-foreground">Your leagues and schedule.</p>
                                        </div>
                                        <ChevronRight className="size-5 text-muted-foreground shrink-0" />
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
                                    <div className="flex gap-6 overflow-x-auto pb-6">
                                        {[1, 2].map((i) => (
                                            <div key={i} className="flex-none w-72 bg-card rounded-3xl border border-border/30 overflow-hidden animate-pulse">
                                                <div className="h-28 bg-muted/50" />
                                                <div className="p-5 space-y-3">
                                                    <div className="h-5 bg-muted/50 rounded w-3/4" />
                                                    <div className="h-3 bg-muted/50 rounded w-1/2" />
                                                    <div className="h-8 bg-muted/50 rounded" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : displayLeagues.length === 0 ? (
                                    <div className="rounded-3xl border border-border/30 bg-card p-8 text-center">
                                        <Trophy className="size-12 text-muted-foreground/50 mx-auto mb-3" />
                                        <p className="text-muted-foreground font-medium">No leagues yet</p>
                                        <p className="text-sm text-muted-foreground mt-1">Leagues you join will appear here (in progress, registration closed, or open).</p>
                                        <Link href="/leagues" className="inline-block mt-4 px-6 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90">
                                            Discover Leagues
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex gap-6 overflow-x-auto pb-6">
                                        {displayLeagues.map(({ league, registrationStatus, liveMatches = [], upcomingMatches = [] }) => (
                                            <div
                                                key={league.id}
                                                className="flex-none w-72 bg-card rounded-3xl border border-border/30 overflow-hidden group hover:-translate-y-1 transition-all shadow-md"
                                            >
                                                <div className="h-28 bg-gradient-to-br from-primary/20 to-emerald-500/20 flex items-center justify-center">
                                                    <Trophy className="size-12 text-primary/60" />
                                                </div>
                                                <div className="p-5">
                                                    <h4 className="font-bold mb-1">{league.name}</h4>
                                                    <p className="text-xs text-muted-foreground mb-3">
                                                        {league.division?.name ?? "—"} · {league.gameVersion}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        <span className={cn(
                                                            "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                            league.status === "IN_PROGRESS" && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                                            league.status === "REGISTRATION_OPEN" && "bg-primary/15 text-primary",
                                                            (league.status === "REGISTRATION_CLOSED" || league.status === "COMPLETED" || !league.status) && "bg-muted text-muted-foreground"
                                                        )}>
                                                            {league.status === "IN_PROGRESS" ? "In progress" : league.status === "REGISTRATION_OPEN" ? "Registration open" : league.status ?? "—"}
                                                        </span>
                                                        {registrationStatus === "PENDING" && (
                                                            <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                                                Pending approval
                                                            </span>
                                                        )}
                                                    </div>
                                                    {league.status === "IN_PROGRESS" && (
                                                        <div className="space-y-2 mb-4">
                                                            {liveMatches.length > 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                                                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                    <Radio className="size-3.5" />
                                                                    {liveMatches.length} live match{liveMatches.length !== 1 ? "es" : ""}
                                                                </div>
                                                            )}
                                                            {upcomingMatches.length > 0 && liveMatches.length === 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                                    <Clock className="size-3.5" />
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
                                                        className="block"
                                                    >
                                                        <button className="w-full py-2.5 bg-muted hover:bg-primary/20 text-foreground text-xs font-bold rounded-xl transition-colors">
                                                            Enter Hub
                                                        </button>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                            </>
                            )}
                        </div>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        recentForm={recentForm}
                        personalStats={personalStats}
                        nextSeasonEligibility={myEligibility?.label}
                    />
                )}
            </div>
        </RouteGuard>
    );
};

export default Dashboard;
