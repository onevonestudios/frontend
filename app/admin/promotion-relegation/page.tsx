"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, ShieldCheck, ArrowUpDown, Play, History, Search,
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
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import type { League } from "@/types";

function getHistoryTypeLabel(type: string): string {
    if (type === "PROMOTION") return "Promotion";
    if (type === "RELEGATION") return "Relegation";
    return type;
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
    const historyItems = historyData?.items ?? [];
    const historyTotal = historyData?.total ?? 0;
    const historyPage = historyData?.page ?? 1;
    const historyTotalPages = historyData?.totalPages ?? 0;
    const [confirmLeagueSeason, setConfirmLeagueSeason] = useState<{ league: League; seasonId: string; seasonName: string } | null>(null);
    const [confirmBulkSeasonIds, setConfirmBulkSeasonIds] = useState<string[] | null>(null);
    const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<string>>(new Set());
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [showHistory, setShowHistory] = useState(true);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const leagues = leaguesResponse?.data ?? [];
    const leaguesWithSeason = leagues.filter(
        (l) => l.status === "IN_PROGRESS" && l.leagueSeasons && l.leagueSeasons.length > 0
    );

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
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/promotion-relegation"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    <div className="flex flex-col min-h-screen">
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-8xl mx-auto flex flex-col gap-6">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider">
                                    <ShieldCheck className="size-4" />
                                    Admin
                                </span>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-8">
                            <div className="max-w-8xl mx-auto">
                                <div className="flex flex-col gap-2 mb-8">
                                    <h2 className="text-2xl font-black font-heading tracking-tight flex items-center gap-3">
                                        <ArrowUpDown className="size-9" />
                                        Promotion & Relegation
                                    </h2>
                                    <p className="text-muted-foreground font-medium text-sm">
                                        Process season end for leagues in progress. This marks the league season as completed, applies top-3 promotions and bottom-3 relegations, and records history.
                                    </p>
                                </div>

                                {leaguesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load leagues</h3>
                                        <Button onClick={() => refetchLeagues()} variant="default">
                                            Try Again
                                        </Button>
                                    </div>
                                )}

                                {!leaguesError && (
                                    <>
                                        <div className="mb-10">
                                            <div className="flex flex-wrap items-center gap-4 mb-4">
                                                <h3 className="text-lg font-bold">Leagues in progress</h3>
                                                {leaguesWithSeason.length > 0 && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={toggleSelectAll}
                                                            className="shrink-0"
                                                        >
                                                            {selectedSeasonIds.size === leaguesWithSeason.length ? "Deselect all" : "Select all"}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => setConfirmBulkSeasonIds(Array.from(selectedSeasonIds))}
                                                            disabled={selectedSeasonIds.size === 0 || isBulkProcessing}
                                                            className="gap-2 shrink-0"
                                                        >
                                                            {isBulkProcessing ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                                                            Process selected ({selectedSeasonIds.size})
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                            {isLeaguesLoading ? (
                                                <div className="rounded-2xl border border-border/50 bg-card p-8 flex justify-center">
                                                    <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                                </div>
                                            ) : leaguesWithSeason.length === 0 ? (
                                                <div className="rounded-2xl border border-border/50 bg-card p-8 text-center text-muted-foreground">
                                                    No leagues currently in progress. Leagues move to completed automatically when the season end date passes, or you can set status manually in Manage Leagues.
                                                </div>
                                            ) : (
                                                <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
                                                    <table className="w-full">
                                                        <thead>
                                                            <tr className="border-b border-border/50 bg-muted/30">
                                                                <th className="w-12 p-3">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={leaguesWithSeason.length > 0 && selectedSeasonIds.size === leaguesWithSeason.length}
                                                                        onChange={toggleSelectAll}
                                                                        className="rounded border-border"
                                                                    />
                                                                </th>
                                                                <th className="text-left p-3 font-semibold text-sm">League</th>
                                                                <th className="text-left p-3 font-semibold text-sm">Season</th>
                                                                <th className="text-left p-3 font-semibold text-sm tabular-nums">Results confirmed</th>
                                                                <th className="text-left p-3 font-semibold text-sm w-44">Action</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {leaguesWithSeason.map((league) => {
                                                                const season = league.leagueSeasons![0] as { id: string; name: string; status: string };
                                                                const isSelected = selectedSeasonIds.has(season.id);
                                                                const progress = (league as { matchProgress?: { total: number; confirmed: number } }).matchProgress;
                                                                const total = progress?.total ?? 0;
                                                                const confirmed = progress?.confirmed ?? 0;
                                                                const readyForProcessing = total > 0 && confirmed === total;
                                                                return (
                                                                    <tr key={league.id} className="border-b border-border/30 hover:bg-muted/20">
                                                                        <td className="p-3">
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={isSelected}
                                                                                onChange={() => toggleSeasonSelection(season.id)}
                                                                                className="rounded border-border"
                                                                            />
                                                                        </td>
                                                                        <td className="p-3 font-medium text-sm">{league.name}</td>
                                                                        <td className="p-3 text-sm text-muted-foreground">{season.name}</td>
                                                                        <td className="p-3 text-sm tabular-nums">
                                                                            {total > 0 ? (
                                                                                <span className={cn(readyForProcessing && "font-medium text-emerald-600 dark:text-emerald-400")}>
                                                                                    {confirmed}/{total}
                                                                                    {readyForProcessing && " (ready)"}
                                                                                </span>
                                                                            ) : (
                                                                                "—"
                                                                            )}
                                                                        </td>
                                                                        <td className="p-3">
                                                                            <Button
                                                                                size="sm"
                                                                                onClick={() => setConfirmLeagueSeason({
                                                                                    league,
                                                                                    seasonId: season.id,
                                                                                    seasonName: season.name,
                                                                                })}
                                                                                disabled={isProcessing}
                                                                                className="gap-2"
                                                                            >
                                                                                {isProcessing ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                                                                                Process season end
                                                                            </Button>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => setShowHistory(!showHistory)}
                                                className="flex items-center gap-2 text-lg font-bold mb-4 hover:text-primary"
                                            >
                                                <History className="size-5" />
                                                Promotion / Relegation history
                                                <span className="text-muted-foreground font-normal text-sm">{showHistory ? "▼" : "▶"}</span>
                                            </button>
                                            {showHistory && (
                                                <div className="space-y-4">
                                                <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
                                                    <div className="min-w-[8rem]">
                                                        <label className="text-xs font-medium text-muted-foreground block mb-1">Date from</label>
                                                        <Input
                                                            type="date"
                                                            value={historyFilters.dateFrom ?? ""}
                                                            onChange={(e) => setHistoryFilters((f) => ({ ...f, dateFrom: e.target.value || undefined, page: 1 }))}
                                                            className="h-9"
                                                        />
                                                    </div>
                                                    <div className="min-w-[8rem]">
                                                        <label className="text-xs font-medium text-muted-foreground block mb-1">Date to</label>
                                                        <Input
                                                            type="date"
                                                            value={historyFilters.dateTo ?? ""}
                                                            onChange={(e) => setHistoryFilters((f) => ({ ...f, dateTo: e.target.value || undefined, page: 1 }))}
                                                            className="h-9"
                                                        />
                                                    </div>
                                                    <div className="min-w-[10rem]">
                                                        <label className="text-xs font-medium text-muted-foreground block mb-1">Player</label>
                                                        <div className="relative">
                                                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                                            <Input
                                                                placeholder="Name or email"
                                                                value={historyFilters.playerSearch ?? ""}
                                                                onChange={(e) => setHistoryFilters((f) => ({ ...f, playerSearch: e.target.value || undefined, page: 1 }))}
                                                                className="h-9 pl-8"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="min-w-[8rem]">
                                                        <label className="text-xs font-medium text-muted-foreground block mb-1">Type</label>
                                                        <Select
                                                            value={historyFilters.type ?? "all"}
                                                            onValueChange={(v) => setHistoryFilters((f) => ({ ...f, type: v === "all" ? undefined : v, page: 1 }))}
                                                        >
                                                            <SelectTrigger className="h-9">
                                                                <SelectValue placeholder="All" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="all">All</SelectItem>
                                                                <SelectItem value="PROMOTION">Promotion</SelectItem>
                                                                <SelectItem value="RELEGATION">Relegation</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="min-w-[8rem]">
                                                        <label className="text-xs font-medium text-muted-foreground block mb-1">League ID</label>
                                                        <Input
                                                            placeholder="Filter by league ID"
                                                            value={historyFilters.leagueId ?? ""}
                                                            onChange={(e) => setHistoryFilters((f) => ({ ...f, leagueId: e.target.value || undefined, page: 1 }))}
                                                            className="h-9 font-mono text-xs"
                                                        />
                                                    </div>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-9"
                                                        onClick={() => setHistoryFilters({ page: 1, limit: 20 })}
                                                    >
                                                        Clear filters
                                                    </Button>
                                                </div>
                                                {isHistoryLoading ? (
                                                    <div className="rounded-2xl border border-border/50 bg-card p-8 flex justify-center">
                                                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                                    </div>
                                                ) : historyItems.length === 0 ? (
                                                    <p className="text-muted-foreground text-sm">No history yet.</p>
                                                ) : (
                                                    <>
                                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden overflow-x-auto">
                                                        <table className="w-full min-w-[600px]">
                                                            <thead>
                                                                <tr className="border-b border-border/50 bg-muted/30">
                                                                    <th className="text-left p-3 font-semibold text-sm">Date</th>
                                                                    <th className="text-left p-3 font-semibold text-sm">Player</th>
                                                                    <th className="text-left p-3 font-semibold text-sm">Type</th>
                                                                    <th className="text-left p-3 font-semibold text-sm">From league</th>
                                                                    <th className="text-left p-3 font-semibold text-sm">To league</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {historyItems.map((h) => (
                                                                    <tr key={h.id} className="border-b border-border/30">
                                                                        <td className="p-3 text-sm text-muted-foreground">
                                                                            {format(new Date(h.createdAt), "PPp")}
                                                                        </td>
                                                                        <td className="p-3 text-sm">{h.user?.profile?.displayName ?? "—"}</td>
                                                                        <td className="p-3">
                                                                            <span className={cn(
                                                                                "text-xs font-bold px-2 py-0.5 rounded-full",
                                                                                h.type === "PROMOTION" ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/20 text-amber-700 dark:text-amber-400"
                                                                            )}>
                                                                                {getHistoryTypeLabel(h.type)}
                                                                            </span>
                                                                        </td>
                                                                        <td className="p-3 text-sm">{h.fromLeague?.name ?? "—"}</td>
                                                                        <td className="p-3 text-sm">{h.targetDescription ?? h.toLeague?.name ?? "—"}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                    {historyTotalPages > 1 && (
                                                        <div className="flex items-center justify-between gap-4 mt-3">
                                                            <p className="text-sm text-muted-foreground">
                                                                Showing {(historyPage - 1) * (historyFilters.limit ?? 20) + 1}–{Math.min(historyPage * (historyFilters.limit ?? 20), historyTotal)} of {historyTotal}
                                                            </p>
                                                            <div className="flex items-center gap-2">
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-8"
                                                                    disabled={historyPage <= 1}
                                                                    onClick={() => setHistoryFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                                                                >
                                                                    <ChevronLeft className="size-4" />
                                                                    Previous
                                                                </Button>
                                                                <span className="text-sm font-medium tabular-nums">
                                                                    Page {historyPage} of {historyTotalPages}
                                                                </span>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-8"
                                                                    disabled={historyPage >= historyTotalPages}
                                                                    onClick={() => setHistoryFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                                                                >
                                                                    Next
                                                                    <ChevronRight className="size-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                    </>
                                                )}
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>

            <Dialog open={confirmLeagueSeason !== null} onOpenChange={(open) => !open && setConfirmLeagueSeason(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Process season end?</DialogTitle>
                        <DialogDescription>
                            This will mark the league season &quot;{confirmLeagueSeason?.seasonName}&quot; as completed, process promotions (top 3) and relegations (bottom 3), and record history. The league status will not be changed here; leagues are set to Completed automatically when the season end date passes (or via Manage Leagues).
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmLeagueSeason(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmProcess} disabled={isProcessing}>
                            {isProcessing ? <Loader2 className="size-4 animate-spin" /> : null}
                            Process
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={confirmBulkSeasonIds !== null} onOpenChange={(open) => !open && setConfirmBulkSeasonIds(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Process season end for {confirmBulkSeasonIds?.length ?? 0} league(s)?</DialogTitle>
                        <DialogDescription>
                            This will mark each selected league season as completed, process promotions (top 3) and relegations (bottom 3) per league, and record history. The league status will not be changed here; leagues are set to Completed automatically when the season end date passes (or via Manage Leagues).
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmBulkSeasonIds(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmBulkProcess} disabled={isBulkProcessing}>
                            {isBulkProcessing ? <Loader2 className="size-4 animate-spin" /> : null}
                            Process all
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
