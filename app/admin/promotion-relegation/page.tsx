"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, ShieldCheck, ArrowUpDown, Play, History, Search, CheckCircle2, XCircle, Info, Filter, RefreshCw
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import {
    useProcessSeasonEndMutation,
    useProcessSeasonEndBulkMutation,
    useGetPromotionHistoryQuery,
    type PromotionHistoryEntry,
    type PromotionHistoryFilters,
} from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import type { League } from "@/types";

function getHistoryTypeLabel(type: string): string {
    if (type === "PROMOTION") return "Promotion";
    if (type === "RELEGATION") return "Relegation";
    return type;
}

function getHistoryFromLeagueLabel(entry: PromotionHistoryEntry): string {
    const leagueName = entry.fromLeague?.name ?? "—";
    const tier = entry.fromLeague?.seasonTier?.tier;
    const division = entry.fromLeague?.division?.name;

    if (!tier && !division) {
        return leagueName;
    }

    const parts = [tier, division].filter(Boolean).join(" ");
    return `${leagueName} (${parts})`;
}

export default function AdminPromotionRelegationPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: leaguesResponse, isLoading: isLeaguesLoading, error: leaguesError, refetch: refetchLeagues } = useGetLeaguesQuery(
        { status: "IN_PROGRESS", limit: 200 }
    );
    const [processSeasonEnd, { isLoading: isProcessing }] = useProcessSeasonEndMutation();
    const [processSeasonEndBulk, { isLoading: isBulkProcessing }] = useProcessSeasonEndBulkMutation();
    const [historyFilters, setHistoryFilters] = useState<PromotionHistoryFilters>({ page: 1, limit: 20 });
    const historyQueryParams = useMemo(() => ({ ...historyFilters }), [historyFilters]);
    const { data: historyData, isLoading: isHistoryLoading, refetch: refetchHistory } = useGetPromotionHistoryQuery(historyQueryParams);
    const { data: seasonsList = [] } = useGetSeasonsQuery();
    const seasonsForHistoryFilter = useMemo(() => {
        const list = [...seasonsList];
        list.sort((a, b) => b.year - a.year || b.quarter - a.quarter);
        return list;
    }, [seasonsList]);
    const historyItems = historyData?.items ?? [];
    const historyTotal = historyData?.total ?? 0;
    const historyPage = historyData?.page ?? 1;
    const historyTotalPages = historyData?.totalPages ?? 0;
    const [confirmLeagueSeason, setConfirmLeagueSeason] = useState<{ league: League; seasonId: string; seasonName: string } | null>(null);
    const [confirmBulkSeasonIds, setConfirmBulkSeasonIds] = useState<string[] | null>(null);
    const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<string>>(new Set());
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const leagues = leaguesResponse?.data ?? [];
    const leaguesWithSeason = leagues.filter(
        (l) => l.status === "IN_PROGRESS" && l.leagueSeasons && l.leagueSeasons.length > 0
    );

    const readyToProcessCount = leaguesWithSeason.filter(l => {
        const progress = (l as { matchProgress?: { total: number; confirmed: number } }).matchProgress;
        return progress && progress.total > 0 && progress.confirmed === progress.total;
    }).length;

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    const isNewUser = !user?.profile?.displayName;

    const handleConfirmProcess = async () => {
        if (!confirmLeagueSeason) return;
        try {
            const result = await processSeasonEnd(confirmLeagueSeason.seasonId).unwrap();
            toast.success(`${result.message} (${result.promotions} promotions, ${result.relegations} relegations)`);
            setConfirmLeagueSeason(null);
            await Promise.all([refetchLeagues(), refetchHistory()]);
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && err.data && typeof (err.data as { message?: string }).message === "string"
                ? (err.data as { message: string }).message
                : "Failed to process season end";
            toast.error(message);
        }
    };

    const handleConfirmBulkProcess = async () => {
        if (!confirmBulkSeasonIds || confirmBulkSeasonIds.length === 0) return;
        try {
            const result = await processSeasonEndBulk(confirmBulkSeasonIds).unwrap();
            if (result.failed === 0) {
                toast.success(`${result.processed} season(s) processed successfully`);
            } else {
                toast.warning(`${result.processed} succeeded, ${result.failed} failed`);
                const failedItems = result.results.filter((r) => !r.success);
                failedItems.forEach((r) => toast.error(`${r.seasonId}: ${r.error}`));
            }
            setConfirmBulkSeasonIds(null);
            setSelectedSeasonIds(new Set());
            await Promise.all([refetchLeagues(), refetchHistory()]);
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && err.data && typeof (err.data as { message?: string }).message === "string"
                ? (err.data as { message: string }).message
                : "Failed to bulk process season end";
            toast.error(message);
        }
    };

    const toggleSeasonSelection = (seasonId: string) => {
        setSelectedSeasonIds((prev) => {
            const next = new Set(prev);
            if (next.has(seasonId)) {
                next.delete(seasonId);
            } else {
                next.add(seasonId);
            }
            return next;
        });
    };

    const toggleSelectAll = () => {
        if (selectedSeasonIds.size === leaguesWithSeason.length) {
            setSelectedSeasonIds(new Set());
        } else {
            setSelectedSeasonIds(
                new Set(leaguesWithSeason.map((l) => (l.leagueSeasons![0] as { id: string }).id))
            );
        }
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_PROMOTION_RELEGATION"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/promotion-relegation"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <ArrowUpDown className="size-6" />
                                    </div>
                                    Promotion & Relegation
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Process season end for leagues in progress. This marks the league season as completed, applies top-3 promotions and bottom-3 relegations, and records history.
                                </p>
                            </div>
                            <Button
                                onClick={() => refetchLeagues()}
                                variant="outline"
                                className="h-12 px-4 rounded-xl gap-2"
                            >
                                <RefreshCw className="size-4" />
                                Refresh Data
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Leagues In Progress</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{leaguesWithSeason.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Ready to Process</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-emerald-500">{readyToProcessCount}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total History</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">{historyTotal}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Processing Section */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 bg-muted/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Active Leagues</h3>
                                    <Badge variant="secondary" className="text-[10px]">{leaguesWithSeason.length}</Badge>
                                </div>
                                {leaguesWithSeason.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={toggleSelectAll}
                                            className="text-xs h-8"
                                        >
                                            {selectedSeasonIds.size === leaguesWithSeason.length ? "Deselect All" : "Select All"}
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => setConfirmBulkSeasonIds(Array.from(selectedSeasonIds))}
                                            disabled={selectedSeasonIds.size === 0 || isBulkProcessing}
                                            className="gap-2 h-8 text-xs font-bold"
                                        >
                                            {isBulkProcessing ? <Loader2 className="size-3 animate-spin" /> : <Play className="size-3" />}
                                            Process Selected ({selectedSeasonIds.size})
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {isLeaguesLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : leaguesWithSeason.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <CheckCircle2 className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">All caught up</h3>
                                    <p className="text-muted-foreground max-w-md">
                                        No leagues currently in progress. Leagues move to completed automatically when processed.
                                    </p>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border/50 bg-muted/10">
                                                <th className="w-12 p-4 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={leaguesWithSeason.length > 0 && selectedSeasonIds.size === leaguesWithSeason.length}
                                                        onChange={toggleSelectAll}
                                                        className="rounded border-border/50 bg-background size-4 cursor-pointer"
                                                    />
                                                </th>
                                                <th className="text-left p-4 font-bold text-sm">League Name</th>
                                                <th className="text-left p-4 font-bold text-sm">Tier</th>
                                                <th className="text-left p-4 font-bold text-sm">Current Season</th>
                                                <th className="text-left p-4 font-bold text-sm">Match Progress</th>
                                                <th className="text-right p-4 font-bold text-sm w-44">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {leaguesWithSeason.map((league) => {
                                                const season = league.leagueSeasons![0] as { id: string; name: string; status: string };
                                                const tierLabel = league.seasonTier?.tier ?? league.tiers?.[0] ?? "—";
                                                const isSelected = selectedSeasonIds.has(season.id);
                                                const progress = (league as { matchProgress?: { total: number; confirmed: number } }).matchProgress;
                                                const total = progress?.total ?? 0;
                                                const confirmed = progress?.confirmed ?? 0;
                                                const readyForProcessing = total > 0 && confirmed === total;
                                                return (
                                                    <tr key={league.id} className={cn(
                                                        "border-b border-border/30 transition-colors",
                                                        isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                                                    )}>
                                                        <td className="p-4 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={() => toggleSeasonSelection(season.id)}
                                                                className="rounded border-border/50 bg-background size-4 cursor-pointer"
                                                            />
                                                        </td>
                                                        <td className="p-4 font-medium text-sm">{league.name}</td>
                                                        <td className="p-4 text-sm text-muted-foreground">
                                                            <Badge variant="secondary" className="font-normal">
                                                                {tierLabel}
                                                            </Badge>
                                                        </td>
                                                        <td className="p-4 text-sm text-muted-foreground">
                                                            <Badge variant="outline" className="font-normal bg-background">
                                                                {season.name}
                                                            </Badge>
                                                        </td>
                                                        <td className="p-4 text-sm">
                                                            <div className="flex items-center gap-2">
                                                                {total > 0 ? (
                                                                    <>
                                                                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                                                            <div 
                                                                                className={cn("h-full transition-all", readyForProcessing ? "bg-emerald-500" : "bg-primary")} 
                                                                                style={{ width: `${(confirmed / total) * 100}%` }}
                                                                            />
                                                                        </div>
                                                                        <span className={cn("text-xs font-medium tabular-nums", readyForProcessing ? "text-emerald-600" : "text-muted-foreground")}>
                                                                            {confirmed}/{total}
                                                                        </span>
                                                                    </>
                                                                ) : (
                                                                    <span className="text-muted-foreground text-xs italic">No matches</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <Button
                                                                size="sm"
                                                                variant={readyForProcessing ? "default" : "outline"}
                                                                onClick={() => setConfirmLeagueSeason({
                                                                    league,
                                                                    seasonId: season.id,
                                                                    seasonName: season.name,
                                                                })}
                                                                disabled={isProcessing}
                                                                className="h-8 text-xs font-bold"
                                                            >
                                                                Process End
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>

                        {/* History Section */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <History className="size-5 text-muted-foreground" />
                                    Processing History
                                </h3>
                            </div>

                            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                                <div className="p-4 border-b border-border/50 flex flex-wrap gap-3 items-center bg-muted/10">
                                    <div className="flex items-center gap-2 bg-background border border-border/50 rounded-lg px-3 py-1.5 shadow-sm">
                                        <Filter className="size-3.5 text-muted-foreground" />
                                        <span className="text-xs font-medium text-muted-foreground">Filters:</span>
                                    </div>
                                    <Input
                                        type="date"
                                        value={historyFilters.dateFrom ?? ""}
                                        onChange={(e) => setHistoryFilters((f) => ({ ...f, dateFrom: e.target.value || undefined, page: 1 }))}
                                        className="h-9 w-36 text-xs"
                                    />
                                    <span className="text-muted-foreground text-xs">to</span>
                                    <Input
                                        type="date"
                                        value={historyFilters.dateTo ?? ""}
                                        onChange={(e) => setHistoryFilters((f) => ({ ...f, dateTo: e.target.value || undefined, page: 1 }))}
                                        className="h-9 w-36 text-xs"
                                    />
                                    <div className="relative w-48">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                                        <Input
                                            placeholder="Player name/email"
                                            value={historyFilters.playerSearch ?? ""}
                                            onChange={(e) => setHistoryFilters((f) => ({ ...f, playerSearch: e.target.value || undefined, page: 1 }))}
                                            className="h-9 pl-8 text-xs"
                                        />
                                    </div>
                                    <Select
                                        value={historyFilters.topLevelSeasonId ?? "all"}
                                        onValueChange={(v) =>
                                            setHistoryFilters((f) => ({
                                                ...f,
                                                topLevelSeasonId: v === "all" ? undefined : v,
                                                page: 1,
                                            }))
                                        }
                                    >
                                        <SelectTrigger className="h-9 min-w-[10rem] max-w-[14rem] text-xs">
                                            <SelectValue placeholder="All seasons" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All seasons</SelectItem>
                                            {seasonsForHistoryFilter.map((s) => (
                                                <SelectItem key={s.id} value={s.id}>
                                                    {s.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Select
                                        value={historyFilters.type ?? "all"}
                                        onValueChange={(v) => setHistoryFilters((f) => ({ ...f, type: v === "all" ? undefined : v, page: 1 }))}
                                    >
                                        <SelectTrigger className="h-9 w-32 text-xs">
                                            <SelectValue placeholder="All Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Types</SelectItem>
                                            <SelectItem value="PROMOTION">Promotion</SelectItem>
                                            <SelectItem value="RELEGATION">Relegation</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-9 text-xs ml-auto"
                                        onClick={() => setHistoryFilters({ page: 1, limit: 20 })}
                                    >
                                        Clear Filters
                                    </Button>
                                </div>

                                {isHistoryLoading ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                    </div>
                                ) : historyItems.length === 0 ? (
                                    <div className="py-12 text-center text-muted-foreground text-sm">
                                        No history records found matching your filters.
                                    </div>
                                ) : (
                                    <>
                                        <div className="relative overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-border/50 bg-muted/10">
                                                        <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Date</th>
                                                        <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Player</th>
                                                        <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Type</th>
                                                        <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">From League</th>
                                                        <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">To League</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {historyItems.map((h) => (
                                                        <tr key={h.id} className="border-b border-border/30 hover:bg-muted/20">
                                                            <td className="p-3 text-xs text-muted-foreground font-mono">
                                                                {format(new Date(h.createdAt), "MMM d, yyyy HH:mm")}
                                                            </td>
                                                            <td className="p-3 text-sm font-medium">{h.user?.profile?.displayName ?? "—"}</td>
                                                            <td className="p-3">
                                                                <Badge variant="outline" className={cn(
                                                                    "text-[10px] font-bold border-0",
                                                                    h.type === "PROMOTION" ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"
                                                                )}>
                                                                    {getHistoryTypeLabel(h.type)}
                                                                </Badge>
                                                            </td>
                                                            <td className="p-3 text-sm text-muted-foreground">{getHistoryFromLeagueLabel(h)}</td>
                                                            <td className="p-3 text-sm font-medium">{h.targetDescription ?? h.toLeague?.name ?? "—"}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        {historyTotalPages > 1 && (
                                            <div className="flex items-center justify-between p-4 border-t border-border/50 bg-muted/10">
                                                <p className="text-xs text-muted-foreground">
                                                    Showing {(historyPage - 1) * (historyFilters.limit ?? 20) + 1}–{Math.min(historyPage * (historyFilters.limit ?? 20), historyTotal)} of {historyTotal}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-8 w-8 p-0"
                                                        disabled={historyPage <= 1}
                                                        onClick={() => setHistoryFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                                                    >
                                                        <ChevronLeft className="size-4" />
                                                    </Button>
                                                    <span className="text-xs font-medium tabular-nums">
                                                        Page {historyPage} of {historyTotalPages}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-8 w-8 p-0"
                                                        disabled={historyPage >= historyTotalPages}
                                                        onClick={() => setHistoryFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                                                    >
                                                        <ChevronRight className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </Card>
                        </div>
                    </div>
                </main>
            </div>

            <Dialog open={confirmLeagueSeason !== null} onOpenChange={(open) => !open && setConfirmLeagueSeason(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Play className="size-5 text-primary" />
                            Process Season End
                        </DialogTitle>
                        <DialogDescription asChild>
                            <div className="text-sm text-muted-foreground">
                                <p className="m-0">
                                    This will mark the league season &quot;{confirmLeagueSeason?.seasonName}&quot; as
                                    completed.
                                </p>
                                <ul className="list-disc list-inside mt-2 space-y-1 text-xs text-muted-foreground">
                                    <li>Top 3 players will be promoted</li>
                                    <li>Bottom 3 players will be relegated</li>
                                    <li>History will be recorded</li>
                                </ul>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setConfirmLeagueSeason(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmProcess} disabled={isProcessing} className="shadow-lg shadow-primary/20">
                            {isProcessing ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm Process
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={confirmBulkSeasonIds !== null} onOpenChange={(open) => !open && setConfirmBulkSeasonIds(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Play className="size-5 text-primary" />
                            Bulk Process Season End
                        </DialogTitle>
                        <DialogDescription>
                            You are about to process {confirmBulkSeasonIds?.length ?? 0} leagues.
                            <br />
                            This will apply promotions and relegations for all selected leagues.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setConfirmBulkSeasonIds(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmBulkProcess} disabled={isBulkProcessing} className="shadow-lg shadow-primary/20">
                            {isBulkProcessing ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Process All
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
