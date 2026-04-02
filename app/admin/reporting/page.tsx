"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
    Loader2, Users, Layers, DollarSign, CreditCard, Scale, CalendarRange,
    PieChart as PieChartIcon, BarChart3, ArrowUpRight, FileBarChart, Download, Radio, RotateCcw, Receipt,
} from "lucide-react";
import { toast } from "sonner";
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
} from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetLeaguesQuery, useGetRegistrationsDueRefundQuery, useRefundWithdrawnRegistrationMutation, type RegistrationDueRefundItem } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetLiveMatchesQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { useGetDivisionsAdminQuery } from "@/lib/redux/features/divisions/divisionsApiSlice";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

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

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const overviewArg = seasonId ? { seasonId } : undefined;
    const breakdownArg = seasonId ? { seasonId } : undefined;

    const { data: overview, isLoading: overviewLoading } = useGetReportingOverviewQuery(overviewArg, {
        skip: !isAdmin,
    });
    const { data: breakdown, isLoading: breakdownLoading } = useGetAnalyticsBreakdownQuery(breakdownArg ?? {}, {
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

    const DUE_REFUND_PAGE_SIZE = 20;
    const [dueRefundPageRaw, setDueRefundPage] = useState(1);
    const [refundSearchInput, setRefundSearchInput] = useState("");
    const [refundSearch, setRefundSearch] = useState("");
    const [refundTier, setRefundTier] = useState("ALL");
    const [refundDivisionId, setRefundDivisionId] = useState("ALL");
    const { data: divisions = [] } = useGetDivisionsAdminQuery({ activeOnly: true }, { skip: !isAdmin });
    const refundSearchTimer = useRef<ReturnType<typeof setTimeout>>(null);
    useEffect(() => {
        if (refundSearchTimer.current) clearTimeout(refundSearchTimer.current);
        refundSearchTimer.current = setTimeout(() => {
            setRefundSearch(refundSearchInput);
            setDueRefundPage(1);
        }, 400);
        return () => { if (refundSearchTimer.current) clearTimeout(refundSearchTimer.current); };
    }, [refundSearchInput]);
    const activeTier = refundTier !== "ALL" ? refundTier : undefined;
    const activeDivision = refundDivisionId !== "ALL" ? refundDivisionId : undefined;
    const hasRefundFilters = !!(refundSearch || activeTier || activeDivision);

    const { data: dueRefundPaged, isLoading: dueRefundLoading } = useGetRegistrationsDueRefundQuery(
        {
            page: dueRefundPageRaw,
            limit: DUE_REFUND_PAGE_SIZE,
            search: refundSearch || undefined,
            tier: activeTier,
            divisionId: activeDivision,
        },
        { skip: !isAdmin },
    );
    const dueRefundTotalPages = dueRefundPaged?.totalPages ?? 0;
    const dueRefundPage = dueRefundTotalPages > 0
        ? Math.min(dueRefundPageRaw, dueRefundTotalPages)
        : dueRefundPageRaw;
    const dueRefundList = dueRefundPaged?.items ?? [];
    const dueRefundTotal = dueRefundPaged?.total ?? 0;

    const [refundRegistration, { isLoading: isRefunding }] = useRefundWithdrawnRegistrationMutation();
    const [confirmRefundReg, setConfirmRefundReg] = useState<RegistrationDueRefundItem | null>(null);

    const handleRefund = async (registrationId: string) => {
        try {
            await refundRegistration(registrationId).unwrap();
            toast.success("Refund issued; user wallet credited.");
            setConfirmRefundReg(null);
        } catch (err: unknown) {
            const msg = err && typeof err === "object" && "data" in err && err.data && typeof (err.data as { message?: string }).message === "string"
                ? (err.data as { message: string }).message
                : "Failed to issue refund";
            toast.error(msg);
        }
    };

    const handleExportCsv = () => {
        const rows: string[][] = [
            ["Metric", "Value"],
            ["Total users", String(overview?.totalUsers ?? 0)],
            ["Total leagues", String(overview?.totalLeagues ?? 0)],
            ["Total revenue (cents)", String(overview?.totalRevenueCents ?? 0)],
            ["Total revenue", formatCents(overview?.totalRevenueCents ?? 0)],
            ["League registration revenue (cents)", String(overview?.registrationRevenueCents ?? 0)],
            ["League registration revenue", formatCents(overview?.registrationRevenueCents ?? 0)],
            ["Promotional card revenue (cents)", String(overview?.promotionalCardRevenueCents ?? 0)],
            ["Promotional card revenue", formatCents(overview?.promotionalCardRevenueCents ?? 0)],
            ["Total refunded (cents)", String(overview?.totalRefundedCents ?? 0)],
            ["Total refunded", formatCents(overview?.totalRefundedCents ?? 0)],
            ["Net revenue (cents)", String(overview?.netRevenueCents ?? 0)],
            ["Net revenue", formatCents(overview?.netRevenueCents ?? 0)],
            ["Paid registrations", String(overview?.paidRegistrationCount ?? 0)],
            ["Paid promotional card orders", String(overview?.paidPromotionalCardOrderCount ?? 0)],
            ["Open disputes", String(overview?.openDisputesCount ?? 0)],
            ["Resolved disputes", String(overview?.resolvedDisputesCount ?? 0)],
            ["Seasons count", String(overview?.seasonsCount ?? 0)],
        ];
        if (overview?.revenueBySource) {
            rows.push([""], ["Revenue by source", "Revenue (cents)"]);
            Object.entries(overview.revenueBySource).forEach(([source, revenue]) => {
                rows.push([source, String(revenue)]);
            });
        }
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

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_FINANCIALS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/20 text-foreground selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/reporting"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        title="Reporting"
                        subtitle="Cross-application metrics and insights"
                    />
                    <div className="p-6 md:p-8 space-y-8 flex-1">
                        {/* Season filter */}
                        <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl shadow-lg relative overflow-hidden">
                            <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />

                            <div className="flex items-center gap-4 relative z-10 w-full md:w-auto flex-wrap">
                                <div className="flex items-center gap-4">
                                    <div className="size-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner border border-primary/20">
                                        <CalendarRange className="size-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="reporting-season" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest pl-1">
                                            Filter by Season
                                        </Label>
                                        <select
                                            id="reporting-season"
                                            className="flex h-10 w-[220px] min-w-0 rounded-xl border border-border/60 bg-background focus:ring-2 focus:ring-primary/50 focus:border-primary px-4 py-2 text-sm font-semibold transition-all shadow-sm"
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
                                </div>
                                {seasonId && (
                                    <div className="flex items-center gap-2 bg-accent/50 px-3 py-1.5 rounded-xl border border-border/50 shadow-sm mt-3 md:mt-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                                        <p className="text-xs font-bold text-foreground">
                                            Showing filtered data
                                        </p>
                                    </div>
                                )}
                            </div>

                            {!overviewLoading && overview && (
                                <button
                                    type="button"
                                    onClick={handleExportCsv}
                                    className="relative z-10 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-lg transition-all group mt-2 md:mt-0"
                                >
                                    <Download className="size-4 group-hover:-translate-y-0.5 transition-transform" />
                                    Export CSV Data
                                </button>
                            )}
                        </div>

                        {/* KPI cards */}
                        {overviewLoading ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-primary" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {[
                                    { icon: Users, label: "Total users", value: overview?.totalUsers ?? 0, theme: "text-violet-500", glow: "bg-violet-500/10", border: "hover:border-violet-500/50" },
                                    { icon: Layers, label: "Total leagues", value: overview?.totalLeagues ?? 0, theme: "text-blue-500", glow: "bg-blue-500/10", border: "hover:border-blue-500/50" },
                                    { icon: DollarSign, label: "Total revenue", value: formatCents(overview?.totalRevenueCents ?? 0), theme: "text-emerald-500", glow: "bg-emerald-500/10", border: "hover:border-emerald-500/50" },
                                    { icon: CreditCard, label: "Promo sales", value: formatCents(overview?.promotionalCardRevenueCents ?? 0), theme: "text-cyan-500", glow: "bg-cyan-500/10", border: "hover:border-cyan-500/50" },
                                    { icon: RotateCcw, label: "Total refunded", value: formatCents(overview?.totalRefundedCents ?? 0), theme: "text-amber-500", glow: "bg-amber-500/10", border: "hover:border-amber-500/50" },
                                    { icon: Receipt, label: "Net revenue", value: formatCents(overview?.netRevenueCents ?? 0), theme: "text-teal-500", glow: "bg-teal-500/10", border: "hover:border-teal-500/50" },
                                    { icon: CreditCard, label: "Paid regs", value: overview?.paidRegistrationCount ?? 0, theme: "text-cyan-500", glow: "bg-cyan-500/10", border: "hover:border-cyan-500/50" },
                                    { icon: Scale, label: "Open disputes", value: overview?.openDisputesCount ?? 0, theme: "text-rose-500", glow: "bg-rose-500/10", border: "hover:border-rose-500/50" },
                                    { icon: CalendarRange, label: "Seasons", value: overview?.seasonsCount ?? 0, theme: "text-indigo-500", glow: "bg-indigo-500/10", border: "hover:border-indigo-500/50" },
                                ].map((stat, i) => (
                                    <div key={i} className={`p-5 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-md relative overflow-hidden group transition-all hover:-translate-y-1 hover:shadow-lg ${stat.border}`}>
                                        <div className={`absolute -top-4 -right-4 w-20 h-20 ${stat.glow} blur-2xl rounded-full group-hover:scale-150 transition-transform duration-500`} />
                                        <div className="relative z-10 flex flex-col h-full justify-between">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="size-10 rounded-2xl bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center shadow-sm">
                                                    <stat.icon className={`size-5 ${stat.theme}`} />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-3xl font-bold font-heading mb-1">{stat.value}</p>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Revenue breakdown */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-emerald-500/10 transition-colors" />
                                <div className="relative z-10 flex items-center justify-between mb-6">
                                    <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                        <BarChart3 className="size-4 text-emerald-500" />
                                        Revenue by tier
                                    </h3>
                                </div>
                                {breakdownLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-emerald-500" />
                                    </div>
                                ) : revenueByTierData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                        <DollarSign className="size-8 text-muted-foreground/50 mb-2" />
                                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No revenue data</p>
                                    </div>
                                ) : (
                                    <ChartContainer config={revenueTierChartConfig} className="h-[280px] w-full">
                                        <BarChart data={revenueByTierData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                                            <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v: number) => `$${v}`} tickLine={false} axisLine={false} />
                                            <Tooltip content={<ChartTooltipContent formatter={(v: number) => [`$${Number(v).toFixed(2)}`, "Revenue"]} />} cursor={{ fill: "hsl(var(--muted)/0.4)" }} />
                                            <Bar dataKey="revenue" radius={[6, 6, 0, 0]} fill="hsl(var(--primary))" />
                                        </BarChart>
                                    </ChartContainer>
                                )}
                            </div>
                            <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-violet-500/10 transition-colors" />
                                <div className="relative z-10 flex items-center justify-between mb-6">
                                    <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                        <PieChartIcon className="size-4 text-violet-500" />
                                        Revenue share by tier
                                    </h3>
                                </div>
                                {breakdownLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-violet-500" />
                                    </div>
                                ) : revenueByTierPieData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                        <PieChartIcon className="size-8 text-muted-foreground/50 mb-2" />
                                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No revenue data</p>
                                    </div>
                                ) : (
                                    <ChartContainer config={revenueTierChartConfig} className="h-[280px] w-full">
                                        <PieChart>
                                            <Tooltip
                                                content={
                                                    <ChartTooltipContent
                                                        formatter={(v: number | string) => [formatCents(Number(v)), "Revenue"]}
                                                    />
                                                }
                                            />
                                            <Pie
                                                data={revenueByTierPieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={70}
                                                outerRadius={100}
                                                paddingAngle={4}
                                                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                                labelLine={false}
                                                stroke="hsl(var(--background))"
                                                strokeWidth={2}
                                            >
                                                {revenueByTierPieData.map((_, index) => (
                                                    <Cell key={index} className="transition-all hover:opacity-80 drop-shadow-sm" fill={REVENUE_SHARE_TIER_COLORS[index % REVENUE_SHARE_TIER_COLORS.length]} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm">
                                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80 mb-4">
                                    <DollarSign className="size-4 text-emerald-500" />
                                    Revenue by Source
                                </h3>
                                <div className="space-y-3">
                                    {[
                                        { label: "League Registrations", value: overview?.registrationRevenueCents ?? 0, count: overview?.paidRegistrationCount ?? 0 },
                                        { label: "Promotional Card Store", value: overview?.promotionalCardRevenueCents ?? 0, count: overview?.paidPromotionalCardOrderCount ?? 0 },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center justify-between">
                                            <div>
                                                <div className="text-sm font-medium">{item.label}</div>
                                                <div className="text-xs text-muted-foreground">{item.count} successful payments</div>
                                            </div>
                                            <div className="text-sm font-bold">{formatCents(item.value)}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Leagues by status + Disputes */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-rose-500/10 transition-colors" />
                                <div className="relative z-10 flex items-center justify-between mb-6">
                                    <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                        <Layers className="size-4 text-rose-500" />
                                        Leagues by status
                                    </h3>
                                </div>
                                {overviewLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-rose-500" />
                                    </div>
                                ) : leaguesByStatusData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                        <Layers className="size-8 text-muted-foreground/50 mb-2" />
                                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No league data</p>
                                    </div>
                                ) : (
                                    <ChartContainer config={leagueStatusChartConfig} className="h-[280px] w-full">
                                        <BarChart data={leaguesByStatusData} margin={{ top: 8, right: 8, left: 80, bottom: 8 }} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" horizontal={false} />
                                            <XAxis type="number" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                                            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} width={90} tickLine={false} axisLine={false} />
                                            <Tooltip content={<ChartTooltipContent />} cursor={{ fill: "hsl(var(--muted)/0.4)" }} />
                                            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                                                {leaguesByStatusData.map((_, index) => (
                                                    <Cell key={index} fill={LEAGUE_STATUS_CHART_COLORS[index % LEAGUE_STATUS_CHART_COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ChartContainer>
                                )}
                            </div>
                            <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/10 transition-colors" />
                                <div className="relative z-10 flex items-center justify-between mb-6">
                                    <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                        <Scale className="size-4 text-amber-500" />
                                        Disputes
                                    </h3>
                                </div>
                                {overviewLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-amber-500" />
                                    </div>
                                ) : disputesPieData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                        <Scale className="size-8 text-muted-foreground/50 mb-2" />
                                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No disputes</p>
                                    </div>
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
                                                innerRadius={70}
                                                outerRadius={100}
                                                paddingAngle={4}
                                                label={({ name, value }) => `${name}: ${value}`}
                                                labelLine={false}
                                                stroke="hsl(var(--background))"
                                                strokeWidth={2}
                                            >
                                                {disputesPieData.map((_, index) => (
                                                    <Cell key={index} className="transition-all hover:opacity-80 drop-shadow-sm" fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                )}
                            </div>
                        </div>

                        {/* Live matches */}
                        <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-emerald-500/10 transition-colors" />
                            <div className="relative z-10 flex items-center justify-between mb-6">
                                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                    <div className="relative flex size-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full size-3 bg-emerald-500"></span>
                                    </div>
                                    Live matches
                                </h3>
                            </div>
                            {liveMatchesLoading ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="size-8 animate-spin text-emerald-500" />
                                </div>
                            ) : liveMatches.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                    <Radio className="size-8 text-muted-foreground/50 mb-2" />
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No live matches</p>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-border/50 overflow-hidden bg-background/50">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="border-border/50 hover:bg-transparent">
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">League</TableHead>
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Match</TableHead>
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Scheduled</TableHead>
                                                <TableHead className="w-10" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {liveMatches.map((m) => (
                                                <TableRow key={m.id} className="border-border/20 hover:bg-muted/30 transition-colors">
                                                    <TableCell className="font-bold text-foreground">
                                                        <Link href={`/league/${m.leagueId}`} className="hover:text-primary transition-colors">
                                                            {m.leagueName}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="text-foreground/80 font-medium">
                                                        {m.player1Name} <span className="text-muted-foreground italic mx-1">vs</span> {m.player2Name}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground text-sm font-medium">
                                                        {m.scheduledDate ? new Date(m.scheduledDate).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" }) : "—"}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={`/league/${m.leagueId}`}
                                                            className="size-8 rounded-lg bg-card border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
                                                        >
                                                            <ArrowUpRight className="size-4" />
                                                        </Link>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </div>

                        {/* Registrations due refund */}
                        <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/10 transition-colors" />
                            <div className="relative z-10 flex items-center justify-between mb-6">
                                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                    <RotateCcw className="size-4 text-amber-500" />
                                    Registrations due refund
                                </h3>
                            </div>
                            <div className="relative z-10 flex flex-wrap items-center gap-3 mb-4">
                                <Input
                                    placeholder="Search name or email…"
                                    value={refundSearchInput}
                                    onChange={(e) => setRefundSearchInput(e.target.value)}
                                    className="h-9 w-52 text-sm bg-background/60"
                                />
                                <Select value={refundTier} onValueChange={(v) => { setRefundTier(v); setDueRefundPage(1); }}>
                                    <SelectTrigger className="h-9 w-40 text-sm bg-background/60">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All tiers</SelectItem>
                                        <SelectItem value="ELITE">Elite</SelectItem>
                                        <SelectItem value="ADVANCED">Advanced</SelectItem>
                                        <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                                        <SelectItem value="BEGINNER">Beginner</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={refundDivisionId} onValueChange={(v) => { setRefundDivisionId(v); setDueRefundPage(1); }}>
                                    <SelectTrigger className="h-9 w-44 text-sm bg-background/60">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All divisions</SelectItem>
                                        {divisions.map((d) => (
                                            <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {hasRefundFilters && (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-9 text-xs text-muted-foreground"
                                        onClick={() => { setRefundSearchInput(""); setRefundSearch(""); setRefundTier("ALL"); setRefundDivisionId("ALL"); setDueRefundPage(1); }}
                                    >
                                        Clear filters
                                    </Button>
                                )}
                            </div>
                            {dueRefundLoading ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="size-8 animate-spin text-amber-500" />
                                </div>
                            ) : dueRefundTotal === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                    <RotateCcw className="size-8 text-muted-foreground/50 mb-2" />
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                        {hasRefundFilters ? "No results match your filters" : "No registrations due refund"}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="rounded-2xl border border-border/50 overflow-hidden bg-background/50">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-border/50 hover:bg-transparent">
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">User</TableHead>
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">League</TableHead>
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Tier</TableHead>
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Reason</TableHead>
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12 text-right">Amount</TableHead>
                                                    <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12 text-right w-28">Action</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {dueRefundList.map((reg) => (
                                                    <TableRow key={reg.id} className="border-border/20 hover:bg-muted/30 transition-colors">
                                                        <TableCell className="font-medium text-foreground">
                                                            {reg.user?.profile?.displayName?.trim() || reg.user?.email || reg.userId.slice(0, 8) + "…"}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Link href={`/league/${reg.league.id}`} className="text-primary hover:underline font-medium">
                                                                {reg.league.name}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell className="text-muted-foreground capitalize">
                                                            {reg.league.tiers?.[0]?.toLowerCase() ?? "—"}
                                                        </TableCell>
                                                        <TableCell className="text-muted-foreground">
                                                            {reg.status === "WITHDRAWN" ? "Withdrawn" : "League cancelled"}
                                                        </TableCell>
                                                        <TableCell className="text-right font-medium tabular-nums">
                                                            {formatCents(reg.payment?.amountCents ?? 0)}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
                                                                onClick={() => setConfirmRefundReg(reg)}
                                                                disabled={isRefunding}
                                                            >
                                                                {isRefunding ? <Loader2 className="size-4 animate-spin" /> : "Refund"}
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-1">
                                        <p className="text-xs font-medium text-muted-foreground tabular-nums">
                                            Showing{" "}
                                            <span className="text-foreground font-semibold">
                                                {(dueRefundPage - 1) * DUE_REFUND_PAGE_SIZE + 1}
                                            </span>
                                            –
                                            <span className="text-foreground font-semibold">
                                                {Math.min(dueRefundPage * DUE_REFUND_PAGE_SIZE, dueRefundTotal)}
                                            </span>{" "}
                                            of <span className="text-foreground font-semibold">{dueRefundTotal}</span>
                                        </p>
                                        {dueRefundTotalPages > 1 && (
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8"
                                                    disabled={dueRefundPage <= 1 || dueRefundLoading}
                                                    onClick={() => setDueRefundPage((p) => Math.max(1, p - 1))}
                                                >
                                                    Previous
                                                </Button>
                                                <span className="text-xs font-bold text-muted-foreground tabular-nums min-w-[5rem] text-center">
                                                    Page {dueRefundPage} / {dueRefundTotalPages}
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8"
                                                    disabled={dueRefundPage >= dueRefundTotalPages || dueRefundLoading}
                                                    onClick={() => setDueRefundPage((p) => p + 1)}
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Dialog open={!!confirmRefundReg} onOpenChange={(open) => !open && setConfirmRefundReg(null)}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Issue refund?</DialogTitle>
                                    <DialogDescription>
                                        {confirmRefundReg && (
                                            <>
                                                This will credit{" "}
                                                <span className="font-semibold text-foreground">
                                                    {confirmRefundReg.user?.profile?.displayName?.trim() || confirmRefundReg.user?.email || confirmRefundReg.userId.slice(0, 8) + "…"}
                                                </span>{" "}
                                                with {formatCents(confirmRefundReg.payment?.amountCents ?? 0)} for league &quot;{confirmRefundReg.league.name}&quot;. The user&apos;s wallet will be credited and the payment marked as refunded.
                                            </>
                                        )}
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter className="gap-2 sm:gap-0">
                                    <Button
                                        variant="outline"
                                        onClick={() => setConfirmRefundReg(null)}
                                        disabled={isRefunding}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        className="bg-amber-600 hover:bg-amber-700 text-white"
                                        onClick={() => confirmRefundReg && handleRefund(confirmRefundReg.id)}
                                        disabled={isRefunding}
                                    >
                                        {isRefunding ? <Loader2 className="size-4 animate-spin" /> : "Issue refund"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Active leagues table */}
                        <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                            <div className="absolute top-0 left-0 w-80 h-80 bg-primary/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors" />
                            <div className="relative z-10 flex items-center justify-between mb-6">
                                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2 text-foreground/80">
                                    <Layers className="size-4 text-primary" />
                                    Active leagues
                                </h3>
                                <Link
                                    href="/admin/leagues"
                                    className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors uppercase tracking-wider inline-flex items-center gap-1"
                                >
                                    View all
                                    <ArrowUpRight className="size-3" />
                                </Link>
                            </div>
                            {!leaguesResponse && !leaguesOpenResponse ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="size-8 animate-spin text-primary" />
                                </div>
                            ) : activeLeagues.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 bg-background/50 rounded-2xl border border-border/50 border-dashed">
                                    <Layers className="size-8 text-muted-foreground/50 mb-2" />
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">No active leagues</p>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-border/50 overflow-hidden bg-background/50">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="border-border/50 hover:bg-transparent">
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">League</TableHead>
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Season</TableHead>
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Status</TableHead>
                                                <TableHead className="text-xs uppercase tracking-wider font-bold text-muted-foreground h-12">Fixtures (Sch / Live / Comp)</TableHead>
                                                <TableHead className="w-10" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {activeLeagues.map((league) => (
                                                <TableRow key={league.id} className="border-border/20 hover:bg-muted/30 transition-colors">
                                                    <TableCell className="font-bold text-foreground">{league.name}</TableCell>
                                                    <TableCell className="text-muted-foreground font-medium">{league.seasonName}</TableCell>
                                                    <TableCell>
                                                        <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${league.status === 'IN_PROGRESS' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-primary/10 text-primary'}`}>
                                                            {LEAGUE_STATUS_LABEL[league.status] ?? league.status}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground font-medium tabular-nums">
                                                        {league.status === "IN_PROGRESS" && league.matchCounts ? (
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-foreground">{league.matchCounts.scheduled}</span>
                                                                <span className="text-muted-foreground/50">/</span>
                                                                <span className="text-emerald-500">{league.matchCounts.live}</span>
                                                                <span className="text-muted-foreground/50">/</span>
                                                                <span className="text-foreground">{league.matchCounts.completed}</span>
                                                            </div>
                                                        ) : (
                                                            "—"
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={`/league/${league.id}`}
                                                            className="size-8 rounded-lg bg-card border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
                                                        >
                                                            <ArrowUpRight className="size-4" />
                                                        </Link>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </div>

                        {/* Quick links */}
                        <div className="p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-md shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-violet-500/10 transition-colors" />
                            <h3 className="relative z-10 text-sm font-bold tracking-widest uppercase mb-6 flex items-center gap-2 text-foreground/80">
                                <FileBarChart className="size-4 text-violet-500" />
                                Quick links
                            </h3>
                            <div className="relative z-10 flex flex-wrap gap-4">
                                {[
                                    { href: "/admin/analytics", label: "Analytics", style: "border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10" },
                                    { href: "/admin/leagues", label: "Manage Leagues", style: "border-blue-500/30 text-blue-500 hover:bg-blue-500/10" },
                                    { href: "/admin/users", label: "Manage Users", style: "border-violet-500/30 text-violet-500 hover:bg-violet-500/10" },
                                    { href: "/admin/disputes", label: "Disputes", style: "border-amber-500/30 text-amber-500 hover:bg-amber-500/10" },
                                    { href: "/admin/seasons", label: "Seasons", style: "border-sky-500/30 text-sky-500 hover:bg-sky-500/10" },
                                    { href: "/admin/promotion-relegation", label: "Promotion & Reg", style: "border-indigo-500/30 text-indigo-500 hover:bg-indigo-500/10" },
                                ].map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.href}
                                        className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-background border shadow-sm text-sm font-bold tracking-wide transition-all hover:-translate-y-0.5 ${link.style}`}
                                    >
                                        {link.label}
                                        <ArrowUpRight className="size-4 opacity-70" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
