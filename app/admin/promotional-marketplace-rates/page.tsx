"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Loader2,
    RefreshCw,
    Ticket,
    RotateCcw,
    Save,
    Info,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAdminMarketplaceRatesQuery,
    useUpdateAdminMarketplaceRateMutation,
    type AdminMarketplaceRateRowDto,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SKILL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ELITE"] as const;
const TIER_ORDER = ["ACADEMY", "REGIONAL", "CONFERENCE", "PREMIER", "LEAGUE"] as const;

type RowDraft = {
    catalogId: string;
    skillTier: string;
    tierType: string;
    label: string;
    referenceDollars: string;
    marginPercent: string;
    maxWindowHours: string;
};

function rowToDraft(row: AdminMarketplaceRateRowDto): RowDraft {
    const refCents = row.rate?.referencePriceCents ?? 5000;
    const marginBps = row.rate?.listingMarginBps ?? 1000;
    const maxH = row.rate?.maxListingWindowHours;
    return {
        catalogId: row.catalogId,
        skillTier: row.skillTier,
        tierType: row.tierType,
        label: row.label ?? `${row.skillTier} · ${row.tierType}`,
        referenceDollars: (refCents / 100).toFixed(2),
        marginPercent: (marginBps / 100).toFixed(1),
        maxWindowHours: maxH == null ? "" : String(maxH),
    };
}

function sortDrafts(a: RowDraft, b: RowDraft): number {
    const si = SKILL_ORDER.indexOf(a.skillTier as (typeof SKILL_ORDER)[number]);
    const sj = SKILL_ORDER.indexOf(b.skillTier as (typeof SKILL_ORDER)[number]);
    if (si !== sj) return (si === -1 ? 999 : si) - (sj === -1 ? 999 : sj);
    const ti = TIER_ORDER.indexOf(a.tierType as (typeof TIER_ORDER)[number]);
    const tj = TIER_ORDER.indexOf(b.tierType as (typeof TIER_ORDER)[number]);
    return (ti === -1 ? 999 : ti) - (tj === -1 ? 999 : tj);
}

function parseDraftToPayload(draft: RowDraft) {
    const referencePriceCents = Math.round(parseFloat(draft.referenceDollars) * 100);
    const marginPct = parseFloat(draft.marginPercent);
    const listingMarginBps = Math.round(marginPct * 100);
    const maxListingWindowHours =
        draft.maxWindowHours.trim() === "" ? null : parseInt(draft.maxWindowHours, 10);
    return { referencePriceCents, listingMarginBps, maxListingWindowHours, marginPct };
}

function validateDraft(draft: RowDraft): string | null {
    const { referencePriceCents, marginPct, maxListingWindowHours } = parseDraftToPayload(draft);
    if (!Number.isFinite(referencePriceCents) || referencePriceCents < 1) {
        return "Reference price must be a positive dollar amount";
    }
    if (!Number.isFinite(marginPct) || marginPct < 0 || marginPct > 100) {
        return "Margin must be between 0 and 100%";
    }
    if (
        maxListingWindowHours != null &&
        (!Number.isInteger(maxListingWindowHours) || maxListingWindowHours < 1)
    ) {
        return "Max listing window must be a positive integer (hours), or empty for no cap";
    }
    return null;
}

function listPriceRangeLabel(referenceDollars: string, marginPercent: string): string {
    const ref = parseFloat(referenceDollars);
    const m = parseFloat(marginPercent);
    if (!Number.isFinite(ref) || ref <= 0 || !Number.isFinite(m) || m < 0) {
        return "—";
    }
    const min = ref * (1 - m / 100);
    const max = ref * (1 + m / 100);
    return `$${min.toFixed(2)} – $${max.toFixed(2)}`;
}

function draftsEqual(a: RowDraft, b: RowDraft): boolean {
    return (
        a.referenceDollars === b.referenceDollars &&
        a.marginPercent === b.marginPercent &&
        a.maxWindowHours === b.maxWindowHours
    );
}

export default function AdminPromotionalMarketplaceRatesPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    const { data: rows = [], isLoading, isFetching, refetch } = useGetAdminMarketplaceRatesQuery();
    const [updateRate, { isLoading: isSavingAny }] = useUpdateAdminMarketplaceRateMutation();
    const [drafts, setDrafts] = useState<RowDraft[]>([]);
    const [baseline, setBaseline] = useState<Record<string, RowDraft>>({});
    const [savingId, setSavingId] = useState<string | null>(null);

    useEffect(() => {
        if (rows.length === 0) return;
        const d = rows.map(rowToDraft);
        setDrafts(d);
        setBaseline(Object.fromEntries(d.map((x) => [x.catalogId, { ...x }])));
    }, [rows]);

    const sortedDrafts = useMemo(() => [...drafts].sort(sortDrafts), [drafts]);

    const dirtyIds = useMemo(() => {
        const ids = new Set<string>();
        for (const d of drafts) {
            const b = baseline[d.catalogId];
            if (!b || !draftsEqual(d, b)) ids.add(d.catalogId);
        }
        return ids;
    }, [drafts, baseline]);

    const hasDirty = dirtyIds.size > 0;

    const updateDraft = useCallback((catalogId: string, field: keyof RowDraft, value: string) => {
        setDrafts((prev) =>
            prev.map((row) => (row.catalogId === catalogId ? { ...row, [field]: value } : row)),
        );
    }, []);

    const resetRow = useCallback(
        (catalogId: string) => {
            const b = baseline[catalogId];
            if (!b) return;
            setDrafts((prev) => prev.map((row) => (row.catalogId === catalogId ? { ...b } : row)));
            toast.message("Row reverted");
        },
        [baseline],
    );

    const saveRow = useCallback(
        async (catalogId: string) => {
            const draft = drafts.find((d) => d.catalogId === catalogId);
            if (!draft) return;
            const err = validateDraft(draft);
            if (err) {
                toast.error(err);
                return;
            }
            const { referencePriceCents, listingMarginBps, maxListingWindowHours } =
                parseDraftToPayload(draft);
            setSavingId(catalogId);
            try {
                await updateRate({
                    catalogId,
                    referencePriceCents,
                    listingMarginBps,
                    maxListingWindowHours,
                }).unwrap();
                setBaseline((prev) => ({
                    ...prev,
                    [catalogId]: { ...draft },
                }));
                toast.success("Saved");
            } catch {
                toast.error("Failed to save");
            } finally {
                setSavingId(null);
            }
        },
        [drafts, updateRate],
    );

    const saveAllDirty = async () => {
        const toSave = drafts.filter((d) => dirtyIds.has(d.catalogId));
        if (toSave.length === 0) return;
        for (const d of toSave) {
            const err = validateDraft(d);
            if (err) {
                toast.error(`${d.label}: ${err}`);
                return;
            }
        }
        let ok = 0;
        for (const d of toSave) {
            const { referencePriceCents, listingMarginBps, maxListingWindowHours } =
                parseDraftToPayload(d);
            try {
                await updateRate({
                    catalogId: d.catalogId,
                    referencePriceCents,
                    listingMarginBps,
                    maxListingWindowHours,
                }).unwrap();
                setBaseline((prev) => ({ ...prev, [d.catalogId]: { ...d } }));
                ok += 1;
            } catch {
                toast.error(`Failed to save: ${d.label}`);
                return;
            }
        }
        toast.success(`Saved ${ok} row(s)`);
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_FINANCIALS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/promotional-marketplace-rates"
                />
                <main className="relative z-0 flex flex-1 flex-col overflow-x-hidden overflow-y-auto pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-6 lg:p-10">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="space-y-3">
                                <h1 className="flex items-center gap-3 text-3xl font-black tracking-tight text-foreground font-heading">
                                    <span className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                                        <Ticket className="size-6" />
                                    </span>
                                    Marketplace rate card
                                </h1>
                                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                    Standard rate is the midpoint for each pass. Sellers list within ±margin of
                                    that reference. Max listing window caps timed listings only — open-ended
                                    listings are always allowed.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="gap-2"
                                    onClick={() => refetch()}
                                    disabled={isFetching}
                                >
                                    {isFetching ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <RefreshCw className="size-4" />
                                    )}
                                    Refresh
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    className="gap-2"
                                    onClick={saveAllDirty}
                                    disabled={!hasDirty || isSavingAny || isFetching}
                                >
                                    {isSavingAny ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <Save className="size-4" />
                                    )}
                                    Save all changes
                                </Button>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex justify-center py-24">
                                <Loader2 className="size-10 animate-spin text-muted-foreground" />
                            </div>
                        ) : sortedDrafts.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border bg-card/50 py-16 text-center text-muted-foreground">
                                No catalog rows found.
                            </div>
                        ) : (
                            <TooltipProvider delayDuration={200}>
                                <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
                                    <div className="border-b border-border/60 bg-muted/30 px-4 py-3 sm:px-6">
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            <Info className="size-3.5 shrink-0" />
                                            <span>
                                                {dirtyIds.size > 0
                                                    ? `${dirtyIds.size} unsaved change(s). Use Save on a row or Save all changes.`
                                                    : "All rows match saved values."}
                                            </span>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader className="sticky top-0 z-20 bg-card shadow-[0_1px_0_0_hsl(var(--border))]">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="min-w-[200px] pl-6 font-semibold text-foreground">
                                                    Pass type
                                                </TableHead>
                                                <TableHead className="w-[100px] font-semibold text-foreground">
                                                    Skill
                                                </TableHead>
                                                <TableHead className="w-[120px] font-semibold text-foreground">
                                                    Division
                                                </TableHead>
                                                <TableHead className="w-[120px]">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">
                                                                Reference
                                                                <Info className="size-3.5 text-muted-foreground" />
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="max-w-xs" side="top">
                                                            Standard list price midpoint (USD) for this catalog row.
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TableHead>
                                                <TableHead className="w-[88px]">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">
                                                                ± %
                                                                <Info className="size-3.5 text-muted-foreground" />
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="max-w-xs" side="top">
                                                            Half-width around reference (e.g. 10% → 90%–110% of
                                                            reference).
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TableHead>
                                                <TableHead className="w-[100px]">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">
                                                                Max h
                                                                <Info className="size-3.5 text-muted-foreground" />
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="max-w-xs" side="top">
                                                            Max hours for a timed listing. Leave empty for no cap.
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TableHead>
                                                <TableHead className="min-w-[140px] text-muted-foreground">
                                                    Allowed list range
                                                </TableHead>
                                                <TableHead className="w-[160px] pr-6 text-right font-semibold text-foreground">
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {sortedDrafts.map((draft) => {
                                                const dirty = dirtyIds.has(draft.catalogId);
                                                const saving = savingId === draft.catalogId;
                                                const rangeLabel = listPriceRangeLabel(
                                                    draft.referenceDollars,
                                                    draft.marginPercent,
                                                );
                                                return (
                                                    <TableRow
                                                        key={draft.catalogId}
                                                        className={cn(
                                                            dirty && "bg-amber-500/[0.06]",
                                                        )}
                                                    >
                                                        <TableCell className="pl-6 align-top">
                                                            <div className="space-y-1">
                                                                <p className="font-semibold leading-tight text-foreground">
                                                                    {draft.label}
                                                                </p>
                                                                <p className="font-mono text-[10px] text-muted-foreground break-all">
                                                                    {draft.catalogId}
                                                                </p>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <Badge variant="secondary" className="font-mono text-[10px]">
                                                                {draft.skillTier}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <Badge variant="outline" className="font-mono text-[10px]">
                                                                {draft.tierType}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <div className="relative max-w-[7rem]">
                                                                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                                                    $
                                                                </span>
                                                                <Input
                                                                    className="h-9 pl-6 text-sm tabular-nums"
                                                                    value={draft.referenceDollars}
                                                                    onChange={(e) =>
                                                                        updateDraft(
                                                                            draft.catalogId,
                                                                            "referenceDollars",
                                                                            e.target.value,
                                                                        )
                                                                    }
                                                                />
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <Input
                                                                type="number"
                                                                step="0.1"
                                                                min={0}
                                                                max={100}
                                                                className="h-9 w-[4.5rem] text-sm tabular-nums"
                                                                value={draft.marginPercent}
                                                                onChange={(e) =>
                                                                    updateDraft(
                                                                        draft.catalogId,
                                                                        "marginPercent",
                                                                        e.target.value,
                                                                    )
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <Input
                                                                placeholder="—"
                                                                className="h-9 w-[5rem] text-sm tabular-nums"
                                                                value={draft.maxWindowHours}
                                                                onChange={(e) =>
                                                                    updateDraft(
                                                                        draft.catalogId,
                                                                        "maxWindowHours",
                                                                        e.target.value,
                                                                    )
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <span className="text-sm tabular-nums text-muted-foreground">
                                                                {rangeLabel}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="pr-6 align-top">
                                                            <div className="flex flex-wrap justify-end gap-1.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 px-2 text-xs"
                                                                    disabled={!dirty || saving}
                                                                    onClick={() => resetRow(draft.catalogId)}
                                                                >
                                                                    <RotateCcw className="size-3.5" />
                                                                    Reset
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    className="h-8 gap-1 px-3 text-xs"
                                                                    disabled={!dirty || saving || isSavingAny}
                                                                    onClick={() => saveRow(draft.catalogId)}
                                                                >
                                                                    {saving ? (
                                                                        <Loader2 className="size-3.5 animate-spin" />
                                                                    ) : (
                                                                        <Save className="size-3.5" />
                                                                    )}
                                                                    Save
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            </TooltipProvider>
                        )}
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
