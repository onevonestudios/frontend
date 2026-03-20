"use client";

import { Suspense, useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Search, Layers, Trophy, Award, Gamepad2, Star, Loader2, AlertCircle,
    ChevronDown, ChevronLeft, ChevronRight, RefreshCw, ShieldCheck, Settings2, CheckSquare, Square, Calendar, BarChart3,
    Filter, X, CheckCircle, Monitor, CalendarDays, MoreHorizontal, ArrowUpDown
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useUpdateLeagueMutation, useUpdateLeaguesStatusBulkMutation, useUpdateLeaguesBulkMutation, useBulkRegenerateFixturesMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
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
import { Badge } from "@/components/ui/badge";
import { DatePicker } from "@/components/ui/date-picker";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { League, SkillTier } from "@/types";
import type { LeagueStatus } from "@/types/league";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS, LEAGUE_STATUS_LABELS, getLeaguePath } from "@/types/league";
import { toast } from "sonner";
import { format } from "date-fns";
import { dateTimeLocalValueToUtcIso } from "@/lib/utils/date-time";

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
        <tr className={cn("group border-b border-white/5 hover:bg-white/5 transition-colors", selected && "bg-primary/5")}>
            <td className="p-4 align-middle">
                <button
                    type="button"
                    onClick={onToggleSelect}
                    disabled={league.status === "CANCELLED" || league.status === "COMPLETED"}
                    className={cn(
                        "flex items-center justify-center p-1 rounded-md transition-colors",
                        selected ? "text-primary" : "text-muted-foreground hover:text-foreground",
                        (league.status === "CANCELLED" || league.status === "COMPLETED") && "opacity-50 cursor-not-allowed"
                    )}
                >
                    {selected ? (
                        <CheckSquare className="size-5" />
                    ) : (
                        <Square className="size-5" />
                    )}
                </button>
            </td>
            <td className="p-4 align-middle">
                <div className="flex flex-col">
                    <span className="font-bold text-sm text-foreground truncate max-w-[14rem]" title={league.name}>
                        {league.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        ID: {league.id.substring(0, 8)}
                    </span>
                </div>
            </td>
            <td className="p-4 align-middle text-sm text-muted-foreground font-medium">
                {league.division?.name ?? "—"}
            </td>
            <td className="p-4 align-middle text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 opacity-70" />
                    {league.seasonTier?.season?.name ?? "—"}
                </div>
            </td>
            <td className="p-4 align-middle">
                <Badge variant="outline" className={cn("text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider border-none", tierConfig.labelColor, tierConfig.bgColor)}>
                    {tierConfig.label.replace(" Tier", "")}
                </Badge>
            </td>
            <td className="p-4 align-middle">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Monitor className="size-3.5" />
                    {league.platform ? PLATFORM_LABELS[league.platform] : "Cross-play"}
                </div>
            </td>
            <td className="p-4 align-middle">
                <div className="relative">
                    <select
                        value={league.status}
                        onChange={(e) => onStatusChange(e.target.value as LeagueStatus)}
                        disabled={league.status === "CANCELLED" || league.status === "COMPLETED"}
                        className={cn(
                            "h-8 rounded-lg border border-white/10 bg-black/40 pl-2 pr-8 py-1 text-[10px] font-bold uppercase tracking-wider min-w-[8rem] focus:ring-1 focus:ring-primary/50 outline-none transition-all appearance-none cursor-pointer",
                            (league.status === "CANCELLED" || league.status === "COMPLETED") && "opacity-60 cursor-not-allowed",
                            league.status === "IN_PROGRESS" && "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
                            league.status === "REGISTRATION_OPEN" && "text-blue-400 border-blue-500/30 bg-blue-500/10",
                            league.status === "DRAFT" && "text-muted-foreground"
                        )}
                    >
                        {LEAGUE_STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                                {LEAGUE_STATUS_LABELS[s]}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className={cn(
                        "absolute right-1 top-1/2 -translate-y-1/2 size-3 pointer-events-none",
                        league.status === "IN_PROGRESS" && "text-emerald-300",
                        league.status === "REGISTRATION_OPEN" && "text-blue-300",
                        league.status === "REGISTRATION_CLOSED" && "text-white/70",
                        (!league.status || league.status === "DRAFT") && "text-white/60",
                        (league.status === "CANCELLED" || league.status === "COMPLETED") && "text-white/40"
                    )} />
                </div>
            </td>
            <td className="p-4 align-middle text-sm">
                <div className="flex flex-col">
                    <span className="font-bold text-foreground">
                        {league.currentPlayerCount} <span className="text-muted-foreground font-normal">/ {league.maxPlayers}</span>
                    </span>
                    {league.pendingApprovalCount != null && league.pendingApprovalCount > 0 && (
                        <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wide">
                            {league.pendingApprovalCount} pending
                        </span>
                    )}
                </div>
            </td>
            <td className="p-4 align-middle">
                <div className="flex items-center gap-2">
                    <Link
                        href={getLeaguePath(league.id, league)}
                        className="inline-flex items-center justify-center size-8 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                        title="Manage League"
                    >
                        <Settings2 className="size-4" />
                    </Link>
                    
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/10">
                                <MoreHorizontal className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-card border-border/50 backdrop-blur-xl">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem asChild>
                                <Link href={getLeaguePath(league.id, league)} className="cursor-pointer">
                                    <Settings2 className="mr-2 size-4" /> Manage
                                </Link>
                            </DropdownMenuItem>
                            {onRecalcStats && (
                                <DropdownMenuItem 
                                    onClick={() => onRecalcStats(league.id, league.name)}
                                    disabled={isRecalculating}
                                    className="cursor-pointer"
                                >
                                    {isRecalculating ? <Loader2 className="mr-2 size-4 animate-spin" /> : <BarChart3 className="mr-2 size-4" />}
                                    Recalculate Stats
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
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
    const [bulkSeasonStart, setBulkSeasonStart] = useState<Date | undefined>(undefined);
    const [bulkSeasonEnd, setBulkSeasonEnd] = useState<Date | undefined>(undefined);
    const [bulkRegStart, setBulkRegStart] = useState<Date | undefined>(undefined);
    const [bulkRegEnd, setBulkRegEnd] = useState<Date | undefined>(undefined);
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
    const [bulkRegenerateFixtures, { isLoading: isBulkRegenerating }] = useBulkRegenerateFixturesMutation();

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
        setBulkSeasonStart(undefined);
        setBulkSeasonEnd(undefined);
        setBulkRegStart(undefined);
        setBulkRegEnd(undefined);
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
        if (bulkSeasonStart) {
            const iso = new Date(bulkSeasonStart);
            iso.setUTCHours(12, 0, 0, 0);
            body.seasonStartDate = iso.toISOString();
        }
        if (bulkSeasonEnd) {
            const iso = new Date(bulkSeasonEnd);
            iso.setUTCHours(12, 0, 0, 0);
            body.seasonEndDate = iso.toISOString();
        }
        if (bulkRegStart) {
            const iso = new Date(bulkRegStart);
            iso.setUTCHours(12, 0, 0, 0);
            body.registrationStartDate = iso.toISOString();
        }
        if (bulkRegEnd) {
            const iso = new Date(bulkRegEnd);
            iso.setUTCHours(12, 0, 0, 0);
            body.registrationEndDate = iso.toISOString();
        }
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
        } catch (err: unknown) {
            const message =
                err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                    ? (err as { data: { message: string } }).data.message
                    : "Failed to update leagues";
            toast.error(message);
        }
    }, [selectedLeagueIds, bulkEditStatus, bulkSeasonStart, bulkSeasonEnd, bulkRegStart, bulkRegEnd, updateLeaguesBulk, refetch]);

    const handleBulkRegenerateFixtures = useCallback(async () => {
        const leagueIds = Array.from(selectedLeagueIds);
        if (leagueIds.length === 0) return;

        // Filter leagues by status - only DRAFT, REGISTRATION_OPEN, or REGISTRATION_CLOSED can be regenerated
        const validStatuses: LeagueStatus[] = ["DRAFT", "REGISTRATION_OPEN", "REGISTRATION_CLOSED"];
        const invalidStatuses: LeagueStatus[] = ["IN_PROGRESS", "COMPLETED", "CANCELLED"];

        const allLeagues = leaguesResponse?.data || [];
        const selectedLeagues = allLeagues.filter((league) => leagueIds.includes(league.id));
        
        const validLeagues = selectedLeagues.filter((league) => 
            validStatuses.includes(league.status as LeagueStatus)
        );
        const invalidLeagues = selectedLeagues.filter((league) => 
            invalidStatuses.includes(league.status as LeagueStatus)
        );

        if (validLeagues.length === 0) {
            toast.error("No eligible leagues selected. Only DRAFT, REGISTRATION_OPEN, or REGISTRATION_CLOSED leagues can have fixtures regenerated.");
            return;
        }

        if (invalidLeagues.length > 0) {
            toast.warning(
                `${invalidLeagues.length} league(s) skipped (status: ${invalidLeagues.map(l => l.status).join(", ")})`
            );
        }

        try {
            const validLeagueIds = validLeagues.map((league) => league.id);
            const result = await bulkRegenerateFixtures({ leagueIds: validLeagueIds }).unwrap();

            setSelectedLeagueIds(new Set());

            if (result.successCount > 0) {
                toast.success(`${result.successCount} league(s) fixtures regenerated`);
                refetch();
            }
            if (result.failCount > 0) {
                const failedLeagues = result.results
                    .filter((r) => !r.success)
                    .map((r) => {
                        const league = allLeagues.find((l) => l.id === r.leagueId);
                        return league ? `${league.name}: ${r.error || "Unknown error"}` : r.error || "Unknown error";
                    });
                toast.error(`${result.failCount} league(s) failed: ${failedLeagues.slice(0, 3).join(", ")}${failedLeagues.length > 3 ? "..." : ""}`);
            }
        } catch (err: unknown) {
            const message =
                err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                    ? (err as { data: { message: string } }).data.message
                    : "Failed to regenerate fixtures";
            toast.error(message);
        }
    }, [selectedLeagueIds, leaguesResponse?.data, bulkRegenerateFixtures, refetch]);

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
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20">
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

                    <div className="max-w-[1600px] mx-auto w-full p-4 md:p-6 lg:p-8 space-y-8 pb-20">
                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-950 via-slate-950 to-black p-8 md:p-12 shadow-2xl group">
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
                            <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none group-hover:bg-indigo-500/30 transition-colors duration-700" />
                            
                            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                                <div>
                                    <Badge variant="outline" className="mb-4 bg-primary/10 text-primary border-primary/20 px-3 py-1 uppercase tracking-widest text-[10px] font-black">
                                        Administration
                                    </Badge>
                                    <h2 className="text-4xl md:text-5xl font-black font-heading text-white tracking-tight leading-none mb-4">
                                        League Management
                                    </h2>
                                    <p className="text-indigo-200/60 font-medium text-lg max-w-2xl leading-relaxed">
                                        Create, monitor, and manage leagues across all divisions and seasons. Handle statuses, dates, and fixtures from a central command center.
                                    </p>
                                </div>
                                <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-2xl backdrop-blur-md">
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                                        <Trophy className="size-5" />
                                        <span className="font-bold tabular-nums">{totalLeagues}</span>
                                    </div>
                                    <div className="h-8 w-px bg-white/10" />
                                    <Badge variant="secondary" className="bg-amber-500/10 text-amber-400 border-amber-500/20">
                                        <ShieldCheck className="mr-1.5 size-3.5" /> Admin Access
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Filters Glass Container */}
                        <div className="flex flex-col gap-6 p-6 md:p-8 rounded-[2rem] border border-white/10 bg-card/40 backdrop-blur-xl shadow-xl relative overflow-hidden group">
                            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none transition-colors duration-500" />

                            <div className="flex flex-wrap items-end gap-4 relative z-10">
                                <div className="w-full lg:w-auto flex-1 min-w-[240px] space-y-2">
                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pl-1">Search Leagues</Label>
                                    <div className="relative group/search">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within/search:text-primary transition-colors pointer-events-none" />
                                        <Input
                                            type="text"
                                            placeholder="League name or division..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full h-12 pl-11 pr-4 rounded-xl bg-black/20 border-white/10 focus-visible:ring-primary focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/50"
                                        />
                                    </div>
                                </div>

                                <div className="w-full sm:w-auto space-y-2">
                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pl-1">Platform</Label>
                                    <div className="relative">
                                        <select
                                            value={selectedPlatform}
                                            onChange={(e) => setSelectedPlatform(e.target.value)}
                                            className="h-12 w-full sm:w-48 appearance-none rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm font-medium focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 hover:bg-black/30 transition-colors cursor-pointer"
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
                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pl-1">Status</Label>
                                    <div className="relative">
                                        <select
                                            value={selectedStatus}
                                            onChange={(e) => handleStatusFilterChange((e.target.value || "") as LeagueStatus | "")}
                                            className="h-12 w-full sm:w-48 appearance-none rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm font-medium focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 hover:bg-black/30 transition-colors cursor-pointer"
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
                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pl-1">Season</Label>
                                    <div className="relative">
                                        <select
                                            value={selectedSeasonId}
                                            onChange={(e) => handleSeasonChange(e.target.value)}
                                            className="h-12 w-full sm:w-48 appearance-none rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm font-medium focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 hover:bg-black/30 transition-colors cursor-pointer"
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

                            <div className="flex items-center gap-2 overflow-x-auto pb-2 relative z-10 pt-4 border-t border-white/5 scrollbar-thin scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20">
                                {TIER_FILTERS.map((tier) => (
                                    <button
                                        key={tier.label}
                                        onClick={() => handleTierChange(tier.value)}
                                        className={cn(
                                            "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap border",
                                            selectedTier === tier.value
                                                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                                : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white border-white/5 hover:border-white/10"
                                        )}
                                    >
                                        <tier.icon className="size-3.5" />
                                        {tier.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {leaguesError && (
                            <div className="flex flex-col items-center justify-center py-20 text-center rounded-[2rem] border border-red-500/20 bg-red-500/5">
                                <AlertCircle className="size-16 text-red-500 mb-6 animate-pulse" />
                                <h3 className="text-2xl font-black font-heading text-red-500 mb-2">Failed to load leagues</h3>
                                <p className="text-muted-foreground mb-8">Something went wrong while fetching the data.</p>
                                <Button
                                    onClick={() => refetch()}
                                    className="px-8 h-12 rounded-xl font-bold uppercase tracking-wider bg-red-500 hover:bg-red-600 text-white"
                                >
                                    <RefreshCw className="mr-2 size-4" />
                                    Try Again
                                </Button>
                            </div>
                        )}

                        {isLeaguesLoading && (
                            <div className="rounded-[2rem] border border-white/10 bg-card/40 overflow-hidden backdrop-blur-sm">
                                <div className="p-8 space-y-4">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="flex items-center gap-4 animate-pulse">
                                            <div className="h-12 w-12 bg-white/5 rounded-xl" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 w-1/4 bg-white/5 rounded-md" />
                                                <div className="h-3 w-1/3 bg-white/5 rounded-md" />
                                            </div>
                                            <div className="h-8 w-24 bg-white/5 rounded-lg" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {!isLeaguesLoading && !leaguesError && filteredLeagues.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-24 text-center rounded-[2rem] border border-dashed border-white/10 bg-white/5">
                                <div className="p-6 rounded-full bg-white/5 mb-6">
                                    <Trophy className="size-12 text-muted-foreground/50" />
                                </div>
                                <h3 className="text-2xl font-black font-heading text-white mb-2">No leagues found</h3>
                                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                                    {searchQuery || selectedPlatform || selectedTier
                                        ? "No leagues match your current filters. Try adjusting them."
                                        : "No leagues in the database. Run the backend seed command to generate initial data."}
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setSelectedPlatform("");
                                        setSelectedStatus("");
                                        setSelectedTier(null);
                                    }}
                                    className="h-12 px-8 rounded-xl font-bold uppercase tracking-wider border-white/10 bg-white/5 hover:bg-white/10 text-white"
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        )}

                        {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && (
                            <>
                                {selectedLeagueIds.size > 0 && (
                                    <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-xl animate-in slide-in-from-top-4 fade-in duration-300">
                                        <span className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                                            <CheckCircle className="size-3.5" />
                                            {selectedLeagueIds.size} selected
                                        </span>
                                        <div className="h-6 w-px bg-primary/20" />
                                        <Button
                                            type="button"
                                            onClick={openBulkEditDates}
                                            disabled={isBulkUpdating || isBulkEditUpdating || isBulkRegenerating}
                                            size="sm"
                                            variant="secondary"
                                            className="h-9 rounded-lg text-xs font-bold uppercase tracking-wider"
                                        >
                                            <Calendar className="mr-2 size-3.5" />
                                            Set dates
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={handleBulkRegenerateFixtures}
                                            disabled={isBulkUpdating || isBulkEditUpdating || isBulkRegenerating}
                                            size="sm"
                                            variant="secondary"
                                            className="h-9 rounded-lg text-xs font-bold uppercase tracking-wider"
                                        >
                                            {isBulkRegenerating ? (
                                                <Loader2 className="mr-2 size-3.5 animate-spin" />
                                            ) : (
                                                <RefreshCw className="mr-2 size-3.5" />
                                            )}
                                            Regenerate fixtures
                                        </Button>
                                        <div className="flex items-center gap-2">
                                            <select
                                                value={bulkStatus}
                                                onChange={(e) => setBulkStatus(e.target.value as LeagueStatus | "")}
                                                className="h-9 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary/50"
                                            >
                                                <option value="">Update status to...</option>
                                                {LEAGUE_STATUS_OPTIONS.map((s) => (
                                                    <option key={s} value={s}>
                                                        {LEAGUE_STATUS_LABELS[s]}
                                                    </option>
                                                ))}
                                            </select>
                                            <Button
                                                onClick={handleBulkStatusUpdate}
                                                disabled={!bulkStatus || isBulkUpdating}
                                                size="sm"
                                                className="h-9 rounded-lg text-xs font-bold uppercase tracking-wider"
                                            >
                                                {isBulkUpdating ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <CheckCircle className="mr-2 size-3.5" />}
                                                Apply
                                            </Button>
                                        </div>
                                        <div className="flex-1" />
                                        <button
                                            type="button"
                                            onClick={clearSelection}
                                            className="text-xs font-bold text-muted-foreground hover:text-white uppercase tracking-wider transition-colors"
                                        >
                                            Clear selection
                                        </button>
                                    </div>
                                )}

                                <div className="rounded-[2rem] border border-white/10 bg-card/40 backdrop-blur-xl overflow-hidden shadow-xl">
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[1000px]">
                                            <thead>
                                                <tr className="border-b border-white/10 bg-white/5">
                                                    <th className="text-left p-4 w-12">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSelectAll(filteredLeagues)}
                                                            className="flex items-center justify-center p-1 rounded-md hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
                                                            title={allSelectableSelected ? "Deselect all" : "Select all (excluding cancelled)"}
                                                        >
                                                            {allSelectableSelected ? (
                                                                <CheckSquare className="size-5 text-primary" />
                                                            ) : (
                                                                <Square className="size-5" />
                                                            )}
                                                        </button>
                                                    </th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">League Name</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Division</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Season</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Tier</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Platform</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Status</th>
                                                    <th className="text-left p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Players</th>
                                                    <th className="text-right p-4 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Actions</th>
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
                                </div>

                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 px-2">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Showing <span className="text-foreground font-bold">{startItem}–{endItem}</span> of <span className="text-foreground font-bold">{totalLeagues}</span> leagues
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            disabled={currentPageFromMeta <= 1 || isFetching}
                                            className="h-9 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider"
                                        >
                                            <ChevronLeft className="mr-1 size-3.5" />
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1 px-2">
                                            <span className="text-xs font-bold text-foreground">{currentPageFromMeta}</span>
                                            <span className="text-xs text-muted-foreground">/</span>
                                            <span className="text-xs font-medium text-muted-foreground">{totalPages || 1}</span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => p + 1)}
                                            disabled={currentPageFromMeta >= totalPages || isFetching}
                                            className="h-9 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider"
                                        >
                                            Next
                                            <ChevronRight className="ml-1 size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </main>
            </div>

            <Dialog open={pendingDraftLeagueIds !== null} onOpenChange={(open) => !open && setPendingDraftLeagueIds(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-rose-600" />
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-red-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                                <AlertCircle className="size-10 text-red-500 drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Reset league(s) to Draft?
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                Switching to Draft will reset the league: all fixtures, standings, and registrations will be removed so it can start afresh. Registration dates will be cleared. <span className="font-bold text-red-500 ml-1">This cannot be undone.</span>
                                {pendingDraftLeagueIds && pendingDraftLeagueIds.length > 1 && (
                                    <span className="block mt-2 font-bold text-gray-900">
                                        {pendingDraftLeagueIds.length} leagues selected.
                                    </span>
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                            <Button variant="destructive" onClick={handleConfirmDraftReset} disabled={isBulkUpdating} className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-red-500/20 m-0">
                                {isBulkUpdating ? <Loader2 className="size-4 animate-spin mr-2" /> : null} Yes, reset league{pendingDraftLeagueIds && pendingDraftLeagueIds.length > 1 ? "s" : ""}
                            </Button>
                            <Button variant="ghost" onClick={() => setPendingDraftLeagueIds(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={recalcLeague !== null} onOpenChange={(open) => !open && setRecalcLeague(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                                <RefreshCw className="size-10 text-primary drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Recalculate statistics?
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                Recompute standings and player statistics for <span className="font-bold text-gray-900">"{recalcLeague?.name}"</span> from match results. Use this after correcting match data or resolving disputes.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                            <Button onClick={handleConfirmRecalcLeague} disabled={isRecalculatingLeague} className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest bg-primary hover:bg-primary/90 text-white hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                                {isRecalculatingLeague ? <Loader2 className="size-4 animate-spin mr-2" /> : <RefreshCw className="size-4 mr-2" />} Recalculate
                            </Button>
                            <Button variant="ghost" onClick={() => setRecalcLeague(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={pendingStatusChange !== null} onOpenChange={(open) => !open && setPendingStatusChange(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                                <Settings2 className="size-10 text-primary drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Change league status?
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                {pendingStatusChange && (
                                    <>
                                        Change status to <span className="font-bold text-gray-900">{LEAGUE_STATUS_LABELS[pendingStatusChange.newStatus]}</span>
                                        {pendingStatusChange.leagueIds.length === 1
                                            ? " for this league?"
                                            : ` for ${pendingStatusChange.leagueIds.length} leagues?`}
                                    </>
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                            <Button onClick={handleConfirmStatusChange} disabled={isBulkUpdating} className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                                {isBulkUpdating ? <Loader2 className="size-4 animate-spin mr-2" /> : <CheckCircle className="size-4 mr-2" />} Confirm
                            </Button>
                            <Button variant="ghost" onClick={() => setPendingStatusChange(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={showBulkEditDates} onOpenChange={setShowBulkEditDates}>
                <DialogContent className="sm:max-w-2xl bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                    
                    <div className="p-8 sm:p-10 relative z-10">
                        <DialogHeader className="mb-6 space-y-3">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                                    <Calendar className="size-5 text-primary" />
                                </div>
                                Set dates for {selectedLeagueIds.size} league(s)
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                Set the same season and registration date-times for all selected leagues. Times use your browser&apos;s local timezone and are stored as UTC. Leave a field empty to leave it unchanged. Completed/cancelled leagues are skipped.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-6 py-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Reg. opens</Label>
                                    <DatePicker
                                        date={bulkRegStart}
                                        setDate={setBulkRegStart}
                                        placeholder="Select date & time"
                                        showTime
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Reg. closes</Label>
                                    <DatePicker
                                        date={bulkRegEnd}
                                        setDate={setBulkRegEnd}
                                        placeholder="Select date & time"
                                        showTime
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Season start</Label>
                                    <DatePicker
                                        date={bulkSeasonStart}
                                        setDate={setBulkSeasonStart}
                                        placeholder="Select date & time"
                                        showTime
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Season end</Label>
                                    <DatePicker
                                        date={bulkSeasonEnd}
                                        setDate={setBulkSeasonEnd}
                                        placeholder="Select date & time"
                                        showTime
                                    />
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="pt-6 mt-2 flex flex-row justify-end space-x-3 border-t border-gray-100">
                            <Button variant="ghost" onClick={() => setShowBulkEditDates(false)} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-200 hover:bg-gray-50">
                                Cancel
                            </Button>
                            <Button
                                onClick={handleBulkEditDatesSubmit}
                                disabled={
                                    isBulkEditUpdating ||
                                    (!bulkEditStatus && !bulkSeasonStart && !bulkSeasonEnd && !bulkRegStart && !bulkRegEnd)
                                }
                                className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all bg-primary hover:bg-primary/90 text-white"
                            >
                                {isBulkEditUpdating ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Apply to selected
                            </Button>
                        </DialogFooter>
                    </div>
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