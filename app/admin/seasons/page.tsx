"use client";

import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarRange, Plus, Loader2, AlertCircle, ShieldCheck, ChevronRight, Info, Trash2, DollarSign, Save, MoreVertical, List, BarChart3, Pencil, CalendarDays, CheckCircle2, Clock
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
    CardDescription,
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
        return <p className="text-sm text-muted-foreground p-4">No tiers. Tiers are created with the season.</p>;
    }
    return (
        <div className="p-4 bg-muted/30 rounded-b-xl border-t border-border/50 animate-in slide-in-from-top-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                <DollarSign className="size-3" />
                Tier Pricing Configuration
            </h4>
            <div className="rounded-xl border border-border/50 bg-background overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted/50 border-b border-border/50">
                            <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Tier</th>
                            <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Entry Fee</th>
                            <th className="text-left p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Grand Prize</th>
                            <th className="text-right p-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider w-32">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tiers.map((tier) => {
                            const isEditing = editingTierId === tier.id;
                            const grandPrizeCents = tier.grandPrizeCents ?? 0;
                            return (
                                <tr key={tier.id} className="border-b border-border/30 last:border-0">
                                    <td className="p-3 font-medium">
                                        <Badge variant="outline" className="font-mono text-xs">
                                            {tier.tier}
                                        </Badge>
                                    </td>
                                    {isEditing ? (
                                        <>
                                            <td className="p-3">
                                                <div className="relative max-w-[100px]">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        value={tierEditDraft.entryFeeCents / 100}
                                                        onChange={(e) => setTierEditDraft({ ...tierEditDraft, entryFeeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                        className="h-8 pl-5 text-xs"
                                                    />
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                <div className="relative max-w-[100px]">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        value={tierEditDraft.grandPrizeCents / 100}
                                                        onChange={(e) => setTierEditDraft({ ...tierEditDraft, grandPrizeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                        className="h-8 pl-5 text-xs"
                                                    />
                                                </div>
                                            </td>
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => onSave(seasonId, tier)}
                                                        disabled={isUpdatingTier}
                                                        className="h-7 px-2 text-xs"
                                                    >
                                                        {isUpdatingTier ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3 mr-1" />}
                                                        Save
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setEditingTierId(null)}
                                                        className="h-7 px-2 text-xs"
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="p-3 font-mono text-muted-foreground">{formatCentsToDisplay(tier.entryFeeCents, true)}</td>
                                            <td className="p-3 font-mono text-muted-foreground">{formatCentsToDisplay(grandPrizeCents, false)}</td>
                                            <td className="p-3 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditingTierId(tier.id);
                                                        setTierEditDraft({ entryFeeCents: tier.entryFeeCents, grandPrizeCents });
                                                    }}
                                                    className="h-7 px-2 text-xs hover:bg-muted"
                                                >
                                                    <Pencil className="size-3 mr-1" />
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
    const { data: seasons = [], isLoading: isSeasonsLoading, error: seasonsError, refetch } = useGetSeasonsQuery();
    const [expandedSeasonId, setExpandedSeasonId] = useState<string | null>(null);
    const { data: expandedTiers } = useGetSeasonTiersQuery(expandedSeasonId ?? "", { skip: !expandedSeasonId });
    const [createSeason, { isLoading: isCreating }] = useCreateSeasonMutation();
    const [updateSeason, { isLoading: isUpdatingSeason }] = useUpdateSeasonMutation();
    const [updateSeasonTier, { isLoading: isUpdatingTier }] = useUpdateSeasonTierMutation();
    const [deleteSeason, { isLoading: isDeleting }] = useDeleteSeasonMutation();
    const [deletingSeasonId, setDeletingSeasonId] = useState<string | null>(null);
    const [seasonToDelete, setSeasonToDelete] = useState<{ id: string; name: string } | null>(null);
    const [recalcSeasonId, setRecalcSeasonId] = useState<string | null>(null);
    const [recalculateSeasonStatistics, { isLoading: isRecalculatingSeason }] = useRecalculateSeasonStatisticsMutation();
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

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const activeSeasonsCount = seasons.filter(s => s.status === "ACTIVE").length;
    const draftSeasonsCount = seasons.filter(s => s.status === "DRAFT").length;

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.startDate || !form.endDate) return;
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
        try {
            await createSeason({ ...form, ...(Object.keys(tierEntryFees).length > 0 ? { tierEntryFees } : {}) }).unwrap();
            setShowCreateForm(false);
            setForm({ name: "", year: new Date().getFullYear(), quarter: 1, startDate: "", endDate: "", maxPlayersPerLeague: 20 });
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
        } catch {
            toast.error("Failed to delete season");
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
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/seasons"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <CalendarRange className="size-6" />
                                    </div>
                                    Seasons
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Manage competitive seasons. Creating a season auto-generates leagues for all divisions.
                                </p>
                            </div>
                            <Button
                                onClick={() => setShowCreateForm(true)}
                                className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5 font-bold h-12 px-6 rounded-xl"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Create Season
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Seasons</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{seasons.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-emerald-500">{activeSeasonsCount}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Draft / Upcoming</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-amber-500">{draftSeasonsCount}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                <Info className="h-3.5 w-3.5" />
                                <span>Season status is derived from leagues. Manage individual leagues to open/close registration.</span>
                            </div>

                            {isSeasonsLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : seasons.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <CalendarRange className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No seasons yet</h3>
                                    <p className="text-muted-foreground mb-6 max-w-md">
                                        Create a season to generate all division leagues (DRAFT). Then open registration per league when ready.
                                    </p>
                                    <Button onClick={() => setShowCreateForm(true)}>
                                        Create First Season
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border/50 bg-muted/10">
                                                <th className="text-left p-4 font-bold text-sm">Season Name</th>
                                                <th className="text-left p-4 font-bold text-sm">Period</th>
                                                <th className="text-left p-4 font-bold text-sm">Dates</th>
                                                <th className="text-left p-4 font-bold text-sm text-center">Leagues</th>
                                                <th className="text-left p-4 font-bold text-sm">Status</th>
                                                <th className="text-right p-4 font-bold text-sm w-[180px]">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {seasons.map((season) => {
                                                const leagueCount = season.leagueCount ?? season._count?.leagues ?? 0;
                                                const isExpanded = expandedSeasonId === season.id;
                                                return (
                                                    <Fragment key={season.id}>
                                                        <tr className={cn(
                                                            "border-b border-border/30 transition-colors group",
                                                            isExpanded ? "bg-muted/30" : "hover:bg-muted/20"
                                                        )}>
                                                            <td className="p-4 font-medium text-sm">
                                                                <div className="flex items-center gap-2">
                                                                    {season.name}
                                                                    {season.status === "ACTIVE" && <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />}
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-muted-foreground">
                                                                <div className="flex items-center gap-1.5">
                                                                    <CalendarDays className="size-3.5" />
                                                                    {season.year} Q{season.quarter}
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-muted-foreground">
                                                                <div className="flex flex-col text-xs">
                                                                    <span>{formatDate(season.startDate)}</span>
                                                                    <span className="opacity-50">to</span>
                                                                    <span>{formatDate(season.endDate)}</span>
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-center">
                                                                <Badge variant="secondary" className="font-mono">
                                                                    {leagueCount}
                                                                </Badge>
                                                            </td>
                                                            <td className="p-4">
                                                                <div className="flex flex-col gap-1">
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
                                                                            "h-8 rounded-lg border border-border/50 bg-background px-2 text-xs font-medium focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer",
                                                                            season.status === "ACTIVE" && "text-emerald-600 border-emerald-500/20 bg-emerald-500/5",
                                                                            season.status === "DRAFT" && "text-amber-600 border-amber-500/20 bg-amber-500/5",
                                                                            season.status === "ENDED" && "text-muted-foreground bg-muted/50"
                                                                        )}
                                                                    >
                                                                        {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                                                            <option key={s} value={s}>
                                                                                {STATUS_LABELS[s]}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    {season.effectiveStatus !== undefined && season.effectiveStatus !== season.status && (
                                                                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                                                            <Info className="size-3" />
                                                                            Effective: {STATUS_LABELS[season.effectiveStatus]}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-right">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="ghost" 
                                                                                    size="icon" 
                                                                                    className="h-8 w-8"
                                                                                    onClick={() => openEditSeason(season)}
                                                                                >
                                                                                    <Pencil className="size-4" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>Edit Details</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="ghost" 
                                                                                    size="icon" 
                                                                                    className={cn("h-8 w-8", isExpanded && "bg-primary/10 text-primary")}
                                                                                    onClick={() => setExpandedSeasonId((id) => (id === season.id ? null : season.id))}
                                                                                >
                                                                                    <DollarSign className="size-4" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>Manage Tier Pricing</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Link href={`/admin/leagues?seasonId=${season.id}`}>
                                                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                                        <List className="size-4" />
                                                                                    </Button>
                                                                                </Link>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>View Leagues</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="ghost" 
                                                                                    size="icon" 
                                                                                    className="h-8 w-8"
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
                                                                            <TooltipContent>Recalculate Stats</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>

                                                                    <TooltipProvider delayDuration={0}>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button 
                                                                                    variant="ghost" 
                                                                                    size="icon" 
                                                                                    className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                                                                                    onClick={() => setSeasonToDelete({ id: season.id, name: season.name })}
                                                                                >
                                                                                    <Trash2 className="size-4" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>Delete Season</TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                        {isExpanded && (
                                                            <tr>
                                                                <td colSpan={6} className="p-0">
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
                        </Card>
                    </div>
                </main>
            </div>

            {/* Create Season Modal */}
            <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogContent className="sm:max-w-lg bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus className="size-5 text-primary" />
                            Create New Season
                        </DialogTitle>
                        <DialogDescription>
                            Set up a new competitive season. This will automatically generate leagues for all divisions.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-4 py-4">
                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                                <Input
                                    value={form.name}
                                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                    placeholder="e.g. 2026 Q1"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Year</label>
                                    <Input
                                        type="number"
                                        min={2020}
                                        max={2100}
                                        value={form.year}
                                        onChange={(e) => setForm((f) => ({ ...f, year: parseInt(e.target.value, 10) || f.year }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Quarter</label>
                                    <select
                                        value={form.quarter}
                                        onChange={(e) => setForm((f) => ({ ...f, quarter: parseInt(e.target.value, 10) }))}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        {Array.from({ length: 12 }, (_, i) => i + 1).map((q) => (
                                            <option key={q} value={q}>Q{q}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Start Date</label>
                                    <Input
                                        type="datetime-local"
                                        value={form.startDate ? form.startDate.slice(0, 16) : ""}
                                        onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">End Date</label>
                                    <Input
                                        type="datetime-local"
                                        value={form.endDate ? form.endDate.slice(0, 16) : ""}
                                        onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Max Players per League</label>
                                <Input
                                    type="number"
                                    min={10}
                                    max={30}
                                    value={form.maxPlayersPerLeague ?? 20}
                                    onChange={(e) => setForm((f) => ({ ...f, maxPlayersPerLeague: parseInt(e.target.value, 10) || 20 }))}
                                />
                            </div>
                        </div>

                        <div className="border-t border-border/50 pt-4 mt-4">
                            <div className="flex items-center gap-2 mb-3">
                                <DollarSign className="size-4 text-primary" />
                                <span className="text-sm font-bold">Tier Pricing (Optional)</span>
                            </div>
                            <div className="space-y-3 bg-muted/30 p-3 rounded-xl border border-border/50">
                                {SKILL_TIERS.map((tier) => (
                                    <div key={tier} className="grid grid-cols-3 gap-3 items-center">
                                        <Badge variant="outline" className="justify-center text-[10px]">{tier}</Badge>
                                        <div className="relative">
                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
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
                                                className="h-8 pl-5 text-xs"
                                            />
                                        </div>
                                        <div className="relative">
                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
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
                                                className="h-8 pl-5 text-xs"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setShowCreateForm(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreating} className="shadow-lg shadow-primary/20">
                                {isCreating ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Create Season
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Season Modal */}
            <Dialog open={seasonToEdit !== null} onOpenChange={(open) => !open && setSeasonToEdit(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Edit Season</DialogTitle>
                        <DialogDescription>
                            Update season details. Year and quarter cannot be changed after creation.
                        </DialogDescription>
                    </DialogHeader>
                    {seasonToEdit && (
                        <form onSubmit={handleSaveEditSeason} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                                <Input
                                    value={editForm.name}
                                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Start Date</label>
                                    <Input
                                        type="datetime-local"
                                        value={editForm.startDate}
                                        onChange={(e) => setEditForm((f) => ({ ...f, startDate: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">End Date</label>
                                    <Input
                                        type="datetime-local"
                                        value={editForm.endDate}
                                        onChange={(e) => setEditForm((f) => ({ ...f, endDate: e.target.value }))}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as SeasonPeriodStatus }))}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                                    ))}
                                </select>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setSeasonToEdit(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isUpdatingSeason}>
                                    {isUpdatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Status Change Confirmation */}
            <Dialog open={pendingStatusChange !== null} onOpenChange={(open) => !open && setPendingStatusChange(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Change Season Status?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to change the status of <span className="font-bold text-foreground">{pendingStatusChange?.seasonName}</span> from{" "}
                            <Badge variant="outline">{pendingStatusChange && STATUS_LABELS[pendingStatusChange.currentStatus]}</Badge> to{" "}
                            <Badge variant="default">{pendingStatusChange && STATUS_LABELS[pendingStatusChange.newStatus]}</Badge>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setPendingStatusChange(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmStatusChange} disabled={isUpdatingSeason}>
                            {isUpdatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm Change
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Recalculate Confirmation */}
            <Dialog open={recalcSeasonId !== null} onOpenChange={(open) => !open && setRecalcSeasonId(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Recalculate Statistics</DialogTitle>
                        <DialogDescription>
                            This will recompute standings and player statistics for this season based on all match results. This is useful after resolving disputes or correcting data.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setRecalcSeasonId(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmRecalcSeason} disabled={isRecalculatingSeason}>
                            {isRecalculatingSeason ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Recalculate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={seasonToDelete !== null} onOpenChange={(open) => !open && setSeasonToDelete(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <AlertCircle className="size-5" />
                            Delete Season
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <span className="font-bold text-foreground">{seasonToDelete?.name}</span>?
                            <br /><br />
                            <span className="font-bold text-destructive">Warning:</span> This will permanently delete all leagues, fixtures, standings, and match data associated with this season. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setSeasonToDelete(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDelete} disabled={deletingSeasonId !== null}>
                            {deletingSeasonId ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Delete Season
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
