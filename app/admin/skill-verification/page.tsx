"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ShieldCheck, BadgeCheck, ExternalLink, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetPendingVerificationsQuery,
    useGetProcessedTodayCountQuery,
    useReviewVerificationMutation,
    type PendingVerificationItem,
    type ReviewVerificationRequest,
} from "@/lib/redux/features/skillVerification/skillVerificationApiSlice";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import {
    useGetRankThresholdsQuery,
    type RankThreshold,
} from "@/lib/redux/features/ranking/rankingApiSlice";

const SKILL_TIERS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;

function formatRankRangeForTier(
    tier: ReviewVerificationRequest["skillTier"] | undefined,
    thresholds: RankThreshold[] | undefined,
): string | null {
    if (!tier || !thresholds?.length) {
        return null;
    }

    const row = thresholds.find((t) => t.tier === tier);
    if (!row) {
        return null;
    }

    if (row.maxPoints == null) {
        return `${row.minPoints}+`;
    }

    return `${row.minPoints} – ${row.maxPoints}`;
}

function getDisplayName(v: PendingVerificationItem): string {
    return v.user?.profile?.displayName ?? v.user?.email ?? v.userId ?? "—";
}

function uploadFullUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function AdminSkillVerificationPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: pending = [], isLoading: isListLoading, error: listError, refetch, isFetching } = useGetPendingVerificationsQuery(undefined, {
        skip: user?.role !== "ADMIN" && user?.role !== "SUPER_ADMIN",
        refetchOnFocus: true,
    });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const {
        data: processedToday,
        isLoading: isProcessedTodayLoading,
        isFetching: isProcessedTodayFetching,
        refetch: refetchProcessedToday,
    } = useGetProcessedTodayCountQuery(undefined, {
        skip: !isAdmin,
        refetchOnFocus: true,
    });
    const [reviewVerification, { isLoading: isReviewing }] = useReviewVerificationMutation();
    const [reviewModal, setReviewModal] = useState<PendingVerificationItem | null>(null);
    const [reviewAction, setReviewAction] = useState<"APPROVED" | "REJECTED">("APPROVED");
    const [selectedTier, setSelectedTier] = useState<ReviewVerificationRequest["skillTier"]>("INTERMEDIATE");
    const [rankPoints, setRankPoints] = useState("");
    const [adminNotes, setAdminNotes] = useState("");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const { data: rankThresholds } = useGetRankThresholdsQuery(undefined, {
        skip: !isAdmin,
    });

    const selectedTierRankRange = useMemo(
        () => formatRankRangeForTier(selectedTier, rankThresholds),
        [selectedTier, rankThresholds],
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

    const openReview = (verification: PendingVerificationItem, action: "APPROVED" | "REJECTED") => {
        setReviewModal(verification);
        setReviewAction(action);
        setSelectedTier("INTERMEDIATE");
        setRankPoints("");
        setAdminNotes("");
    };

    const handleSubmitReview = async () => {
        if (!reviewModal) return;
        if (reviewAction === "APPROVED" && !selectedTier) {
            toast.error("Select a skill tier when approving.");
            return;
        }
        const body: ReviewVerificationRequest = {
            status: reviewAction,
            adminNotes: adminNotes.trim() || undefined,
        };
        if (reviewAction === "APPROVED") {
            body.skillTier = selectedTier;
            if (rankPoints.trim() !== "") {
                const parsedPoints = Number(rankPoints);
                if (!Number.isInteger(parsedPoints) || parsedPoints < 0) {
                    toast.error("Rank points must be a non-negative whole number.");
                    return;
                }
                body.rankPoints = parsedPoints;
            }
        }
        try {
            await reviewVerification({ id: reviewModal.id, body }).unwrap();
            toast.success(reviewAction === "APPROVED" ? "Verification approved" : "Verification rejected");
            setReviewModal(null);
            refetch();
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && err.data && typeof (err.data as { message?: string }).message === "string"
                ? (err.data as { message: string }).message
                : "Failed to review verification";
            toast.error(message);
        }
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_SKILL_VERIFICATION"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/skill-verification"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                         {/* Page Header */}
                         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <ShieldCheck className="size-6" />
                                    </div>
                                    Skill Verification
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Review pending skill verification submissions from users and assign skill tiers.
                                </p>
                            </div>
                            <Button
                                onClick={() => {
                                    void refetch();
                                    void refetchProcessedToday();
                                }}
                                variant="outline"
                                className="h-12 px-4 rounded-xl gap-2"
                            >
                                <RefreshCw className={cn("size-4", isFetching || isProcessedTodayFetching ? "animate-spin" : "")} />
                                Refresh
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pending Requests</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-primary">{pending.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Processed Today</CardTitle>
                                    <p className="text-[11px] font-medium text-muted-foreground normal-case tracking-normal pt-1">
                                        Approvals &amp; rejections you completed today
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    {isProcessedTodayLoading ? (
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Loader2 className="size-6 animate-spin" />
                                        </div>
                                    ) : (
                                        <div className="text-3xl font-black font-heading text-foreground">
                                            {processedToday?.count ?? 0}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            {listError ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <AlertCircle className="size-16 text-destructive mb-4" />
                                    <h3 className="text-xl font-bold mb-2">Failed to load verifications</h3>
                                    <Button onClick={() => refetch()} variant="outline">
                                        Try Again
                                    </Button>
                                </div>
                            ) : isListLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : pending.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <BadgeCheck className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No pending verifications</h3>
                                    <p className="text-muted-foreground">All caught up! No users are waiting for skill verification.</p>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="font-bold text-sm">User</TableHead>
                                                <TableHead className="font-bold text-sm">Game Version</TableHead>
                                                <TableHead className="font-bold text-sm">Submitted</TableHead>
                                                <TableHead className="font-bold text-sm">Evidence</TableHead>
                                                <TableHead className="font-bold text-sm text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {pending.map((v) => (
                                                <TableRow key={v.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-foreground">{getDisplayName(v)}</span>
                                                            <span className="text-xs text-muted-foreground font-mono">
                                                                {v.user?.email ?? "—"}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="secondary" className="font-medium">
                                                            {v.gameVersion}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm text-muted-foreground">
                                                            {format(new Date(v.createdAt), "MMM d, yyyy HH:mm")}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {v.screenshotUrl ? (
                                                            <a
                                                                href={uploadFullUrl(v.screenshotUrl) ?? "#"}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
                                                            >
                                                                <ExternalLink className="size-3.5" />
                                                                View Screenshot
                                                            </a>
                                                        ) : (
                                                            <span className="text-muted-foreground text-xs italic">No screenshot</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            size="icon"
                                                                            variant="ghost"
                                                                            className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                                            onClick={() => openReview(v, "REJECTED")}
                                                                        >
                                                                            <XCircle className="size-5" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>Reject Verification</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>

                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            size="icon"
                                                                            variant="ghost"
                                                                            className="h-9 w-9 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                                                            onClick={() => openReview(v, "APPROVED")}
                                                                        >
                                                                            <CheckCircle2 className="size-5" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>Approve Verification</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>

            <Dialog open={reviewModal !== null} onOpenChange={(open) => !open && setReviewModal(null)}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className={cn("flex items-center gap-2", reviewAction === "APPROVED" ? "text-emerald-600" : "text-destructive")}>
                            {reviewAction === "APPROVED" ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
                            {reviewAction === "APPROVED" ? "Approve Verification" : "Reject Verification"}
                        </DialogTitle>
                        <DialogDescription>
                            {reviewModal && (
                                <div className="mt-2 p-3 bg-muted/30 rounded-lg border border-border/50">
                                    <p className="text-sm font-medium text-foreground">{getDisplayName(reviewModal)}</p>
                                    <p className="text-xs text-muted-foreground mt-1">Game: {reviewModal.gameVersion}</p>
                                </div>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-2">
                        {reviewAction === "APPROVED" && (
                            <>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Assign Skill Tier</Label>
                                    <Select
                                        value={selectedTier}
                                        onValueChange={(val) => setSelectedTier(val as ReviewVerificationRequest["skillTier"])}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {SKILL_TIERS.map((t) => (
                                                <SelectItem key={t} value={t}>
                                                    {t.charAt(0) + t.slice(1).toLowerCase()}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {selectedTier && (
                                        <div className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                                            {selectedTierRankRange ? (
                                                <p>
                                                    <span className="font-bold text-foreground uppercase tracking-wide">
                                                        Rank point range ({selectedTier.toLowerCase()})
                                                    </span>
                                                    {": "}
                                                    <span className="font-mono font-semibold text-foreground">
                                                        {selectedTierRankRange}
                                                    </span>
                                                    <span className="block mt-1 font-normal">
                                                        Optional points must fall in this band, or leave blank to use the minimum (
                                                        {rankThresholds?.find((t) => t.tier === selectedTier)?.minPoints ?? "—"}).
                                                    </span>
                                                </p>
                                            ) : (
                                                <p>
                                                    Thresholds unavailable. Configure bands under{" "}
                                                    <Link href="/admin/rank-thresholds" className="text-primary font-semibold underline-offset-2 hover:underline">
                                                        Rank Thresholds
                                                    </Link>
                                                    .
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Initial Rank Points (Optional)</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={rankPoints}
                                        onChange={(e) => setRankPoints(e.target.value)}
                                        placeholder="Leave blank to use the tier minimum"
                                    />
                                </div>
                            </>
                        )}
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-muted-foreground">Admin Notes (Optional)</Label>
                            <Textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                placeholder="Add any notes for the user or internal record..."
                                className="min-h-[100px] resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setReviewModal(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmitReview}
                            disabled={isReviewing || (reviewAction === "APPROVED" && !selectedTier)}
                            className={cn(
                                "shadow-lg",
                                reviewAction === "APPROVED" 
                                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20" 
                                    : "bg-destructive hover:bg-destructive/90 shadow-destructive/20"
                            )}
                        >
                            {isReviewing ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm {reviewAction === "APPROVED" ? "Approval" : "Rejection"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}