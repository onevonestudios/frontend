"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    Share2, Trophy, Users, Calendar, Monitor, Gamepad2, Info, Loader2, AlertCircle, ArrowLeft,
    CheckCircle, XCircle, ListOrdered, ShieldCheck, Settings2, CalendarPlus, ArrowUpDown, User, Send, Check, RefreshCw, CreditCard, ImageIcon, ExternalLink, Megaphone
} from "lucide-react";
import { useGetAnnouncementsForLeagueQuery } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    useGetLeagueByIdQuery,
    useGetMyLeaguesQuery,
    useRegisterForLeagueMutation,
    useApproveRegistrationMutation,
    useApproveAllRegistrationsMutation,
    useRejectRegistrationMutation,
    useWithdrawRegistrationMutation,
    useConfirmRegistrationPaymentMutation,
    useUpdateLeagueMutation,
    useGenerateFixturesMutation,
    useRegenerateFixturesMutation,
} from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useSubmitResultMutation, useConfirmResultMutation, useFileDisputeMutation } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetWalletQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetLeagueStandingsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS, canJoinLeague, LEAGUE_STATUS_LABELS, getLeaguePricing, buildLeagueSlug, getLeaguePath, type RegistrationPayment } from "@/types/league";
import type { LeagueStatus } from "@/types/league";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { SkillTier } from "@/types";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

function LeaguePaymentForm({
    leagueId,
    amountCents,
    returnPath,
    onSuccess,
    onCancel,
}: {
    leagueId: string;
    amountCents: number;
    returnPath?: string;
    onSuccess: () => void;
    onCancel: () => void;
}) {
    const stripe = useStripe();
    const elements = useElements();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;
        setIsSubmitting(true);
        try {
            const path = returnPath ?? `/league/${leagueId}`;
            const returnUrl = typeof window !== "undefined" ? `${window.location.origin}${path}?payment=success` : "/leagues";
            const { error } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: returnUrl,
                    payment_method_data: {},
                },
            });
            if (error) {
                toast.error(error.message || "Payment failed");
            } else {
                onSuccess();
            }
        } catch {
            toast.error("Payment failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Amount: ${(amountCents / 100).toFixed(2)}
            </p>
            <PaymentElement />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={!stripe || isSubmitting}>
                    {isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" /> Processing…</> : "Pay"}
                </Button>
            </DialogFooter>
        </form>
    );
}

const LeagueDetails = () => {
    const params = useParams();
    const router = useRouter();
    const leagueId = params.id as string;
    const currentSlug = params.slug as string | undefined;

    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: league, isLoading, error, refetch } = useGetLeagueByIdQuery(leagueId, {
        skip: !leagueId,
        pollingInterval: leagueId ? 30_000 : 0,
    });
    const { data: myLeagues } = useGetMyLeaguesQuery();
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !leagueId || !user });
    const { data: standingsData } = useGetLeagueStandingsQuery(
        { leagueId },
        { skip: !leagueId }
    );
    const { data: leagueAnnouncements = [] } = useGetAnnouncementsForLeagueQuery(leagueId, { skip: !leagueId });
    const [registerForLeague, { isLoading: isRegistering }] = useRegisterForLeagueMutation();
    const [approveRegistration, { isLoading: isApproving }] = useApproveRegistrationMutation();
    const [approveAllRegistrations, { isLoading: isApprovingAll }] = useApproveAllRegistrationsMutation();
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();
    const [rejectRegistration, { isLoading: isRejecting }] = useRejectRegistrationMutation();
    const [confirmRegistrationPayment, { isLoading: isConfirmingPayment }] = useConfirmRegistrationPaymentMutation();
    const [updateLeague, { isLoading: isUpdatingLeague }] = useUpdateLeagueMutation();
    const [generateFixtures, { isLoading: isGeneratingFixtures }] = useGenerateFixturesMutation();
    const [regenerateFixtures, { isLoading: isRegeneratingFixtures }] = useRegenerateFixturesMutation();
    const [submitResult, { isLoading: isSubmittingResult }] = useSubmitResultMutation();
    const [confirmResult, { isLoading: isConfirmingResult }] = useConfirmResultMutation();
    const [fileDispute, { isLoading: isFilingDispute }] = useFileDisputeMutation();

    const [confirmResultId, setConfirmResultId] = useState<string | null>(null);
    const [disputeResult, setDisputeResult] = useState<{ resultId: string; reportedScore: string } | null>(null);
    const [disputeReason, setDisputeReason] = useState("");
    const [disputeEvidence, setDisputeEvidence] = useState<File | null>(null);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isRegistrationClosed = league?.status === "REGISTRATION_CLOSED";
    const leaguesListHref = isAdmin ? "/admin/leagues" : "/leagues";
    const activeLeagueCount = (myLeagues ?? []).filter(
        (m) => m.league?.status !== "COMPLETED" && m.league?.status !== "CANCELLED"
    ).length;
    const atMaxLeagues = activeLeagueCount >= 2;

    const [showAllParticipants, setShowAllParticipants] = useState(false);
    const [fixtureSortOrder, setFixtureSortOrder] = useState<"asc" | "desc">("asc");
    const [showMyFixturesOnly, setShowMyFixturesOnly] = useState(true);
    useEffect(() => {
        if (user && isAdmin) {
            setShowMyFixturesOnly(false);
        }
    }, [user, isAdmin]);
    const [submitModalMatch, setSubmitModalMatch] = useState<any>(null);
    const [submitScoreP1, setSubmitScoreP1] = useState(0);
    const [submitScoreP2, setSubmitScoreP2] = useState(0);
    const [submitScreenshot, setSubmitScreenshot] = useState<File | null>(null);

    // Admin edit form state (initialized from league)
    const [editStatus, setEditStatus] = useState<string>("");
    const [editSeasonStart, setEditSeasonStart] = useState("");
    const [editSeasonEnd, setEditSeasonEnd] = useState("");
    const [editRegStart, setEditRegStart] = useState("");
    const [editRegEnd, setEditRegEnd] = useState("");
    const [showDraftConfirm, setShowDraftConfirm] = useState(false);
    const [showApproveAllConfirm, setShowApproveAllConfirm] = useState(false);
    const [showWalletConfirm, setShowWalletConfirm] = useState(false);
    const [confirmPaymentRegistrationId, setConfirmPaymentRegistrationId] = useState<string | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [stripeClientSecret, setStripeClientSecret] = useState<{ clientSecret: string; amountCents: number } | null>(null);
    const isNewUser = !user?.profile?.displayName;

    const pricing = league ? getLeaguePricing(league) : null;
    const entryFeeCents = pricing?.entryFeeCents ?? 0;
    const balanceCents = wallet?.balanceCents ?? 0;
    const canPayWithWallet = entryFeeCents > 0 && balanceCents >= entryFeeCents;

    useEffect(() => {
        if (!league) return;
        setEditStatus(league.status);
        setEditSeasonStart(league.seasonStartDate ? format(new Date(league.seasonStartDate), "yyyy-MM-dd") : "");
        setEditSeasonEnd(league.seasonEndDate ? format(new Date(league.seasonEndDate), "yyyy-MM-dd") : "");
        setEditRegStart(league.registrationStartDate ? format(new Date(league.registrationStartDate), "yyyy-MM-dd") : "");
        setEditRegEnd(league.registrationEndDate ? format(new Date(league.registrationEndDate), "yyyy-MM-dd") : "");
    }, [league]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const params = new URLSearchParams(window.location.search);
        if (params.get("payment") === "success") {
            refetch();
            window.history.replaceState({}, "", window.location.pathname);
        }
    }, [refetch]);

    // SEO: redirect to slugged URL and set canonical
    useEffect(() => {
        if (!league || !leagueId || typeof window === "undefined") return;
        const expectedSlug = buildLeagueSlug(league);
        const canonicalPath = getLeaguePath(leagueId, league);
        const canonicalHref = `${window.location.origin}${canonicalPath}`;
        if (currentSlug !== expectedSlug) {
            router.replace(canonicalPath + window.location.search);
        }
        let link = document.querySelector('link[rel="canonical"]');
        if (!link) {
            link = document.createElement("link");
            link.setAttribute("rel", "canonical");
            document.head.appendChild(link);
        }
        link.setAttribute("href", canonicalHref);
    }, [league, leagueId, currentSlug, router]);

    const handleRegister = async (payWithWallet?: boolean) => {
        try {
            const result = await registerForLeague({
                leagueId,
                payWithWallet: entryFeeCents > 0 ? payWithWallet : undefined,
            }).unwrap();
            const data = result as { registration?: unknown; clientSecret?: string; amountCents?: number };
            if (data?.clientSecret && data?.amountCents != null) {
                setStripeClientSecret({ clientSecret: data.clientSecret, amountCents: data.amountCents });
                return;
            }
            toast.success("Registration Successful!", {
                description: entryFeeCents > 0
                    ? "Payment succeeded. Your registration is approved."
                    : "Your registration is pending admin approval. You'll be notified once approved.",
            });
            refetch();
        } catch (err: any) {
            const errorMessage = err?.data?.message || "Failed to register for league";
            toast.error("Registration Failed", {
                description: errorMessage,
            });
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: league?.name || "League Details",
                    text: `Check out this league on oneVone Play!`,
                    url,
                });
            } catch (err) {
                // User cancelled share
            }
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(url);
            toast.success("Link copied to clipboard!");
        }
    };

    const handleApproveRegistration = async (registrationId: string) => {
        try {
            await approveRegistration(registrationId).unwrap();
            toast.success("Registration approved");
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to approve");
        }
    };

    const handleRejectRegistration = async (registrationId: string) => {
        try {
            await rejectRegistration(registrationId).unwrap();
            toast.success("Registration rejected");
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to reject");
        }
    };

    const handleWithdrawRegistration = async () => {
        if (!userRegistration?.id) return;
        try {
            await withdrawRegistration(userRegistration.id).unwrap();
            toast.success("You have left the league");
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to leave league");
        }
    };

    const handleConfirmPayment = async () => {
        if (!confirmPaymentRegistrationId) return;
        try {
            await confirmRegistrationPayment(confirmPaymentRegistrationId).unwrap();
            toast.success("Payment confirmed from Stripe. You can now approve the registration.");
            setConfirmPaymentRegistrationId(null);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to confirm payment");
        }
    };

    const handleApproveAll = async () => {
        if (!leagueId) return;
        try {
            const result = await approveAllRegistrations(leagueId).unwrap();
            setShowApproveAllConfirm(false);
            if (result.approvedCount > 0) {
                toast.success(`${result.approvedCount} registration(s) approved`);
            } else {
                toast.info("No pending registrations to approve or league is full");
            }
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to approve all");
        }
    };

    const submitLeagueUpdate = async (body: Record<string, string | null>) => {
        if (!leagueId) return;
        try {
            await updateLeague({ leagueId, body }).unwrap();
            toast.success("League updated");
            setShowDraftConfirm(false);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to update league");
        }
    };

    const handleUpdateLeague = async () => {
        if (!leagueId) return;
        const body: Record<string, string | null> = {};
        if (editStatus) body.status = editStatus;
        if (editSeasonStart) body.seasonStartDate = `${editSeasonStart}T12:00:00.000Z`;
        if (editSeasonEnd) body.seasonEndDate = `${editSeasonEnd}T12:00:00.000Z`;
        body.registrationStartDate = editRegStart ? `${editRegStart}T12:00:00.000Z` : null;
        body.registrationEndDate = editRegEnd ? `${editRegEnd}T12:00:00.000Z` : null;
        if (editStatus === "DRAFT") {
            setShowDraftConfirm(true);
            return;
        }
        await submitLeagueUpdate(body);
    };

    const handleConfirmDraftReset = async () => {
        if (!leagueId) return;
        await submitLeagueUpdate({ status: "DRAFT" });
    };

    const handleGenerateFixtures = async () => {
        if (!leagueId) return;
        try {
            const result = await generateFixtures(leagueId).unwrap();
            toast.success("Fixtures generated", {
                description: `${result.matchCount} matches created for ${result.playerCount} players.`,
            });
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to generate fixtures");
        }
    };

    const openSubmitModal = (match: any) => {
        setSubmitModalMatch(match);
        setSubmitScoreP1(match.result?.player1Score ?? 0);
        setSubmitScoreP2(match.result?.player2Score ?? 0);
        setSubmitScreenshot(null);
    };

    const closeSubmitModal = () => {
        setSubmitModalMatch(null);
        setSubmitScoreP1(0);
        setSubmitScoreP2(0);
        setSubmitScreenshot(null);
    };

    const handleSubmitResult = async () => {
        if (!submitModalMatch) return;
        try {
            await submitResult({
                matchId: submitModalMatch.id,
                player1Score: submitScoreP1,
                player2Score: submitScoreP2,
                screenshot: submitScreenshot ?? undefined,
            }).unwrap();
            toast.success("Result submitted", {
                description: "Your opponent can confirm the score. Standings will update once confirmed.",
            });
            closeSubmitModal();
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to submit result");
        }
    };

    const handleConfirmResultClick = (resultId: string) => {
        setConfirmResultId(resultId);
    };

    const handleConfirmResultConfirm = async () => {
        if (!confirmResultId) return;
        try {
            await confirmResult(confirmResultId).unwrap();
            toast.success("Result confirmed", { description: "Standings have been updated." });
            setConfirmResultId(null);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to confirm result");
        }
    };

    const handleDisputeSubmit = async () => {
        if (!disputeResult || !disputeReason.trim() || disputeReason.trim().length < 10) {
            toast.error("Please provide a reason (at least 10 characters).");
            return;
        }
        try {
            await fileDispute({
                matchResultId: disputeResult.resultId,
                reason: disputeReason.trim(),
                evidence: disputeEvidence ?? undefined,
            }).unwrap();
            toast.success("Dispute filed", {
                description: "An admin will review your dispute. You will be notified of the outcome.",
            });
            setDisputeResult(null);
            setDisputeReason("");
            setDisputeEvidence(null);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to file dispute");
        }
    };

    const matches = (league as any)?.matches ?? [];
    const sortedAndFilteredMatches = useMemo(() => {
        let list = matches as any[];
        if (showMyFixturesOnly && user?.id) {
            list = list.filter(
                (m: any) => m.player1Id === user.id || m.player2Id === user.id
            );
        }
        return [...list].sort((a, b) => {
            const dA = new Date(a.scheduledDate ?? a.scheduledAt ?? 0).getTime();
            const dB = new Date(b.scheduledDate ?? b.scheduledAt ?? 0).getTime();
            return fixtureSortOrder === "asc" ? dA - dB : dB - dA;
        });
    }, [matches, showMyFixturesOnly, user?.id, fixtureSortOrder]);

    const canRegenerateFixtures =
        isAdmin &&
        league?.status !== "IN_PROGRESS" &&
        league?.status !== "COMPLETED" &&
        league?.status !== "CANCELLED" &&
        matches.length > 0 &&
        (matches as any[]).every((m: any) =>
            ["SCHEDULED", "CANCELLED", "POSTPONED"].includes(m.status)
        );

    const handleRegenerateFixtures = async () => {
        if (!leagueId || !canRegenerateFixtures) return;
        try {
            await regenerateFixtures(leagueId).unwrap();
            await refetch();
            toast.success("Fixtures regenerated", {
                description: "New schedule is based on the season start and end dates.",
            });
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to regenerate fixtures");
        }
    };

    // When API has no standings but league has fixtures, show zero standings from fixture participants (must run before any early return)
    const zeroStandingsFromFixtures = useMemo(() => {
        const matchList = (league as any)?.matches ?? [];
        if (matchList.length === 0) return [];
        const playerMap = new Map<string, { id: string; displayName: string; avatarUrl: string | null }>();
        for (const m of matchList as any[]) {
            const p1 = m.player1;
            const p2 = m.player2;
            if (p1?.id && !playerMap.has(p1.id)) {
                playerMap.set(p1.id, {
                    id: p1.id,
                    displayName: p1.profile?.displayName || p1.email || "Unknown",
                    avatarUrl: p1.profile?.avatarUrl ?? null,
                });
            }
            if (p2?.id && !playerMap.has(p2.id)) {
                playerMap.set(p2.id, {
                    id: p2.id,
                    displayName: p2.profile?.displayName || p2.email || "Unknown",
                    avatarUrl: p2.profile?.avatarUrl ?? null,
                });
            }
        }
        const sorted = Array.from(playerMap.entries())
            .map(([, player]) => player)
            .sort((a, b) => a.displayName.localeCompare(b.displayName));
        return sorted.map((player, index) => ({
            position: index + 1,
            player,
            matchesPlayed: 0,
            wins: 0,
            draws: 0,
            losses: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDifference: 0,
            points: 0,
            isPromotionZone: index < 3,
            isRelegationZone: index >= Math.max(0, sorted.length - 3),
        }));
    }, [league]);

    // Loading state
    if (isLoading) {
        return (
            <RouteGuard requireAuth>
                <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                    <DashboardSidebar
                        isCollapsed={isLeftCollapsed}
                        setIsCollapsed={setIsLeftCollapsed}
                        isNewUser={isNewUser}
                        activePath="/leagues"
                    />
                    <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                        <div className="min-h-screen flex items-center justify-center">
                            <div className="text-center">
                                <Loader2 className="size-12 animate-spin text-primary mx-auto mb-4" />
                                <p className="text-muted-foreground font-medium">Loading league details...</p>
                            </div>
                        </div>
                    </main>
                </div>
            </RouteGuard>
        );
    }

    // No id yet (e.g. route not ready) – avoid requesting /leagues/undefined
    if (!leagueId) {
        return (
            <RouteGuard requireAuth>
                <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                    <DashboardSidebar
                        isCollapsed={isLeftCollapsed}
                        setIsCollapsed={setIsLeftCollapsed}
                        isNewUser={isNewUser}
                        activePath="/leagues"
                    />
                    <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex items-center justify-center">
                        <Loader2 className="size-10 animate-spin text-muted-foreground" />
                    </main>
                </div>
            </RouteGuard>
        );
    }

    // Error state (fetch attempted but failed or league missing)
    if (error || (!isLoading && !league)) {
        return (
            <RouteGuard requireAuth>
                <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                    <DashboardSidebar
                        isCollapsed={isLeftCollapsed}
                        setIsCollapsed={setIsLeftCollapsed}
                        isNewUser={isNewUser}
                        activePath="/leagues"
                    />
                    <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                        <div className="min-h-screen flex items-center justify-center p-6">
                            <div className="text-center max-w-md">
                                <AlertCircle className="size-16 text-destructive mx-auto mb-4" />
                                <h2 className="text-2xl font-bold mb-2">League Not Found</h2>
                                <p className="text-muted-foreground mb-6">
                                    The league you're looking for doesn't exist or has been removed.
                                </p>
                                <Link
                                    href={user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" ? "/admin/leagues" : "/leagues"}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all"
                                >
                                    <ArrowLeft className="size-5" />
                                    Back to Leagues
                                </Link>
                            </div>
                        </div>
                    </main>
                </div>
            </RouteGuard>
        );
    }

    const primaryTier = league.tiers[0] || "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];

    const joinStatus = canJoinLeague(league);
    const canJoin = joinStatus.allowed && !atMaxLeagues;
    const isRegistrationOpen = league.status === "REGISTRATION_OPEN";
    const showRegistrationClosedAndSeason = ["REGISTRATION_CLOSED", "IN_PROGRESS", "COMPLETED"].includes(league.status);
    const isFull = league.spotsAvailable <= 0;
    const userRegistration = league.registrations?.find((reg: any) => reg.userId === user?.id);
    const paymentSucceeded = (userRegistration as { payment?: { status?: string } } | undefined)?.payment?.status === "SUCCEEDED";
    const isUserRegistered = userRegistration && (entryFeeCents === 0 || paymentSucceeded);
    const hasPendingPayment = userRegistration && entryFeeCents > 0 && !paymentSucceeded;
    const canJoinOrCompletePayment = (canJoin && !atMaxLeagues) || hasPendingPayment;
    const hasRegistrationPeriod =
        league.registrationStartDate != null || league.registrationEndDate != null;

    // Calculate days remaining
    const daysRemaining = league.seasonEndDate
        ? Math.ceil((new Date(league.seasonEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        : 0;
    const totalDays = league.seasonStartDate && league.seasonEndDate
        ? Math.ceil((new Date(league.seasonEndDate).getTime() - new Date(league.seasonStartDate).getTime()) / (1000 * 60 * 60 * 24))
        : 1;
    const progressPercent = Math.max(0, Math.min(100, ((totalDays - daysRemaining) / totalDays) * 100));

    const allRegistrations = league.registrations ?? [];
    const approvedRegistrations = allRegistrations.filter((reg: any) => reg.status === "APPROVED");
    const pendingRegistrations = allRegistrations.filter((reg: any) => reg.status === "PENDING");
    const displayedRegistrations = showAllParticipants
        ? allRegistrations
        : allRegistrations.slice(0, 10);
    const standingsFromApi = standingsData?.standings ?? [];

    // Show API standings when present; otherwise show zero standings from fixtures when matches exist
    const standings =
        standingsFromApi.length > 0
            ? standingsFromApi
            : zeroStandingsFromFixtures;

    const getPlayerDisplayName = (player: any) =>
        player?.profile?.displayName || player?.email || "Unknown";

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 text-foreground font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/leagues"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    <div className="max-w-7xl mx-auto px-6 py-6 md:py-8">
                        {/* Back + Admin badge */}
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <Link
                                href={leaguesListHref}
                                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                            >
                                <ArrowLeft className="size-4" />
                                Back to Leagues
                            </Link>
                            {isAdmin && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-xs font-bold uppercase tracking-wider">
                                    <ShieldCheck className="size-3.5" />
                                    Admin
                                </span>
                            )}
                        </div>

                        {/* League title + actions */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <h1 className="text-2xl md:text-3xl font-black tracking-tight font-heading uppercase truncate">
                                        {league.name}
                                    </h1>
                                    <span className={cn(
                                        "text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shrink-0",
                                        tierConfig.bgColor,
                                        tierConfig.labelColor
                                    )}>
                                        {tierConfig.label}
                                    </span>
                                    <span className={cn(
                                        "text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border shrink-0",
                                        league.status === "IN_PROGRESS"
                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                            : league.status === "REGISTRATION_OPEN"
                                                ? "bg-primary/10 text-primary border-primary/20"
                                                : "bg-muted text-muted-foreground border-border/50"
                                    )}>
                                        {LEAGUE_STATUS_LABELS[league.status as keyof typeof LEAGUE_STATUS_LABELS] ?? league.status}
                                    </span>
                                </div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    {league.division?.name} • {league.platform ? PLATFORM_LABELS[league.platform] : "Cross-Platform"}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <Link
                                    href={leaguesListHref}
                                    className={cn(
                                        "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.98]",
                                        isAdmin
                                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                            : "bg-card border border-border/50 hover:bg-muted"
                                    )}
                                >
                                    <ArrowLeft className="size-3.5" />
                                    {isAdmin ? "All Leagues" : "Back"}
                                </Link>
                                <button
                                    onClick={handleShare}
                                    type="button"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-card border border-border/50 hover:bg-muted transition-all active:scale-[0.98] uppercase tracking-wider"
                                >
                                    <Share2 className="size-3.5" /> Share
                                </button>
                                {!isAdmin && (
                                    league.status === "CANCELLED" ? (
                                        <button
                                            type="button"
                                            disabled
                                            className="px-4 py-2 rounded-xl text-xs font-bold bg-destructive/10 text-destructive cursor-not-allowed uppercase tracking-wider border border-destructive/30"
                                        >
                                            Cancelled
                                        </button>
                                    ) : isUserRegistered ? (
                                        isRegistrationOpen ? (
                                            <button
                                                type="button"
                                                onClick={handleWithdrawRegistration}
                                                disabled={isWithdrawing}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all active:scale-[0.98]"
                                            >
                                                {isWithdrawing && <Loader2 className="size-3.5 animate-spin" />}
                                                Leave league
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled
                                                className="px-4 py-2 rounded-xl text-xs font-bold bg-muted text-muted-foreground cursor-not-allowed uppercase tracking-wider"
                                            >
                                                Registered
                                            </button>
                                        )
                                    ) : entryFeeCents > 0 ? (
                                        <>
                                            {canPayWithWallet && (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowWalletConfirm(true)}
                                                    disabled={!canJoinOrCompletePayment || isRegistering}
                                                    className={cn(
                                                        "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.98]",
                                                        !canJoinOrCompletePayment ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-primary text-primary-foreground hover:bg-primary/90"
                                                    )}
                                                >
                                                    {isRegistering && <Loader2 className="size-3.5 animate-spin" />}
                                                    {hasPendingPayment ? "Complete payment (Wallet)" : `Wallet (${pricing?.entryFee})`}
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleRegister(false)}
                                                disabled={!canJoinOrCompletePayment || isRegistering}
                                                className={cn(
                                                    "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.98] border",
                                                    !canJoinOrCompletePayment ? "bg-muted text-muted-foreground cursor-not-allowed border-muted" : "bg-card hover:bg-muted border-border"
                                                )}
                                            >
                                                {isRegistering && <Loader2 className="size-3.5 animate-spin" />}
                                                {hasPendingPayment ? "Complete payment (Card)" : (canPayWithWallet ? "Card" : `Join — ${pricing?.entryFee}`)}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleRegister()}
                                            disabled={!canJoin || isRegistering}
                                            className={cn(
                                                "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.98]",
                                                !canJoin
                                                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                                                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                                            )}
                                        >
                                            {isRegistering && <Loader2 className="size-3.5 animate-spin" />}
                                            {atMaxLeagues
                                                ? "Max 2 Leagues"
                                                : !joinStatus.allowed
                                                    ? (joinStatus.reason ?? "Closed")
                                                    : "Join League"}
                                        </button>
                                    )
                                )}
                            </div>
                        </div>

                        {/* League announcements (this league only; global show on dashboard) */}
                        {leagueAnnouncements.length > 0 && (
                            <div className="mb-8 rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
                                <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                                    <Megaphone className="size-3.5" />
                                    Announcements
                                </p>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {leagueAnnouncements.map((a) => (
                                        <li key={a.id}>
                                            <AnnouncementCard announcement={a} showLeagueBadge={false} />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Registration: open period or closed */}
                        {hasRegistrationPeriod && !showRegistrationClosedAndSeason && (
                            <div className="mb-8 p-6 rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl shadow-lg">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">Registration period</p>
                                <div className="flex flex-wrap gap-6 text-sm">
                                    {league.registrationStartDate && (
                                        <span>
                                            <strong className="text-muted-foreground">Opens:</strong>{" "}
                                            {format(new Date(league.registrationStartDate), "PPP")}
                                        </span>
                                    )}
                                    {league.registrationEndDate ? (
                                        <span>
                                            <strong className="text-muted-foreground">Closes:</strong>{" "}
                                            {format(new Date(league.registrationEndDate), "PPP")}
                                        </span>
                                    ) : (
                                        <span>
                                            <strong className="text-muted-foreground">Closes:</strong> when season starts (
                                            {format(new Date(league.seasonStartDate), "PPP")})
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* When registration is closed: show Closed and Season duration */}
                        {showRegistrationClosedAndSeason && (
                            <div className="flex flex-col sm:flex-row gap-6 mb-8">
                                <div className="flex-1 p-6 rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[40px] rounded-full pointer-events-none" />
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2 relative z-10">Registration</p>
                                    <p className="text-sm font-bold flex items-center gap-2 text-red-600 dark:text-red-400 relative z-10">
                                        <span className="inline-block size-2 rounded-full bg-red-500 shrink-0" />
                                        Closed
                                        {league.registrationEndDate && (
                                            <span className="text-muted-foreground font-normal">
                                                ({format(new Date(league.registrationEndDate), "PPP")})
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className={cn(
                                    "flex-1 p-6 rounded-2xl border backdrop-blur-xl shadow-lg relative overflow-hidden",
                                    league.status === "IN_PROGRESS"
                                        ? "border-emerald-500/30 bg-emerald-500/5"
                                        : "border-border/50 bg-card/40"
                                )}>
                                    {league.status === "IN_PROGRESS" && (
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] rounded-full pointer-events-none animate-pulse" />
                                    )}
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2 relative z-10">
                                        {league.status === "IN_PROGRESS" && (
                                            <span className="inline-block size-2 rounded-full bg-emerald-500 shrink-0" />
                                        )}
                                        <span className={league.status === "IN_PROGRESS" ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}>
                                            Season duration
                                        </span>
                                    </p>
                                    <div className="flex flex-wrap gap-4 text-sm relative z-10">
                                        <span>
                                            <strong className="text-muted-foreground">Start:</strong>{" "}
                                            {format(new Date(league.seasonStartDate), "PPP")}
                                        </span>
                                        <span>
                                            <strong className="text-muted-foreground">End:</strong>{" "}
                                            {format(new Date(league.seasonEndDate), "PPP")}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Admin: Edit league (status + dates) */}
                        {isAdmin && (
                            <div className="mb-12 p-8 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5">
                                <div className="flex items-center gap-2 mb-6">
                                    <Settings2 className="size-6 text-amber-600 dark:text-amber-400" />
                                    <h2 className="text-xl font-bold tracking-tight font-heading uppercase">Edit league</h2>
                                    {(league?.status === "CANCELLED" || league?.status === "COMPLETED") && (
                                        <span className="text-xs font-bold uppercase text-muted-foreground ml-2">(Dates and status are locked)</span>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider">Status</Label>
                                        <select
                                            value={editStatus}
                                            onChange={(e) => setEditStatus(e.target.value)}
                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                            className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed"
                                        >
                                            {(Object.keys(LEAGUE_STATUS_LABELS) as LeagueStatus[]).map((s) => (
                                                <option key={s} value={s}>
                                                    {LEAGUE_STATUS_LABELS[s]}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div />
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider">Registration opens (optional)</Label>
                                        <Input
                                            type="date"
                                            value={editRegStart}
                                            onChange={(e) => setEditRegStart(e.target.value)}
                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                            className="h-11 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider">Registration closes (optional)</Label>
                                        <Input
                                            type="date"
                                            value={editRegEnd}
                                            onChange={(e) => setEditRegEnd(e.target.value)}
                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                            className="h-11 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider">Season start</Label>
                                        <Input
                                            type="date"
                                            value={editSeasonStart}
                                            onChange={(e) => setEditSeasonStart(e.target.value)}
                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                            className="h-11 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider">Season end</Label>
                                        <Input
                                            type="date"
                                            value={editSeasonEnd}
                                            onChange={(e) => setEditSeasonEnd(e.target.value)}
                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                            className="h-11 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        onClick={handleUpdateLeague}
                                        disabled={isUpdatingLeague || league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                        className={cn(
                                            "flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-amber-600 text-white hover:bg-amber-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed",
                                            (isUpdatingLeague || league?.status === "CANCELLED" || league?.status === "COMPLETED") && "cursor-not-allowed"
                                        )}
                                    >
                                        {isUpdatingLeague ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle className="size-4" />}
                                        Save changes
                                    </button>
                                    <button
                                        onClick={handleGenerateFixtures}
                                        disabled={!isRegistrationClosed || isGeneratingFixtures}
                                        title={!isRegistrationClosed ? "Close registration first to generate fixtures" : "Generate round-robin fixtures"}
                                        className={cn(
                                            "flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-60 disabled:cursor-not-allowed",
                                            isGeneratingFixtures && "cursor-not-allowed"
                                        )}
                                    >
                                        {isGeneratingFixtures ? <Loader2 className="size-4 animate-spin" /> : <CalendarPlus className="size-4" />}
                                        Generate fixtures
                                    </button>
                                </div>
                                {!isRegistrationClosed && isAdmin && (
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Set status to &quot;Registration closed&quot; and save, then you can generate fixtures.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Confirm reset to Draft */}
                        <Dialog open={showDraftConfirm} onOpenChange={setShowDraftConfirm}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Reset league to Draft?</DialogTitle>
                                    <DialogDescription>
                                        Switching to Draft will reset the league: all fixtures, standings, and registrations will be removed so the league can start afresh. Registration dates will be cleared. This cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowDraftConfirm(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={handleConfirmDraftReset}
                                        disabled={isUpdatingLeague}
                                    >
                                        {isUpdatingLeague ? <Loader2 className="size-4 animate-spin" /> : null}
                                        Yes, reset league
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Confirm approve all registrations */}
                        <Dialog open={showApproveAllConfirm} onOpenChange={setShowApproveAllConfirm}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Approve all pending registrations?</DialogTitle>
                                    <DialogDescription>
                                        This will approve all {pendingRegistrations.length} pending registration(s), up to the league cap of {league?.maxPlayers ?? 0} players. This action cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowApproveAllConfirm(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleApproveAll}
                                        disabled={isApprovingAll}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                    >
                                        {isApprovingAll ? <Loader2 className="size-4 animate-spin" /> : null}
                                        Approve all
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Confirm payment from Stripe (admin) */}
                        <Dialog open={!!confirmPaymentRegistrationId} onOpenChange={(open) => !open && setConfirmPaymentRegistrationId(null)}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Confirm payment received?</DialogTitle>
                                    <DialogDescription>
                                        This will check Stripe and update the record so you can then approve the registration. Only use when you have verified the payment succeeded in Stripe but the roster still shows &quot;Pending payment&quot;.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setConfirmPaymentRegistrationId(null)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleConfirmPayment}
                                        disabled={isConfirmingPayment}
                                        className="bg-primary text-primary-foreground"
                                    >
                                        {isConfirmingPayment ? <Loader2 className="size-4 animate-spin" /> : null}
                                        Confirm payment
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Confirm pay with wallet */}
                        <Dialog open={showWalletConfirm} onOpenChange={setShowWalletConfirm}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Pay with Wallet?</DialogTitle>
                                    <DialogDescription>
                                        {pricing?.entryFee != null
                                            ? `${pricing.entryFee} will be deducted from your wallet to register for this league.`
                                            : "The entry fee will be deducted from your wallet to register for this league."}
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowWalletConfirm(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={async () => {
                                            setShowWalletConfirm(false);
                                            await handleRegister(true);
                                        }}
                                        disabled={!canJoin || isRegistering}
                                    >
                                        {isRegistering ? <Loader2 className="size-4 animate-spin" /> : null}
                                        Confirm
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Stats Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                            <div className="bg-card/40 backdrop-blur-2xl p-8 rounded-2xl border border-border/50 shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all">
                                <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4">Participants</p>
                                <div className="flex items-end justify-between relative z-10">
                                    <h3 className="text-4xl font-black font-heading tabular-nums">{league.currentPlayerCount}<span className="text-xl text-muted-foreground border-l border-border/50 mx-2 pl-2">/{league.maxPlayers}</span></h3>
                                    <div className={cn(
                                        "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow-sm border",
                                        isFull ? "bg-destructive/10 text-destructive border-destructive/30" : "bg-primary/10 text-primary border-primary/30"
                                    )}>
                                        {isFull ? "Full" : `${league.spotsAvailable} spots`}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-card/40 backdrop-blur-2xl p-8 rounded-2xl border border-border/50 shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all">
                                <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-blue-500/20 transition-colors duration-700" />
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4">Entry Fee</p>
                                <div className="flex items-center justify-between relative z-10">
                                    <h3 className="text-3xl font-black font-heading tracking-tight">{pricing?.entryFee}</h3>
                                    <div className="size-10 bg-card border border-border/50 rounded-xl flex items-center justify-center shadow-inner group-hover:bg-blue-500/10 group-hover:border-blue-500/30 transition-colors">
                                        <CreditCard className="size-5 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-card/40 backdrop-blur-2xl p-8 rounded-2xl border border-border/50 shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all">
                                <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-colors duration-700" />
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4">Prize Pool</p>
                                <div className="flex items-center justify-between relative z-10">
                                    <h3 className="text-3xl font-black font-heading tracking-tight text-emerald-500">{pricing?.grandPrize}</h3>
                                    <div className="size-10 bg-card border border-border/50 rounded-xl flex items-center justify-center shadow-inner group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 transition-colors">
                                        <Trophy className="size-5 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-card/40 backdrop-blur-2xl p-8 rounded-2xl border border-border/50 shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all">
                                <div className={cn("absolute top-0 left-0 w-1.5 h-full", daysRemaining > 0 ? "bg-primary" : "bg-muted")} />
                                <div className="absolute -top-12 -right-12 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-purple-500/20 transition-colors duration-700" />
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 pl-2">
                                    {daysRemaining > 0 ? "Days Remaining" : "Season Status"}
                                </p>
                                <div className="flex flex-col gap-3 relative z-10 pl-2">
                                    <h3 className="text-3xl font-black font-heading tracking-tight">
                                        {daysRemaining > 0 ? `${daysRemaining} Days` : "Ended"}
                                    </h3>
                                    <div className="w-full bg-card shadow-inner border border-border/50 h-2.5 rounded-full overflow-hidden">
                                        <div
                                            className="bg-primary h-full rounded-full transition-all relative overflow-hidden"
                                            style={{ width: `${progressPercent}%` }}
                                        >
                                            <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Registrations / Who joined */}
                        <div className="mb-16">
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                                <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">
                                    {isAdmin ? "Registrations" : "Player Roster"}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-muted-foreground font-medium">
                                        {approvedRegistrations.length}/{league.maxPlayers} approved
                                        {isAdmin && pendingRegistrations.length > 0 && (
                                            <span className="text-amber-600 font-semibold ml-2">
                                                • {pendingRegistrations.length} pending
                                            </span>
                                        )}
                                    </span>
                                    {isAdmin && pendingRegistrations.length > 0 && (
                                        <button
                                            onClick={() => setShowApproveAllConfirm(true)}
                                            disabled={isApprovingAll || isApproving || isRejecting}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 font-semibold text-sm transition-colors disabled:opacity-50"
                                        >
                                            <CheckCircle className="size-4" />
                                            Approve all
                                        </button>
                                    )}
                                </div>
                            </div>

                            {allRegistrations.length === 0 ? (
                                <div className="bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-lg p-16 text-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
                                    <div className="size-24 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                        <Users className="size-10 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2 font-heading relative z-10">No Registrations Yet</h3>
                                    <p className="text-muted-foreground font-medium max-w-sm mx-auto relative z-10">
                                        Be the first to join this league!
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-lg p-6 md:p-8">
                                    <div className="flex flex-col gap-6">
                                        {displayedRegistrations.map((registration: any) => {
                                            const player = registration.user;
                                            const skillVerification = player?.skillVerifications?.[0];
                                            const isPending = registration.status === "PENDING";
                                            const isRejected = registration.status === "REJECTED";

                                            return (
                                                <div
                                                    key={registration.id}
                                                    className="flex items-center justify-between group bg-card/50 backdrop-blur-md border border-border/50 hover:bg-primary/5 hover:border-primary/20 p-4 rounded-2xl mb-3 shadow-sm transition-all hover:scale-[1.01]"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center shadow-inner">
                                                            <span className="text-lg font-black text-primary">
                                                                {player?.profile?.username?.charAt(0).toUpperCase() || player?.email?.charAt(0).toUpperCase() || "?"}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-base leading-none mb-1.5">
                                                                {player?.profile?.username || player?.profile?.displayName || player?.email || "Unknown"}
                                                            </p>
                                                            {skillVerification && (
                                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                    {skillVerification.skillTier} • {skillVerification.division}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {isAdmin && entryFeeCents > 0 && (
                                                            <span className="text-[10px] font-medium text-muted-foreground">
                                                                {(registration as { payment?: RegistrationPayment | null }).payment?.status === "SUCCEEDED"
                                                                    ? `Paid $${(((registration as { payment?: RegistrationPayment | null }).payment?.amountCents ?? 0) / 100).toFixed(0)}`
                                                                    : (registration as { payment?: RegistrationPayment | null }).payment?.status === "PENDING"
                                                                        ? "Pending payment"
                                                                        : "—"}
                                                            </span>
                                                        )}
                                                        <span className={cn(
                                                            "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider",
                                                            registration.status === "APPROVED" && "bg-emerald-500/10 text-emerald-600",
                                                            registration.status === "PENDING" && "bg-amber-500/10 text-amber-600",
                                                            registration.status === "REJECTED" && "bg-destructive/10 text-destructive"
                                                        )}>
                                                            {registration.status}
                                                        </span>
                                                        {league.platform && (
                                                            <span className="text-muted-foreground">
                                                                {league.platform === "PC" ? <Monitor className="size-5" /> : <Gamepad2 className="size-5" />}
                                                            </span>
                                                        )}
                                                        {isAdmin && entryFeeCents > 0 && (registration as { payment?: RegistrationPayment | null }).payment?.status === "PENDING" && (
                                                            <button
                                                                onClick={() => setConfirmPaymentRegistrationId(registration.id)}
                                                                disabled={isConfirmingPayment}
                                                                className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                                                                title="Confirm payment from Stripe"
                                                            >
                                                                {isConfirmingPayment ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                                                            </button>
                                                        )}
                                                        {isAdmin && (isPending || isRejected) && (entryFeeCents === 0 || (registration as { payment?: RegistrationPayment | null }).payment?.status === "SUCCEEDED") && (
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => handleApproveRegistration(registration.id)}
                                                                    disabled={isApproving || isRejecting}
                                                                    className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                                                                    title={isRejected ? "Accept" : "Approve"}
                                                                >
                                                                    {isApproving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle className="size-4" />}
                                                                </button>
                                                                {isPending && (
                                                                    <button
                                                                        onClick={() => handleRejectRegistration(registration.id)}
                                                                        disabled={isApproving || isRejecting}
                                                                        className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors disabled:opacity-50"
                                                                        title="Reject"
                                                                    >
                                                                        {isRejecting ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {allRegistrations.length > 10 && (
                                        <button
                                            onClick={() => setShowAllParticipants(!showAllParticipants)}
                                            className="w-full mt-6 py-4 text-[11px] font-black text-primary uppercase tracking-[0.2em] hover:bg-primary/5 rounded-2xl transition-all active:scale-95"
                                        >
                                            {showAllParticipants ? "Show Less" : `View All ${allRegistrations.length} Registrations`}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Standings / Table */}
                        <div className="mb-16">
                            <div className="flex items-center gap-2 mb-8">
                                <ListOrdered className="size-8 text-primary" />
                                <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Standings</h2>
                            </div>
                            {standings.length === 0 ? (
                                <div className="bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-lg p-16 text-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
                                    <div className="size-24 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                        <Trophy className="size-10 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2 font-heading relative z-10">No Standings Yet</h3>
                                    <p className="text-muted-foreground font-medium max-w-md mx-auto relative z-10">
                                        Standings will appear once matches are played and results are recorded.
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-card/40 backdrop-blur-3xl rounded-2xl border border-border/50 shadow-lg overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-muted/30">
                                            <TableRow className="border-border/50 hover:bg-transparent">
                                                <TableHead className="w-14 font-black uppercase tracking-widest text-[10px]">#</TableHead>
                                                <TableHead className="font-black uppercase tracking-widest text-[10px]">Player</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">P</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-emerald-600 dark:text-emerald-500">W</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-amber-600 dark:text-amber-500">D</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-destructive">L</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">GF</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">GA</TableHead>
                                                <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">GD</TableHead>
                                                <TableHead className="text-right font-black uppercase tracking-widest text-[10px] text-primary">Pts</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {standings.map((row) => {
                                                const isCurrentUser = row.player.id === user?.id;
                                                return (
                                                    <TableRow
                                                        key={row.player.id}
                                                        className={cn(
                                                            "border-border/50 transition-colors",
                                                            row.isPromotionZone && !isCurrentUser && "bg-emerald-500/5 hover:bg-emerald-500/10",
                                                            row.isRelegationZone && !isCurrentUser && "bg-destructive/5 hover:bg-destructive/10",
                                                            isCurrentUser && "bg-primary/10 border-l-4 border-l-primary hover:bg-primary/20",
                                                            !row.isPromotionZone && !row.isRelegationZone && !isCurrentUser && "hover:bg-muted/50"
                                                        )}
                                                    >
                                                        <TableCell className={cn("font-bold", isCurrentUser && "text-primary font-black")}>{row.position}</TableCell>
                                                        <TableCell className={cn("font-medium", isCurrentUser && "font-bold text-primary")}>{row.player.displayName}</TableCell>
                                                        <TableCell className="text-center">{row.matchesPlayed}</TableCell>
                                                        <TableCell className="text-center">{row.wins}</TableCell>
                                                        <TableCell className="text-center">{row.draws}</TableCell>
                                                        <TableCell className="text-center">{row.losses}</TableCell>
                                                        <TableCell className="text-center">{row.goalsFor}</TableCell>
                                                        <TableCell className="text-center">{row.goalsAgainst}</TableCell>
                                                        <TableCell className="text-center">{row.goalDifference >= 0 ? `+${row.goalDifference}` : row.goalDifference}</TableCell>
                                                        <TableCell className={cn("text-right font-black", isCurrentUser && "text-primary")}>{row.points}</TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </div>

                        {/* Fixtures */}
                        <div>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
                                <div className="flex items-center gap-2">
                                    <Calendar className="size-8 text-primary" />
                                    <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Fixtures</h2>
                                </div>
                                {matches.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-3">
                                        {canRegenerateFixtures && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleRegenerateFixtures}
                                                disabled={isRegeneratingFixtures}
                                                className="rounded-xl border-border/50"
                                            >
                                                {isRegeneratingFixtures ? (
                                                    <Loader2 className="size-4 animate-spin" />
                                                ) : (
                                                    <RefreshCw className="size-4" />
                                                )}
                                                <span className="ml-1.5">Regenerate fixtures</span>
                                            </Button>
                                        )}
                                        <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-card px-3 py-2">
                                            <span className="text-xs font-bold text-muted-foreground uppercase">Date</span>
                                            <button
                                                type="button"
                                                onClick={() => setFixtureSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
                                                className="flex items-center gap-1.5 text-sm font-bold text-primary hover:bg-primary/10 rounded-lg px-2 py-1 transition-colors"
                                                title={fixtureSortOrder === "asc" ? "Earliest first (click for latest first)" : "Latest first (click for earliest first)"}
                                            >
                                                <ArrowUpDown className="size-4" />
                                                {fixtureSortOrder === "asc" ? "Earliest" : "Latest"}
                                            </button>
                                        </div>
                                        {user?.id && !isAdmin && (
                                            <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-border/50 bg-card px-3 py-2 hover:bg-muted/50 transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={showMyFixturesOnly}
                                                    onChange={(e) => setShowMyFixturesOnly(e.target.checked)}
                                                    className="rounded border-border"
                                                />
                                                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                                    <User className="size-4 text-primary" />
                                                    My fixtures only
                                                </span>
                                            </label>
                                        )}
                                    </div>
                                )}
                            </div>
                            {matches.length === 0 ? (
                                <div className="bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-lg p-16 text-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                                    <div className="size-24 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                        <Calendar className="size-10 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2 font-heading relative z-10">No Fixtures Yet</h3>
                                    <p className="text-muted-foreground font-medium max-w-md mx-auto relative z-10">
                                        Fixtures will appear when the schedule is generated for this league.
                                    </p>
                                </div>
                            ) : sortedAndFilteredMatches.length === 0 ? (
                                <div className="bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-lg p-16 text-center relative overflow-hidden group">
                                    <div className="size-24 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-inner">
                                        <User className="size-10 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2 font-heading relative z-10">No fixtures found</h3>
                                    <p className="text-muted-foreground font-medium max-w-md mx-auto relative z-10">
                                        You have no fixtures in this league, or try turning off &quot;My fixtures only&quot;.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {sortedAndFilteredMatches.map((match: any) => {
                                        const isMyFixture = user?.id && (match.player1Id === user.id || match.player2Id === user.id);
                                        const matchDate = new Date(match.scheduledDate ?? match.scheduledAt);
                                        const canSubmitOrConfirm = isMyFixture && league?.status === "IN_PROGRESS" && match.status === "COMPLETED";
                                        const p1Name = getPlayerDisplayName(match.player1);
                                        const p2Name = getPlayerDisplayName(match.player2);
                                        return (
                                            <div
                                                key={match.id}
                                                className={cn(
                                                    "rounded-2xl border shadow-lg p-6 transition-all duration-300 group cursor-pointer relative overflow-hidden backdrop-blur-xl",
                                                    match.status === "SCHEDULED" && "bg-gradient-to-br from-blue-500/10 to-card/40 border-blue-500/30 hover:border-blue-500/50 hover:shadow-blue-500/5 hover:-translate-y-1",
                                                    match.status === "IN_PROGRESS" && "bg-gradient-to-br from-emerald-500/10 to-card/40 border-emerald-500/30 hover:border-emerald-500/50 hover:shadow-emerald-500/5 hover:-translate-y-1",
                                                    match.status === "COMPLETED" && "bg-gradient-to-br from-slate-500/10 to-card/40 border-slate-400/25 hover:border-slate-400/40 hover:-translate-y-1",
                                                    match.status === "CANCELLED" && "bg-gradient-to-br from-destructive/10 to-card/40 border-destructive/40 hover:border-destructive/50 hover:-translate-y-1",
                                                    match.status === "POSTPONED" && "bg-muted/40 border-border/50 hover:border-muted-foreground/30 hover:-translate-y-1",
                                                    !["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "POSTPONED"].includes(match.status) && "bg-card/40 border-border/50 hover:border-primary/30 hover:-translate-y-1",
                                                    isMyFixture && "ring-2 ring-primary/40 ring-offset-2 ring-offset-background border-l-4 border-l-primary shadow-xl shadow-primary/5"
                                                )}
                                            >
                                                {/* Glowing orb for live matches */}
                                                {match.status === "IN_PROGRESS" && (
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 blur-[40px] rounded-full pointer-events-none group-hover:bg-emerald-500/30 transition-colors duration-700" />
                                                )}
                                                <div className="flex justify-between items-center mb-6">
                                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                                        {format(matchDate, "MMM do, yyyy")} · {format(matchDate, "HH:mm")}
                                                    </p>
                                                    <span className="inline-flex items-center gap-2">
                                                        <span className={cn(
                                                            "inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider",
                                                            match.status === "SCHEDULED" && "bg-blue-500/15 text-blue-600 dark:text-blue-400",
                                                            match.status === "IN_PROGRESS" && "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                                                            match.status === "COMPLETED" && "bg-slate-500/15 text-slate-600 dark:text-slate-400",
                                                            match.status === "CANCELLED" && "bg-destructive/20 text-destructive border border-destructive/50",
                                                            match.status === "POSTPONED" && "bg-muted text-muted-foreground"
                                                        )}>
                                                            {match.status === "IN_PROGRESS" ? (
                                                                <>
                                                                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 shrink-0 animate-blink" />
                                                                    Live
                                                                </>
                                                            ) : match.status === "COMPLETED" ? "Completed" : match.status}
                                                        </span>
                                                        {isAdmin && match.result?.screenshotUrl && (
                                                            <a
                                                                href={match.result.screenshotUrl.startsWith("http") ? match.result.screenshotUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}${match.result.screenshotUrl.startsWith("/") ? "" : "/"}${match.result.screenshotUrl}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center justify-center size-7 rounded-md text-muted-foreground hover:bg-muted/80 hover:text-primary transition-colors shrink-0"
                                                                title="View result screenshot"
                                                            >
                                                                <ExternalLink className="size-3.5" />
                                                            </a>
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                                                        <div className={cn(
                                                            "size-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                                                            match.player1Id === user?.id ? "bg-primary/20 text-primary" : "bg-gradient-to-br from-primary/20 to-primary/10"
                                                        )}>
                                                            {p1Name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <p className="text-xs font-bold text-center truncate w-full" title={p1Name}>
                                                            {p1Name}
                                                        </p>
                                                    </div>
                                                    <span className="inline-flex flex-col items-center justify-center gap-0.5 shrink-0 self-center">
                                                        {match.result?.status === "CONFIRMED" ? (
                                                            <span className="inline-flex items-center justify-center gap-3">
                                                                <span className="text-3xl font-black tabular-nums">{match.result.player1Score}</span>
                                                                <span className="text-xs font-black text-muted-foreground">VS</span>
                                                                <span className="text-3xl font-black tabular-nums">{match.result.player2Score}</span>
                                                            </span>
                                                        ) : match.result?.status === "PENDING" ? (
                                                            <>
                                                                <span className="inline-flex items-center justify-center gap-2 text-xl font-bold tabular-nums text-muted-foreground">
                                                                    <span>{match.result.player1Score}</span>
                                                                    <span>–</span>
                                                                    <span>{match.result.player2Score}</span>
                                                                </span>
                                                                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                                                                    Pending confirmation
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <span className="text-xs font-black text-muted-foreground">VS</span>
                                                        )}
                                                    </span>
                                                    <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                                                        <div className={cn(
                                                            "size-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                                                            match.player2Id === user?.id ? "bg-primary/20 text-primary" : "bg-muted"
                                                        )}>
                                                            {p2Name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <p className="text-xs font-bold text-center truncate w-full" title={p2Name}>
                                                            {p2Name}
                                                        </p>
                                                    </div>
                                                </div>
                                                {canSubmitOrConfirm && match.result?.status !== "CONFIRMED" && (
                                                    <div className="mt-4 pt-4 border-t border-border/50 space-y-2">
                                                        {match.result?.status === "PENDING" && match.result.submittedBy !== user?.id ? (
                                                            <>
                                                                <p className="text-center text-xs text-muted-foreground mb-2">
                                                                    Opponent reported: {match.result.player1Score} – {match.result.player2Score}. Confirm or dispute below.
                                                                </p>
                                                                <div className="flex gap-2">
                                                                    <Button
                                                                        size="sm"
                                                                        className="flex-1"
                                                                        onClick={() => handleConfirmResultClick(match.result.id)}
                                                                        disabled={isConfirmingResult}
                                                                    >
                                                                        {isConfirmingResult ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                                                                        Confirm result
                                                                    </Button>
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="flex-1 border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
                                                                        onClick={() => setDisputeResult({
                                                                            resultId: match.result.id,
                                                                            reportedScore: `${match.result.player1Score} – ${match.result.player2Score}`,
                                                                        })}
                                                                    >
                                                                        Dispute result
                                                                    </Button>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                {match.result?.status === "PENDING" && match.result.submittedBy === user?.id && (
                                                                    <p className="text-center text-xs text-amber-600 dark:text-amber-400 font-medium">
                                                                        Result submitted – awaiting opponent confirmation. You can update the score below if needed.
                                                                    </p>
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="w-full"
                                                                    onClick={() => openSubmitModal(match)}
                                                                >
                                                                    <Send className="size-4" />
                                                                    {match.result?.status === "PENDING" && match.result.submittedBy === user?.id
                                                                        ? "Update result"
                                                                        : "Submit result"}
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <Dialog open={!!submitModalMatch} onOpenChange={(open) => !open && closeSubmitModal()}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Submit match result</DialogTitle>
                                    <DialogDescription>
                                        Enter the final score. Your opponent will be asked to confirm.
                                    </DialogDescription>
                                </DialogHeader>
                                {submitModalMatch && (
                                    <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="score-p1">{getPlayerDisplayName(submitModalMatch.player1)}</Label>
                                                <Input
                                                    id="score-p1"
                                                    type="number"
                                                    min={0}
                                                    value={submitScoreP1}
                                                    onChange={(e) => setSubmitScoreP1(parseInt(e.target.value, 10) || 0)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="score-p2">{getPlayerDisplayName(submitModalMatch.player2)}</Label>
                                                <Input
                                                    id="score-p2"
                                                    type="number"
                                                    min={0}
                                                    value={submitScoreP2}
                                                    onChange={(e) => setSubmitScoreP2(parseInt(e.target.value, 10) || 0)}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="screenshot">Screenshot (optional)</Label>
                                            <Input
                                                id="screenshot"
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setSubmitScreenshot(e.target.files?.[0] ?? null)}
                                            />
                                        </div>
                                    </div>
                                )}
                                <DialogFooter>
                                    <Button variant="outline" onClick={closeSubmitModal}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSubmitResult} disabled={isSubmittingResult}>
                                        {isSubmittingResult ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                                        Submit
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={confirmResultId !== null} onOpenChange={(open) => !open && setConfirmResultId(null)}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Confirm result?</DialogTitle>
                                    <DialogDescription>
                                        Confirming will lock the result and update standings. This action cannot be undone.
                                        If the reported score is wrong, close this and use &quot;Dispute result&quot; instead so an admin can review.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setConfirmResultId(null)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleConfirmResultConfirm} disabled={isConfirmingResult}>
                                        {isConfirmingResult ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                                        Confirm result
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={disputeResult !== null} onOpenChange={(open) => !open && (setDisputeResult(null), setDisputeReason(""), setDisputeEvidence(null))}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Dispute result</DialogTitle>
                                    <DialogDescription>
                                        The reported score was {disputeResult?.reportedScore}. Explain why you are disputing (min 10 characters). An admin will review your dispute.
                                    </DialogDescription>
                                </DialogHeader>
                                {disputeResult && (
                                    <div className="grid gap-4 py-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="dispute-reason">Reason (required)</Label>
                                            <textarea
                                                id="dispute-reason"
                                                className="flex min-h-[100px] w-full rounded-xl border border-border bg-card px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                                placeholder="Describe why the reported score is incorrect..."
                                                value={disputeReason}
                                                onChange={(e) => setDisputeReason(e.target.value)}
                                                maxLength={1000}
                                            />
                                            <p className="text-xs text-muted-foreground">{disputeReason.length}/1000 (min 10)</p>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="dispute-evidence">Evidence (optional)</Label>
                                            <Input
                                                id="dispute-evidence"
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setDisputeEvidence(e.target.files?.[0] ?? null)}
                                            />
                                        </div>
                                    </div>
                                )}
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => { setDisputeResult(null); setDisputeReason(""); setDisputeEvidence(null); }}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleDisputeSubmit}
                                        disabled={isFilingDispute || !disputeReason.trim() || disputeReason.trim().length < 10}
                                        className="border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
                                    >
                                        {isFilingDispute ? <Loader2 className="size-4 animate-spin" /> : null}
                                        Submit dispute
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={!!stripeClientSecret} onOpenChange={(open) => { if (!open) setStripeClientSecret(null); }}>
                            <DialogContent className="max-h-[90vh] flex flex-col overflow-hidden">
                                <DialogHeader className="shrink-0">
                                    <DialogTitle>Pay entry fee</DialogTitle>
                                    <DialogDescription>Complete payment to register for this league.</DialogDescription>
                                </DialogHeader>
                                {stripeClientSecret && stripePromise && (
                                    <div className="min-h-0 overflow-y-auto flex-1 pr-1">
                                        <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret.clientSecret }}>
                                            <LeaguePaymentForm
                                                leagueId={leagueId}
                                                amountCents={stripeClientSecret.amountCents}
                                                returnPath={league ? getLeaguePath(leagueId, league) : undefined}
                                                onSuccess={() => { setStripeClientSecret(null); refetch(); toast.success("Payment successful"); }}
                                                onCancel={() => setStripeClientSecret(null)}
                                            />
                                        </Elements>
                                    </div>
                                )}
                            </DialogContent>
                        </Dialog>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
};

export default LeagueDetails;
