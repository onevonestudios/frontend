"use client";

import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarRange, Plus, Loader2, AlertCircle, ShieldCheck, ChevronRight, Info, Trash2, DollarSign, Save, MoreVertical, List, BarChart3, Pencil,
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
        return <p className="text-sm text-muted-foreground">No tiers. Tiers are created with the season.</p>;
    }
    return (
        <div className="max-w-2xl">
            <h4 className="text-sm font-semibold mb-2">Tier pricing</h4>
            <table className="w-full text-sm border border-border/50 rounded-lg overflow-hidden">
                <thead>
                    <tr className="bg-muted/30 border-b border-border/50">
                        <th className="text-left p-2 font-semibold">Tier</th>
                        <th className="text-left p-2 font-semibold">Entry fee</th>
                        <th className="text-left p-2 font-semibold">Grand prize</th>
                        <th className="text-left p-2 w-24">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tiers.map((tier) => {
                        const isEditing = editingTierId === tier.id;
                        const grandPrizeCents = tier.grandPrizeCents ?? 0;
                        return (
                            <tr key={tier.id} className="border-b border-border/30">
                                <td className="p-2 font-medium">{tier.tier}</td>
                                {isEditing ? (
                                    <>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={100}
                                                value={tierEditDraft.entryFeeCents / 100}
                                                onChange={(e) => setTierEditDraft({ ...tierEditDraft, entryFeeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                className="w-24 rounded border border-border/50 px-2 py-1 text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={100}
                                                value={tierEditDraft.grandPrizeCents / 100}
                                                onChange={(e) => setTierEditDraft({ ...tierEditDraft, grandPrizeCents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                                                className="w-24 rounded border border-border/50 px-2 py-1 text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <button
                                                type="button"
                                                onClick={() => onSave(seasonId, tier)}
                                                disabled={isUpdatingTier}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-primary text-primary-foreground text-xs font-bold"
                                            >
                                                {isUpdatingTier ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingTierId(null)}
                                                className="ml-1 px-2 py-1 rounded border border-border/50 text-xs"
                                            >
                                                Cancel
                                            </button>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="p-2">{formatCentsToDisplay(tier.entryFeeCents, true)}</td>
                                        <td className="p-2">{formatCentsToDisplay(grandPrizeCents, false)}</td>
                                        <td className="p-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingTierId(tier.id);
                                                    setTierEditDraft({ entryFeeCents: tier.entryFeeCents, grandPrizeCents });
                                                }}
                                                className="px-2 py-1 rounded border border-border/50 text-xs hover:bg-muted/50"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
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
    });
    const [tierPricingDollars, setTierPricingDollars] = useState<Partial<Record<SkillTier, { entryFee: number; grandPrize: number }>>>({});

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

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
            setForm({ name: "", year: new Date().getFullYear(), quarter: 1, startDate: "", endDate: "" });
            setTierPricingDollars({});
        } catch {
            // Error handled by mutation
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
        } catch {
            // Error handled by mutation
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
            // Error handled by mutation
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
        } catch {
            // Error handled by mutation
        }
    };

    const handleConfirmDelete = async () => {
        if (!seasonToDelete) return;
        setDeletingSeasonId(seasonToDelete.id);
        try {
            await deleteSeason(seasonToDelete.id).unwrap();
            setSeasonToDelete(null);
        } catch {
            // Error handled by mutation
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
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/seasons"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    <div className="flex flex-col min-h-screen">
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-8xl mx-auto flex flex-col gap-6">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider">
                                        <ShieldCheck className="size-4" />
                                        Admin
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateForm(true)}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90"
                                    >
                                        <Plus className="size-4" />
                                        Create Season
                                    </button>
                                </div>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-8">
                            <div className="max-w-8xl mx-auto">
                                <div className="flex flex-col gap-2 mb-8">
                                    <h2 className="text-2xl font-black font-heading tracking-tight">Seasons</h2>
                                    <p className="text-muted-foreground font-medium text-sm">
                                        Create seasons to auto-generate division leagues (DRAFT). Open registration per league when ready.
                                    </p>
                                    <p className="flex items-center gap-2 text-xs text-muted-foreground mt-1" title="Status is derived from league statuses. Change league status in Manage Leagues to open or close registration.">
                                        <Info className="size-4 shrink-0" />
                                        Season status is derived from leagues: Active if any league has registration open or in progress; Ended if all leagues completed/cancelled. To change status, manage leagues below.
                                    </p>
                                </div>

                                {seasonsError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load seasons</h3>
                                        <button
                                            type="button"
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isSeasonsLoading && (
                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-border/50 bg-muted/30">
                                                    <th className="text-left p-4">Name</th>
                                                    <th className="text-left p-4">Year</th>
                                                    <th className="text-left p-4">Quarter</th>
                                                    <th className="text-left p-4">Start</th>
                                                    <th className="text-left p-4">End</th>
                                                    <th className="text-left p-4">Leagues</th>
                                                    <th className="text-left p-4">Status</th>
                                                    <th className="text-left p-4 w-14">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[...Array(4)].map((_, i) => (
                                                    <tr key={i} className="border-b border-border/30">
                                                        <td className="p-4"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-12 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-8 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-20 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-20 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-10 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-4 w-16 bg-muted rounded animate-pulse" /></td>
                                                        <td className="p-4"><div className="h-9 w-20 bg-muted rounded animate-pulse" /></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {!isSeasonsLoading && !seasonsError && seasons.length === 0 && !showCreateForm && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <CalendarRange className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No seasons yet</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Create a season to generate all division leagues (DRAFT). Then open registration per league when ready.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateForm(true)}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            <Plus className="size-5" />
                                            Create Season
                                        </button>
                                    </div>
                                )}

                                {showCreateForm && (
                                    <form onSubmit={handleCreate} className="mb-12 p-6 rounded-2xl border border-border/50 bg-card space-y-4 max-w-md">
                                        <h3 className="text-lg font-bold">New Season</h3>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Name (e.g. 2026 Q1)</label>
                                            <input
                                                type="text"
                                                value={form.name}
                                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                                className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                placeholder="2026 Q1"
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Year</label>
                                                <input
                                                    type="number"
                                                    min={2020}
                                                    max={2100}
                                                    value={form.year}
                                                    onChange={(e) => setForm((f) => ({ ...f, year: parseInt(e.target.value, 10) || f.year }))}
                                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Quarter (1–6)</label>
                                                <select
                                                    value={form.quarter}
                                                    onChange={(e) => setForm((f) => ({ ...f, quarter: parseInt(e.target.value, 10) }))}
                                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                >
                                                    {[1, 2, 3, 4, 5, 6].map((q) => (
                                                        <option key={q} value={q}>Q{q}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Start date</label>
                                            <input
                                                type="datetime-local"
                                                value={form.startDate ? form.startDate.slice(0, 16) : ""}
                                                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                                className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">End date</label>
                                            <input
                                                type="datetime-local"
                                                value={form.endDate ? form.endDate.slice(0, 16) : ""}
                                                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                                                className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div className="border-t border-border/50 pt-4 mt-4">
                                            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                                                <DollarSign className="size-4" />
                                                Tier pricing (optional)
                                            </p>
                                            <p className="text-xs text-muted-foreground mb-3">Set entry fee and grand prize per tier in USD. Leave 0 for free.</p>
                                            <div className="space-y-2">
                                                {SKILL_TIERS.map((tier) => (
                                                    <div key={tier} className="grid grid-cols-3 gap-2 items-center text-sm">
                                                        <span className="font-medium">{tier}</span>
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            step={0.01}
                                                            placeholder="Entry $"
                                                            value={tierPricingDollars[tier]?.entryFee ?? ""}
                                                            onChange={(e) => setTierPricingDollars((prev) => ({
                                                                ...prev,
                                                                [tier]: { ...(prev[tier] ?? {}), entryFee: parseFloat(e.target.value) || 0 },
                                                            }))}
                                                            className="rounded-lg border border-border/50 bg-background px-2 py-1.5 text-xs"
                                                        />
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            step={0.01}
                                                            placeholder="Grand prize $"
                                                            value={tierPricingDollars[tier]?.grandPrize ?? ""}
                                                            onChange={(e) => setTierPricingDollars((prev) => ({
                                                                ...prev,
                                                                [tier]: { ...(prev[tier] ?? {}), grandPrize: parseFloat(e.target.value) || 0 },
                                                            }))}
                                                            className="rounded-lg border border-border/50 bg-background px-2 py-1.5 text-xs"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                type="submit"
                                                disabled={isCreating}
                                                className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center gap-2 disabled:opacity-70"
                                            >
                                                {isCreating && <Loader2 className="size-4 animate-spin" />}
                                                Create Season
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowCreateForm(false)}
                                                className="px-5 py-2.5 rounded-xl border border-border/50 font-bold text-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {!isSeasonsLoading && !seasonsError && seasons.length > 0 && (
                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden overflow-x-auto">
                                        <table className="w-full min-w-[700px]">
                                            <thead>
                                                <tr className="border-b border-border/50 bg-muted/30">
                                                    <th className="text-left p-3 font-semibold text-sm">Name</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Year</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Quarter</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Start</th>
                                                    <th className="text-left p-3 font-semibold text-sm">End</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Leagues</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Status</th>
                                                    <th className="text-left p-3 font-semibold text-sm w-14">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {seasons.map((season) => {
                                                    const leagueCount = season.leagueCount ?? season._count?.leagues ?? 0;
                                                    return (
                                                        <Fragment key={season.id}>
                                                        <tr className="border-b border-border/30 hover:bg-muted/20">
                                                            <td className="p-3 font-medium text-sm">{season.name}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{season.year}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">Q{season.quarter}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{formatDate(season.startDate)}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{formatDate(season.endDate)}</td>
                                                            <td className="p-3 text-sm">{leagueCount}</td>
                                                            <td className="p-3">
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
                                                                        "rounded-lg border border-border/50 bg-card px-2 py-1.5 text-xs font-medium min-w-[6rem]",
                                                                        season.status === "ACTIVE" && "text-emerald-700 dark:text-emerald-400",
                                                                        isUpdatingSeason && "opacity-70"
                                                                    )}
                                                                    title="Season status (stored). Effective status is also derived from league statuses."
                                                                >
                                                                    {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                                                        <option key={s} value={s}>
                                                                            {STATUS_LABELS[s]}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                {season.effectiveStatus !== undefined && season.effectiveStatus !== season.status && (
                                                                    <p className="text-[10px] text-muted-foreground mt-0.5" title="Derived from league statuses">
                                                                        Effective: {STATUS_LABELS[season.effectiveStatus]}
                                                                    </p>
                                                                )}
                                                            </td>
                                                            <td className="p-3">
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <button
                                                                            type="button"
                                                                            className="inline-flex items-center justify-center p-2 rounded-lg border border-border/50 bg-muted/30 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
                                                                            aria-label="Season actions"
                                                                        >
                                                                            <MoreVertical className="size-5" />
                                                                        </button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end" className="min-w-[10rem]">
                                                                        <DropdownMenuItem
                                                                            onSelect={() => openEditSeason(season)}
                                                                            className="flex items-center gap-2 cursor-pointer"
                                                                        >
                                                                            <Pencil className="size-4" />
                                                                            Edit season
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onSelect={() => setExpandedSeasonId((id) => (id === season.id ? null : season.id))}
                                                                            className="flex items-center gap-2 cursor-pointer"
                                                                        >
                                                                            <DollarSign className="size-4" />
                                                                            {expandedSeasonId === season.id ? "Hide pricing" : "Show Pricing"}
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem asChild>
                                                                            <Link
                                                                                href={`/admin/leagues?seasonId=${season.id}`}
                                                                                className="flex items-center gap-2 cursor-pointer"
                                                                            >
                                                                                <List className="size-4" />
                                                                                View Leagues
                                                                                <ChevronRight className="size-3.5 ml-auto" />
                                                                            </Link>
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onSelect={() => setRecalcSeasonId(season.id)}
                                                                            disabled={isRecalculatingSeason}
                                                                            className="flex items-center gap-2 cursor-pointer"
                                                                            title="Recalculate standings and stats for this season"
                                                                        >
                                                                            {isRecalculatingSeason && recalcSeasonId === season.id ? (
                                                                                <Loader2 className="size-4 animate-spin" />
                                                                            ) : (
                                                                                <BarChart3 className="size-4" />
                                                                            )}
                                                                            Recalculate statistics
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onSelect={() => setSeasonToDelete({ id: season.id, name: season.name })}
                                                                            disabled={deletingSeasonId !== null}
                                                                            className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                            title="Delete season and all associated data"
                                                                        >
                                                                            {deletingSeasonId === season.id ? (
                                                                                <Loader2 className="size-4 animate-spin" />
                                                                            ) : (
                                                                                <Trash2 className="size-4" />
                                                                            )}
                                                                            Delete
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            </td>
                                                        </tr>
                                                        {expandedSeasonId === season.id && (
                                                            <tr className="bg-muted/20 border-b border-border/30">
                                                                <td colSpan={8} className="p-4">
                                                                    <SeasonTiersPricing
                                                                        seasonId={season.id}
                                                                        tiers={expandedSeasonId === season.id ? (expandedTiers ?? season.tiers ?? []) : []}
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
                        </section>
                    </div>
                </main>
            </div>

            <Dialog open={seasonToEdit !== null} onOpenChange={(open) => !open && setSeasonToEdit(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit season</DialogTitle>
                        <DialogDescription>
                            Update name and dates. Year and quarter are fixed after creation.
                        </DialogDescription>
                    </DialogHeader>
                    {seasonToEdit && (
                        <form onSubmit={handleSaveEditSeason} className="space-y-4 pt-2">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input
                                    type="text"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                    placeholder="e.g. 2026 Q1"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Start date</label>
                                <input
                                    type="datetime-local"
                                    value={editForm.startDate}
                                    onChange={(e) => setEditForm((f) => ({ ...f, startDate: e.target.value }))}
                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">End date</label>
                                <input
                                    type="datetime-local"
                                    value={editForm.endDate}
                                    onChange={(e) => setEditForm((f) => ({ ...f, endDate: e.target.value }))}
                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as SeasonPeriodStatus }))}
                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                >
                                    {(Object.keys(STATUS_LABELS) as SeasonPeriodStatus[]).map((s) => (
                                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                                    ))}
                                </select>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setSeasonToEdit(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isUpdatingSeason}>
                                    {isUpdatingSeason ? <Loader2 className="size-4 animate-spin" /> : null}
                                    Save
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={pendingStatusChange !== null} onOpenChange={(open) => !open && setPendingStatusChange(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Change season status?</DialogTitle>
                        <DialogDescription>
                            Change status of &quot;{pendingStatusChange?.seasonName}&quot; from{" "}
                            <strong>{pendingStatusChange && STATUS_LABELS[pendingStatusChange.currentStatus]}</strong> to{" "}
                            <strong>{pendingStatusChange && STATUS_LABELS[pendingStatusChange.newStatus]}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPendingStatusChange(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmStatusChange}
                            disabled={isUpdatingSeason}
                        >
                            {isUpdatingSeason ? <Loader2 className="size-4 animate-spin" /> : null}
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={recalcSeasonId !== null} onOpenChange={(open) => !open && setRecalcSeasonId(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Recalculate season statistics?</DialogTitle>
                        <DialogDescription>
                            Recompute standings and player statistics for this season from match results. Use this after correcting match data or resolving disputes.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRecalcSeasonId(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmRecalcSeason} disabled={isRecalculatingSeason}>
                            {isRecalculatingSeason ? <Loader2 className="size-4 animate-spin" /> : null}
                            Recalculate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={seasonToDelete !== null} onOpenChange={(open) => !open && setSeasonToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete season?</DialogTitle>
                        <DialogDescription>
                            Delete season &quot;{seasonToDelete?.name}&quot;? This will permanently delete all leagues, fixtures, standings, and other data for this season. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSeasonToDelete(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={deletingSeasonId !== null}
                        >
                            {deletingSeasonId ? <Loader2 className="size-4 animate-spin" /> : null}
                            Delete season
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
