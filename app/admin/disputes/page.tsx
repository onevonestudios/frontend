"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ShieldCheck, Scale, Check, X, BarChart3, ImageIcon, FileImage } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetDisputesQuery, useResolveDisputeMutation, type DisputeDto } from "@/lib/redux/features/matches/matchesApiSlice";
import { useRecalculateMatchStatisticsMutation } from "@/lib/redux/features/statistics/statisticsApiSlice";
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
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";

function getDisplayName(p: { profile: { displayName: string | null } | null } | null): string {
    if (!p) return "—";
    return p.profile?.displayName ?? "Unknown";
}

function uploadFullUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function AdminDisputesPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: disputes = [], isLoading: isDisputesLoading, error: disputesError, refetch } = useGetDisputesQuery(undefined, { pollingInterval: 30_000 });
    const [resolveDispute, { isLoading: isResolving }] = useResolveDisputeMutation();
    const [recalculateMatchStatistics, { isLoading: isRecalculatingMatch }] = useRecalculateMatchStatisticsMutation();
    const [resolveModal, setResolveModal] = useState<{ dispute: DisputeDto; action: "RESOLVED" | "DISMISSED" } | null>(null);
    const [recalcMatchId, setRecalcMatchId] = useState<string | null>(null);
    const [resolutionNotes, setResolutionNotes] = useState("");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    const isNewUser = !user?.profile?.displayName;

    const handleResolve = async () => {
        if (!resolveModal) return;
        try {
            await resolveDispute({
                disputeId: resolveModal.dispute.id,
                status: resolveModal.action,
                resolutionNotes: resolutionNotes.trim() || undefined,
            }).unwrap();
            toast.success(resolveModal.action === "RESOLVED" ? "Dispute resolved" : "Dispute dismissed");
            setResolveModal(null);
            setResolutionNotes("");
            refetch();
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && err.data && typeof (err.data as { message?: string }).message === "string"
                ? (err.data as { message: string }).message
                : "Failed to resolve dispute";
            toast.error(message);
        }
    };

    const handleConfirmRecalcMatch = async () => {
        if (!recalcMatchId) return;
        try {
            await recalculateMatchStatistics(recalcMatchId).unwrap();
            toast.success("Match statistics recalculated");
            setRecalcMatchId(null);
            refetch();
        } catch (e: unknown) {
            const message = e && typeof e === "object" && "data" in e && e.data && typeof (e.data as { message?: string }).message === "string"
                ? (e.data as { message: string }).message
                : "Failed to recalculate statistics";
            toast.error(message);
        }
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["RESOLVE_DISPUTES"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/disputes"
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
                                    <h2 className="text-2xl font-black font-heading tracking-tight">Disputes</h2>
                                    <p className="text-muted-foreground font-medium text-sm">
                                        Review and resolve match result disputes filed by players.
                                    </p>
                                </div>

                                {disputesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load disputes</h3>
                                        <button
                                            type="button"
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isDisputesLoading && (
                                    <div className="rounded-2xl border border-border/50 bg-card p-12 flex items-center justify-center">
                                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                    </div>
                                )}

                                {!isDisputesLoading && !disputesError && disputes.length === 0 && (
                                    <div className="rounded-2xl border border-border/50 bg-card p-16 text-center">
                                        <Scale className="size-16 text-muted-foreground/50 mx-auto mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No pending disputes</h3>
                                        <p className="text-muted-foreground">
                                            When a player disputes a match result, it will appear here for review.
                                        </p>
                                    </div>
                                )}

                                {!isDisputesLoading && !disputesError && disputes.length > 0 && (
                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden overflow-x-auto">
                                        <table className="w-full min-w-[700px]">
                                            <thead>
                                                <tr className="border-b border-border/50 bg-muted/30">
                                                    <th className="text-left p-3 font-semibold text-sm">League</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Match</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Reported score</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Filed by</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Reason</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Screenshot</th>
                                                    <th className="text-left p-3 font-semibold text-sm">Date</th>
                                                    <th className="text-left p-3 font-semibold text-sm w-48">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {disputes.map((d) => {
                                                    const match = d.matchResult?.match;
                                                    const p1 = getDisplayName(match?.player1);
                                                    const p2 = getDisplayName(match?.player2);
                                                    const leagueName = match?.league?.name ?? "—";
                                                    const score = d.matchResult
                                                        ? `${d.matchResult.player1Score} – ${d.matchResult.player2Score}`
                                                        : "—";
                                                    const filerName = getDisplayName(d.filer);
                                                    return (
                                                        <tr key={d.id} className="border-b border-border/30 hover:bg-muted/20">
                                                            <td className="p-3">
                                                                {match?.league?.id ? (
                                                                    <Link
                                                                        href={getLeaguePath(match.league.id, { ...match.league, gameVersion: (match.league as { gameVersion?: string }).gameVersion ?? "" })}
                                                                        className="font-medium text-sm truncate block max-w-[10rem] text-primary hover:underline"
                                                                        title={leagueName}
                                                                    >
                                                                        {leagueName}
                                                                    </Link>
                                                                ) : (
                                                                    <span className="font-medium text-sm truncate block max-w-[10rem]" title={leagueName}>
                                                                        {leagueName}
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="p-3 text-sm text-muted-foreground">
                                                                {p1} vs {p2}
                                                            </td>
                                                            <td className="p-3 text-sm font-medium">{score}</td>
                                                            <td className="p-3 text-sm">{filerName}</td>
                                                            <td className="p-3 text-sm text-muted-foreground max-w-[12rem] truncate" title={d.reason}>
                                                                {d.reason}
                                                            </td>
                                                            <td className="p-3">
                                                                <div className="flex flex-wrap gap-2">
                                                                    {(d.matchResult as { screenshotUrl?: string | null })?.screenshotUrl && (
                                                                        <a
                                                                            href={uploadFullUrl((d.matchResult as { screenshotUrl: string }).screenshotUrl) ?? "#"}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                                                                            title="View match result screenshot"
                                                                        >
                                                                            <ImageIcon className="size-3.5" />
                                                                            Result
                                                                        </a>
                                                                    )}
                                                                    {d.evidenceUrl && (
                                                                        <a
                                                                            href={uploadFullUrl(d.evidenceUrl) ?? "#"}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline"
                                                                            title="View dispute evidence"
                                                                        >
                                                                            <FileImage className="size-3.5" />
                                                                            Evidence
                                                                        </a>
                                                                    )}
                                                                    {!(d.matchResult as { screenshotUrl?: string | null })?.screenshotUrl && !d.evidenceUrl && (
                                                                        <span className="text-xs text-muted-foreground">—</span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="p-3 text-sm text-muted-foreground">
                                                                {format(new Date(d.createdAt), "MMM d, yyyy HH:mm")}
                                                            </td>
                                                            <td className="p-3">
                                                                <div className="flex flex-wrap gap-2">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="border-emerald-500/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                                                                        onClick={() => setResolveModal({ dispute: d, action: "RESOLVED" })}
                                                                    >
                                                                        <Check className="size-3.5" />
                                                                        Resolve
                                                                    </Button>
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="border-muted-foreground/50 text-muted-foreground hover:bg-muted"
                                                                        onClick={() => setResolveModal({ dispute: d, action: "DISMISSED" })}
                                                                    >
                                                                        <X className="size-3.5" />
                                                                        Dismiss
                                                                    </Button>
                                                                    {match?.id && (
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            className="border-sky-500/50 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
                                                                            onClick={() => setRecalcMatchId(match.id)}
                                                                            disabled={isRecalculatingMatch}
                                                                            title="Recalculate standings for this match"
                                                                        >
                                                                            {isRecalculatingMatch && recalcMatchId === match.id ? (
                                                                                <Loader2 className="size-3.5 animate-spin" />
                                                                            ) : (
                                                                                <BarChart3 className="size-3.5" />
                                                                            )}
                                                                            Recalc stats
                                                                        </Button>
                                                                    )}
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

            <Dialog open={recalcMatchId !== null} onOpenChange={(open) => !open && setRecalcMatchId(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Recalculate match statistics?</DialogTitle>
                        <DialogDescription>
                            Recompute standings and player statistics for this match and its season. Use this after correcting the match result or resolving the dispute.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRecalcMatchId(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmRecalcMatch} disabled={isRecalculatingMatch}>
                            {isRecalculatingMatch ? <Loader2 className="size-4 animate-spin" /> : null}
                            Recalculate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={resolveModal !== null}
                onOpenChange={(open) => !open && (setResolveModal(null), setResolutionNotes(""))}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {resolveModal?.action === "RESOLVED" ? "Resolve dispute" : "Dismiss dispute"}
                        </DialogTitle>
                        <DialogDescription>
                            {resolveModal?.action === "RESOLVED"
                                ? "Mark this dispute as resolved. The result will remain disputed until you update it if needed."
                                : "Dismiss this dispute. The reported result will return to PENDING so the opponent can confirm again."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="resolution-notes">Resolution notes (optional)</Label>
                            <textarea
                                id="resolution-notes"
                                className={cn(
                                    "flex min-h-[80px] w-full rounded-xl border border-border bg-card px-4 py-3 text-sm",
                                    "focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                )}
                                placeholder="Add notes for the players..."
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                maxLength={2000}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setResolveModal(null); setResolutionNotes(""); }}>
                            Cancel
                        </Button>
                        <Button onClick={handleResolve} disabled={isResolving}>
                            {isResolving ? <Loader2 className="size-4 animate-spin" /> : null}
                            {resolveModal?.action === "RESOLVED" ? "Resolve" : "Dismiss"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
