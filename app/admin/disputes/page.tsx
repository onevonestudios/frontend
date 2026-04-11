"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ShieldCheck, Shield, Scale, Check, X, BarChart3, ImageIcon, FileImage, RefreshCw } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { getBrowserTimezone, formatInTimezone } from "@/lib/utils/date-time";
import { getLeaguePath } from "@/types/league";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

function getDisplayName(p: { profile: { displayName: string | null } | null } | null): string {
    if (!p) return "—";
    return p.profile?.displayName ?? "Unknown";
}

function getResultActorName(
    match: DisputeDto["matchResult"]["match"] | undefined,
    userId?: string | null,
): string {
    if (!userId) return "—";
    if (userId === match?.player1?.id) return getDisplayName(match.player1);
    if (userId === match?.player2?.id) return getDisplayName(match.player2);
    return userId;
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
    const { data: disputes = [], isLoading: isDisputesLoading, error: disputesError, refetch, isFetching } = useGetDisputesQuery(undefined, { pollingInterval: 30_000 });
    const [resolveDispute, { isLoading: isResolving }] = useResolveDisputeMutation();
    const [recalculateMatchStatistics, { isLoading: isRecalculatingMatch }] = useRecalculateMatchStatisticsMutation();
    const [resolveModal, setResolveModal] = useState<{ dispute: DisputeDto; action: "RESOLVED" | "DISMISSED" } | null>(null);
    const [ocrDetailsDispute, setOcrDetailsDispute] = useState<DisputeDto | null>(null);
    const [recalcMatchId, setRecalcMatchId] = useState<string | null>(null);
    const [resolutionNotes, setResolutionNotes] = useState("");
    const [overridePlayer1Score, setOverridePlayer1Score] = useState(0);
    const [overridePlayer2Score, setOverridePlayer2Score] = useState(0);
    const [overrideEvidence, setOverrideEvidence] = useState<File | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        if (!resolveModal) {
            setResolutionNotes("");
            setOverridePlayer1Score(0);
            setOverridePlayer2Score(0);
            setOverrideEvidence(null);
            return;
        }

        setResolutionNotes("");
        setOverridePlayer1Score(resolveModal.dispute.matchResult.player1Score);
        setOverridePlayer2Score(resolveModal.dispute.matchResult.player2Score);
        setOverrideEvidence(null);
    }, [resolveModal]);

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    const isNewUser = !user?.profile?.displayName;

    const handleResolve = async () => {
        if (!resolveModal) return;
        try {
            if (resolveModal.action === "RESOLVED") {
                await resolveDispute({
                    disputeId: resolveModal.dispute.id,
                    status: "RESOLVED",
                    player1Score: overridePlayer1Score,
                    player2Score: overridePlayer2Score,
                    resolutionNotes: resolutionNotes.trim() || undefined,
                    evidence: overrideEvidence ?? undefined,
                }).unwrap();
            } else {
                await resolveDispute({
                    disputeId: resolveModal.dispute.id,
                    status: "DISMISSED",
                    resolutionNotes: resolutionNotes.trim() || undefined,
                }).unwrap();
            }
            toast.success(resolveModal.action === "RESOLVED" ? "Dispute resolved" : "Dispute dismissed");
            setResolveModal(null);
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
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/disputes"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive">
                                        <Scale className="size-6" />
                                    </div>
                                    Disputes
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Review and resolve match result disputes filed by players.
                                </p>
                            </div>
                            <Button
                                onClick={() => refetch()}
                                variant="outline"
                                className="h-12 px-4 rounded-xl gap-2"
                            >
                                <RefreshCw className={cn("size-4", isFetching ? "animate-spin" : "")} />
                                Refresh
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Disputes</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-destructive">{disputes.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm opacity-60">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Resolved This Week</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">—</div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            {disputesError ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <AlertCircle className="size-16 text-destructive mb-4" />
                                    <h3 className="text-xl font-bold mb-2">Failed to load disputes</h3>
                                    <Button onClick={() => refetch()} variant="outline">
                                        Try Again
                                    </Button>
                                </div>
                            ) : isDisputesLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : disputes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <Scale className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No pending disputes</h3>
                                    <p className="text-muted-foreground max-w-sm">
                                        Great job! All match disputes have been resolved.
                                    </p>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="font-bold text-sm">League / Match</TableHead>
                                                <TableHead className="font-bold text-sm">Filed By</TableHead>
                                                <TableHead className="font-bold text-sm">Reason</TableHead>
                                                <TableHead className="font-bold text-sm">Evidence</TableHead>
                                                <TableHead className="font-bold text-sm">Date</TableHead>
                                                <TableHead className="font-bold text-sm text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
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
                                                    <TableRow key={d.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                        <TableCell>
                                                            <div className="flex flex-col gap-1">
                                                                {match?.league?.id ? (
                                                                    <Link
                                                                        href={getLeaguePath(match.league.id, { ...match.league, gameVersion: (match.league as { gameVersion?: string }).gameVersion ?? "" })}
                                                                        className="font-bold text-sm text-foreground hover:underline truncate max-w-[200px]"
                                                                        title={leagueName}
                                                                    >
                                                                        {leagueName}
                                                                    </Link>
                                                                ) : (
                                                                    <span className="font-bold text-sm text-foreground truncate max-w-[200px]" title={leagueName}>
                                                                        {leagueName}
                                                                    </span>
                                                                )}
                                                                <span className="text-xs text-muted-foreground font-mono">
                                                                    {p1} vs {p2} <span className="mx-1">•</span> {score}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
                                                                    {filerName[0]}
                                                                </div>
                                                                <span className="text-sm font-medium">{filerName}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex flex-col gap-2 items-start">
                                                                <p className="text-sm text-muted-foreground line-clamp-2 max-w-[250px]" title={d.reason}>
                                                                    {d.reason}
                                                                </p>
                                                                {(d.matchResult?.ocrFailureReason || d.matchResult?.ocrDetectedScore || d.matchResult?.ocrDetectedPlayer1 || d.matchResult?.ocrDetectedPlayer2) && (
                                                                    <Button
                                                                        variant="secondary"
                                                                        size="sm"
                                                                        className="h-7 text-xs font-medium"
                                                                        onClick={() => setOcrDetailsDispute(d)}
                                                                    >
                                                                        <BarChart3 className="size-3 mr-1.5" />
                                                                        View OCR Details
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex flex-wrap gap-2">
                                                                {(d.matchResult as { screenshotUrl?: string | null })?.screenshotUrl && (
                                                                    <a
                                                                        href={uploadFullUrl((d.matchResult as { screenshotUrl: string }).screenshotUrl) ?? "#"}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-500/20 transition-colors"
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
                                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-colors"
                                                                    >
                                                                        <FileImage className="size-3.5" />
                                                                        Evidence
                                                                    </a>
                                                                )}
                                                                {!(d.matchResult as { screenshotUrl?: string | null })?.screenshotUrl && !d.evidenceUrl && (
                                                                    <span className="text-xs text-muted-foreground italic">No evidence</span>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="text-xs text-muted-foreground">
                                                                {formatInTimezone(new Date(d.createdAt), userTimezone, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                <br />
                                                                {formatInTimezone(new Date(d.createdAt), userTimezone, { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex flex-wrap items-center justify-end gap-2">
                                                                {match?.matchRoom?.id ? (
                                                                    <Button size="sm" variant="secondary" className="h-8" asChild>
                                                                        <Link
                                                                            href={`/admin/match-review?matchRoom=${match.matchRoom.id}`}
                                                                            title="Open match review pipeline for this fixture"
                                                                        >
                                                                            <Shield className="size-3.5 mr-1.5" />
                                                                            Match review
                                                                        </Link>
                                                                    </Button>
                                                                ) : null}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="h-8 border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10"
                                                                    onClick={() => setResolveModal({ dispute: d, action: "RESOLVED" })}
                                                                >
                                                                    <Check className="size-3.5 mr-1.5" />
                                                                    Resolve
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="h-8 border-muted-foreground/30 text-muted-foreground hover:bg-muted"
                                                                    onClick={() => setResolveModal({ dispute: d, action: "DISMISSED" })}
                                                                >
                                                                    <X className="size-3.5 mr-1.5" />
                                                                    Dismiss
                                                                </Button>
                                                                {match?.id && (
                                                                    <Button
                                                                        size="icon"
                                                                        variant="ghost"
                                                                        className="h-8 w-8 text-sky-600 hover:text-sky-700 hover:bg-sky-50"
                                                                        onClick={() => setRecalcMatchId(match.id)}
                                                                        disabled={isRecalculatingMatch}
                                                                        title="Recalculate stats"
                                                                    >
                                                                        {isRecalculatingMatch && recalcMatchId === match.id ? (
                                                                            <Loader2 className="size-4 animate-spin" />
                                                                        ) : (
                                                                            <BarChart3 className="size-4" />
                                                                        )}
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>

            <Dialog open={recalcMatchId !== null} onOpenChange={(open) => !open && setRecalcMatchId(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <BarChart3 className="size-5 text-sky-500" />
                            Recalculate Statistics
                        </DialogTitle>
                        <DialogDescription>
                            Recompute standings and player statistics for this match and its season.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setRecalcMatchId(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmRecalcMatch}
                            disabled={isRecalculatingMatch}
                            className="bg-sky-600 hover:bg-sky-700 text-white shadow-lg shadow-sky-500/20"
                        >
                            {isRecalculatingMatch ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm Recalculation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={ocrDetailsDispute !== null}
                onOpenChange={(open) => !open && setOcrDetailsDispute(null)}
            >
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <BarChart3 className="size-5 text-sky-500" />
                            OCR Details
                        </DialogTitle>
                        <DialogDescription>
                            Automated scan results and submission details for this match.
                        </DialogDescription>
                    </DialogHeader>
                    {ocrDetailsDispute?.matchResult && (
                        <div className="space-y-4 py-2">
                            <div className={cn(
                                "rounded-xl border p-4 space-y-4",
                                ocrDetailsDispute.matchResult.ocrFailureReason
                                    ? "border-destructive/20 bg-destructive/5"
                                    : "border-emerald-500/20 bg-emerald-500/5"
                            )}>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className={cn(
                                            "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider",
                                            ocrDetailsDispute.matchResult.ocrFailureReason
                                                ? "bg-destructive/10 text-destructive"
                                                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                        )}>
                                            {ocrDetailsDispute.matchResult.ocrFailureReason ? <AlertCircle className="size-3" /> : <Check className="size-3" />}
                                            {ocrDetailsDispute.matchResult.ocrFailureReason ? "OCR Failed" : "OCR Succeeded"}
                                        </div>
                                        {ocrDetailsDispute.matchResult.ocrFailureReason && (
                                            <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                                                {ocrDetailsDispute.matchResult.ocrFailureReason}
                                            </p>
                                        )}
                                    </div>
                                    {ocrDetailsDispute.matchResult.ocrDetectedScore && (
                                        <div className="rounded-lg border border-border/50 bg-background/80 px-3 py-2 text-right shadow-sm">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">OCR Score</p>
                                            <p className="text-lg font-black">{ocrDetailsDispute.matchResult.ocrDetectedScore}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-lg border border-border/50 bg-background/70 p-3 shadow-sm">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">OCR Player 1</p>
                                        <p className="mt-1 break-all font-mono text-sm text-foreground">
                                            {ocrDetailsDispute.matchResult.ocrDetectedPlayer1 ?? "—"}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-border/50 bg-background/70 p-3 shadow-sm">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">OCR Player 2</p>
                                        <p className="mt-1 break-all font-mono text-sm text-foreground">
                                            {ocrDetailsDispute.matchResult.ocrDetectedPlayer2 ?? "—"}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-lg border border-border/50 bg-background/70 p-3 shadow-sm">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Submitted</p>
                                        <p className="mt-1 text-sm font-semibold text-foreground">
                                            {getResultActorName(ocrDetailsDispute.matchResult?.match, ocrDetailsDispute.matchResult?.submittedBy)}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {ocrDetailsDispute.matchResult?.submittedAt ? formatInTimezone(new Date(ocrDetailsDispute.matchResult.submittedAt), userTimezone, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : "—"}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-border/50 bg-background/70 p-3 shadow-sm">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Confirmed</p>
                                        <p className="mt-1 text-sm font-semibold text-foreground">
                                            {getResultActorName(ocrDetailsDispute.matchResult?.match, ocrDetailsDispute.matchResult?.confirmedBy)}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {ocrDetailsDispute.matchResult?.confirmedAt ? formatInTimezone(new Date(ocrDetailsDispute.matchResult.confirmedAt), userTimezone, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOcrDetailsDispute(null)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={resolveModal !== null}
                onOpenChange={(open) => !open && (setResolveModal(null), setResolutionNotes(""))}
            >
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className={cn("flex items-center gap-2", resolveModal?.action === "RESOLVED" ? "text-emerald-600" : "text-destructive")}>
                            {resolveModal?.action === "RESOLVED" ? <Check className="size-5" /> : <X className="size-5" />}
                            {resolveModal?.action === "RESOLVED" ? "Resolve Dispute" : "Dismiss Dispute"}
                        </DialogTitle>
                        <DialogDescription>
                            {resolveModal?.action === "RESOLVED"
                                ? "Enter the final admin-decided score. This will finalize the match as an admin override."
                                : "Dismiss this dispute and keep the currently reported result as the final score."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        {resolveModal?.action === "RESOLVED" && (
                            <>
                                <div className="rounded-xl border border-border/50 bg-muted/20 p-3 text-sm">
                                    <p className="font-medium text-foreground">
                                        Current reported score: {resolveModal.dispute.matchResult.player1Score} - {resolveModal.dispute.matchResult.player2Score}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Saving this form will mark the result as a final admin override and hide normal player confirmation flows.
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-muted-foreground">Player 1 Score</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={20}
                                            value={overridePlayer1Score}
                                            onChange={(e) => setOverridePlayer1Score(Math.max(0, Number(e.target.value) || 0))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-muted-foreground">Player 2 Score</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={20}
                                            value={overridePlayer2Score}
                                            onChange={(e) => setOverridePlayer2Score(Math.max(0, Number(e.target.value) || 0))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Replacement Evidence (Optional)</Label>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setOverrideEvidence(e.target.files?.[0] ?? null)}
                                    />
                                    <p className="text-[11px] text-muted-foreground">
                                        If provided, this image becomes the result screenshot shown with the final admin decision.
                                    </p>
                                </div>
                            </>
                        )}
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-muted-foreground">Resolution Notes (Optional)</Label>
                            <Textarea
                                className="min-h-[100px] resize-none"
                                placeholder="Add notes for the players explaining your decision..."
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                maxLength={2000}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setResolveModal(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleResolve}
                            disabled={isResolving}
                            className={cn(
                                "shadow-lg",
                                resolveModal?.action === "RESOLVED" 
                                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20" 
                                    : "bg-destructive hover:bg-destructive/90 shadow-destructive/20"
                            )}
                        >
                            {isResolving ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm {resolveModal?.action === "RESOLVED" ? "Resolution" : "Dismissal"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}