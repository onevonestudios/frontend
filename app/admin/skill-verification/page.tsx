"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ShieldCheck, BadgeCheck, ExternalLink } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetPendingVerificationsQuery,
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
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";

const SKILL_TIERS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;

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
    const { data: pending = [], isLoading: isListLoading, error: listError, refetch } = useGetPendingVerificationsQuery(undefined, {
        skip: user?.role !== "ADMIN" && user?.role !== "SUPER_ADMIN",
        refetchOnFocus: true,
    });
    const [reviewVerification, { isLoading: isReviewing }] = useReviewVerificationMutation();
    const [reviewModal, setReviewModal] = useState<PendingVerificationItem | null>(null);
    const [reviewAction, setReviewAction] = useState<"APPROVED" | "REJECTED">("APPROVED");
    const [selectedTier, setSelectedTier] = useState<ReviewVerificationRequest["skillTier"]>("INTERMEDIATE");
    const [adminNotes, setAdminNotes] = useState("");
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

    const openReview = (verification: PendingVerificationItem, action: "APPROVED" | "REJECTED") => {
        setReviewModal(verification);
        setReviewAction(action);
        setSelectedTier("INTERMEDIATE");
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
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/skill-verification"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    <div className="flex flex-col min-h-screen">
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-8xl mx-auto flex flex-col gap-6">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-widest">
                                    <ShieldCheck className="size-4" />
                                    Admin
                                </span>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-8">
                            <div className="max-w-8xl mx-auto">
                                <div className="flex flex-col gap-2 mb-8">
                                    <h2 className="text-2xl font-black font-heading tracking-tight">Skill Verification</h2>
                                    <p className="text-muted-foreground font-medium text-sm">
                                        Review pending skill verification submissions and approve or reject with a tier.
                                    </p>
                                </div>

                                {listError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load verifications</h3>
                                        <button
                                            type="button"
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isListLoading && (
                                    <div className="rounded-2xl border border-border/50 bg-card p-12 flex items-center justify-center">
                                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                    </div>
                                )}

                                {!isListLoading && !listError && pending.length === 0 && (
                                    <div className="rounded-2xl border border-border/50 bg-card p-12 text-center">
                                        <BadgeCheck className="size-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground font-medium">No pending verifications</p>
                                    </div>
                                )}

                                {!isListLoading && !listError && pending.length > 0 && (
                                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-border/50 bg-muted/30">
                                                    <th className="text-left p-4 font-semibold text-sm">User</th>
                                                    <th className="text-left p-4 font-semibold text-sm">Game</th>
                                                    <th className="text-left p-4 font-semibold text-sm">Submitted</th>
                                                    <th className="text-left p-4 font-semibold text-sm">Screenshot</th>
                                                    <th className="text-right p-4 font-semibold text-sm w-40">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {pending.map((v) => (
                                                    <tr key={v.id} className="border-b border-border/30 hover:bg-muted/20">
                                                        <td className="p-4">
                                                            <span className="font-medium">{getDisplayName(v)}</span>
                                                            {v.user?.email && (
                                                                <p className="text-xs text-muted-foreground">{v.user.email}</p>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-sm text-muted-foreground">{v.gameVersion}</td>
                                                        <td className="p-4 text-sm text-muted-foreground">
                                                            {format(new Date(v.createdAt), "MMM d, yyyy HH:mm")}
                                                        </td>
                                                        <td className="p-4">
                                                            {v.screenshotUrl ? (
                                                                <a
                                                                    href={uploadFullUrl(v.screenshotUrl) ?? "#"}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
                                                                >
                                                                    View <ExternalLink className="size-3" />
                                                                </a>
                                                            ) : (
                                                                <span className="text-muted-foreground text-sm">—</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => openReview(v, "REJECTED")}
                                                                >
                                                                    Reject
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => openReview(v, "APPROVED")}
                                                                >
                                                                    Approve
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>

            <Dialog open={reviewModal !== null} onOpenChange={(open) => !open && setReviewModal(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{reviewAction === "APPROVED" ? "Approve" : "Reject"} verification</DialogTitle>
                        <DialogDescription>
                            {reviewModal && (
                                <>
                                    User: <strong>{getDisplayName(reviewModal)}</strong> · Game: {reviewModal.gameVersion}
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    {reviewAction === "APPROVED" && (
                        <div className="space-y-2">
                            <Label>Skill tier</Label>
                            <select
                                value={selectedTier}
                                onChange={(e) => setSelectedTier(e.target.value as ReviewVerificationRequest["skillTier"])}
                                className={cn(
                                    "w-full rounded-lg border border-border/50 bg-card px-3 py-2 text-sm font-medium"
                                )}
                            >
                                {SKILL_TIERS.map((t) => (
                                    <option key={t} value={t}>
                                        {t.charAt(0) + t.slice(1).toLowerCase()}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label>Admin notes (optional)</Label>
                        <textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="Notes for the user..."
                            className="w-full min-h-[80px] rounded-lg border border-border/50 bg-card px-3 py-2 text-sm"
                            rows={3}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setReviewModal(null)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmitReview}
                            disabled={isReviewing || (reviewAction === "APPROVED" && !selectedTier)}
                        >
                            {isReviewing ? <Loader2 className="size-4 animate-spin" /> : null}
                            {reviewAction === "APPROVED" ? "Approve" : "Reject"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
