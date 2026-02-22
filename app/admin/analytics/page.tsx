"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Loader2, PieChart, DollarSign, X, ChevronLeft, ChevronRight, Download } from "lucide-react";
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

const TIER_OPTIONS = ["", "ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;
const TYPE_OPTIONS = ["", "PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"] as const;
const METHOD_OPTIONS = ["", "CARD", "WALLET"] as const;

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
    const { data: overview, isLoading: overviewLoading } = useGetAnalyticsOverviewQuery(overviewArg, {
        skip: !isAdmin,
    });
    const { data: paymentsData, isLoading: paymentsLoading } = useGetAnalyticsPaymentsQuery(paymentsQueryArg, {
        skip: !isAdmin,
        refetchOnMountOrArgChange: true,
    });
    const { data: breakdownData, isLoading: breakdownLoading } = useGetAnalyticsBreakdownQuery(filterParams, {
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
                    activePath="/admin/analytics"
                />
                <main className="flex-1 flex flex-col ml-4">
                    <DashboardHeader
                        title="Analytics & Payments"
                        subtitle="Payment overview and wallet management"
                    />
                    <div className="p-6 space-y-6">
                        {/* Overview cards */}
                        {overviewLoading ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="size-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 rounded-xl border bg-card">
                                    <p className="text-sm text-muted-foreground">Total revenue</p>
                                    <p className="text-2xl font-bold">{formatCents(overview?.totalRevenueCents ?? 0)}</p>
                                </div>
                                <div className="p-4 rounded-xl border bg-card">
                                    <p className="text-sm text-muted-foreground">{seasonId ? "This season" : "This season (select a season)"}</p>
                                    <p className="text-2xl font-bold">
                                        {seasonId
                                            ? formatCents(overview?.revenueThisSeasonCents ?? 0)
                                            : "—"}
                                    </p>
                                </div>
                                <div className="p-4 rounded-xl border bg-card">
                                    <p className="text-sm text-muted-foreground">Total registration</p>
                                    <p className="text-2xl font-bold">{overview?.totalRegistrationCount ?? 0}</p>
                                </div>
                            </div>
                        )}

                        {/* Filters */}
                        <div className="flex flex-wrap gap-4 items-end p-4 rounded-xl border bg-card">
                            <div className="space-y-1">
                                <Label>Season</Label>
                                <select
                                    className="flex h-9 w-40 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                    value={seasonId}
                                    onChange={(e) => setSeasonId(e.target.value)}
                                >
                                    <option value="">All</option>
                                    {seasons.map((s: { id: string; name: string }) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Date from</Label>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-40"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Date to</Label>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="w-40"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Tier</Label>
                                <select
                                    className="flex h-9 w-36 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                    value={filterTier}
                                    onChange={(e) => { setFilterTier(e.target.value); setLeagueId(""); }}
                                >
                                    <option value="">All</option>
                                    {TIER_OPTIONS.filter((t) => t).map((t) => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Type</Label>
                                <select
                                    className="flex h-9 w-36 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                    value={filterType}
                                    onChange={(e) => { setFilterType(e.target.value); setLeagueId(""); }}
                                >
                                    <option value="">All</option>
                                    {TYPE_OPTIONS.filter((t) => t).map((t) => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Method</Label>
                                <select
                                    className="flex h-9 w-32 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                    value={filterMethod}
                                    onChange={(e) => setFilterMethod(e.target.value)}
                                >
                                    <option value="">All</option>
                                    {METHOD_OPTIONS.filter((m) => m).map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>League</Label>
                                <select
                                    className="flex h-9 w-56 min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                    value={leagueId}
                                    onChange={(e) => setLeagueId(e.target.value)}
                                >
                                    <option value="">All</option>
                                    {["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER", "OTHER"].filter(
                                        (tier) => leaguesByTier[tier]?.length
                                    ).map((tier) => (
                                        <optgroup key={tier} label={tier}>
                                            {leaguesByTier[tier].map((league) => (
                                                <option key={league.id} value={league.id}>{league.name}</option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>
                            {hasActiveFilters && (
                                <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="shrink-0">
                                    <X className="size-4 mr-1.5" />
                                    Clear filters
                                </Button>
                            )}
                        </div>

                        {/* Breakdown by tier and type */}
                        {(breakdownLoading ? (
                            <div className="flex justify-center py-6">
                                <Loader2 className="size-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (breakdownData?.byTier && Object.keys(breakdownData.byTier).length > 0) || (breakdownData?.byTierType && Object.keys(breakdownData.byTierType).length > 0) ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="p-4 rounded-xl border bg-card">
                                    <h3 className="text-sm font-semibold mb-3">By tier (skill)</h3>
                                    <div className="space-y-2">
                                        {Object.entries(breakdownData?.byTier ?? {}).filter(([k]) => k !== "UNKNOWN").sort(([a], [b]) => a.localeCompare(b)).map(([tier, { revenueCents, count }]) => (
                                            <div key={tier} className="flex justify-between items-center text-sm">
                                                <span className="font-medium">{tier}</span>
                                                <span className="text-muted-foreground">{formatCents(revenueCents)} ({count})</span>
                                            </div>
                                        ))}
                                        {breakdownData?.byTier?.UNKNOWN && (
                                            <div className="flex justify-between items-center text-sm text-muted-foreground">
                                                <span>Unknown</span>
                                                <span>{formatCents(breakdownData.byTier.UNKNOWN.revenueCents)} ({breakdownData.byTier.UNKNOWN.count})</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl border bg-card">
                                    <h3 className="text-sm font-semibold mb-3">By type (division)</h3>
                                    <div className="space-y-2">
                                        {["PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"].filter((t) => breakdownData?.byTierType?.[t]).map((type) => {
                                            const { revenueCents, count } = breakdownData!.byTierType[type];
                                            return (
                                                <div key={type} className="flex justify-between items-center text-sm">
                                                    <span className="font-medium">{type}</span>
                                                    <span className="text-muted-foreground">{formatCents(revenueCents)} ({count})</span>
                                                </div>
                                            );
                                        })}
                                        {Object.entries(breakdownData?.byTierType ?? {}).filter(([k]) => !["PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"].includes(k)).map(([type, { revenueCents, count }]) => (
                                            <div key={type} className="flex justify-between items-center text-sm">
                                                <span className="font-medium">{type === "UNKNOWN" ? "Other" : type}</span>
                                                <span className="text-muted-foreground">{formatCents(revenueCents)} ({count})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : null)}

                        {/* Payments table – paginated, most recent first */}
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                                <h2 className="text-lg font-semibold">Payments</h2>
                                {!paymentsLoading && (paymentsData?.items?.length ?? 0) > 0 && (
                                    <Button type="button" variant="outline" size="sm" onClick={handleExportPaymentsCsv} className="gap-2">
                                        <Download className="size-4" />
                                        Export CSV
                                    </Button>
                                )}
                            </div>
                            {paymentsLoading ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : !paymentsData?.items?.length ? (
                                <p className="text-muted-foreground py-6">No payments match the filters.</p>
                            ) : (
                                <>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>User</TableHead>
                                                <TableHead>League</TableHead>
                                                <TableHead>Season</TableHead>
                                                <TableHead>Tier</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Method</TableHead>
                                                <TableHead className="text-right">Amount</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paymentsData.items.map((p) => (
                                                <TableRow key={p.id}>
                                                    <TableCell>{format(new Date(p.createdAt), "MMM d, yyyy HH:mm")}</TableCell>
                                                    <TableCell>{p.leagueRegistration?.user?.profile?.displayName ?? p.leagueRegistration?.user?.id ?? "—"}</TableCell>
                                                    <TableCell>
                                                        {p.leagueRegistration?.league?.id ? (
                                                            <Link href={getLeaguePath(p.leagueRegistration.league.id, {
                                                                seasonTier: p.leagueRegistration.league.season ? { season: { name: p.leagueRegistration.league.season.name } } : undefined,
                                                                division: p.leagueRegistration.league.division,
                                                                gameVersion: (p.leagueRegistration.league as { gameVersion?: string }).gameVersion ?? "",
                                                            })} className="text-primary hover:underline">
                                                                {p.leagueRegistration.league.name}
                                                            </Link>
                                                        ) : (
                                                            p.leagueRegistration?.league?.name ?? "—"
                                                        )}
                                                    </TableCell>
                                                    <TableCell>{p.leagueRegistration?.league?.season?.name ?? "—"}</TableCell>
                                                    <TableCell>{p.tier ?? "—"}</TableCell>
                                                    <TableCell>{p.tierType ?? "Other"}</TableCell>
                                                    <TableCell>{p.paymentMethod === "CARD" ? "Card" : p.paymentMethod === "WALLET" ? "Wallet" : "—"}</TableCell>
                                                    <TableCell className="text-right">{formatCents(p.amountCents)}</TableCell>
                                                    <TableCell>{p.status}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-border/50">
                                        <p className="text-sm text-muted-foreground">
                                            Showing {paymentsStart}–{paymentsEnd} of {paymentsTotal} payment{paymentsTotal !== 1 ? "s" : ""}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPaymentsPage((p) => Math.max(0, p - 1))}
                                                disabled={paymentsPage === 0 || paymentsLoading}
                                            >
                                                <ChevronLeft className="size-4" />
                                                Previous
                                            </Button>
                                            <span className="text-sm font-medium px-3">
                                                Page {paymentsPage + 1} of {paymentsTotalPages}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPaymentsPage((p) => Math.min(paymentsTotalPages - 1, p + 1))}
                                                disabled={paymentsPage >= paymentsTotalPages - 1 || paymentsLoading}
                                            >
                                                Next
                                                <ChevronRight className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
