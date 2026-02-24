"use client";

import { Suspense, useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Search, Layers, Trophy, Award, Gamepad2, Star, Loader2, AlertCircle,
    ChevronDown, ChevronLeft, ChevronRight, RefreshCw, ShieldCheck, Settings2, CheckSquare, Square, Calendar, BarChart3,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useUpdateLeagueMutation, useUpdateLeaguesStatusBulkMutation, useUpdateLeaguesBulkMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { useRecalculateLeagueStatisticsMutation } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { cn } from "@/lib/utils";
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
import { Label } from "@/components/ui/label";
import type { League, SkillTier } from "@/types";
import type { LeagueStatus } from "@/types/league";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS, LEAGUE_STATUS_LABELS, getLeaguePath } from "@/types/league";
import { toast } from "sonner";

const TIER_FILTERS: Array<{ icon: typeof Layers; label: string; value: SkillTier | null }> = [
    { icon: Layers, label: "All Leagues", value: null },
    { icon: Trophy, label: "Elite", value: "ELITE" },
    { icon: Award, label: "Advanced", value: "ADVANCED" },
    { icon: Gamepad2, label: "Intermediate", value: "INTERMEDIATE" },
    { icon: Star, label: "Beginner", value: "BEGINNER" },
];

const LEAGUE_STATUS_OPTIONS: LeagueStatus[] = [
    "DRAFT",
    "REGISTRATION_OPEN",
    "REGISTRATION_CLOSED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
];

const ITEMS_PER_PAGE = 30;

function AdminLeagueRow({
    league,
    selected,
    onToggleSelect,
    onStatusChange,
    onRecalcStats,
    isRecalculating,
}: {
    league: League;
    selected: boolean;
    onToggleSelect: () => void;
    onStatusChange: (status: LeagueStatus) => void;
    onRecalcStats?: (leagueId: string, leagueName: string) => void;
    isRecalculating?: boolean;
}) {
    const primaryTier = league.tiers[0] || "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];

    return (
        <tr className={cn("border-b border-border/30 hover:bg-muted/20", selected && "bg-primary/5")}>
            <td className="p-3">
                <button
                    type="button"
                    onClick={onToggleSelect}
                    disabled={league.status === "CANCELLED" || league.status === "COMPLETED"}
                    className={cn(
                        "p-1 rounded hover:bg-muted",
                        (league.status === "CANCELLED" || league.status === "COMPLETED") && "opacity-50 cursor-not-allowed"
                    )}
                    aria-label={league.status === "CANCELLED" || league.status === "COMPLETED" ? "Cannot select" : selected ? "Deselect" : "Select"}
                >
                    {selected ? (
                        <CheckSquare className="size-5 text-primary" />
                    ) : (
                        <Square className="size-5 text-muted-foreground" />
                    )}
                </button>
            </td>
            <td className="p-3">
                <span className="font-medium text-sm truncate block max-w-[12rem]" title={league.name}>
                    {league.name}
                </span>
            </td>
            <td className="p-3 text-sm text-muted-foreground">
                {league.division?.name ?? "—"}
            </td>
            <td className="p-3 text-sm text-muted-foreground">
                {league.seasonTier?.season?.name ?? "—"}
            </td>
            <td className="p-3">
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", tierConfig.labelColor, tierConfig.bgColor)}>
                    {tierConfig.label.replace(" Tier", "")}
                </span>
            </td>
            <td className="p-3 text-sm text-muted-foreground">
                {league.platform ? PLATFORM_LABELS[league.platform] : "Cross-play"}
            </td>
            <td className="p-3">
                <select
                    value={league.status}
                    onChange={(e) => onStatusChange(e.target.value as LeagueStatus)}
                    disabled={league.status === "CANCELLED" || league.status === "COMPLETED"}
                    className={cn(
                        "rounded-lg border border-border/50 bg-card px-2 py-1.5 text-xs font-medium min-w-[8rem]",
                        (league.status === "CANCELLED" || league.status === "COMPLETED") && "opacity-70 cursor-not-allowed"
                    )}
                    title={league.status === "CANCELLED" || league.status === "COMPLETED" ? "Locked" : undefined}
                >
                    {LEAGUE_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                            {LEAGUE_STATUS_LABELS[s]}
                        </option>
                    ))}
                </select>
            </td>
            <td className="p-3 text-sm">
                <span className="text-muted-foreground">
                    {league.currentPlayerCount} / {league.maxPlayers}
                </span>
                {league.pendingApprovalCount != null && league.pendingApprovalCount > 0 && (
                    <span className="ml-1 text-amber-600 dark:text-amber-400 font-medium text-xs">
                        ({league.pendingApprovalCount} pending)
                    </span>
                )}
            </td>
            <td className="p-3">
                <div className="flex items-center gap-2">
                    <Link
                        href={getLeaguePath(league.id, league)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:bg-primary/90"
                    >
                        <Settings2 className="size-3.5" />
                        Manage
                    </Link>
                    {onRecalcStats && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="text-xs gap-1"
                            onClick={() => onRecalcStats(league.id, league.name)}
                            disabled={isRecalculating}
                            title="Recalculate standings and stats for this league"
                        >
                            {isRecalculating ? <Loader2 className="size-3.5 animate-spin" /> : <BarChart3 className="size-3.5" />}
                            Recalc stats
                        </Button>
                    )}
                </div>
            </td>
        </tr>
    );
}

function latestSeasonId(seasons: { id: string; year: number; quarter: number }[]): string {
    if (!seasons.length) return "";
    const sorted = [...seasons].sort((a, b) => b.year !== a.year ? b.year - a.year : b.quarter - a.quarter);
    return sorted[0].id;
}

function AdminLeaguesContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: seasons = [] } = useGetSeasonsQuery();
    const latestId = useMemo(() => latestSeasonId(seasons), [seasons]);

    const [selectedTier, setSelectedTier] = useState<SkillTier | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [selectedStatus, setSelectedStatus] = useState<LeagueStatus | "">("");
    const [selectedSeasonId, setSelectedSeasonId] = useState<string>(() => searchParams.get("seasonId") ?? "");
    const [selectedLeagueIds, setSelectedLeagueIds] = useState<Set<string>>(new Set());
    const [bulkStatus, setBulkStatus] = useState<LeagueStatus | "">("");
    const [pendingDraftLeagueIds, setPendingDraftLeagueIds] = useState<string[] | null>(null);
    const [pendingStatusChange, setPendingStatusChange] = useState<{ leagueIds: string[]; newStatus: LeagueStatus } | null>(null);
    const [showBulkEditDates, setShowBulkEditDates] = useState(false);
    const [bulkEditStatus, setBulkEditStatus] = useState<LeagueStatus | "">("");
    const [bulkSeasonStart, setBulkSeasonStart] = useState("");
    const [bulkSeasonEnd, setBulkSeasonEnd] = useState("");
    const [bulkRegStart, setBulkRegStart] = useState("");
    const [bulkRegEnd, setBulkRegEnd] = useState("");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [recalcLeague, setRecalcLeague] = useState<{ id: string; name: string } | null>(null);
    const userChoseAllSeasonsRef = useRef(false);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const queryParams = useMemo(() => ({
        ...(selectedTier && { tier: selectedTier }),
        ...(selectedStatus && { status: selectedStatus }),
        ...(selectedSeasonId && { seasonId: selectedSeasonId }),
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        replaceCache: true,
    }), [selectedTier, selectedStatus, selectedSeasonId, currentPage]);

    const { data: leaguesResponse, isLoading: isLeaguesLoading, isFetching, error: leaguesError, refetch } = useGetLeaguesQuery(queryParams);
    const [updateLeague] = useUpdateLeagueMutation();
    const [updateLeaguesStatusBulk, { isLoading: isBulkUpdating }] = useUpdateLeaguesStatusBulkMutation();
    const [updateLeaguesBulk, { isLoading: isBulkEditUpdating }] = useUpdateLeaguesBulkMutation();
    const [recalculateLeagueStatistics, { isLoading: isRecalculatingLeague }] = useRecalculateLeagueStatisticsMutation();

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        const sid = searchParams.get("seasonId");
        if (sid !== null && sid !== "") {
            setSelectedSeasonId(sid);
            return;
        }
        if (latestId && selectedSeasonId === "" && !userChoseAllSeasonsRef.current) {
            setSelectedSeasonId(latestId);
        }
    }, [searchParams, latestId, selectedSeasonId]);

    const handleSeasonChange = useCallback(
        (v: string) => {
            if (v === "") userChoseAllSeasonsRef.current = true;
            setSelectedSeasonId(v);
            setCurrentPage(1);
            const params = new URLSearchParams(searchParams?.toString() ?? "");
            if (v) params.set("seasonId", v);
            else params.delete("seasonId");
            const qs = params.toString();
            router.replace(qs ? `/admin/leagues?${qs}` : "/admin/leagues", { scroll: false });
        },
        [searchParams, router]
    );

    const handleStatusChange = useCallback(
        (leagueId: string, status: LeagueStatus) => {
            if (status === "DRAFT") {
                setPendingDraftLeagueIds([leagueId]);
                return;
            }
            setPendingStatusChange({ leagueIds: [leagueId], newStatus: status });
        },
        []
    );

    const handleBulkStatusUpdate = useCallback(() => {
        if (!bulkStatus || selectedLeagueIds.size === 0) return;
        if (bulkStatus === "DRAFT") {
            setPendingDraftLeagueIds(Array.from(selectedLeagueIds));
            return;
        }
        setPendingStatusChange({ leagueIds: Array.from(selectedLeagueIds), newStatus: bulkStatus });
    }, [bulkStatus, selectedLeagueIds]);

    const handleConfirmStatusChange = useCallback(async () => {
        if (!pendingStatusChange?.leagueIds.length) return;
        try {
            const result = await updateLeaguesStatusBulk({
                leagueIds: pendingStatusChange.leagueIds,
                status: pendingStatusChange.newStatus,
            }).unwrap();
            if (result.updatedCount > 0) {
                toast.success(`${result.updatedCount} league(s) updated`);
                refetch();
            } else {
                toast.info("No leagues could be updated (e.g. completed/cancelled are skipped)");
            }
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                ? (err as { data: { message: string } }).data.message
                : "Failed to update leagues";
            toast.error(message);
        } finally {
            setPendingStatusChange(null);
            setSelectedLeagueIds(new Set());
            setBulkStatus("");
        }
    }, [pendingStatusChange, updateLeaguesStatusBulk, refetch]);

    const handleConfirmDraftReset = useCallback(async () => {
        if (!pendingDraftLeagueIds?.length) return;
        try {
            const result = await updateLeaguesStatusBulk({
                leagueIds: pendingDraftLeagueIds,
                status: "DRAFT",
            }).unwrap();
            if (result.updatedCount > 0) {
                toast.success(`${result.updatedCount} league(s) reset to Draft`);
                refetch();
            } else {
                toast.info("No leagues could be updated");
            }
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                ? (err as { data: { message: string } }).data.message
                : "Failed to reset leagues";
            toast.error(message);
        } finally {
            setPendingDraftLeagueIds(null);
            setSelectedLeagueIds(new Set());
            setBulkStatus("");
        }
    }, [pendingDraftLeagueIds, updateLeaguesStatusBulk, refetch]);

    const handleConfirmRecalcLeague = useCallback(async () => {
        if (!recalcLeague) return;
        try {
            await recalculateLeagueStatistics(recalcLeague.id).unwrap();
            toast.success("League statistics recalculated");
            setRecalcLeague(null);
            refetch();
        } catch (e: unknown) {
            const message = e && typeof e === "object" && "data" in e && e.data && typeof (e.data as { message?: string }).message === "string"
                ? (e.data as { message: string }).message
                : "Failed to recalculate statistics";
            toast.error(message);
        }
    }, [recalcLeague, recalculateLeagueStatistics, refetch]);

    const toggleLeagueSelection = useCallback((id: string) => {
        setSelectedLeagueIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const toggleSelectAll = useCallback((leagues: League[]) => {
        const ids = leagues.filter((l) => l.status !== "CANCELLED" && l.status !== "COMPLETED").map((l) => l.id);
        setSelectedLeagueIds((prev) => {
            const allSelected = ids.length > 0 && ids.every((id) => prev.has(id));
            if (allSelected) return new Set();
            return new Set(ids);
        });
    }, []);

    const clearSelection = useCallback(() => setSelectedLeagueIds(new Set()), []);

    const openBulkEditDates = useCallback(() => {
        setBulkEditStatus(bulkStatus);
        setBulkSeasonStart("");
        setBulkSeasonEnd("");
        setBulkRegStart("");
        setBulkRegEnd("");
        setShowBulkEditDates(true);
    }, [bulkStatus]);

    const handleBulkEditDatesSubmit = useCallback(async () => {
        const leagueIds = Array.from(selectedLeagueIds);
        if (leagueIds.length === 0) return;
        const body: {
            leagueIds: string[];
            status?: string;
            seasonStartDate?: string;
            seasonEndDate?: string;
            registrationStartDate?: string | null;
            registrationEndDate?: string | null;
        } = { leagueIds };
        if (bulkEditStatus) body.status = bulkEditStatus;
        if (bulkSeasonStart.trim()) body.seasonStartDate = `${bulkSeasonStart}T12:00:00.000Z`;
        if (bulkSeasonEnd.trim()) body.seasonEndDate = `${bulkSeasonEnd}T12:00:00.000Z`;
        if (bulkRegStart.trim()) body.registrationStartDate = `${bulkRegStart}T12:00:00.000Z`;
        if (bulkRegEnd.trim()) body.registrationEndDate = `${bulkRegEnd}T12:00:00.000Z`;
        const hasAny = body.status !== undefined || body.seasonStartDate !== undefined || body.seasonEndDate !== undefined || body.registrationStartDate !== undefined || body.registrationEndDate !== undefined;
        if (!hasAny) return;
        try {
            const result = await updateLeaguesBulk(body).unwrap();
            setShowBulkEditDates(false);
            setSelectedLeagueIds(new Set());
            if (result.updatedCount > 0) {
                toast.success(`${result.updatedCount} league(s) updated`);
                refetch();
            } else {
                toast.info("No leagues could be updated (e.g. completed/cancelled are skipped)");
            }
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to update leagues");
        }
    }, [selectedLeagueIds, bulkEditStatus, bulkSeasonStart, bulkSeasonEnd, bulkRegStart, bulkRegEnd, updateLeaguesBulk, refetch]);

    const handleTierChange = (tier: SkillTier | null) => {
        setSelectedTier(tier);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (status: LeagueStatus | "") => {
        setSelectedStatus(status);
        setCurrentPage(1);
    };

    const filteredLeagues = useMemo(() => {
        if (!leaguesResponse?.data) return [];
        return leaguesResponse.data.filter((league) => {
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                const matchName = league.name.toLowerCase().includes(q);
                const matchDivision = league.division?.name?.toLowerCase().includes(q);
                if (!matchName && !matchDivision) return false;
            }
            if (selectedPlatform && selectedPlatform !== "all") {
                if (selectedPlatform === "crossplay" && league.platform !== null) return false;
                if (selectedPlatform !== "crossplay" && league.platform !== selectedPlatform) return false;
            }
            return true;
        });
    }, [leaguesResponse?.data, searchQuery, selectedPlatform]);

    const selectableLeagues = useMemo(
        () => filteredLeagues.filter((l) => l.status !== "CANCELLED" && l.status !== "COMPLETED"),
        [filteredLeagues]
    );
    const allSelectableSelected =
        selectableLeagues.length > 0 && selectableLeagues.every((l) => selectedLeagueIds.has(l.id));

    const meta = leaguesResponse?.meta;
    const totalLeagues = meta?.total ?? 0;
    const totalPages = meta?.totalPages ?? 1;
    const currentPageFromMeta = meta?.page ?? 1;
    const startItem = totalLeagues === 0 ? 0 : (currentPageFromMeta - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPageFromMeta * ITEMS_PER_PAGE, totalLeagues);
    const isNewUser = !user?.profile?.displayName;

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_LEAGUES"]}>
            <div className="flex h-screen overflow-hidden bg-muted/20 text-foreground selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0 lg:pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 md:p-8 space-y-8 flex-1">
                        <div className="max-w-7xl mx-auto w-full">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                                <div>
                                    <h2 className="text-2xl font-black font-heading tracking-tight uppercase flex items-center gap-3 text-foreground/90">
                                        <Trophy className="size-8 text-primary" />
                                        Manage Leagues
                                    </h2>
                                    <p className="text-muted-foreground font-medium text-sm mt-1">
                                        View and manage all leagues, registrations, standings, and fixtures.
                                    </p>
                                </div>
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider backdrop-blur-sm self-start md:self-auto">
                                    <ShieldCheck className="size-4" />
                                    Admin Level
                                </div>
                            </div>

                            {/* Filters Glass Container */}
                            <div className="flex flex-col gap-6 p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl shadow-lg relative overflow-hidden mb-8 group">
                                <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/15 transition-colors duration-500" />

                                <div className="flex flex-wrap items-end gap-4 relative z-10">
                                    <div className="w-full md:w-auto flex-1 min-w-[200px] space-y-2">
                                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Search Leagues</Label>
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
                                            <Input
                                                type="text"
                                                placeholder="League name or division..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="w-full h-11 pl-12 pr-4 rounded-xl bg-background/50 border-border/50 focus-visible:ring-primary shadow-inner"
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full sm:w-auto space-y-2">
                                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Platform</Label>
                                        <div className="relative">
                                            <select
                                                value={selectedPlatform}
                                                onChange={(e) => setSelectedPlatform(e.target.value)}
                                                className="h-11 w-full sm:w-44 appearance-none rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm font-medium shadow-inner focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary hover:bg-background/80 transition-colors"
                                            >
                                                <option value="">All Platforms</option>
                                                <option value="crossplay">Cross-play</option>
                                                <option value="PS5">PlayStation 5</option>
                                                <option value="XBOX">Xbox Series X|S</option>
                                                <option value="PC">PC Only</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="w-full sm:w-auto space-y-2">
                                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</Label>
                                        <div className="relative">
                                            <select
                                                value={selectedStatus}
                                                onChange={(e) => handleStatusFilterChange((e.target.value || "") as LeagueStatus | "")}
                                                className="h-11 w-full sm:w-44 appearance-none rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm font-medium shadow-inner focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary hover:bg-background/80 transition-colors"
                                            >
                                                <option value="">All Statuses</option>
                                                {LEAGUE_STATUS_OPTIONS.map((s) => (
                                                    <option key={s} value={s}>
                                                        {LEAGUE_STATUS_LABELS[s]}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="w-full sm:w-auto space-y-2">
                                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Season</Label>
                                        <div className="relative">
                                            <select
                                                value={selectedSeasonId}
                                                onChange={(e) => handleSeasonChange(e.target.value)}
                                                className="h-11 w-full sm:w-44 appearance-none rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm font-medium shadow-inner focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary hover:bg-background/80 transition-colors"
                                            >
                                                <option value="">All Seasons</option>
                                                {seasons.map((s) => (
                                                    <option key={s.id} value={s.id}>
                                                        {s.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 overflow-x-auto pb-2 relative z-10 pt-4 border-t border-border/30">
                                    {TIER_FILTERS.map((tier) => (
                                        <button
                                            key={tier.label}
                                            onClick={() => handleTierChange(tier.value)}
                                            className={cn(
                                                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                selectedTier === tier.value
                                                    ? "bg-primary text-primary-foreground shadow-md"
                                                    : "bg-background/50 text-muted-foreground hover:bg-background/80 hover:text-foreground border border-border/30"
                                            )}
                                        >
                                            <tier.icon className="size-3.5" />
                                            {tier.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {leaguesError && (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <AlertCircle className="size-16 text-destructive mb-4" />
                                    <h3 className="text-xl font-bold mb-2">Failed to load leagues</h3>
                                    <button
                                        onClick={() => refetch()}
                                        className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                    >
                                        <RefreshCw className="size-5" />
                                        Try Again
                                    </button>
                                </div>
                            )}

                            {isLeaguesLoading && (
                                <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border/50 bg-muted/30">
                                                <th className="text-left p-4 w-12" />
                                                <th className="text-left p-4">Name</th>
                                                <th className="text-left p-4">Division</th>
                                                <th className="text-left p-4">Season</th>
                                                <th className="text-left p-4">Tier</th>
                                                <th className="text-left p-4">Platform</th>
                                                <th className="text-left p-4">Status</th>
                                                <th className="text-left p-4">Players</th>
                                                <th className="text-left p-4 w-32">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[...Array(8)].map((_, i) => (
                                                <tr key={i} className="border-b border-border/30">
                                                    <td className="p-4"><div className="h-5 w-5 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-32 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-20 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-16 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-14 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-16 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-4 w-14 bg-muted rounded animate-pulse" /></td>
                                                    <td className="p-4"><div className="h-9 w-20 bg-muted rounded animate-pulse" /></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {!isLeaguesLoading && !leaguesError && filteredLeagues.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-xl font-bold mb-2">No leagues found</h3>
                                    <p className="text-muted-foreground mb-6">
                                        {searchQuery || selectedPlatform || selectedTier
                                            ? "Try adjusting filters."
                                            : "No leagues in the database. Run the backend seed from the backend folder: pnpm prisma db seed"}
                                    </p>
                                    <Link
                                        href="/leagues"
                                        className="px-6 py-3 bg-card border border-border/50 rounded-xl font-bold"
                                    >
                                        Discover Leagues
                                    </Link>
                                </div>
                            )}

                            {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && (
                                <>
                                    {selectedLeagueIds.size > 0 && (
                                        <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 mb-6">
                                            <span className="text-sm font-bold">
                                                {selectedLeagueIds.size} selected
                                            </span>
                                            <button
                                                type="button"
                                                onClick={openBulkEditDates}
                                                disabled={isBulkUpdating || isBulkEditUpdating}
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border/50 bg-card text-sm font-bold hover:bg-muted/50 disabled:opacity-50"
                                            >
                                                <Calendar className="size-4" />
                                                Set dates
                                            </button>
                                            <select
                                                value={bulkStatus}
                                                onChange={(e) => setBulkStatus(e.target.value as LeagueStatus | "")}
                                                className="rounded-xl border border-border/50 bg-card px-4 py-2 text-sm font-medium"
                                            >
                                                <option value="">Update status to...</option>
                                                {LEAGUE_STATUS_OPTIONS.map((s) => (
                                                    <option key={s} value={s}>
                                                        {LEAGUE_STATUS_LABELS[s]}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={handleBulkStatusUpdate}
                                                disabled={!bulkStatus || isBulkUpdating}
                                                className={cn(
                                                    "px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold",
                                                    (!bulkStatus || isBulkUpdating) && "opacity-50 cursor-not-allowed"
                                                )}
                                            >
                                                {isBulkUpdating ? (
                                                    <Loader2 className="size-4 animate-spin inline mr-2" />
                                                ) : null}
                                                Apply
                                            </button>
                                            <button
                                                type="button"
                                                onClick={clearSelection}
                                                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                                            >
                                                Clear selection
                                            </button>
                                        </div>
                                    )}
                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden overflow-x-auto">
                                        <table className="w-full min-w-[800px]">
                                            <thead>
                                                <tr className="border-b border-border/50 bg-muted/30">
                                                    <th className="text-left p-3 w-12">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSelectAll(filteredLeagues)}
                                                            className="p-1 rounded hover:bg-muted"
                                                            title={allSelectableSelected ? "Deselect all" : "Select all (excluding cancelled)"}
                                                        >
                                                            {allSelectableSelected ? (
                                                                <CheckSquare className="size-5 text-primary" />
                                                            ) : (
                                                                <Square className="size-5 text-muted-foreground" />
                                                            )}
                                                        </button>
                                                    </th>
                                                    <th className="text-left p-3 font-semibold text-sm">Name</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Division</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Season</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Tier</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Platform</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Status</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Players</th>
                                                    <th className="text-left p-3 font-semibold text-sm w-40">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredLeagues.map((league) => (
                                                    <AdminLeagueRow
                                                        key={league.id}
                                                        league={league}
                                                        selected={selectedLeagueIds.has(league.id)}
                                                        onToggleSelect={() => toggleLeagueSelection(league.id)}
                                                        onStatusChange={(status) => handleStatusChange(league.id, status)}
                                                        onRecalcStats={(id, name) => setRecalcLeague({ id, name })}
                                                        isRecalculating={isRecalculatingLeague}
                                                    />
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border/50">
                                        <p className="text-sm text-muted-foreground">
                                            Showing {startItem}–{endItem} of {totalLeagues} league{totalLeagues !== 1 ? "s" : ""}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                disabled={currentPageFromMeta <= 1 || isFetching}
                                                className="gap-1"
                                            >
                                                <ChevronLeft className="size-4" />
                                                Previous
                                            </Button>
                                            <span className="text-sm font-medium px-3">
                                                Page {currentPageFromMeta} of {totalPages || 1}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage((p) => p + 1)}
                                                disabled={currentPageFromMeta >= totalPages || isFetching}
                                                className="gap-1"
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

            <Dialog open={pendingDraftLeagueIds !== null} onOpenChange={(open) => !open && setPendingDraftLeagueIds(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Reset league(s) to Draft?</DialogTitle>
                        <DialogDescription>
                            Switching to Draft will reset the league: all fixtures, standings, and registrations will be removed so it can start afresh. Registration dates will be cleared. This cannot be undone.
                            {pendingDraftLeagueIds && pendingDraftLeagueIds.length > 1 && (
                                <span className="block mt-2 font-medium">
                                    {pendingDraftLeagueIds.length} leagues selected.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPendingDraftLeagueIds(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmDraftReset}
                            disabled={isBulkUpdating}
                        >
                            {isBulkUpdating ? <Loader2 className="size-4 animate-spin" /> : null}
                            Yes, reset league{pendingDraftLeagueIds && pendingDraftLeagueIds.length > 1 ? "s" : ""}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={recalcLeague !== null} onOpenChange={(open) => !open && setRecalcLeague(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Recalculate league statistics?</DialogTitle>
                        <DialogDescription>
                            Recompute standings and player statistics for &quot;{recalcLeague?.name}&quot; from match results. Use this after correcting match data or resolving disputes.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRecalcLeague(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmRecalcLeague} disabled={isRecalculatingLeague}>
                            {isRecalculatingLeague ? <Loader2 className="size-4 animate-spin" /> : null}
                            Recalculate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={pendingStatusChange !== null} onOpenChange={(open) => !open && setPendingStatusChange(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Change league status?</DialogTitle>
                        <DialogDescription>
                            {pendingStatusChange && (
                                <>
                                    Change status to <strong>{LEAGUE_STATUS_LABELS[pendingStatusChange.newStatus]}</strong>
                                    {pendingStatusChange.leagueIds.length === 1
                                        ? " for this league?"
                                        : ` for ${pendingStatusChange.leagueIds.length} leagues?`}
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPendingStatusChange(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmStatusChange}
                            disabled={isBulkUpdating}
                        >
                            {isBulkUpdating ? <Loader2 className="size-4 animate-spin" /> : null}
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showBulkEditDates} onOpenChange={setShowBulkEditDates}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Set dates for {selectedLeagueIds.size} league(s)</DialogTitle>
                        <DialogDescription>
                            Set the same season and registration dates for all selected leagues. Leave a field empty to leave it unchanged. Completed/cancelled leagues are skipped.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider">Registration opens (optional)</Label>
                            <Input
                                type="date"
                                value={bulkRegStart}
                                onChange={(e) => setBulkRegStart(e.target.value)}
                                className="h-10 rounded-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider">Registration closes (optional)</Label>
                            <Input
                                type="date"
                                value={bulkRegEnd}
                                onChange={(e) => setBulkRegEnd(e.target.value)}
                                className="h-10 rounded-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider">Season start</Label>
                            <Input
                                type="date"
                                value={bulkSeasonStart}
                                onChange={(e) => setBulkSeasonStart(e.target.value)}
                                className="h-10 rounded-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider">Season end</Label>
                            <Input
                                type="date"
                                value={bulkSeasonEnd}
                                onChange={(e) => setBulkSeasonEnd(e.target.value)}
                                className="h-10 rounded-lg"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowBulkEditDates(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleBulkEditDatesSubmit}
                            disabled={
                                isBulkEditUpdating ||
                                (!bulkEditStatus && !bulkSeasonStart && !bulkSeasonEnd && !bulkRegStart && !bulkRegEnd)
                            }
                        >
                            {isBulkEditUpdating ? <Loader2 className="size-4 animate-spin" /> : null}
                            Apply to selected
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard >
    );
}

export default function AdminLeaguesPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
            <AdminLeaguesContent />
        </Suspense>
    );
}
