"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Loader2, DollarSign, X, ChevronLeft, ChevronRight, Download, RefreshCw, BarChart3, Filter, CalendarRange, Users, CreditCard, Wallet } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAnalyticsOverviewQuery,
    useGetAnalyticsPaymentsQuery,
    useGetAnalyticsBreakdownQuery,
} from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { getLeaguePath } from "@/types/league";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const TIER_OPTIONS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;
const TYPE_OPTIONS = ["PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"] as const;
const METHOD_OPTIONS = ["CARD", "WALLET"] as const;

function formatCents(cents: number): string {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function normalize(s: string | null | undefined): string {
    return (s ?? "").toString().trim().toUpperCase();
}

function escapeCsvCell(v: string | number): string {
    const s = String(v);
    if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function downloadCsv(filename: string, rows: string[][]) {
    const lines = rows.map((r) => r.map(escapeCsvCell).join(","));
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

type LeagueWithTierType = {
    id: string;
    name: string;
    seasonTier?: { tier: string } | null;
    tiers?: string[] | null;
    tierType?: string | null;
    division?: { name?: string | null } | null;
};

export default function AdminAnalyticsPage() {
    const { data: user } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [seasonId, setSeasonId] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [filterTier, setFilterTier] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterMethod, setFilterMethod] = useState("");
    const [leagueId, setLeagueId] = useState("");
    const [paymentsPage, setPaymentsPage] = useState(0);

    const PAYMENTS_PAGE_SIZE = 20;
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const filterParams = useMemo(
        () => ({
            seasonId: seasonId || undefined,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            leagueId: leagueId || undefined,
            tier: filterTier || undefined,
            type: filterType || undefined,
            paymentMethod: filterMethod || undefined,
        }),
        [seasonId, dateFrom, dateTo, leagueId, filterTier, filterType, filterMethod]
    );
    const paymentsQueryArg = useMemo(
        () => ({
            ...filterParams,
            limit: PAYMENTS_PAGE_SIZE,
            offset: paymentsPage * PAYMENTS_PAGE_SIZE,
        }),
        [filterParams, paymentsPage]
    );
    const overviewArg = useMemo(() => (seasonId ? { seasonId } : undefined), [seasonId]);
    const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useGetAnalyticsOverviewQuery(overviewArg, {
        skip: !isAdmin,
    });
    const { data: paymentsData, isLoading: paymentsLoading, refetch: refetchPayments, isFetching: isPaymentsFetching } = useGetAnalyticsPaymentsQuery(paymentsQueryArg, {
        skip: !isAdmin,
        refetchOnMountOrArgChange: true,
    });
    const { data: breakdownData, isLoading: breakdownLoading, refetch: refetchBreakdown } = useGetAnalyticsBreakdownQuery(filterParams, {
        skip: !isAdmin,
        refetchOnMountOrArgChange: true,
    });
    const { data: leaguesResponse } = useGetLeaguesQuery({ limit: 500, allSeasons: true }, { skip: user?.role !== "ADMIN" && user?.role !== "SUPER_ADMIN" });
    const { data: seasonsResponse } = useGetSeasonsQuery(undefined, { skip: user?.role !== "ADMIN" && user?.role !== "SUPER_ADMIN" });

    const leagues = (leaguesResponse?.data ?? []) as LeagueWithTierType[];
    const seasons = seasonsResponse ?? [];

    const filteredLeagues = useMemo(() => {
        return leagues.filter((l) => {
            const tierRaw = l.seasonTier?.tier ?? (Array.isArray(l.tiers) && l.tiers?.length ? l.tiers[0] : null) ?? null;
            const typeRaw = l.tierType ?? l.division?.name ?? null;
            const tierNorm = normalize(tierRaw);
            const typeNorm = normalize(typeRaw);
            const filterTierNorm = normalize(filterTier);
            const filterTypeNorm = normalize(filterType);
            const matchTier = !filterTierNorm || tierNorm === filterTierNorm;
            const matchType = !filterTypeNorm || typeNorm === filterTypeNorm;
            return matchTier && matchType;
        });
    }, [leagues, filterTier, filterType]);

    const leaguesByTier = useMemo(() => {
        const map: Record<string, { id: string; name: string }[]> = {};
        const tierOrder = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"];
        for (const l of filteredLeagues) {
            const tierRaw = l.seasonTier?.tier ?? (Array.isArray(l.tiers) && l.tiers?.length ? l.tiers[0] : null) ?? null;
            const tierLabel = tierRaw ? normalize(tierRaw) : "OTHER";
            const key = tierOrder.includes(tierLabel) ? tierLabel : "OTHER";
            if (!map[key]) {
                map[key] = [];
            }
            map[key].push({ id: l.id, name: l.name });
        }
        return map;
    }, [filteredLeagues]);

    const handleRefresh = () => {
        refetchOverview();
        refetchPayments();
        refetchBreakdown();
    };

    const clearFilters = () => {
        setSeasonId("");
        setDateFrom("");
        setDateTo("");
        setFilterTier("");
        setFilterType("");
        setFilterMethod("");
        setLeagueId("");
        setPaymentsPage(0);
    };

    const hasActiveFilters = seasonId || dateFrom || dateTo || filterTier || filterType || filterMethod || leagueId;

    const paymentsTotal = paymentsData?.total ?? 0;
    const paymentsTotalPages = Math.ceil(paymentsTotal / PAYMENTS_PAGE_SIZE) || 1;
    const paymentsStart = paymentsTotal === 0 ? 0 : paymentsPage * PAYMENTS_PAGE_SIZE + 1;
    const paymentsEnd = Math.min((paymentsPage + 1) * PAYMENTS_PAGE_SIZE, paymentsTotal);

    useEffect(() => {
        setPaymentsPage(0);
    }, [seasonId, dateFrom, dateTo, leagueId, filterTier, filterType, filterMethod]);

    const handleExportPaymentsCsv = () => {
        const items = paymentsData?.items ?? [];
        const rows: string[][] = [
            ["Date", "User", "League", "Season", "Tier", "Type", "Method", "Amount", "Status"],
            ...items.map((p) => [
                format(new Date(p.createdAt), "yyyy-MM-dd HH:mm"),
                p.leagueRegistration?.user?.profile?.displayName ?? p.leagueRegistration?.user?.id ?? "",
                p.leagueRegistration?.league?.name ?? "",
                p.leagueRegistration?.league?.season?.name ?? "",
                p.tier ?? "",
                p.tierType ?? "Other",
                p.paymentMethod === "CARD" ? "Card" : p.paymentMethod === "WALLET" ? "Wallet" : "",
                formatCents(p.amountCents),
                p.status,
            ]),
        ];
        downloadCsv(`analytics-payments-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    };

    const isNewUser = !user?.profile?.displayName;

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_ANALYTICS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/analytics"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={false}
                        isNewUser={isNewUser}
                    />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <BarChart3 className="size-6" />
                                    </div>
                                    Analytics & Payments
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Monitor revenue, registrations, and payment history across seasons and leagues.
                                </p>
                            </div>
                            <Button
                                onClick={handleRefresh}
                                variant="outline"
                                className="h-12 px-4 rounded-xl gap-2"
                            >
                                <RefreshCw className={cn("size-4", (isPaymentsFetching || overviewLoading || breakdownLoading) ? "animate-spin" : "")} />
                                Refresh
                            </Button>
                        </div>

                        {/* Overview Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Revenue</CardTitle>
                                    <DollarSign className="h-4 w-4 text-emerald-500" />
                                </CardHeader>
                                <CardContent>
                                    {overviewLoading ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                    ) : (
                                        <div className="text-2xl font-black font-heading text-emerald-600 dark:text-emerald-400">
                                            {formatCents(overview?.totalRevenueCents ?? 0)}
                                        </div>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">Lifetime revenue</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Promo Store Revenue</CardTitle>
                                    <CreditCard className="h-4 w-4 text-cyan-500" />
                                </CardHeader>
                                <CardContent>
                                    {overviewLoading ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                    ) : (
                                        <div className="text-2xl font-black font-heading text-cyan-600 dark:text-cyan-400">
                                            {formatCents(overview?.promotionalCardRevenueCents ?? 0)}
                                        </div>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">{overview?.totalPromotionalCardOrderCount ?? 0} successful orders</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                        {seasonId ? "Season Revenue" : "Season Revenue"}
                                    </CardTitle>
                                    <CalendarRange className="h-4 w-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    {overviewLoading ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                    ) : (
                                        <div className="text-2xl font-black font-heading text-primary">
                                            {seasonId ? formatCents(overview?.revenueThisSeasonCents ?? 0) : "—"}
                                        </div>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {seasonId ? "For selected season" : "Select a season to view"}
                                    </p>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Registrations</CardTitle>
                                    <Users className="h-4 w-4 text-sky-500" />
                                </CardHeader>
                                <CardContent>
                                    {overviewLoading ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                    ) : (
                                        <div className="text-2xl font-black font-heading text-sky-600 dark:text-sky-400">
                                            {overview?.totalRegistrationCount ?? 0}
                                        </div>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">Total signups</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Filters & Breakdown */}
                        <div className="space-y-6">
                            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                                <div className="p-4 border-b border-border/50 flex flex-col md:flex-row gap-4 items-start md:items-center bg-muted/20">
                                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                        <Filter className="size-4" />
                                        Filters
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 flex-1">
                                        <Select value={seasonId} onValueChange={setSeasonId}>
                                            <SelectTrigger className="w-[180px] h-9 bg-background border-border/50">
                                                <SelectValue placeholder="All Seasons" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Seasons</SelectItem>
                                                {seasons.map((s: { id: string; name: string }) => (
                                                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <div className="flex items-center gap-2">
                                            <Input
                                                type="date"
                                                value={dateFrom}
                                                onChange={(e) => setDateFrom(e.target.value)}
                                                className="w-36 h-9 bg-background border-border/50"
                                                placeholder="From"
                                            />
                                            <span className="text-muted-foreground">-</span>
                                            <Input
                                                type="date"
                                                value={dateTo}
                                                onChange={(e) => setDateTo(e.target.value)}
                                                className="w-36 h-9 bg-background border-border/50"
                                                placeholder="To"
                                            />
                                        </div>

                                        <Select value={filterTier} onValueChange={(v) => { setFilterTier(v === "all" ? "" : v); setLeagueId(""); }}>
                                            <SelectTrigger className="w-[140px] h-9 bg-background border-border/50">
                                                <SelectValue placeholder="All Tiers" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Tiers</SelectItem>
                                                {TIER_OPTIONS.map((t) => (
                                                    <SelectItem key={t} value={t}>{t}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={filterType} onValueChange={(v) => { setFilterType(v === "all" ? "" : v); setLeagueId(""); }}>
                                            <SelectTrigger className="w-[140px] h-9 bg-background border-border/50">
                                                <SelectValue placeholder="All Types" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Types</SelectItem>
                                                {TYPE_OPTIONS.map((t) => (
                                                    <SelectItem key={t} value={t}>{t}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={filterMethod} onValueChange={(v) => setFilterMethod(v === "all" ? "" : v)}>
                                            <SelectTrigger className="w-[130px] h-9 bg-background border-border/50">
                                                <SelectValue placeholder="All Methods" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Methods</SelectItem>
                                                {METHOD_OPTIONS.map((m) => (
                                                    <SelectItem key={m} value={m}>{m === "CARD" ? "Card" : "Wallet"}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={leagueId} onValueChange={(v) => setLeagueId(v === "all" ? "" : v)}>
                                            <SelectTrigger className="w-[200px] h-9 bg-background border-border/50">
                                                <SelectValue placeholder="All Leagues" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Leagues</SelectItem>
                                                {["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER", "OTHER"].filter(
                                                    (tier) => leaguesByTier[tier]?.length
                                                ).map((tier) => (
                                                    <SelectGroup key={tier}>
                                                        <SelectLabel className="text-xs uppercase text-muted-foreground">{tier}</SelectLabel>
                                                        {leaguesByTier[tier].map((league) => (
                                                            <SelectItem key={league.id} value={league.id}>{league.name}</SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        {hasActiveFilters && (
                                            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 px-3 text-muted-foreground hover:text-foreground">
                                                <X className="size-4 mr-1.5" />
                                                Clear
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Breakdown Charts */}
                                {(breakdownLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                    </div>
                                ) : (breakdownData?.byTier && Object.keys(breakdownData.byTier).length > 0) || (breakdownData?.byTierType && Object.keys(breakdownData.byTierType).length > 0) || (breakdownData?.bySource && Object.keys(breakdownData.bySource).length > 0) ? (
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 lg:gap-px bg-border/50">
                                        <div className="bg-card p-6">
                                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Revenue by Skill Tier</h3>
                                            <div className="space-y-3">
                                                {Object.entries(breakdownData?.byTier ?? {}).filter(([k]) => k !== "UNKNOWN").sort(([a], [b]) => a.localeCompare(b)).map(([tier, { revenueCents, count }]) => (
                                                    <div key={tier} className="flex items-center justify-between group">
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn("size-2 rounded-full", 
                                                                tier === "ELITE" ? "bg-amber-500" :
                                                                tier === "ADVANCED" ? "bg-purple-500" :
                                                                tier === "INTERMEDIATE" ? "bg-blue-500" :
                                                                "bg-emerald-500"
                                                            )} />
                                                            <span className="text-sm font-medium">{tier}</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-sm font-bold block">{formatCents(revenueCents)}</span>
                                                            <span className="text-xs text-muted-foreground">{count} payments</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="bg-card p-6">
                                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Revenue by Division Type</h3>
                                            <div className="space-y-3">
                                                {["PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"].filter((t) => breakdownData?.byTierType?.[t]).map((type) => {
                                                    const { revenueCents, count } = breakdownData!.byTierType[type];
                                                    return (
                                                        <div key={type} className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className={cn("size-2 rounded-full", 
                                                                    type === "PREMIER" ? "bg-rose-500" :
                                                                    type === "CONFERENCE" ? "bg-orange-500" :
                                                                    type === "REGIONAL" ? "bg-indigo-500" :
                                                                    "bg-teal-500"
                                                                )} />
                                                                <span className="text-sm font-medium">{type}</span>
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-sm font-bold block">{formatCents(revenueCents)}</span>
                                                                <span className="text-xs text-muted-foreground">{count} payments</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {Object.entries(breakdownData?.byTierType ?? {}).filter(([k]) => !["PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"].includes(k)).map(([type, { revenueCents, count }]) => (
                                                    <div key={type} className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div className="size-2 rounded-full bg-slate-500" />
                                                            <span className="text-sm font-medium">{type === "UNKNOWN" ? "Other" : type}</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-sm font-bold block">{formatCents(revenueCents)}</span>
                                                            <span className="text-xs text-muted-foreground">{count} payments</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="bg-card p-6">
                                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Revenue by Source</h3>
                                            <div className="space-y-3">
                                                {Object.entries(breakdownData?.bySource ?? {}).map(([source, { revenueCents, count }]) => (
                                                    <div key={source} className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn("size-2 rounded-full", source === "PROMOTIONAL_CARD_STORE" ? "bg-cyan-500" : "bg-emerald-500")} />
                                                            <span className="text-sm font-medium">{source === "PROMOTIONAL_CARD_STORE" ? "Promotional Card Store" : "League Registrations"}</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-sm font-bold block">{formatCents(revenueCents)}</span>
                                                            <span className="text-xs text-muted-foreground">{count} payments</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : null)}
                            </Card>
                        </div>

                        {/* Payments Table */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 py-4">
                                <div>
                                    <CardTitle className="text-lg font-bold">Recent Payments</CardTitle>
                                    <CardDescription>Detailed transaction history matching your filters.</CardDescription>
                                </div>
                                {!paymentsLoading && (paymentsData?.items?.length ?? 0) > 0 && (
                                    <Button variant="outline" size="sm" onClick={handleExportPaymentsCsv} className="gap-2">
                                        <Download className="size-4" />
                                        Export CSV
                                    </Button>
                                )}
                            </CardHeader>
                            {paymentsLoading ? (
                                <div className="flex justify-center py-20">
                                    <Loader2 className="size-8 animate-spin text-primary" />
                                </div>
                            ) : !paymentsData?.items?.length ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <CreditCard className="size-12 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-lg font-bold mb-1">No payments found</h3>
                                    <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="relative overflow-x-auto">
                                        <Table>
                                            <TableHeader className="bg-muted/10">
                                                <TableRow className="hover:bg-transparent border-border/50">
                                                    <TableHead className="font-bold text-sm">Date</TableHead>
                                                    <TableHead className="font-bold text-sm">User</TableHead>
                                                    <TableHead className="font-bold text-sm">League Details</TableHead>
                                                    <TableHead className="font-bold text-sm">Category</TableHead>
                                                    <TableHead className="font-bold text-sm">Method</TableHead>
                                                    <TableHead className="font-bold text-sm text-right">Amount</TableHead>
                                                    <TableHead className="font-bold text-sm">Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {paymentsData.items.map((p) => (
                                                    <TableRow key={p.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                        <TableCell className="text-xs font-medium text-muted-foreground">
                                                            {format(new Date(p.createdAt), "MMM d, yyyy")}
                                                            <br />
                                                            {format(new Date(p.createdAt), "HH:mm")}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="font-medium">
                                                                {p.leagueRegistration?.user?.profile?.displayName ?? p.leagueRegistration?.user?.id ?? "—"}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex flex-col gap-1">
                                                                {p.leagueRegistration?.league?.id ? (
                                                                    <Link href={getLeaguePath(p.leagueRegistration.league.id, {
                                                                        seasonTier: p.leagueRegistration.league.season ? { season: { name: p.leagueRegistration.league.season.name } } : undefined,
                                                                        division: p.leagueRegistration.league.division,
                                                                        gameVersion: (p.leagueRegistration.league as { gameVersion?: string }).gameVersion ?? "",
                                                                    })} className="text-sm font-bold text-primary hover:underline line-clamp-1">
                                                                        {p.leagueRegistration.league.name}
                                                                    </Link>
                                                                ) : (
                                                                    <span className="text-sm font-bold text-muted-foreground line-clamp-1">
                                                                        {p.leagueRegistration?.league?.name ?? "—"}
                                                                    </span>
                                                                )}
                                                                <span className="text-xs text-muted-foreground">{p.leagueRegistration?.league?.season?.name ?? "—"}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex flex-col gap-0.5">
                                                                {p.tier && <Badge variant="secondary" className="w-fit text-[10px]">{p.tier}</Badge>}
                                                                <span className="text-xs text-muted-foreground">{p.tierType ?? "Other"}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2 text-sm">
                                                                {p.paymentMethod === "CARD" ? <CreditCard className="size-4 text-muted-foreground" /> : <Wallet className="size-4 text-muted-foreground" />}
                                                                {p.paymentMethod === "CARD" ? "Card" : p.paymentMethod === "WALLET" ? "Wallet" : "—"}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right font-bold text-foreground">
                                                            {formatCents(p.amountCents)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant={p.status === "COMPLETED" || p.status === "SUCCEEDED" ? "outline" : "secondary"} 
                                                                className={cn(
                                                                    "text-[10px]", 
                                                                    (p.status === "COMPLETED" || p.status === "SUCCEEDED") && "border-emerald-500 text-emerald-600 bg-emerald-500/5"
                                                                )}
                                                            >
                                                                {p.status}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-border/50 bg-muted/10">
                                        <p className="text-xs text-muted-foreground">
                                            Showing {paymentsStart}–{paymentsEnd} of {paymentsTotal} payment{paymentsTotal !== 1 ? "s" : ""}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPaymentsPage((p) => Math.max(0, p - 1))}
                                                disabled={paymentsPage === 0 || paymentsLoading}
                                                className="h-8"
                                            >
                                                <ChevronLeft className="size-3.5 mr-1" />
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPaymentsPage((p) => Math.min(paymentsTotalPages - 1, p + 1))}
                                                disabled={paymentsPage >= paymentsTotalPages - 1 || paymentsLoading}
                                                className="h-8"
                                            >
                                                Next
                                                <ChevronRight className="size-3.5 ml-1" />
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </Card>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}