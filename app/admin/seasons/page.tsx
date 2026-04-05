"use client";

import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarRange, Plus, Loader2, AlertCircle, ShieldCheck, ChevronRight, Info, Trash2, DollarSign, Save, MoreVertical, List, BarChart3, Pencil, CalendarDays, CheckCircle2, Clock, Layers, TrendingUp, History
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetSeasonsQuery,
    useGetSeasonTiersQuery,
    useCreateSeasonMutation,
    useUpdateSeasonMutation,
    useUpdateSeasonTierMutation,
    useDeleteSeasonMutation,
    type SeasonDto,
    type SeasonTierDto,
    type CreateSeasonBody,
    type SeasonPeriodStatus,
} from "@/lib/redux/features/seasons/seasonsApiSlice";
import { useGetActiveGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { useRecalculateSeasonStatisticsMutation } from "@/lib/redux/features/statistics/statisticsApiSlice";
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
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { SkillTier } from "@/types/league";

const SKILL_TIERS: SkillTier[] = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"];

/** Light `color-scheme` + WebKit picker sizing so the calendar control stays visible in modals (esp. when the app uses dark scheme). */
const ADMIN_DATETIME_LOCAL_INPUT_CLASS =
    "h-12 rounded-xl border-gray-200 bg-white pr-10 text-gray-900 [color-scheme:light] focus:border-primary focus:ring-primary/20 transition-all font-semibold text-sm [&::-webkit-calendar-picker-indicator]:size-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100";

function formatCentsToDisplay(cents: number, isEntryFee: boolean): string {
    if (isEntryFee && cents === 0) return "FREE";
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function SeasonTiersPricing({
    seasonId,
    tiers,
    editingTierId,
    setEditingTierId,
    tierEditDraft,
    setTierEditDraft,
    onSave,
    isUpdatingTier,
}: {
    seasonId: string;
    tiers: SeasonTierDto[];
    editingTierId: string | null;
    setEditingTierId: (id: string | null) => void;
    tierEditDraft: { entryFeeCents: number; grandPrizeCents: number };
    setTierEditDraft: (d: { entryFeeCents: number; grandPrizeCents: number }) => void;
    onSave: (seasonId: string, tier: SeasonTierDto) => Promise<void>;
    isUpdatingTier: boolean;
}) {
    if (tiers.length === 0) {
        return <p className="text-sm text-muted-foreground p-6 text-center italic">No tiers configured. Tiers are created with the season.</p>;
    }
    return (
        <div className="p-6 bg-gradient-to-b from-gray-50/80 to-white/50 rounded-b-2xl border-t border-border/40 shadow-inner animate-in slide-in-from-top-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                <DollarSign className="size-4" />
                Tier Pricing Configuration
            </h4>
            <div className="rounded-xl border border-border/50 bg-white shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50/80 border-b border-border/50">
                            <th className="text-left px-5 py-3 font-bold text-xs text-muted-foreground uppercase tracking-wider">Tier</th>
                            <th className="text-left px-5 py-3 font-bold text-xs text-muted-foreground uppercase tracking-wider">Entry Fee</th>
                            <th className="text-left px-5 py-3 font-bold text-xs text-muted-foreground uppercase tracking-wider">Grand Prize</th>
                            <th className="text-right px-5 py-3 font-bold text-xs text-muted-foreground uppercase tracking-wider w-36">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tiers.map((tier) => {
                            const isEditing = editingTierId === tier.id;
                            const grandPrizeCents = tier.grandPrizeCents ?? 0;
                            return (
                                <tr key={tier.id} className="border-b border-border/30 last:border-0 hover:bg-gray-50/50 transition-colors">
                                    <td className="px-5 py-3.5 font-medium">
                                        <Badge variant="outline" className="font-bold text-xs bg-white shadow-sm border-gray-200 uppercase tracking-widest px-3 py-1">
                                            {tier.tier}
                                        </Badge>
                                    </td>
                                    {isEditing ? (
                                        <>
                                            <td className="px-5 py-3.5">
                                                <div className="relative max-w-[120px]">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">$</span>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        value={tierEditDraft.entryFeeCents / 100}
                                                        onChange={(e) => setTierEditDraft({ ...tierEditDraft, entryFeeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                        className="h-9 pl-6 text-sm font-semibold rounded-lg focus-visible:ring-primary/30"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="relative max-w-[120px]">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">$</span>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        value={tierEditDraft.grandPrizeCents / 100}
                                                        onChange={(e) => setTierEditDraft({ ...tierEditDraft, grandPrizeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                        className="h-9 pl-6 text-sm font-semibold rounded-lg focus-visible:ring-primary/30"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setEditingTierId(null)}
                                                        className="h-8 px-3 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-gray-900 rounded-lg"
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => onSave(seasonId, tier)}
                                                        disabled={isUpdatingTier}
                                                        className="h-8 px-4 text-xs font-bold uppercase tracking-wider rounded-lg shadow-md shadow-primary/20"
                                                    >
                                                        {isUpdatingTier ? <Loader2 className="size-3.5 animate-spin mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
                                                        Save
                                                    </Button>
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-5 py-3.5 font-bold text-gray-700">{formatCentsToDisplay(tier.entryFeeCents, true)}</td>
                                            <td className="px-5 py-3.5 font-bold text-gray-700">{formatCentsToDisplay(grandPrizeCents, false)}</td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditingTierId(tier.id);
                                                        setTierEditDraft({ entryFeeCents: tier.entryFeeCents, grandPrizeCents });
                                                    }}
                                                    className="h-8 px-3 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary hover:bg-primary/10 rounded-lg"
                                                >
                                                    <Pencil className="size-3.5 mr-1.5" />
                                                    Edit
                                                </Button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const STATUS_LABELS: Record<string, string> = {
    DRAFT: "Draft",
    ACTIVE: "Active",
    ENDED: "Ended",
};

/** Top-level season: only DRAFT may be deleted (ACTIVE = in progress, ENDED = finished). */
function seasonAllowsDelete(status: SeasonPeriodStatus): boolean {
    return status === "DRAFT";
}

function formatDate(d: string) {
    try {
        return new Date(d).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return d;
    }
}

export default function AdminSeasonsPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: seasons = [], isLoading: isSeasonsLoading, refetch } = useGetSeasonsQuery();
    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const [expandedSeasonId, setExpandedSeasonId] = useState<string | null>(null);
    const { data: expandedTiers } = useGetSeasonTiersQuery(expandedSeasonId ?? "", { skip: !expandedSeasonId });
    
    const [createSeason, { isLoading: isCreating }] = useCreateSeasonMutation();
    const [updateSeason, { isLoading: isUpdatingSeason }] = useUpdateSeasonMutation();
    const [updateSeasonTier, { isLoading: isUpdatingTier }] = useUpdateSeasonTierMutation();
    const [deleteSeason, { isLoading: isDeleting }] = useDeleteSeasonMutation();
    const [recalculateSeasonStatistics, { isLoading: isRecalculatingSeason }] = useRecalculateSeasonStatisticsMutation();
    
    const [deletingSeasonId, setDeletingSeasonId] = useState<string | null>(null);
    const [seasonToDelete, setSeasonToDelete] = useState<{ id: string; name: string } | null>(null);
    const [recalcSeasonId, setRecalcSeasonId] = useState<string | null>(null);
    const [seasonToEdit, setSeasonToEdit] = useState<SeasonDto | null>(null);
    const [editForm, setEditForm] = useState<{ name: string; startDate: string; endDate: string; status: SeasonPeriodStatus }>({
        name: "",
        startDate: "",
        endDate: "",
        status: "DRAFT",
    });
    const [pendingStatusChange, setPendingStatusChange] = useState<{
        seasonId: string;
        seasonName: string;
        currentStatus: SeasonPeriodStatus;
        newStatus: SeasonPeriodStatus;
    } | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingTierId, setEditingTierId] = useState<string | null>(null);
    const [tierEditDraft, setTierEditDraft] = useState<{ entryFeeCents: number; grandPrizeCents: number }>({ entryFeeCents: 0, grandPrizeCents: 0 });
    const [form, setForm] = useState<CreateSeasonBody>({
        name: "",
        year: new Date().getFullYear(),
        quarter: 1,
        startDate: "",
        endDate: "",
        maxPlayersPerLeague: 20,
    });
    const [tierPricingDollars, setTierPricingDollars] = useState<Partial<Record<SkillTier, { entryFee: number; grandPrize: number }>>>({});
    const [seasonGameVersionScope, setSeasonGameVersionScope] = useState<"all" | "single">("all");
    const [singleSeasonGameVersionCode, setSingleSeasonGameVersionCode] = useState("");

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const activeSeasonsCount = seasons.filter(s => s.status === "ACTIVE").length;
    const draftSeasonsCount = seasons.filter(s => s.status === "DRAFT").length;
    const endedSeasonsCount = seasons.filter(s => s.status === "ENDED").length;

    const openCreateSeasonModal = () => {
        setSeasonGameVersionScope("all");
        const first = activeGameVersions[0]?.code ?? "";
        setSingleSeasonGameVersionCode(first);
        setShowCreateForm(true);
    };

    useEffect(() => {
        if (!showCreateForm || activeGameVersions.length === 0) return;
        setSingleSeasonGameVersionCode((prev) =>
            prev && activeGameVersions.some((g) => g.code === prev) ? prev : activeGameVersions[0].code,
        );
    }, [showCreateForm, activeGameVersions]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.startDate || !form.endDate) return;
        const maxPlayers = form.maxPlayersPerLeague ?? 20;
        if (maxPlayers < 10 || maxPlayers > 30) {
            toast.error("Max players per league must be between 10 and 30");
            return;
        }
        const tierEntryFees: CreateSeasonBody["tierEntryFees"] = {};
        for (const tier of SKILL_TIERS) {
            const d = tierPricingDollars[tier];
            if (d && (d.entryFee > 0 || d.grandPrize > 0)) {
                tierEntryFees[tier] = {
                    entryFeeCents: Math.round((d.entryFee ?? 0) * 100),
                    grandPrizeCents: Math.round((d.grandPrize ?? 0) * 100),
                    currency: "USD",
                };
            }
        }
        if (seasonGameVersionScope === "single") {
            const code = singleSeasonGameVersionCode.trim();
            if (!code) {
                toast.error("Select a game version");
                return;
            }
        }

        try {
            await createSeason({
                ...form,
                maxPlayersPerLeague: maxPlayers,
                ...(seasonGameVersionScope === "single" && singleSeasonGameVersionCode.trim()
                    ? { gameVersionCode: singleSeasonGameVersionCode.trim() }
                    : {}),
                ...(Object.keys(tierEntryFees).length > 0 ? { tierEntryFees } : {}),
            }).unwrap();
            setShowCreateForm(false);
            setForm({ name: "", year: new Date().getFullYear(), quarter: 1, startDate: "", endDate: "", maxPlayersPerLeague: 20 });
            setSeasonGameVersionScope("all");
            setSingleSeasonGameVersionCode(activeGameVersions[0]?.code ?? "");
            setTierPricingDollars({});
            toast.success("Season created successfully");
        } catch {
            toast.error("Failed to create season");
        }
    };

    const handleConfirmStatusChange = async () => {
        if (!pendingStatusChange) return;
        try {
            await updateSeason({
                seasonId: pendingStatusChange.seasonId,
                body: { status: pendingStatusChange.newStatus },
            }).unwrap();
            setPendingStatusChange(null);
            toast.success(`Season status updated to ${STATUS_LABELS[pendingStatusChange.newStatus]}`);
        } catch {
            toast.error("Failed to update status");
        }
    };

    const openEditSeason = (season: SeasonDto) => {
        setSeasonToEdit(season);
        setEditForm({
            name: season.name,
            startDate: season.startDate ? season.startDate.slice(0, 16) : "",
            endDate: season.endDate ? season.endDate.slice(0, 16) : "",
            status: season.status,
        });
    };

    const handleSaveEditSeason = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!seasonToEdit) return;
        if (!editForm.name.trim() || !editForm.startDate || !editForm.endDate) {
            toast.error("Name and dates are required");
            return;
        }
        const startDate = new Date(editForm.startDate).toISOString();
        const endDate = new Date(editForm.endDate).toISOString();
        if (new Date(startDate) >= new Date(endDate)) {
            toast.error("End date must be after start date");
            return;
        }
        try {
            await updateSeason({
                seasonId: seasonToEdit.id,
                body: {
                    name: editForm.name.trim(),
                    startDate,
                    endDate,
                    status: editForm.status,
                },
            }).unwrap();
            toast.success("Season updated");
            setSeasonToEdit(null);
        } catch {
            toast.error("Failed to update season");
        }
    };

    const handleSaveTierPricing = async (seasonId: string, tier: SeasonTierDto) => {
        try {
            await updateSeasonTier({
                seasonId,
                tierId: tier.id,
                body: { entryFeeCents: tierEditDraft.entryFeeCents, grandPrizeCents: tierEditDraft.grandPrizeCents },
            }).unwrap();
            setEditingTierId(null);
            toast.success("Tier pricing updated");
        } catch {
            toast.error("Failed to update tier pricing");
        }
    };

    const handleConfirmDelete = async () => {
        if (!seasonToDelete) return;
        setDeletingSeasonId(seasonToDelete.id);
        try {
            await deleteSeason(seasonToDelete.id).unwrap();
            setSeasonToDelete(null);
            toast.success("Season deleted");
        } catch (e: unknown) {
            const message =
                e && typeof e === "object" && "data" in e && e.data && typeof (e.data as { message?: string }).message === "string"
                    ? (e.data as { message: string }).message
                    : "Failed to delete season";
            toast.error(message);
        } finally {
            setDeletingSeasonId(null);
        }
    };

    const handleConfirmRecalcSeason = async () => {
        if (!recalcSeasonId) return;
        try {
            await recalculateSeasonStatistics(recalcSeasonId).unwrap();
            toast.success("Season statistics recalculated");
            setRecalcSeasonId(null);
        } catch (e: unknown) {
            const message = e && typeof e === "object" && "data" in e && e.data && typeof (e.data as { message?: string }).message === "string"
                ? (e.data as { message: string }).message
                : "Failed to recalculate statistics";
            toast.error(message);
        }
    };

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    const isNewUser = !user?.profile?.displayName;

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_SEASONS"]}>
            <div className="flex h-screen overflow-hidden bg-gray-50/50">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/seasons"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 right-0 h-[40vh] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none -z-10" />

                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-10 max-w-[1600px] mx-auto w-full relative z-10">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight font-heading flex items-center gap-4 text-gray-900">
                                    <div className="p-3 rounded-2xl bg-white shadow-xl shadow-primary/10 border border-primary/10 text-primary">
                                        <CalendarRange className="size-7" />
                                    </div>
                                    Seasons
                                </h1>
                                <p className="text-gray-500 mt-3 text-base font-medium max-w-2xl leading-relaxed">
                                    Manage competitive seasons across the platform. Creating a season automatically generates leagues for all divisions.
                                </p>
                            </div>
                            <Button
                                onClick={openCreateSeasonModal}
                                className="shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98] font-bold h-14 px-8 rounded-xl uppercase tracking-widest"
                            >
                                <Plus className="mr-2 h-5 w-5" />
                                Create Season
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="relative overflow-hidden border-border/50 bg-white/80 backdrop-blur-xl shadow-lg shadow-gray-200/50 hover:shadow-xl transition-all rounded-[2rem]">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none" />
                                <CardHeader className="pb-2 relative z-10">
                                    <CardTitle className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                        <Layers className="size-4 text-primary" /> Total Seasons
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <div className="text-5xl font-black font-heading tracking-tight text-gray-900">{seasons.length}</div>
                                </CardContent>
                            </Card>
                            
                            <Card className="relative overflow-hidden border-border/50 bg-white/80 backdrop-blur-xl shadow-lg shadow-emerald-500/10 hover:shadow-xl transition-all rounded-[2rem]">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none" />
                                <CardHeader className="pb-2 relative z-10">
                                    <CardTitle className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                        <TrendingUp className="size-4 text-emerald-500" /> Active
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <div className="text-5xl font-black font-heading tracking-tight text-emerald-500 drop-shadow-sm">{activeSeasonsCount}</div>
                                </CardContent>
                            </Card>
                            
                            <Card className="relative overflow-hidden border-border/50 bg-white/80 backdrop-blur-xl shadow-lg shadow-amber-500/10 hover:shadow-xl transition-all rounded-[2rem]">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none" />
                                <CardHeader className="pb-2 relative z-10">
                                    <CardTitle className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                        <Clock className="size-4 text-amber-500" /> Draft / Upcoming
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <div className="flex items-end gap-3">
                                        <div className="text-5xl font-black font-heading tracking-tight text-amber-500 drop-shadow-sm">{draftSeasonsCount}</div>
                                        <div className="text-sm font-bold text-gray-400 mb-2">/ {endedSeasonsCount} Ended</div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="rounded-[2rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 overflow-hidden flex flex-col">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
                                    <Info className="h-4 w-4" />
                                </div>
                                <span className="text-sm text-gray-600 font-medium">Season status is derived from its leagues. Manage individual leagues to open or close registration.</span>
                            </div>

                            {isSeasonsLoading ? (
                                <div className="flex flex-col items-center justify-center py-32">
                                    <div className="relative size-16 mb-4">
                                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                                        <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-lg">
                                            <Loader2 className="size-8 animate-spin text-primary" />
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-sm">Loading Seasons...</p>
                                </div>
                            ) : seasons.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-24 text-center px-4">
                                    <div className="relative size-24 mb-6">
                                        <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full" />
                                        <div className="relative size-full bg-white border border-gray-200 rounded-[2rem] flex items-center justify-center shadow-xl shadow-gray-200/50 rotate-3 transition-transform hover:rotate-0">
                                            <CalendarRange className="size-10 text-primary/50" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-black font-heading tracking-tight mb-3">No seasons yet</h3>
                                    <p className="text-gray-500 font-medium mb-8 max-w-md leading-relaxed">
                                        Create a season to generate all division leagues (DRAFT). Then open registration per league when ready.
                                    </p>
                                    <Button onClick={openCreateSeasonModal} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20">
                                        Create First Season
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-white">
                                                <th className="text-left px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500">Season Name</th>
                                                <th className="text-left px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500">Period</th>
                                                <th className="text-left px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500">Dates</th>
                                                <th className="text-center px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500">Leagues</th>
                                                <th className="text-left px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500">Status</th>
                                                <th className="text-right px-6 py-5 font-bold text-xs uppercase tracking-widest text-gray-500 w-[200px]">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {seasons.map((season) => {
                                                const leagueCount = season.leagueCount ?? season._count?.leagues ?? 0;
                                                const isExpanded = expandedSeasonId === season.id;
                                                return (
                                                    <Fragment key={season.id}>
                                                        <tr className={cn(
                                                            "border-b border-gray-100 transition-all group",
                                                            isExpanded ? "bg-primary/5" : "hover:bg-gray-50/50"
                                                        )}>
                                                            <td className="px-6 py-5 font-bold text-base text-gray-900">
                                                                <div className="flex items-center gap-3">
                                                                    {season.name}
                                                                    {season.status === "ACTIVE" && (
                                                                        <span className="relative flex size-2.5">
                                                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                                            <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500"></span>
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-5">
                                                                <Badge variant="outline" className="font-bold tracking-widest bg-white border-gray-200 text-gray-600 gap-1.5 py-1.5 px-3">
                                                                    <CalendarDays className="size-3.5" />
                                                                    {season.year} Q{season.quarter}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-6 py-5">
                                                                <div className="flex items-center gap-2 text-sm font-semibold text-gray-600">
                                                                    <span className="bg-gray-100 px-2 py-1 rounded-md">{formatDate(season.startDate)}</span>
                                                                    <ArrowRightIcon className="size-3 text-gray-400" />
                                                                    <span className="bg-gray-100 px-2 py-1 rounded-md">{formatDate(season.endDate)}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-5 text-center">
                                                                <div className="inline-flex items-center justify-center min-w-[2.5rem] h-8 rounded-lg bg-blue-500/10 text-blue-600 font-bold text-sm">
                                                                    {leagueCount}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-5">
                                                                <div className="flex flex-col gap-1">
                                                                    <div className="relative group/select">
                                                                        <select
                                                                            value={
                                                                                pendingStatusChange?.seasonId === season.id
                                                                                    ? pendingStatusChange.newStatus
                                                                                    : season.status
                                                                            }
                                                                            onChange={(e) => {
                                                                                const newStatus = e.target.value as SeasonPeriodStatus;
                                                                                if (newStatus === season.status) return;
                                                                                setPendingStatusChange({
                                                                                    seasonId: season.id,
                                                                                    seasonName: season.name,
                                                                                    currentStatus: season.status,
                                                                                    newStatus,
                                                                                });
                                                                            }}
                                                                            disabled={isUpdatingSeason}
                                                                            className={cn(
                                                                                "h-9 pl-3 pr-8 rounded-xl border border-gray-200 bg-white text-xs font-bold uppercase tracking-widest focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer transition-all appearance-none shadow-sm group-hover/select:border-primary/30",
                                                                                season.status === "ACTIVE" && "text-emerald-600 border-emerald-500/30 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.05)]",
                                                                                season.status === "DRAFT" && "text-amber-600 border-amber-500/30 bg-amber-500/5 shadow-[0_0_15px_rgba(245,158,11,0.05)]",
                                                                                season.status === "ENDED" && "text-gray-500 bg-gray-50 border-gray-200"
                                                                            )}
                                                                        >
                                                                            {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                                                                <option key={s} value={s}>
                                                                                    {STATUS_LABELS[s]}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 size-3 text-gray-400 pointer-events-none" />
                                                                    </div>
                                                                    {season.effectiveStatus !== undefined && season.effectiveStatus !== season.status && (
                                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1 mt-1 ml-1">
                                                                            <Info className="size-3" />
                                                                            Effective: {STATUS_LABELS[season.effectiveStatus]}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-5 text-right">
                                                                <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="outline" 
                                                                                    size="icon" 
                                                                                    className="size-9 rounded-lg border-gray-200 hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-colors"
                                                                                    onClick={() => openEditSeason(season)}
                                                                                >
                                                                                    <Pencil className="size-4" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="font-bold text-xs">Edit Details</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>
                                                                    
                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="outline" 
                                                                                    size="icon" 
                                                                                    className={cn(
                                                                                        "size-9 rounded-lg border-gray-200 transition-colors",
                                                                                        isExpanded 
                                                                                            ? "bg-primary text-white border-primary hover:bg-primary/90 hover:text-white" 
                                                                                            : "hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-600"
                                                                                    )}
                                                                                    onClick={() => setExpandedSeasonId((id) => (id === season.id ? null : season.id))}
                                                                                >
                                                                                    <DollarSign className="size-4" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="font-bold text-xs">Manage Tier Pricing</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Link href={`/admin/leagues?seasonId=${season.id}`}>
                                                                                    <Button 
                                                                                        variant="outline" 
                                                                                        size="icon" 
                                                                                        className="size-9 rounded-lg border-gray-200 hover:border-blue-500/30 hover:bg-blue-500/5 hover:text-blue-600 transition-colors"
                                                                                    >
                                                                                        <List className="size-4" />
                                                                                    </Button>
                                                                                </Link>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="font-bold text-xs">View Leagues</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="outline" 
                                                                                    size="icon" 
                                                                                    className="size-9 rounded-lg border-gray-200 hover:border-purple-500/30 hover:bg-purple-500/5 hover:text-purple-600 transition-colors"
                                                                                    onClick={() => setRecalcSeasonId(season.id)}
                                                                                    disabled={isRecalculatingSeason}
                                                                                >
                                                                                    {isRecalculatingSeason && recalcSeasonId === season.id ? (
                                                                                        <Loader2 className="size-4 animate-spin" />
                                                                                    ) : (
                                                                                        <BarChart3 className="size-4" />
                                                                                    )}
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="font-bold text-xs">Recalculate Stats</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <span className="inline-flex ml-2">
                                                                                    <Button
                                                                                        variant="outline"
                                                                                        size="icon"
                                                                                        className={cn(
                                                                                            "size-9 rounded-lg border-gray-200 transition-colors",
                                                                                            seasonAllowsDelete(season.status)
                                                                                                ? "hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                                                                                                : "opacity-40 cursor-not-allowed",
                                                                                        )}
                                                                                        disabled={!seasonAllowsDelete(season.status)}
                                                                                        onClick={() => {
                                                                                            if (seasonAllowsDelete(season.status)) {
                                                                                                setSeasonToDelete({ id: season.id, name: season.name });
                                                                                            }
                                                                                        }}
                                                                                    >
                                                                                        <Trash2 className="size-4" />
                                                                                    </Button>
                                                                                </span>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent
                                                                                className={cn(
                                                                                    "font-bold text-xs max-w-xs text-center",
                                                                                    seasonAllowsDelete(season.status)
                                                                                        ? "bg-destructive text-white"
                                                                                        : "",
                                                                                )}
                                                                            >
                                                                                {seasonAllowsDelete(season.status)
                                                                                    ? "Delete Season"
                                                                                    : "Cannot delete a season that is active (in progress) or ended. Only draft seasons can be deleted."}
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                        {isExpanded && (
                                                            <tr>
                                                                <td colSpan={6} className="p-0 border-b border-gray-100 bg-gray-50/50">
                                                                    <SeasonTiersPricing
                                                                        seasonId={season.id}
                                                                        tiers={expandedTiers ?? season.tiers ?? []}
                                                                        editingTierId={editingTierId}
                                                                        setEditingTierId={setEditingTierId}
                                                                        tierEditDraft={tierEditDraft}
                                                                        setTierEditDraft={setTierEditDraft}
                                                                        onSave={handleSaveTierPricing}
                                                                        isUpdatingTier={isUpdatingTier}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </Fragment>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Create Season Modal */}
            <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none gap-0">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none" />

                    <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                        <DialogHeader className="shrink-0 space-y-3 px-8 pt-8 text-left sm:px-10 sm:pt-10">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                                    <Plus className="size-5 text-primary" />
                                </div>
                                Create New Season
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                Set up a new competitive season. Leagues are generated for all divisions; choose all active game versions or a single one.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleCreate} className="flex min-h-0 flex-1 flex-col">
                            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-8 pb-2 sm:px-10">
                                <div className="space-y-6 pb-4">
                                    <div className="space-y-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Name</label>
                                            <Input
                                                value={form.name}
                                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                                placeholder="e.g. 2026 Q1 Championship"
                                                required
                                                className="h-12 rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all font-semibold"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Year</label>
                                                <Input
                                                    type="number"
                                                    min={2020}
                                                    max={2100}
                                                    value={form.year}
                                                    onChange={(e) => setForm((f) => ({ ...f, year: parseInt(e.target.value, 10) || f.year }))}
                                                    className="h-12 rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all font-semibold"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Quarter</label>
                                                <div className="relative group/select">
                                                    <select
                                                        value={form.quarter}
                                                        onChange={(e) => setForm((f) => ({ ...f, quarter: parseInt(e.target.value, 10) }))}
                                                        className="w-full h-12 pl-4 pr-10 rounded-xl border border-gray-200 bg-white text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer transition-all appearance-none shadow-sm"
                                                    >
                                                        {Array.from({ length: 12 }, (_, index) => index + 1).map((q) => (
                                                            <option key={q} value={q}>Q{q}</option>
                                                        ))}
                                                    </select>
                                                    <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none group-hover/select:text-primary transition-colors" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Start Date</label>
                                                <Input
                                                    type="datetime-local"
                                                    value={form.startDate ? form.startDate.slice(0, 16) : ""}
                                                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                                    required
                                                    className={ADMIN_DATETIME_LOCAL_INPUT_CLASS}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">End Date</label>
                                                <Input
                                                    type="datetime-local"
                                                    value={form.endDate ? form.endDate.slice(0, 16) : ""}
                                                    onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                                    required
                                                    className={ADMIN_DATETIME_LOCAL_INPUT_CLASS}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                                                Max players per league
                                            </label>
                                            <Input
                                                type="number"
                                                min={10}
                                                max={30}
                                                value={form.maxPlayersPerLeague ?? 20}
                                                onChange={(e) => {
                                                    const raw = parseInt(e.target.value, 10);
                                                    setForm((f) => ({
                                                        ...f,
                                                        maxPlayersPerLeague: Number.isFinite(raw) ? raw : f.maxPlayersPerLeague ?? 20,
                                                    }));
                                                }}
                                                className="h-12 rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all font-semibold"
                                            />
                                            <p className="text-xs text-muted-foreground ml-1 leading-relaxed">
                                                Capacity for each league created with this season (10–30).
                                            </p>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                                                Game versions
                                            </label>
                                            <div className="space-y-3 rounded-xl border border-gray-200 p-4 bg-gray-50/80">
                                                <label className="flex items-start gap-3 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="season-game-version-scope"
                                                        checked={seasonGameVersionScope === "all"}
                                                        onChange={() => setSeasonGameVersionScope("all")}
                                                        className="mt-1 size-4 shrink-0 accent-primary"
                                                    />
                                                    <span>
                                                        <span className="text-sm font-semibold text-gray-900 block">All active game versions</span>
                                                        <span className="text-xs text-muted-foreground leading-relaxed">
                                                            Creates leagues for each version (e.g. one set per FC title).
                                                        </span>
                                                    </span>
                                                </label>
                                                <label className="flex items-start gap-3 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="season-game-version-scope"
                                                        checked={seasonGameVersionScope === "single"}
                                                        onChange={() => setSeasonGameVersionScope("single")}
                                                        className="mt-1 size-4 shrink-0 accent-primary"
                                                    />
                                                    <span className="flex-1 min-w-0">
                                                        <span className="text-sm font-semibold text-gray-900 block">Single game version</span>
                                                        <span className="text-xs text-muted-foreground leading-relaxed block mb-2">
                                                            Only leagues for the selected version.
                                                        </span>
                                                        {seasonGameVersionScope === "single" && (
                                                            <div className="relative">
                                                                <select
                                                                    value={singleSeasonGameVersionCode}
                                                                    onChange={(e) => setSingleSeasonGameVersionCode(e.target.value)}
                                                                    disabled={activeGameVersions.length === 0}
                                                                    className="w-full h-11 pl-4 pr-10 rounded-xl border border-gray-200 bg-white text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer transition-all appearance-none shadow-sm disabled:opacity-60"
                                                                >
                                                                    {activeGameVersions.length === 0 ? (
                                                                        <option value="">No active versions</option>
                                                                    ) : (
                                                                        activeGameVersions.map((gv) => (
                                                                            <option key={gv.id} value={gv.code}>
                                                                                {gv.name} ({gv.code})
                                                                            </option>
                                                                        ))
                                                                    )}
                                                                </select>
                                                                <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                                                            </div>
                                                        )}
                                                        {seasonGameVersionScope === "single" && activeGameVersions.length === 0 && (
                                                            <p className="text-xs text-amber-600 mt-2 font-medium">
                                                                Add active game versions under admin before creating a single-version season.
                                                            </p>
                                                        )}
                                                    </span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 pt-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <DollarSign className="size-5 text-emerald-500" />
                                            <span className="text-sm font-bold uppercase tracking-widest text-gray-900">Tier Pricing (Optional)</span>
                                        </div>
                                        <div className="space-y-3 bg-gray-50/80 p-5 rounded-2xl border border-gray-200 shadow-inner">
                                            {SKILL_TIERS.map((tier) => (
                                                <div key={tier} className="grid grid-cols-3 gap-4 items-center">
                                                    <Badge variant="outline" className="justify-center text-[10px] font-bold py-1.5 px-2 bg-white shadow-sm">{tier}</Badge>
                                                    <div className="relative group/input">
                                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium group-focus-within/input:text-emerald-500 transition-colors">$</span>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            step={0.01}
                                                            placeholder="Entry"
                                                            value={tierPricingDollars[tier]?.entryFee ?? ""}
                                                            onChange={(e) => setTierPricingDollars((prev) => ({
                                                                ...prev,
                                                                [tier]: { ...(prev[tier] ?? {}), entryFee: parseFloat(e.target.value) || 0 },
                                                            }))}
                                                            className="h-10 pl-7 text-sm font-semibold rounded-lg bg-white border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all"
                                                        />
                                                    </div>
                                                    <div className="relative group/input">
                                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium group-focus-within/input:text-primary transition-colors">$</span>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            step={0.01}
                                                            placeholder="Prize"
                                                            value={tierPricingDollars[tier]?.grandPrize ?? ""}
                                                            onChange={(e) => setTierPricingDollars((prev) => ({
                                                                ...prev,
                                                                [tier]: { ...(prev[tier] ?? {}), grandPrize: parseFloat(e.target.value) || 0 },
                                                            }))}
                                                            className="h-10 pl-7 text-sm font-semibold rounded-lg bg-white border-gray-200 focus:border-primary focus:ring-primary/20 transition-all"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="shrink-0 gap-3 border-t border-gray-100 bg-white/95 px-8 py-4 backdrop-blur-sm sm:px-10 sm:py-5">
                                <Button type="button" variant="ghost" onClick={() => setShowCreateForm(false)} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900">
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        isCreating ||
                                        (seasonGameVersionScope === "single" && activeGameVersions.length === 0)
                                    }
                                    className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    {isCreating ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                    Create Season
                                </Button>
                            </DialogFooter>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Edit Season Modal */}
            <Dialog open={seasonToEdit !== null} onOpenChange={(open) => !open && setSeasonToEdit(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="p-8 sm:p-10 relative z-10">
                        <DialogHeader className="mb-6 space-y-3">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                                    <Pencil className="size-5 text-primary" />
                                </div>
                                Edit Season
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium">
                                Update season details. Year and quarter cannot be changed after creation.
                            </DialogDescription>
                        </DialogHeader>
                        {seasonToEdit && (
                            <form onSubmit={handleSaveEditSeason} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Name</label>
                                    <Input
                                        value={editForm.name}
                                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                        className="h-12 rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all font-semibold"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Start Date</label>
                                        <Input
                                            type="datetime-local"
                                            value={editForm.startDate}
                                            onChange={(e) => setEditForm((f) => ({ ...f, startDate: e.target.value }))}
                                            required
                                            className={ADMIN_DATETIME_LOCAL_INPUT_CLASS}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">End Date</label>
                                        <Input
                                            type="datetime-local"
                                            value={editForm.endDate}
                                            onChange={(e) => setEditForm((f) => ({ ...f, endDate: e.target.value }))}
                                            required
                                            className={ADMIN_DATETIME_LOCAL_INPUT_CLASS}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Status</label>
                                    <div className="relative group/select">
                                        <select
                                            value={editForm.status}
                                            onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as SeasonPeriodStatus }))}
                                            className="w-full h-12 pl-4 pr-10 rounded-xl border border-gray-200 bg-white text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer transition-all appearance-none shadow-sm"
                                        >
                                            {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none group-hover/select:text-primary transition-colors" />
                                    </div>
                                </div>
                                <DialogFooter className="pt-4 border-t border-gray-100 mt-6">
                                    <Button type="button" variant="ghost" onClick={() => setSeasonToEdit(null)} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900">
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={isUpdatingSeason} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20">
                                        {isUpdatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                        Save Changes
                                    </Button>
                                </DialogFooter>
                            </form>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Status Change Confirmation */}
            <Dialog open={pendingStatusChange !== null} onOpenChange={(open) => !open && setPendingStatusChange(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-amber-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                                <AlertCircle className="size-10 text-amber-500 drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Change Season Status?
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                Are you sure you want to change the status of <span className="font-bold text-gray-900">{pendingStatusChange?.seasonName}</span> from{" "}
                                <Badge variant="outline" className="mx-1 font-bold">{pendingStatusChange && STATUS_LABELS[pendingStatusChange.currentStatus]}</Badge> to{" "}
                                <Badge variant="default" className="mx-1 font-bold bg-primary text-white">{pendingStatusChange && STATUS_LABELS[pendingStatusChange.newStatus]}</Badge>?
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-2 border-none">
                            <Button onClick={handleConfirmStatusChange} disabled={isUpdatingSeason} className="w-full h-14 rounded-xl bg-primary text-white font-bold text-sm uppercase tracking-widest hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                                {isUpdatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Confirm Change
                            </Button>
                            <Button variant="ghost" onClick={() => setPendingStatusChange(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Recalculate Confirmation */}
            <Dialog open={recalcSeasonId !== null} onOpenChange={(open) => !open && setRecalcSeasonId(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-blue-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                                <BarChart3 className="size-10 text-blue-500 drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Recalculate Statistics
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                This will recompute standings and player statistics for this season based on all match results. This is useful after resolving disputes or correcting data.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-2 border-none">
                            <Button onClick={handleConfirmRecalcSeason} disabled={isRecalculatingSeason} className="w-full h-14 rounded-xl bg-blue-600 text-white font-bold text-sm uppercase tracking-widest hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-blue-500/20 m-0">
                                {isRecalculatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Recalculate Now
                            </Button>
                            <Button variant="ghost" onClick={() => setRecalcSeasonId(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={seasonToDelete !== null} onOpenChange={(open) => !open && setSeasonToDelete(null)}>
                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-rose-600" />
                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                        <div className="relative size-20 mb-6">
                            <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative size-full bg-white border border-red-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                                <Trash2 className="size-10 text-red-500 drop-shadow-md" />
                            </div>
                        </div>
                        <DialogHeader className="mb-6 w-full text-center">
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                Delete Season
                            </DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                Are you sure you want to delete{" "}
                                <span className="font-bold text-gray-900">{seasonToDelete?.name}</span>?
                            </DialogDescription>
                            <div className="mt-4 w-full rounded-xl border border-red-100 bg-red-50 p-4 text-left text-sm font-semibold text-red-600">
                                This will permanently delete all leagues, fixtures, standings, and match data. This action cannot be undone.
                            </div>
                        </DialogHeader>
                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-2 border-none">
                            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deletingSeasonId !== null} className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-red-500/20 m-0">
                                {deletingSeasonId ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Yes, Delete Season
                            </Button>
                            <Button variant="ghost" onClick={() => setSeasonToDelete(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3">
                                Cancel
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}

function ArrowRightIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    )
}

function ChevronDownIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m6 9 6 6 6-6" />
        </svg>
    )
}
