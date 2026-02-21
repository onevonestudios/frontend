"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    Loader2, Users, Layers, DollarSign, CreditCard, Scale, CalendarRange,
    PieChart as PieChartIcon, BarChart3, ArrowUpRight, FileBarChart, Download, AlertTriangle, Radio,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    PieChart,
    Pie,
    Cell,
    Tooltip,
} from "recharts";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetReportingOverviewQuery,
    useGetAnalyticsBreakdownQuery,
    useResetWalletsMutation,
} from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetLiveMatchesQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const LEAGUE_STATUS_ORDER = [
    "REGISTRATION_OPEN",
    "IN_PROGRESS",
    "REGISTRATION_CLOSED",
    "COMPLETED",
    "DRAFT",
    "CANCELLED",
] as const;

const LEAGUE_STATUS_LABEL: Record<string, string> = {
    REGISTRATION_OPEN: "Registration Open",
    IN_PROGRESS: "In Progress",
    REGISTRATION_CLOSED: "Registration Closed",
    COMPLETED: "Completed",
    DRAFT: "Draft",
    CANCELLED: "Cancelled",
};

const TIER_ORDER = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"];

const CHART_COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
];

/** Revenue share by tier – violet palette */
const REVENUE_SHARE_TIER_COLORS = [
    "hsl(263 70% 50%)",
    "hsl(263 70% 60%)",
    "hsl(263 60% 70%)",
    "hsl(263 50% 80%)",
];

/** Leagues by status – rose/slate palette */
const LEAGUE_STATUS_CHART_COLORS = [
    "hsl(347 77% 50%)",
    "hsl(347 77% 58%)",
    "hsl(347 70% 65%)",
    "hsl(347 65% 72%)",
    "hsl(347 60% 78%)",
    "hsl(347 55% 85%)",
];

function formatCents(cents: number): string {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeCsvCell(v: string | number): string {
    const s = String(v);
    if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function downloadCsv(filename: string, rows: string[][]) {
    const header = rows[0];
    const body = rows.slice(1);
    const lines = [header.map(escapeCsvCell).join(","), ...body.map((r) => r.map(escapeCsvCell).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

export default function AdminReportingPage() {
    const { data: user } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [seasonId, setSeasonId] = useState("");
    const [resetWalletsDialogOpen, setResetWalletsDialogOpen] = useState(false);
    const [resetWallets, { isLoading: isResettingWallets }] = useResetWalletsMutation();

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const overviewArg = seasonId ? { seasonId } : undefined;
    const breakdownArg = seasonId ? { seasonId } : undefined;

    const { data: overview, isLoading: overviewLoading } = useGetReportingOverviewQuery(overviewArg, {
        skip: !isAdmin,
    });
    const { data: breakdown, isLoading: breakdownLoading } = useGetAnalyticsBreakdownQuery(breakdownArg, {
        skip: !isAdmin,
    });
    const { data: seasons = [] } = useGetSeasonsQuery(undefined, { skip: !isAdmin });
    const { data: liveMatches = [], isLoading: liveMatchesLoading } = useGetLiveMatchesQuery(undefined, { skip: !isAdmin });
    const { data: leaguesResponse } = useGetLeaguesQuery(
        { status: "IN_PROGRESS", limit: 5, ...(seasonId ? { seasonId } : {}) },
        { skip: !isAdmin }
    );
    const { data: leaguesOpenResponse } = useGetLeaguesQuery(
        { status: "REGISTRATION_OPEN", limit: 5, ...(seasonId ? { seasonId } : {}) },
        { skip: !isAdmin }
    );

    const isNewUser = !user?.profile?.displayName;

    const revenueByTierData = useMemo(() => {
        if (!breakdown?.byTier) return [];
        return TIER_ORDER.filter((t) => breakdown.byTier[t]).map((tier) => ({
            name: tier,
            revenue: (breakdown.byTier[tier].revenueCents ?? 0) / 100,
            count: breakdown.byTier[tier].count,
        }));
    }, [breakdown?.byTier]);

    const revenueByTierPieData = useMemo(() => {
        if (!breakdown?.byTier) return [];
        return TIER_ORDER.filter((t) => breakdown.byTier[t]).map((tier) => ({
            name: tier,
            value: breakdown.byTier[tier].revenueCents ?? 0,
        }));
    }, [breakdown?.byTier]);

    const leaguesByStatusData = useMemo(() => {
        if (!overview?.leaguesByStatus) return [];
        return LEAGUE_STATUS_ORDER.filter((s) => (overview.leaguesByStatus[s] ?? 0) > 0).map((status) => ({
            name: LEAGUE_STATUS_LABEL[status] ?? status,
            status,
            count: overview.leaguesByStatus[status] ?? 0,
        }));
    }, [overview?.leaguesByStatus]);

    const disputesPieData = useMemo(() => {
        if (!overview) return [];
        const open = overview.openDisputesCount ?? 0;
        const resolved = overview.resolvedDisputesCount ?? 0;
        const result: { name: string; value: number }[] = [];
        if (open > 0) result.push({ name: "Open", value: open });
        if (resolved > 0) result.push({ name: "Resolved", value: resolved });
        return result;
    }, [overview?.openDisputesCount, overview?.resolvedDisputesCount]);

    type ActiveLeagueRow = {
        id: string;
        name: string;
        status: string;
        seasonName: string;
        matchCounts?: { completed: number; scheduled: number; live: number };
    };
    const activeLeagues = useMemo(() => {
        const inProgress = (leaguesResponse?.data ?? []) as { id: string; name: string; status: string; seasonTier?: { season?: { name: string } }; matchCounts?: { completed: number; scheduled: number; live: number } }[];
        const open = (leaguesOpenResponse?.data ?? []) as { id: string; name: string; status: string; seasonTier?: { season?: { name: string } }; matchCounts?: { completed: number; scheduled: number; live: number } }[];
        return [
            ...inProgress.map((l) => ({ id: l.id, name: l.name, status: "IN_PROGRESS" as const, seasonName: l.seasonTier?.season?.name ?? "—", matchCounts: l.matchCounts })),
            ...open.map((l) => ({ id: l.id, name: l.name, status: "REGISTRATION_OPEN" as const, seasonName: l.seasonTier?.season?.name ?? "—", matchCounts: l.matchCounts })),
        ].slice(0, 10) as ActiveLeagueRow[];
    }, [leaguesResponse?.data, leaguesOpenResponse?.data]);

    const revenueTierChartConfig = useMemo(
        () =>
            TIER_ORDER.reduce<Record<string, { label: string; color?: string }>>(
                (acc, tier, i) => {
                    acc[tier] = { label: tier, color: CHART_COLORS[i % CHART_COLORS.length] };
                    return acc;
                },
                {}
            ),
        []
    );

    const leagueStatusChartConfig = useMemo(
        () =>
            LEAGUE_STATUS_ORDER.reduce<Record<string, { label: string; color?: string }>>(
                (acc, status, i) => {
                    acc[status] = {
                        label: LEAGUE_STATUS_LABEL[status] ?? status,
                        color: CHART_COLORS[i % CHART_COLORS.length],
                    };
                    return acc;
                },
                {}
            ),
        []
    );

    const handleExportCsv = () => {
        const rows: string[][] = [
            ["Metric", "Value"],
            ["Total users", String(overview?.totalUsers ?? 0)],
            ["Total leagues", String(overview?.totalLeagues ?? 0)],
            ["Total revenue (cents)", String(overview?.totalRevenueCents ?? 0)],
            ["Total revenue", formatCents(overview?.totalRevenueCents ?? 0)],
            ["Paid registrations", String(overview?.paidRegistrationCount ?? 0)],
            ["Open disputes", String(overview?.openDisputesCount ?? 0)],
            ["Resolved disputes", String(overview?.resolvedDisputesCount ?? 0)],
            ["Seasons count", String(overview?.seasonsCount ?? 0)],
        ];
        if (overview?.leaguesByStatus) {
            rows.push([""], ["Leagues by status", "Count"]);
            LEAGUE_STATUS_ORDER.forEach((s) => {
                const count = overview.leaguesByStatus[s] ?? 0;
                if (count > 0) {
                    rows.push([LEAGUE_STATUS_LABEL[s] ?? s, String(count)]);
                }
            });
        }
        if (breakdown?.byTier && Object.keys(breakdown.byTier).length > 0) {
            rows.push([""], ["Revenue by tier", "Revenue (cents)", "Count"]);
            TIER_ORDER.filter((t) => breakdown.byTier[t]).forEach((tier) => {
                const { revenueCents, count } = breakdown.byTier[tier];
                rows.push([tier, String(revenueCents), String(count)]);
            });
        }
        const seasonLabel = seasonId ? (Array.isArray(seasons) ? seasons.find((s: { id: string }) => s.id === seasonId)?.name : null) ?? "filtered" : "all";
        downloadCsv(`reporting-overview-${seasonLabel.replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    };

    if (!isAdmin) {
        return (
            <RouteGuard requireAuth>
                <div className="p-8">
                    <p className="text-muted-foreground">You do not have permission to view this page.</p>
                </div>
            </RouteGuard>
        );
    }

    return (
        <RouteGuard requireAuth>
            <div className="flex min-h-screen bg-background">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/reporting"
                />
                <main className="flex-1 flex flex-col ml-4">
                    <DashboardHeader
                        title="Reporting"
                        subtitle="Cross-application metrics and insights"
                    />
                    <div className="p-6 space-y-6">
                        {/* Season filter */}
                        <div className="flex flex-wrap gap-4 items-end p-4 rounded-xl border-2 border-sky-500/30 bg-sky-500/10">
                            <div className="space-y-1">
                                <Label htmlFor="reporting-season" className="text-sky-700 dark:text-sky-300 font-medium">
                                    Season
                                </Label>
                                <select
                                    id="reporting-season"
                                    className="flex h-9 w-56 min-w-0 rounded-md border-2 border-sky-500/40 bg-sky-50 dark:bg-sky-950/30 px-3 py-1 text-sm text-sky-900 dark:text-sky-100"
                                    value={seasonId}
                                    onChange={(e) => setSeasonId(e.target.value)}
                                >
                                    <option value="">All seasons</option>
                                    {(Array.isArray(seasons) ? seasons : []).map((s: { id: string; name: string }) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {seasonId && (
                                <p className="text-sm text-sky-700/90 dark:text-sky-300/90">
                                    Showing data for selected season only. Revenue, leagues, and disputes are filtered.
                                </p>
                            )}
                            {!overviewLoading && overview && (
                                <button
                                    type="button"
                                    onClick={handleExportCsv}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-sky-500/40 bg-sky-500/20 text-sky-800 dark:text-sky-200 text-sm font-medium hover:bg-sky-500/30"
                                >
                                    <Download className="size-4" />
                                    Export CSV
                                </button>
                            )}
                        </div>

                        {/* KPI cards */}
                        {overviewLoading ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="size-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                <div className="p-4 rounded-xl border-2 border-violet-500/30 bg-violet-500/10">
                                    <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 mb-1">
                                        <Users className="size-4" />
                                        <span className="text-sm font-medium">Total users</span>
                                    </div>
                                    <p className="text-2xl font-bold text-violet-900 dark:text-violet-100">{overview?.totalUsers ?? 0}</p>
                                </div>
                                <div className="p-4 rounded-xl border-2 border-blue-500/30 bg-blue-500/10">
                                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 mb-1">
                                        <Layers className="size-4" />
                                        <span className="text-sm font-medium">Total leagues</span>
                                    </div>
                                    <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{overview?.totalLeagues ?? 0}</p>
                                </div>
                                <div className="p-4 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/10">
                                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 mb-1">
                                        <DollarSign className="size-4" />
                                        <span className="text-sm font-medium">Total revenue</span>
                                    </div>
                                    <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">{formatCents(overview?.totalRevenueCents ?? 0)}</p>
                                </div>
                                <div className="p-4 rounded-xl border-2 border-teal-500/30 bg-teal-500/10">
                                    <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 mb-1">
                                        <CreditCard className="size-4" />
                                        <span className="text-sm font-medium">Paid registrations</span>
                                    </div>
                                    <p className="text-2xl font-bold text-teal-900 dark:text-teal-100">{overview?.paidRegistrationCount ?? 0}</p>
                                </div>
                                <div className="p-4 rounded-xl border-2 border-amber-500/30 bg-amber-500/10">
                                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 mb-1">
                                        <Scale className="size-4" />
                                        <span className="text-sm font-medium">Open disputes</span>
                                    </div>
                                    <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">{overview?.openDisputesCount ?? 0}</p>
                                </div>
                                <div className="p-4 rounded-xl border-2 border-indigo-500/30 bg-indigo-500/10">
                                    <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 mb-1">
                                        <CalendarRange className="size-4" />
                                        <span className="text-sm font-medium">Seasons</span>
                                    </div>
                                    <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">{overview?.seasonsCount ?? 0}</p>
                                </div>
                            </div>
                        )}

                        {/* Revenue breakdown */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-4 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/5">
                                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                                    <BarChart3 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                    Revenue by tier
                                </h3>
                                {breakdownLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                    </div>
                                ) : revenueByTierData.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-8 text-center">No revenue data</p>
                                ) : (
                                    <ChartContainer config={revenueTierChartConfig} className="h-[280px] w-full">
                                        <BarChart data={revenueByTierData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
                                            <Tooltip content={<ChartTooltipContent formatter={(v) => [`$${Number(v).toFixed(2)}`, "Revenue"]} />} />
                                            <Bar dataKey="revenue" radius={[4, 4, 0, 0]} fill="hsl(var(--chart-1))" />
                                        </BarChart>
                                    </ChartContainer>
                                )}
                            </div>
                            <div className="p-4 rounded-xl border-2 border-violet-500/30 bg-violet-500/5">
                                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-violet-800 dark:text-violet-200">
                                    <PieChartIcon className="size-4 text-violet-600 dark:text-violet-400" />
                                    Revenue share by tier
                                </h3>
                                {breakdownLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                    </div>
                                ) : revenueByTierPieData.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-8 text-center">No revenue data</p>
                                ) : (
                                    <ChartContainer config={revenueTierChartConfig} className="h-[280px] w-full">
                                        <PieChart>
                                            <Tooltip
                                                content={
                                                    <ChartTooltipContent
                                                        formatter={(v) => [formatCents(Number(v)), "Revenue"]}
                                                    />
                                                }
                                            />
                                            <Pie
                                                data={revenueByTierPieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={2}
                                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            >
                                                {revenueByTierPieData.map((_, index) => (
                                                    <Cell key={index} fill={REVENUE_SHARE_TIER_COLORS[index % REVENUE_SHARE_TIER_COLORS.length]} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                )}
                            </div>
                        </div>

                        {/* Leagues by status + Disputes */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-4 rounded-xl border-2 border-rose-500/30 bg-rose-500/5">
                                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-rose-800 dark:text-rose-200">
                                    <Layers className="size-4 text-rose-600 dark:text-rose-400" />
                                    Leagues by status
                                </h3>
                                {overviewLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                    </div>
                                ) : leaguesByStatusData.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-8 text-center">No league data</p>
                                ) : (
                                    <ChartContainer config={leagueStatusChartConfig} className="h-[280px] w-full">
                                        <BarChart data={leaguesByStatusData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }} layout="vertical" marginLeft={80}>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                            <XAxis type="number" tick={{ fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
                                            <Tooltip content={<ChartTooltipContent />} />
                                            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                                                {leaguesByStatusData.map((_, index) => (
                                                    <Cell key={index} fill={LEAGUE_STATUS_CHART_COLORS[index % LEAGUE_STATUS_CHART_COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ChartContainer>
                                )}
                            </div>
                            <div className="p-4 rounded-xl border-2 border-amber-500/30 bg-amber-500/5">
                                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-amber-800 dark:text-amber-200">
                                    <Scale className="size-4 text-amber-600 dark:text-amber-400" />
                                    Disputes
                                </h3>
                                {overviewLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                    </div>
                                ) : disputesPieData.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-8 text-center">No disputes</p>
                                ) : (
                                    <ChartContainer config={{ Open: { label: "Open" }, Resolved: { label: "Resolved" } }} className="h-[280px] w-full">
                                        <PieChart>
                                            <Tooltip content={<ChartTooltipContent />} />
                                            <Pie
                                                data={disputesPieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={2}
                                                label={({ name, value }) => `${name}: ${value}`}
                                            >
                                                {disputesPieData.map((_, index) => (
                                                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                )}
                            </div>
                        </div>

                        {/* Live matches */}
                        <div className="p-4 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/5">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                                    <Radio className="size-4 text-emerald-600 dark:text-emerald-400" />
                                    Live matches
                                </h3>
                            </div>
                            {liveMatchesLoading ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : liveMatches.length === 0 ? (
                                <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80 py-6">No live matches</p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-emerald-500/20 hover:bg-emerald-500/5">
                                            <TableHead className="text-emerald-800 dark:text-emerald-200">League</TableHead>
                                            <TableHead className="text-emerald-800 dark:text-emerald-200">Match</TableHead>
                                            <TableHead className="text-emerald-800 dark:text-emerald-200">Scheduled</TableHead>
                                            <TableHead className="w-10" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {liveMatches.map((m) => (
                                            <TableRow key={m.id} className="border-emerald-500/10 hover:bg-emerald-500/10">
                                                <TableCell className="font-medium text-emerald-900 dark:text-emerald-100">
                                                    <Link href={`/league/${m.leagueId}`} className="hover:underline">
                                                        {m.leagueName}
                                                    </Link>
                                                </TableCell>
                                                <TableCell className="text-emerald-700 dark:text-emerald-300">
                                                    {m.player1Name} vs {m.player2Name}
                                                </TableCell>
                                                <TableCell className="text-emerald-700 dark:text-emerald-300">
                                                    {m.scheduledDate ? new Date(m.scheduledDate).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" }) : "—"}
                                                </TableCell>
                                                <TableCell>
                                                    <Link
                                                        href={`/league/${m.leagueId}`}
                                                        className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 hover:underline inline-flex items-center"
                                                    >
                                                        <ArrowUpRight className="size-4" />
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>

                        {/* Active leagues table */}
                        <div className="p-4 rounded-xl border-2 border-sky-500/30 bg-sky-500/5">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold flex items-center gap-2 text-sky-800 dark:text-sky-200">
                                    <Layers className="size-4 text-sky-600 dark:text-sky-400" />
                                    Active leagues
                                </h3>
                                <Link
                                    href="/admin/leagues"
                                    className="text-sm font-medium text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-100 hover:underline inline-flex items-center gap-1"
                                >
                                    View all
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </div>
                            {!leaguesResponse && !leaguesOpenResponse ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : activeLeagues.length === 0 ? (
                                <p className="text-sm text-sky-700/80 dark:text-sky-300/80 py-6">No active leagues</p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-sky-500/20 hover:bg-sky-500/5">
                                            <TableHead className="text-sky-800 dark:text-sky-200">League</TableHead>
                                            <TableHead className="text-sky-800 dark:text-sky-200">Season</TableHead>
                                            <TableHead className="text-sky-800 dark:text-sky-200">Status</TableHead>
                                            <TableHead className="text-sky-800 dark:text-sky-200">Fixtures (Scheduled / Live / Completed)</TableHead>
                                            <TableHead className="w-10" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {activeLeagues.map((league) => (
                                            <TableRow key={league.id} className="border-sky-500/10 hover:bg-sky-500/10">
                                                <TableCell className="font-medium text-sky-900 dark:text-sky-100">{league.name}</TableCell>
                                                <TableCell className="text-sky-700 dark:text-sky-300">{league.seasonName}</TableCell>
                                                <TableCell className="text-sky-700 dark:text-sky-300">{LEAGUE_STATUS_LABEL[league.status] ?? league.status}</TableCell>
                                                <TableCell className="text-sky-700 dark:text-sky-300 tabular-nums">
                                                    {league.status === "IN_PROGRESS" && league.matchCounts ? (
                                                        `${league.matchCounts.scheduled} / ${league.matchCounts.live} / ${league.matchCounts.completed}`
                                                    ) : (
                                                        "—"
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Link
                                                        href={`/league/${league.id}`}
                                                        className="text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-200 hover:underline inline-flex items-center"
                                                    >
                                                        <ArrowUpRight className="size-4" />
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>

                        {/* Danger zone – SUPER_ADMIN only */}
                        {user?.role === "SUPER_ADMIN" && (
                            <div className="p-4 rounded-xl border-2 border-red-500/30 bg-red-500/5">
                                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-red-800 dark:text-red-200">
                                    <AlertTriangle className="size-4 text-red-600 dark:text-red-400" />
                                    Danger zone
                                </h3>
                                <p className="text-sm text-red-700/80 dark:text-red-300/80 mb-3">
                                    Reset all user wallet balances to zero. This cannot be undone.
                                </p>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setResetWalletsDialogOpen(true)}
                                    disabled={isResettingWallets}
                                >
                                    {isResettingWallets ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin mr-2" />
                                            Resetting…
                                        </>
                                    ) : (
                                        "Reset all wallets"
                                    )}
                                </Button>
                            </div>
                        )}

                        {/* Quick links */}
                        <div className="p-4 rounded-xl border-2 border-violet-500/30 bg-violet-500/5">
                            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-violet-800 dark:text-violet-200">
                                <FileBarChart className="size-4 text-violet-600 dark:text-violet-400" />
                                Quick links
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href="/admin/analytics"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-sm font-medium border border-emerald-500/30"
                                >
                                    Analytics
                                    <ArrowUpRight className="size-4" />
                                </Link>
                                <Link
                                    href="/admin/leagues"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-800 dark:text-blue-200 text-sm font-medium border border-blue-500/30"
                                >
                                    Manage Leagues
                                    <ArrowUpRight className="size-4" />
                                </Link>
                                <Link
                                    href="/admin/users"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 text-violet-800 dark:text-violet-200 text-sm font-medium border border-violet-500/30"
                                >
                                    Manage Users
                                    <ArrowUpRight className="size-4" />
                                </Link>
                                <Link
                                    href="/admin/disputes"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 text-sm font-medium border border-amber-500/30"
                                >
                                    Disputes
                                    <ArrowUpRight className="size-4" />
                                </Link>
                                <Link
                                    href="/admin/seasons"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-800 dark:text-sky-200 text-sm font-medium border border-sky-500/30"
                                >
                                    Seasons
                                    <ArrowUpRight className="size-4" />
                                </Link>
                                <Link
                                    href="/admin/promotion-relegation"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-800 dark:text-indigo-200 text-sm font-medium border border-indigo-500/30"
                                >
                                    Promotion & Relegation
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    <Dialog open={resetWalletsDialogOpen} onOpenChange={setResetWalletsDialogOpen}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>Reset all wallets</DialogTitle>
                                <DialogDescription>
                                    This will set every user&apos;s wallet balance to zero. Transactions are not deleted. This action cannot be undone.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setResetWalletsDialogOpen(false)}
                                    disabled={isResettingWallets}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={async () => {
                                        try {
                                            const result = await resetWallets().unwrap();
                                            setResetWalletsDialogOpen(false);
                                            toast.success(`${result.updatedCount} wallet(s) reset`);
                                        } catch (e: unknown) {
                                            const message = e && typeof e === "object" && "data" in e && e.data && typeof (e.data as { message?: string }).message === "string"
                                                ? (e.data as { message: string }).message
                                                : "Failed to reset wallets";
                                            toast.error(message);
                                        }
                                    }}
                                    disabled={isResettingWallets}
                                >
                                    {isResettingWallets ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin mr-2" />
                                            Resetting…
                                        </>
                                    ) : (
                                        "Reset all wallets"
                                    )}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </main>
            </div>
        </RouteGuard>
    );
}
