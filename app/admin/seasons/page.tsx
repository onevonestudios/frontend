"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarRange, Plus, Loader2, AlertCircle, ShieldCheck, ChevronRight, Info, Trash2,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetSeasonsQuery,
    useCreateSeasonMutation,
    useUpdateSeasonMutation,
    useDeleteSeasonMutation,
    type SeasonDto,
    type CreateSeasonBody,
    type SeasonPeriodStatus,
} from "@/lib/redux/features/seasons/seasonsApiSlice";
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
import { cn } from "@/lib/utils";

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
    const [createSeason, { isLoading: isCreating }] = useCreateSeasonMutation();
    const [updateSeason, { isLoading: isUpdatingSeason }] = useUpdateSeasonMutation();
    const [deleteSeason, { isLoading: isDeleting }] = useDeleteSeasonMutation();
    const [deletingSeasonId, setDeletingSeasonId] = useState<string | null>(null);
    const [seasonToDelete, setSeasonToDelete] = useState<{ id: string; name: string } | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [form, setForm] = useState<CreateSeasonBody>({
        name: "",
        year: new Date().getFullYear(),
        quarter: 1,
        startDate: "",
        endDate: "",
    });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.startDate || !form.endDate) return;
        try {
            await createSeason(form).unwrap();
            setShowCreateForm(false);
            setForm({ name: "", year: new Date().getFullYear(), quarter: 1, startDate: "", endDate: "" });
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
        <RouteGuard requireAuth>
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
                            <div className="max-w-6xl mx-auto flex flex-col gap-6">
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

                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col gap-2 mb-8">
                                    <h2 className="text-4xl font-black font-heading tracking-tight">Seasons</h2>
                                    <p className="text-muted-foreground font-medium text-lg">
                                        Create seasons to auto-generate division leagues (DRAFT). Open registration per league when ready.
                                    </p>
                                    <p className="flex items-center gap-2 text-sm text-muted-foreground mt-1" title="Status is derived from league statuses. Change league status in Manage Leagues to open or close registration.">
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
                                                    <th className="text-left p-4 w-32">Actions</th>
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
                                                <label className="block text-sm font-medium mb-1">Quarter (1–4)</label>
                                                <select
                                                    value={form.quarter}
                                                    onChange={(e) => setForm((f) => ({ ...f, quarter: parseInt(e.target.value, 10) }))}
                                                    className="w-full rounded-xl border border-border/50 bg-background px-4 py-2 text-sm"
                                                >
                                                    {[1, 2, 3, 4].map((q) => (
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
                                                    <th className="text-left p-3 font-semibold text-sm w-44">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {seasons.map((season) => {
                                                    const leagueCount = season.leagueCount ?? season._count?.leagues ?? 0;
                                                    return (
                                                        <tr key={season.id} className="border-b border-border/30 hover:bg-muted/20">
                                                            <td className="p-3 font-medium text-sm">{season.name}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{season.year}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">Q{season.quarter}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{formatDate(season.startDate)}</td>
                                                            <td className="p-3 text-sm text-muted-foreground">{formatDate(season.endDate)}</td>
                                                            <td className="p-3 text-sm">{leagueCount}</td>
                                                            <td className="p-3">
                                                                <select
                                                                    value={season.status}
                                                                    onChange={(e) => {
                                                                        const status = e.target.value as SeasonPeriodStatus;
                                                                        updateSeason({ seasonId: season.id, body: { status } });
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
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <Link
                                                                        href={`/admin/leagues?seasonId=${season.id}`}
                                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:bg-primary/90"
                                                                    >
                                                                        View Leagues
                                                                        <ChevronRight className="size-3.5" />
                                                                    </Link>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setSeasonToDelete({ id: season.id, name: season.name })}
                                                                        disabled={deletingSeasonId !== null}
                                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-destructive/50 text-destructive text-xs font-bold uppercase tracking-wider hover:bg-destructive/10 disabled:opacity-50"
                                                                        title="Delete season and all associated data"
                                                                    >
                                                                        {deletingSeasonId === season.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                                                                        Delete
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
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
