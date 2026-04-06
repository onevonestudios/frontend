"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    Trophy, BarChart3, ShieldCheck, Layers, Scale, ArrowUpDown, DollarSign, PieChart,
    CalendarDays, Users, ChevronRight, BellRing, CheckCircle2, AlertCircle, Activity, RotateCcw, Award,
    Swords, LifeBuoy, BadgeCheck, Loader2
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery, useGetAllUsersQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useGetRegistrationsDueRefundQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetDisputesQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetAnalyticsOverviewQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetAdminActionQueueQuery } from "@/lib/redux/features/adminActionQueue/adminActionQueueApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { getLeaguePath } from "@/types/league";
import { cn } from "@/lib/utils";

const StatCard = ({
    title, value, icon: Icon, iconBg, iconColor, glowColor
}: {
    title: string; value: string | number; icon: any; iconBg: string; iconColor: string; glowColor: string;
}) => (
    <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-6 shadow-sm group hover:-translate-y-1 transition-all">
        <div className={cn("absolute -top-12 -right-12 w-28 h-28 blur-[40px] rounded-full pointer-events-none transition-colors duration-500", glowColor)} />
        <div className="flex items-start justify-between mb-4 relative z-10">
            <div className={cn("p-3 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", iconBg)}>
                <Icon className={cn("size-5", iconColor)} />
            </div>
        </div>
        <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest relative z-10">{title}</p>
        <p className="text-3xl font-black font-heading tracking-tight mt-1 relative z-10">{value ?? "—"}</p>
    </div>
);

const QuickLink = ({
    href, icon: Icon, title, desc, iconBg, iconColor, hoverBg
}: {
    href: string; icon: any; title: string; desc: string; iconBg: string; iconColor: string; hoverBg: string;
}) => (
    <Link href={href} className={cn("group flex items-center gap-4 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1", hoverBg)}>
        <div className={cn("size-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110", iconBg)}>
            <Icon className={cn("size-6", iconColor)} />
        </div>
        <div>
            <p className="font-bold font-heading mb-0.5">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
        <ChevronRight className="size-4 ml-auto text-muted-foreground/50 group-hover:translate-x-1 group-hover:text-foreground transition-all shrink-0" />
    </Link>
);

const AdminDashboard = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const { data: leaguesMeta } = useGetLeaguesQuery({ limit: 1 });
    const { data: leaguesInProgressMeta } = useGetLeaguesQuery({ status: "IN_PROGRESS", limit: 1 });
    const { data: leaguesRegistrationOpenMeta } = useGetLeaguesQuery({ status: "REGISTRATION_OPEN", limit: 1 });
    const { data: usersMeta } = useGetAllUsersQuery({ limit: 1, role: "USER" });
    const { data: leaguesPage } = useGetLeaguesQuery({ limit: 100 });
    const { data: championsLeagues = [] } = useGetChampionsLeaguesQuery();
    const { data: disputes = [] } = useGetDisputesQuery(undefined);
    const { data: analyticsOverview } = useGetAnalyticsOverviewQuery(undefined);
    const { data: dueRefundMeta } = useGetRegistrationsDueRefundQuery({ page: 1, limit: 1 });
    const dueRefundCount = dueRefundMeta?.total ?? 0;

    const isAdminRole = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const { data: actionQueue, isLoading: isActionQueueLoading } = useGetAdminActionQueueQuery(undefined, {
        skip: !isAdminRole,
        pollingInterval: 45_000,
    });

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

    const skillVerifyPending = actionQueue?.skillVerificationPending;
    const matchReviewPending = actionQueue?.matchReviewPending;
    const supportAwaiting = actionQueue?.supportAwaitingReply;
    const queueRegistrations = actionQueue?.registrationsPending;
    const queueDisputes = actionQueue?.disputesOpen;
    const queueWithdrawals = actionQueue?.withdrawalsPending;
    const queueRefundsDue = actionQueue?.refundsDue;

    const pendingRegistrationsDisplay =
        typeof queueRegistrations === "number" ? queueRegistrations : pendingRegistrationsCount;
    const openDisputesDisplay =
        typeof queueDisputes === "number" ? queueDisputes : openDisputesCount;
    const dueRefundDisplay =
        typeof queueRefundsDue === "number" ? queueRefundsDue : dueRefundCount;

    const legacyActionTotal =
        pendingRegistrationsCount + openDisputesCount + dueRefundCount;
    const actionableTotal =
        typeof actionQueue?.total === "number" ? actionQueue.total : legacyActionTotal;
    const showActionQueueSpinner = isAdminRole && isActionQueueLoading && !actionQueue;

    const activeChampionsLeagues = useMemo(
        () => (championsLeagues || []).filter((cl) => cl.status === "OPEN" || cl.status === "IN_PROGRESS"),
        [championsLeagues]
    );

    return (
        <RouteGuard requireAuth requireAdmin>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/dashboard"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />

                    <div className="p-6 lg:p-10 flex-1">
                        <div className="max-w-[1400px] mx-auto w-full">

                            {/* Page Header */}
                            <div className="mb-8 flex items-center justify-between">
                                <div>
                                    <h1 className="text-2xl font-black tracking-tight font-heading flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                                            <ShieldCheck className="size-6" />
                                        </div>
                                        Admin Command Center
                                    </h1>
                                    <p className="text-muted-foreground mt-2 text-sm font-medium">
                                        Welcome back, <span className="text-foreground font-bold">{user?.profile?.displayName ?? "Admin"}</span>. Monitor platform health, manage leagues, and resolve disputes.
                                    </p>
                                </div>
                            </div>

                            {actionQueue && actionQueue.total > 0 && (
                                <Link
                                    href="#action-center"
                                    className="mb-8 flex items-center gap-4 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/8 to-transparent px-5 py-4 shadow-sm hover:border-amber-500/55 hover:from-amber-500/20 transition-all group"
                                >
                                    <div className="p-2.5 rounded-xl bg-amber-500/25 text-amber-700 dark:text-amber-300 shrink-0 group-hover:scale-105 transition-transform">
                                        <BellRing className="size-6" />
                                    </div>
                                    <div className="flex-1 min-w-0 text-left">
                                        <p className="font-black font-heading text-amber-950 dark:text-amber-50 text-sm md:text-base">
                                            {actionQueue.total} {actionQueue.total === 1 ? "item needs" : "items need"} your attention
                                        </p>
                                        <p className="text-xs md:text-sm text-amber-900/80 dark:text-amber-200/80 mt-0.5 font-medium">
                                            Rank verifications, match reviews, support, registrations, and more — jump to the Action Center below.
                                        </p>
                                    </div>
                                    <ChevronRight className="size-5 text-amber-600 dark:text-amber-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                            )}

                            {/* Main Bento Layout */}
                            <div className="flex flex-col xl:flex-row gap-8">

                                {/* Left Column: Stats, Core Action, Quick Links */}
                                <div className="flex-1 space-y-8 flex flex-col">

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                        <StatCard
                                            title="Total Users"
                                            value={usersMeta?.meta?.total ?? "—"}
                                            icon={Users}
                                            iconBg="bg-blue-500/10 text-blue-500"
                                            iconColor="text-blue-500"
                                            glowColor="bg-blue-500/10 group-hover:bg-blue-500/20"
                                        />
                                        <StatCard
                                            title="Total Leagues"
                                            value={leaguesMeta?.meta?.total ?? "—"}
                                            icon={Trophy}
                                            iconBg="bg-purple-500/10 text-purple-500"
                                            iconColor="text-purple-500"
                                            glowColor="bg-purple-500/10 group-hover:bg-purple-500/20"
                                        />
                                        <StatCard
                                            title="In Progress"
                                            value={leaguesInProgressMeta?.meta?.total ?? "—"}
                                            icon={Activity}
                                            iconBg="bg-emerald-500/10 text-emerald-500"
                                            iconColor="text-emerald-500"
                                            glowColor="bg-emerald-500/10 group-hover:bg-emerald-500/20"
                                        />
                                        <StatCard
                                            title="Open Regs"
                                            value={leaguesRegistrationOpenMeta?.meta?.total ?? "—"}
                                            icon={Layers}
                                            iconBg="bg-amber-500/10 text-amber-500"
                                            iconColor="text-amber-500"
                                            glowColor="bg-amber-500/10 group-hover:bg-amber-500/20"
                                        />
                                    </div>

                                    {/* Core Action: Manage Leagues */}
                                    <section className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-card to-orange-500/5 p-8 lg:p-10 shadow-lg group flex-1">
                                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none">
                                            <Trophy className="w-64 h-64 text-amber-500" />
                                        </div>
                                        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none" />

                                        <div className="relative z-10">
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest mb-6">
                                                <Activity className="size-3.5" /> Core System
                                            </div>
                                            <h2 className="text-3xl lg:text-4xl font-black font-heading text-amber-950 dark:text-amber-50 mb-4 tracking-tight">
                                                League Management
                                            </h2>
                                            <p className="text-sm lg:text-base text-amber-800/80 dark:text-amber-200/70 max-w-lg mb-10 leading-relaxed font-medium">
                                                Oversee all active competitions, approve pending player registrations, review standings, and manage current seasons from a unified control panel.
                                            </p>
                                            <div className="flex flex-wrap gap-4">
                                                <Link href="/admin/leagues" className="inline-flex items-center gap-3 px-8 py-4 bg-amber-500 hover:bg-amber-400 text-amber-950 font-black tracking-wide rounded-2xl shadow-xl shadow-amber-500/20 transition-all hover:-translate-y-1 hover:shadow-amber-500/30">
                                                    <Layers className="size-5" />
                                                    Open League Hub
                                                </Link>
                                                {activeChampionsLeagues.length > 0 && (
                                                    <Link href="/admin/champions-league" className="inline-flex items-center gap-3 px-8 py-4 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-200 font-black tracking-wide rounded-2xl shadow-sm transition-all hover:-translate-y-1">
                                                        <Trophy className="size-5" />
                                                        Champions League ({activeChampionsLeagues.length})
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </section>

                                    {/* Quick Admin Links Grid */}
                                    <section>
                                        <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
                                            <ShieldCheck className="size-5 text-muted-foreground" />
                                            Admin Tools
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <QuickLink
                                                href="/admin/users" icon={Users} title="Users" desc="Manage players & roles"
                                                iconBg="bg-blue-500/10" iconColor="text-blue-500" hoverBg="hover:bg-blue-500/5 hover:border-blue-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/seasons" icon={CalendarDays} title="Seasons" desc="Manage timelines"
                                                iconBg="bg-indigo-500/10" iconColor="text-indigo-500" hoverBg="hover:bg-indigo-500/5 hover:border-indigo-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/disputes" icon={Scale} title="Disputes" desc="Resolve match issues"
                                                iconBg="bg-rose-500/10" iconColor="text-rose-500" hoverBg="hover:bg-rose-500/5 hover:border-rose-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/skill-verification" icon={CheckCircle2} title="Skill Verify" desc="Approve rank requests"
                                                iconBg="bg-teal-500/10" iconColor="text-teal-500" hoverBg="hover:bg-teal-500/5 hover:border-teal-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/rank-thresholds" icon={Award} title="Rank Thresholds" desc="Manage point bands"
                                                iconBg="bg-fuchsia-500/10" iconColor="text-fuchsia-500" hoverBg="hover:bg-fuchsia-500/5 hover:border-fuchsia-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/reporting" icon={PieChart} title="Reporting" desc="Export platform data"
                                                iconBg="bg-purple-500/10" iconColor="text-purple-500" hoverBg="hover:bg-purple-500/5 hover:border-purple-500/30"
                                            />
                                            <QuickLink
                                                href="/admin/promotion-relegation" icon={ArrowUpDown} title="Climb & Drop" desc="Season transitions"
                                                iconBg="bg-orange-500/10" iconColor="text-orange-500" hoverBg="hover:bg-orange-500/5 hover:border-orange-500/30"
                                            />
                                        </div>
                                    </section>

                                </div>

                                {/* Right Column: Revenue & Pending Actions */}
                                <div className="w-full xl:w-[400px] flex flex-col gap-8">

                                    {/* Financial Overview */}
                                    <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-b from-emerald-500/10 to-card/60 p-8 shadow-lg relative overflow-hidden group">
                                        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 blur-[50px] rounded-full pointer-events-none transition-colors group-hover:bg-emerald-500/20" />

                                        <div className="flex items-center justify-between mb-8 relative z-10">
                                            <h3 className="font-bold text-emerald-950 dark:text-emerald-50 flex items-center gap-2">
                                                <div className="p-2 bg-emerald-500/20 rounded-xl">
                                                    <DollarSign className="size-5 text-emerald-600 dark:text-emerald-400" />
                                                </div>
                                                Financials
                                            </h3>
                                            <Link href="/admin/analytics" className="text-[11px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors">
                                                Details
                                            </Link>
                                        </div>

                                        <div className="mb-8 relative z-10">
                                            <p className="text-xs font-black text-emerald-800/60 dark:text-emerald-200/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                Total Revenue
                                            </p>
                                            <p className="text-5xl font-black font-heading text-emerald-700 dark:text-emerald-300 tracking-tighter">
                                                ${((analyticsOverview?.totalRevenueCents ?? 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 relative z-10">
                                            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-5">
                                                <p className="text-[10px] font-black text-emerald-800/60 dark:text-emerald-200/60 uppercase tracking-widest mb-1">This Season</p>
                                                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                                                    ${((analyticsOverview?.revenueThisSeasonCents ?? 0) / 100).toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-5">
                                                <p className="text-[10px] font-black text-emerald-800/60 dark:text-emerald-200/60 uppercase tracking-widest mb-1">Total Registration</p>
                                                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                                                    {analyticsOverview?.totalRegistrationCount ?? 0}
                                                </p>
                                            </div>
                                            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-5">
                                                <p className="text-[10px] font-black text-amber-800/60 dark:text-amber-200/60 uppercase tracking-widest mb-1">Refunded</p>
                                                <p className="text-xl font-bold text-amber-700 dark:text-amber-300">
                                                    ${((analyticsOverview?.totalRefundedCents ?? 0) / 100).toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="rounded-2xl bg-teal-500/10 border border-teal-500/20 p-5">
                                                <p className="text-[10px] font-black text-teal-800/60 dark:text-teal-200/60 uppercase tracking-widest mb-1">Net Revenue</p>
                                                <p className="text-xl font-bold text-teal-700 dark:text-teal-300">
                                                    ${((analyticsOverview?.netRevenueCents ?? 0) / 100).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Center */}
                                    <div id="action-center" className="rounded-2xl border border-border/50 bg-card/60 backdrop-blur-xl shadow-lg flex flex-col flex-1 overflow-hidden relative scroll-mt-24">
                                        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />

                                        <div className="p-6 border-b border-border/30 bg-muted/20 relative z-10">
                                            <h3 className="font-black font-heading flex items-center gap-2 text-lg">
                                                <BellRing className="size-5 text-amber-500" />
                                                Action Center
                                            </h3>
                                            <p className="text-xs text-muted-foreground mt-1 font-medium">
                                                Live queue — refreshes automatically. Counts match your admin permissions.
                                            </p>
                                        </div>

                                        <div className="p-6 flex-1 flex flex-col gap-4 relative z-10">
                                            {showActionQueueSpinner ? (
                                                <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                                                    <Loader2 className="size-8 animate-spin text-amber-500" />
                                                    <p className="text-sm font-medium">Loading pending work…</p>
                                                </div>
                                            ) : actionableTotal === 0 ? (
                                                <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                                                    <div className="size-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 text-emerald-500 border border-emerald-500/20 shadow-inner">
                                                        <CheckCircle2 className="size-10" />
                                                    </div>
                                                    <p className="font-black text-lg text-emerald-700 dark:text-emerald-400 font-heading">All caught up!</p>
                                                    <p className="text-sm text-emerald-600/70 dark:text-emerald-400/70 mt-2 max-w-[220px] font-medium">No pending actions in your queues right now.</p>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col gap-3">
                                                    {typeof skillVerifyPending === "number" && skillVerifyPending > 0 && (
                                                        <Link href="/admin/skill-verification" className="group flex items-center gap-4 p-4 rounded-2xl border border-teal-500/20 bg-teal-500/5 hover:bg-teal-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <BadgeCheck className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-teal-950 dark:text-teal-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">Skill Verification</h4>
                                                                <p className="text-xs text-teal-800/70 dark:text-teal-200/70 truncate mt-0.5">Review rank requests</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-teal-500 text-white text-xs font-black shadow-sm">
                                                                    {skillVerifyPending}
                                                                </span>
                                                                <ChevronRight className="size-4 text-teal-500/70 group-hover:translate-x-1 group-hover:text-teal-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}

                                                    {typeof matchReviewPending === "number" && matchReviewPending > 0 && (
                                                        <Link href="/admin/match-review" className="group flex items-center gap-4 p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <Swords className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-indigo-950 dark:text-indigo-50 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">Match Review</h4>
                                                                <p className="text-xs text-indigo-800/70 dark:text-indigo-200/70 truncate mt-0.5">Process flagged matches</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-xs font-black shadow-sm">
                                                                    {matchReviewPending}
                                                                </span>
                                                                <ChevronRight className="size-4 text-indigo-500/70 group-hover:translate-x-1 group-hover:text-indigo-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}

                                                    {typeof supportAwaiting === "number" && supportAwaiting > 0 && (
                                                        <Link href="/admin/support" className="group flex items-center gap-4 p-4 rounded-2xl border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <LifeBuoy className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-sky-950 dark:text-sky-50 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">Support Tickets</h4>
                                                                <p className="text-xs text-sky-800/70 dark:text-sky-200/70 truncate mt-0.5">Awaiting your reply</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-sky-500 text-white text-xs font-black shadow-sm">
                                                                    {supportAwaiting}
                                                                </span>
                                                                <ChevronRight className="size-4 text-sky-500/70 group-hover:translate-x-1 group-hover:text-sky-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}

                                                    {pendingRegistrationsDisplay > 0 && (
                                                        <div className="flex flex-col gap-2">
                                                            <Link href="/admin/leagues" className="group flex items-center gap-4 p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-all shadow-sm hover:shadow">
                                                                <div className="size-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                    <Users className="size-5" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="font-bold text-sm text-amber-950 dark:text-amber-50 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">Registrations</h4>
                                                                    <p className="text-xs text-amber-800/70 dark:text-amber-200/70 truncate mt-0.5">Pending league approvals</p>
                                                                </div>
                                                                <div className="flex items-center gap-3 shrink-0">
                                                                    <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-black shadow-sm">
                                                                        {pendingRegistrationsDisplay}
                                                                    </span>
                                                                    <ChevronRight className="size-4 text-amber-500/70 group-hover:translate-x-1 group-hover:text-amber-600 transition-all" />
                                                                </div>
                                                            </Link>
                                                            {leaguesWithPending.length > 0 && (
                                                                <div className="pl-14 pr-2 flex flex-col gap-1.5">
                                                                    {leaguesWithPending.map(league => (
                                                                        <Link key={league.id} href={getLeaguePath(league.id, league)} className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/5 hover:bg-amber-500/15 border border-amber-500/10 transition-all group/sub">
                                                                            <span className="text-xs font-bold text-amber-900 dark:text-amber-200 truncate pr-2 group-hover/sub:text-amber-700 dark:group-hover/sub:text-amber-300">{league.name}</span>
                                                                            <div className="flex items-center gap-2 shrink-0">
                                                                                <span className="text-[10px] font-black text-amber-600 dark:text-amber-400">{league.pendingApprovalCount}</span>
                                                                                <ChevronRight className="size-3 text-amber-500/50 group-hover/sub:translate-x-0.5 transition-transform" />
                                                                            </div>
                                                                        </Link>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {openDisputesDisplay > 0 && (
                                                        <Link href="/admin/disputes" className="group flex items-center gap-4 p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <AlertCircle className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-rose-950 dark:text-rose-50 group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors">Match Disputes</h4>
                                                                <p className="text-xs text-rose-800/70 dark:text-rose-200/70 truncate mt-0.5">Requires admin resolution</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-black shadow-sm">
                                                                    {openDisputesDisplay}
                                                                </span>
                                                                <ChevronRight className="size-4 text-rose-500/70 group-hover:translate-x-1 group-hover:text-rose-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}

                                                    {typeof queueWithdrawals === "number" && queueWithdrawals > 0 && (
                                                        <Link href="/admin/wallet/withdrawals" className="group flex items-center gap-4 p-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 hover:bg-violet-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <DollarSign className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-violet-950 dark:text-violet-50 group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">Withdrawals</h4>
                                                                <p className="text-xs text-violet-800/70 dark:text-violet-200/70 truncate mt-0.5">Process payout requests</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-violet-500 text-white text-xs font-black shadow-sm">
                                                                    {queueWithdrawals}
                                                                </span>
                                                                <ChevronRight className="size-4 text-violet-500/70 group-hover:translate-x-1 group-hover:text-violet-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}

                                                    {dueRefundDisplay > 0 && (
                                                        <Link href="/admin/reporting" className="group flex items-center gap-4 p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-all shadow-sm hover:shadow">
                                                            <div className="size-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
                                                                <RotateCcw className="size-5" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-sm text-amber-950 dark:text-amber-50 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">Due Refunds</h4>
                                                                <p className="text-xs text-amber-800/70 dark:text-amber-200/70 truncate mt-0.5">Issue pending refunds</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-black shadow-sm">
                                                                    {dueRefundDisplay}
                                                                </span>
                                                                <ChevronRight className="size-4 text-amber-500/70 group-hover:translate-x-1 group-hover:text-amber-600 transition-all" />
                                                            </div>
                                                        </Link>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
};

export default AdminDashboard;
