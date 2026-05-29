"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    Share2, Trophy, Users, Calendar, Monitor, Gamepad2, Info, Loader2, AlertCircle, ArrowLeft,
    CheckCircle, XCircle, ListOrdered, ShieldCheck, Settings2, CalendarPlus, ArrowUpDown, User, Send, Check, RefreshCw, CreditCard, ImageIcon, Megaphone, CalendarClock, Globe, Layers, Crown, Target, Award, Flame, Zap, MessageCircle, Wallet, MoreVertical, Swords, Clock, Upload
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
    useRefundWithdrawnRegistrationMutation,
    useUpdateLeagueMutation,
    useGenerateFixturesMutation,
    useRegenerateFixturesMutation,
} from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyPromotionalCardsQuery } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { useSubmitResultMutation, useConfirmResultMutation, useFileDisputeMutation, useCreateRescheduleRequestMutation, useRespondToRescheduleRequestMutation, useLazyGetAdminMatchTrackingQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import { useGetWalletQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetLeagueStandingsQuery, useRecalculateLeagueStatisticsMutation } from "@/lib/redux/features/statistics/statisticsApiSlice";
import {
    SKILL_TIER_CONFIG,
    PLATFORM_LABELS,
    canRegisterWithSeasonEligibility,
    getLeagueRegistrationSeasonId,
    atMaxLeaguesForRegistrationTarget,
    LEAGUE_STATUS_LABELS,
    getLeaguePricing,
    buildLeagueSlug,
    getLeaguePath,
    type MySeasonEligibilityForRegistration,
    type RegistrationPayment,
} from "@/types/league";
import type { SkillTier } from "@/types";
import { MATCH_ROOM_JOIN_WINDOW_MS } from "@/lib/constants/match-room";
import { MatchChatDialog } from "@/components/match-room/MatchChatDialog";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import type { LeagueStatus } from "@/types/league";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { isDummyDataEnabled } from "@/lib/dummy/dashboard";
import {
    getDummyLeagueMatches,
    getDummyLeagueStandings,
    getDummyLeagueRegistrationsWithUser,
} from "@/lib/dummy/league-details";
import { FollowActionButton } from "@/components/social/FollowActionButton";
import { AdminMatchTrackingDialog } from "@/components/admin/AdminMatchTrackingDialog";
import { PlayerProfileQuickActions } from "@/components/social/PlayerProfileQuickActions";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { isFixtureAutoBadge } from "@/lib/utils/match-result-auto";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;
const OCR_AUTO_DISPUTE_WINDOW_MS = 60 * 60 * 1000;

/** Registration period + season schedule (league page) — always show date and time in the user’s timezone. */
const LEAGUE_SCHEDULE_DATETIME_FMT: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
};

type MatchResultUiState = {
    id?: string;
    status?: string;
    screenshotUrl?: string | null;
    submittedBy?: string | null;
    submittedAt?: string | null;
    confirmedBy?: string | null;
    confirmedAt?: string | null;
    ocrDetectedScore?: string | null;
    ocrDetectedPlayer1?: string | null;
    ocrDetectedPlayer2?: string | null;
    ocrFailureReason?: string | null;
    player1Score?: number;
    player2Score?: number;
};

function getResultScreenshotUrl(result?: MatchResultUiState | null): string | null {
    if (!result?.screenshotUrl) {
        return null;
    }

    if (result.screenshotUrl.startsWith("http")) {
        return result.screenshotUrl;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    return `${apiUrl}${result.screenshotUrl.startsWith("/") ? "" : "/"}${result.screenshotUrl}`;
}

function isAdminOverridden(result?: MatchResultUiState | null): boolean {
    return result?.status === "ADMIN_OVERRIDE";
}

function isFinalScoreOnFixtures(result?: MatchResultUiState | null): boolean {
    return (
        result?.status === "CONFIRMED" ||
        result?.status === "ADMIN_OVERRIDE" ||
        result?.status === "FORFEIT"
    );
}

/** Treat as final only after replay/VOD pipeline has settled (not while `pipelineProcessing`). */
function isDisplayedFixtureFinal(match: {
    result?: MatchResultUiState | null;
    pipelineProcessing?: boolean;
}): boolean {
    return isFinalScoreOnFixtures(match.result) && !match.pipelineProcessing;
}

function isResolvedFixtureResult(result?: MatchResultUiState | null): boolean {
    return isFinalScoreOnFixtures(result);
}

function hasOcrDetails(result?: MatchResultUiState | null): boolean {
    return Boolean(
        result?.ocrDetectedScore ||
        result?.ocrDetectedPlayer1 ||
        result?.ocrDetectedPlayer2 ||
        result?.ocrFailureReason
    );
}

function getResultActorName(match: any, userId?: string | null): string {
    if (!userId) {
        return "—";
    }

    if (userId === match?.player1?.id) {
        return match?.player1?.profile?.displayName ?? match?.player1?.firstName ?? "Player 1";
    }

    if (userId === match?.player2?.id) {
        return match?.player2?.profile?.displayName ?? match?.player2?.firstName ?? "Player 2";
    }

    return userId;
}

function resolveLeagueMainTabFromSearchParam(tab: string | null, isAdminUser: boolean): string {
    const publicTabs = ["overview", "matches", "standings", "participants"];

    if (tab && publicTabs.includes(tab)) {
        return tab;
    }

    if (tab === "admin" && isAdminUser) {
        return "admin";
    }

    return "overview";
}

/** OCR self-confirm or match-room / VOD pipeline auto (see backend `isAutoConfirmedResultEligibleForDispute`). */
function canDisputeAutoConfirmedResult(result: MatchResultUiState | null | undefined, userId?: string): boolean {
    if (!userId || !result?.id || !isFixtureAutoBadge(result) || !result.confirmedAt) {
        return false;
    }

    if (result.submittedBy === userId) {
        return false;
    }

    const confirmedAtMs = new Date(result.confirmedAt).getTime();
    if (Number.isNaN(confirmedAtMs)) {
        return false;
    }

    return Date.now() - confirmedAtMs <= OCR_AUTO_DISPUTE_WINDOW_MS;
}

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
        <form onSubmit={handleSubmit} className="space-y-6 pt-2">
            <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Entry Fee</span>
                <span className="text-xl font-black font-heading text-gray-900">${(amountCents / 100).toFixed(2)}</span>
            </div>

            <div className="p-1">
                <PaymentElement />
            </div>

            <DialogFooter className="pt-6 mt-4 border-t border-gray-100 flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 w-full">
                <Button type="submit" disabled={!stripe || isSubmitting} className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest bg-primary hover:bg-primary/90 text-white hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                    {isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" /> Processing…</> : "Pay Securely"}
                </Button>
                <Button type="button" variant="ghost" onClick={onCancel} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                    Cancel
                </Button>
            </DialogFooter>
        </form>
    );
}

const LeagueDetails = () => {
    const params = useParams();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const leagueId = params.id as string;
    const currentSlug = params.slug as string | undefined;

    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: following } = useGetMyFollowingQuery();
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();
    const { data: league, isLoading, error, refetch } = useGetLeagueByIdQuery(leagueId, {
        skip: !leagueId,
        pollingInterval: leagueId ? 30_000 : 0,
    });
    const { data: myLeagues } = useGetMyLeaguesQuery();
    const { data: myPromoCards = [] } = useGetMyPromotionalCardsQuery(undefined, { skip: !user });
    const [selectedPromoCardId, setSelectedPromoCardId] = useState<string>("none");

    const matchingPromoCards = useMemo(() => {
        if (!league?.seasonTier?.tier || !league.tierType) return [];
        const st = league.seasonTier.tier;
        const tt = league.tierType;
        return myPromoCards.filter(
            (c) =>
                c.status === "OWNED" &&
                c.skillTier === st &&
                c.tierType === tt,
        );
    }, [league, myPromoCards]);
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !leagueId || !user });
    const { data: standingsData } = useGetLeagueStandingsQuery(
        { leagueId },
        { skip: !leagueId }
    );
    const { data: leagueAnnouncements = [] } = useGetAnnouncementsForLeagueQuery(leagueId, { skip: !leagueId });
    const eligibilitySeasonId = league ? getLeagueRegistrationSeasonId(league) : null;
    const { data: mySeasonEligibility } = useGetMyEligibilityQuery(eligibilitySeasonId ?? undefined, {
        skip: !user || !league || !eligibilitySeasonId,
    });
    const [registerForLeague, { isLoading: isRegistering }] = useRegisterForLeagueMutation();
    const [approveRegistration, { isLoading: isApproving }] = useApproveRegistrationMutation();
    const [approveAllRegistrations, { isLoading: isApprovingAll }] = useApproveAllRegistrationsMutation();
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();
    const [rejectRegistration, { isLoading: isRejecting }] = useRejectRegistrationMutation();
    const [confirmRegistrationPayment, { isLoading: isConfirmingPayment }] = useConfirmRegistrationPaymentMutation();
    const [refundWithdrawnRegistration, { isLoading: isRefunding }] = useRefundWithdrawnRegistrationMutation();
    const [updateLeague, { isLoading: isUpdatingLeague }] = useUpdateLeagueMutation();
    const [generateFixtures, { isLoading: isGeneratingFixtures }] = useGenerateFixturesMutation();
    const [regenerateFixtures, { isLoading: isRegeneratingFixtures }] = useRegenerateFixturesMutation();
    const [submitResult, { isLoading: isSubmittingResult }] = useSubmitResultMutation();
    const [confirmResult, { isLoading: isConfirmingResult }] = useConfirmResultMutation();
    const [fileDispute, { isLoading: isFilingDispute }] = useFileDisputeMutation();
    const [createRescheduleRequest, { isLoading: isCreatingReschedule }] = useCreateRescheduleRequestMutation();
    const [respondToRescheduleRequest, { isLoading: isRespondingReschedule }] = useRespondToRescheduleRequestMutation();
    const [recalculateLeagueStatistics, { isLoading: isRecalculatingStats }] = useRecalculateLeagueStatisticsMutation();
    const [triggerMatchTracking, { data: matchTracking, isFetching: isMatchTrackingLoading }] = useLazyGetAdminMatchTrackingQuery();

    const [confirmResultId, setConfirmResultId] = useState<string | null>(null);
    const [disputeResult, setDisputeResult] = useState<{ resultId: string; reportedScore: string } | null>(null);
    const [disputeReason, setDisputeReason] = useState("");
    const [disputeEvidence, setDisputeEvidence] = useState<File | null>(null);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const tabFromUrl = searchParams.get("tab");
    const [mainTab, setMainTab] = useState(() =>
        resolveLeagueMainTabFromSearchParam(tabFromUrl, false),
    );

    useEffect(() => {
        setMainTab(resolveLeagueMainTabFromSearchParam(tabFromUrl, isAdmin));
    }, [tabFromUrl, isAdmin, leagueId]);

    const handleMainTabChange = (next: string) => {
        setMainTab(next);
        const nextParams = new URLSearchParams(searchParams.toString());

        if (next === "overview") {
            nextParams.delete("tab");
        } else {
            nextParams.set("tab", next);
        }

        const qs = nextParams.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    };

    const isFollowingLeague = following?.followedLeagueIds.includes(leagueId) ?? false;
    const isRegistrationClosed = league?.status === "REGISTRATION_CLOSED";
    const leaguesListHref = isAdmin ? "/admin/leagues" : "/leagues";
    const myLeaguesList = Array.isArray(myLeagues) ? myLeagues : [];

    const [showAllParticipants, setShowAllParticipants] = useState(false);
    const [registrationListFilter, setRegistrationListFilter] = useState<"active" | "withdrawn" | "all">("all");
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
    const [ocrDetailsMatch, setOcrDetailsMatch] = useState<any>(null);

    const [trackingMatchId, setTrackingMatchId] = useState<string | null>(null);
    useEffect(() => {
        if (trackingMatchId) triggerMatchTracking(trackingMatchId);
    }, [trackingMatchId, triggerMatchTracking]);
    const [rescheduleModalMatch, setRescheduleModalMatch] = useState<any>(null);
    const [rescheduleProposedAt, setRescheduleProposedAt] = useState<Date | undefined>(undefined);
    const [rescheduleReviewOpen, setRescheduleReviewOpen] = useState<{
        requestId: string;
        currentScheduledIso: string;
        proposedScheduledIso: string;
        requesterName: string;
    } | null>(null);

    // Deep-linking to a specific fixture (e.g. from a reschedule email/notification
    // link like ?tab=matches&matchId=<id>): scroll to + highlight the match card,
    // and auto-open the reschedule review when the user is the opponent who must respond.
    const matchIdFromUrl = searchParams.get("matchId");
    const matchCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const [highlightedMatchId, setHighlightedMatchId] = useState<string | null>(null);
    const handledMatchDeepLinkRef = useRef<string | null>(null);

    // Admin edit form state (initialized from league)
    const [editStatus, setEditStatus] = useState<string>("");
    const [editSeasonStart, setEditSeasonStart] = useState<Date | undefined>(undefined);
    const [editSeasonEnd, setEditSeasonEnd] = useState<Date | undefined>(undefined);
    const [editRegStart, setEditRegStart] = useState<Date | undefined>(undefined);
    const [editRegEnd, setEditRegEnd] = useState<Date | undefined>(undefined);
    const [showDraftConfirm, setShowDraftConfirm] = useState(false);
    const [showApproveAllConfirm, setShowApproveAllConfirm] = useState(false);
    const [showWalletConfirm, setShowWalletConfirm] = useState(false);
    const [confirmPaymentRegistrationId, setConfirmPaymentRegistrationId] = useState<string | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [stripeClientSecret, setStripeClientSecret] = useState<{
        clientSecret: string;
        amountCents: number;
        registrationId: string | null;
    } | null>(null);
    const isNewUser = !user?.profile?.displayName;

    const pricing = league ? getLeaguePricing(league) : null;
    const entryFeeCents = pricing?.entryFeeCents ?? 0;
    const balanceCents = wallet?.balanceCents ?? 0;
    const canPayWithWallet = entryFeeCents > 0 && balanceCents >= entryFeeCents;

    useEffect(() => {
        if (!league) return;
        setEditStatus(league.status);
        setEditSeasonStart(league.seasonStartDate ? new Date(league.seasonStartDate) : undefined);
        setEditSeasonEnd(league.seasonEndDate ? new Date(league.seasonEndDate) : undefined);
        setEditRegStart(league.registrationStartDate ? new Date(league.registrationStartDate) : undefined);
        setEditRegEnd(league.registrationEndDate ? new Date(league.registrationEndDate) : undefined);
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
        if (!canJoinOrCompletePayment) {
            toast.error("Registration unavailable", {
                description: registerStatus.reason ?? "You are not eligible to join this league.",
            });
            return;
        }

        try {
            const promotionalCardInstanceId =
                selectedPromoCardId && selectedPromoCardId !== "none" ? selectedPromoCardId : undefined;
            const result = await registerForLeague({
                leagueId,
                payWithWallet: entryFeeCents > 0 ? payWithWallet : undefined,
                promotionalCardInstanceId,
            }).unwrap();
            const data = result as {
                registration?: { id?: string | null };
                clientSecret?: string;
                amountCents?: number;
            };
            if (data?.clientSecret && data?.amountCents != null) {
                setStripeClientSecret({
                    clientSecret: data.clientSecret,
                    amountCents: data.amountCents,
                    registrationId: data.registration?.id ?? null,
                });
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
                    text: `Check out this league on oneVoneStudios!`,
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
        const rawRegs = league?.registrations ?? [];
        const regs = isDummyDataEnabled() ? getDummyLeagueRegistrationsWithUser(user?.id) : rawRegs;
        const active = regs.find(
            (reg: { userId: string; status: string }) =>
                reg.userId === user?.id && (reg.status === "PENDING" || reg.status === "APPROVED"),
        );
        if (!active?.id) {
            return;
        }

        try {
            await withdrawRegistration(active.id).unwrap();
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

    const handleRefundWithdrawn = async (registrationId: string) => {
        try {
            await refundWithdrawnRegistration(registrationId).unwrap();
            toast.success("Refund issued; user wallet credited.");
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to issue refund");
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
        if (editSeasonStart) {
            body.seasonStartDate = editSeasonStart.toISOString();
        }

        if (editSeasonEnd) {
            body.seasonEndDate = editSeasonEnd.toISOString();
        }

        body.registrationStartDate = editRegStart ? editRegStart.toISOString() : null;
        body.registrationEndDate = editRegEnd ? editRegEnd.toISOString() : null;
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

    const openOcrDetailsModal = (match: any) => {
        setOcrDetailsMatch(match);
    };

    const RESCHEDULE_WINDOW_MS = 6 * 60 * 60 * 1000;
    const openRescheduleModal = (match: any) => {
        setRescheduleModalMatch(match);
        const d = match.scheduledDate ? new Date(match.scheduledDate) : new Date();
        setRescheduleProposedAt(d);
    };
    const closeRescheduleModal = () => {
        setRescheduleModalMatch(null);
        setRescheduleProposedAt(undefined);
    };

    const handleCreateRescheduleRequest = async () => {
        if (!rescheduleModalMatch || !rescheduleProposedAt) return;
        if (rescheduleProposedAt.getTime() < Date.now()) {
            toast.error("Choose a date and time in the future.");
            return;
        }
        try {
            await createRescheduleRequest({
                matchId: rescheduleModalMatch.id,
                proposedScheduledDate: rescheduleProposedAt.toISOString(),
            }).unwrap();
            toast.success("Reschedule request sent. Your opponent will be notified.");
            closeRescheduleModal();
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to send reschedule request");
        }
    };

    const handleRespondToReschedule = async (requestId: string, action: "APPROVE" | "REJECT", rejectionReason?: string) => {
        try {
            await respondToRescheduleRequest({ requestId, action, rejectionReason }).unwrap();
            setRescheduleReviewOpen(null);
            toast.success(action === "APPROVE" ? "Match rescheduled." : "Reschedule declined.");
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to respond");
        }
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

    const rawMatches = (league as any)?.matches ?? [];
    const matches = isDummyDataEnabled() && rawMatches.length === 0 ? getDummyLeagueMatches(user?.id) : rawMatches;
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

    useEffect(() => {
        if (!matchIdFromUrl) return;
        if (handledMatchDeepLinkRef.current === matchIdFromUrl) return;
        const target = (matches as any[]).find((m: any) => m.id === matchIdFromUrl);
        if (!target) return; // matches not loaded yet, or not in this league

        handledMatchDeepLinkRef.current = matchIdFromUrl;

        // Ensure the fixture is actually rendered: land on the Matches tab and, if
        // the default "my fixtures" filter would hide it (e.g. an admin), show all.
        setMainTab("matches");
        const isMine =
            user?.id && (target.player1Id === user.id || target.player2Id === user.id);
        if (!isMine) setShowMyFixturesOnly(false);

        // If the user is the opponent of a still-pending request, open the review
        // dialog straight away so they can approve/decline without hunting for it.
        const pendingRequest = (target.rescheduleRequests as any[])?.[0];
        const requesterId =
            pendingRequest?.requestedById ?? pendingRequest?.requestedBy?.id;
        const isOpponent = Boolean(
            pendingRequest && user?.id && requesterId && requesterId !== user.id,
        );
        if (pendingRequest && isOpponent) {
            setRescheduleReviewOpen({
                requestId: pendingRequest.id,
                currentScheduledIso: String(
                    target.scheduledDate ?? target.scheduledAt ?? "",
                ),
                proposedScheduledIso: String(
                    pendingRequest.proposedScheduledDate ?? "",
                ),
                requesterName:
                    pendingRequest.requestedBy?.profile?.displayName?.trim() ||
                    "Your opponent",
            });
        }

        // Scroll to + highlight the card once the tab/list has rendered.
        setHighlightedMatchId(matchIdFromUrl);
        const scrollTimer = setTimeout(() => {
            matchCardRefs.current[matchIdFromUrl]?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }, 250);
        const clearHighlightTimer = setTimeout(
            () => setHighlightedMatchId(null),
            4000,
        );
        return () => {
            clearTimeout(scrollTimer);
            clearTimeout(clearHighlightTimer);
        };
    }, [matchIdFromUrl, matches, user?.id]);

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

    const primaryTier = league.seasonTier?.tier ?? league.tiers[0] ?? "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];

    const registerStatus = canRegisterWithSeasonEligibility(
        league,
        mySeasonEligibility ? (mySeasonEligibility as MySeasonEligibilityForRegistration) : null,
        user?.skillTier as SkillTier | null | undefined,
    );
    /** Same scope as backend: one active registration per top-level season (not global across all seasons). */
    const atMaxLeagues = atMaxLeaguesForRegistrationTarget(myLeaguesList, league);
    const isRegistrationOpen = league.status === "REGISTRATION_OPEN";
    const showRegistrationClosedAndSeason = ["REGISTRATION_CLOSED", "IN_PROGRESS", "COMPLETED"].includes(league.status);
    const isFull = league.spotsAvailable <= 0;
    const rawRegistrations = league.registrations ?? [];
    const allRegistrations = isDummyDataEnabled() ? getDummyLeagueRegistrationsWithUser(user?.id) : rawRegistrations;
    // Only PENDING/APPROVED count as "in the league"; WITHDRAWN still has a row but should show Join again
    const activeUserRegistration = allRegistrations.find(
        (reg: { userId: string; status: string }) =>
            reg.userId === user?.id && (reg.status === "PENDING" || reg.status === "APPROVED"),
    );
    const paymentSucceeded =
        (activeUserRegistration as { payment?: { status?: string } } | undefined)?.payment?.status === "SUCCEEDED";
    const isUserRegistered = !!activeUserRegistration && (entryFeeCents === 0 || paymentSucceeded);
    const hasPendingPayment = !!activeUserRegistration && entryFeeCents > 0 && !paymentSucceeded;
    const promoSelected =
        selectedPromoCardId && selectedPromoCardId !== "none" ? selectedPromoCardId : undefined;
    const promoGateOk =
        !league.requiresPromotionalCard ||
        hasPendingPayment ||
        !!promoSelected;
    const canJoin = registerStatus.allowed && !atMaxLeagues && promoGateOk;
    const canCompletePendingPayment = hasPendingPayment && registerStatus.allowed;
    const canJoinOrCompletePayment = canJoin || canCompletePendingPayment;
    const paidCtaBlockedLabel =
        !registerStatus.allowed
            ? "Not Eligible"
            : atMaxLeagues
                ? "Season limit reached"
                : !promoGateOk
                    ? "Select card"
                    : "Not Eligible";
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
    const capacityPercent = league.maxPlayers > 0
        ? Math.max(0, Math.min(100, (league.currentPlayerCount / league.maxPlayers) * 100))
        : 0;
    const nextSeasonLabel = league.status === "IN_PROGRESS"
        ? "Season ends"
        : league.status === "REGISTRATION_OPEN"
            ? "Registration closes"
            : "Season starts";
    const nextSeasonDate = league.status === "IN_PROGRESS"
        ? league.seasonEndDate
        : league.status === "REGISTRATION_OPEN"
            ? league.registrationEndDate
            : league.seasonStartDate;

    const approvedRegistrations = allRegistrations.filter((reg: any) => reg.status === "APPROVED");
    const pendingRegistrations = allRegistrations.filter((reg: any) => reg.status === "PENDING");
    const withdrawnRegistrations = allRegistrations.filter((reg: any) => reg.status === "WITHDRAWN");
    const filteredByStatusRegistrations =
        registrationListFilter === "active"
            ? allRegistrations.filter((r: any) => r.status === "PENDING" || r.status === "APPROVED")
            : registrationListFilter === "withdrawn"
                ? withdrawnRegistrations
                : allRegistrations;
    const displayedRegistrations = showAllParticipants
        ? filteredByStatusRegistrations
        : filteredByStatusRegistrations.slice(0, 10);
    const standingsFromApi = standingsData?.standings ?? [];

    // Show API standings when present; otherwise dummy (if enabled) or zero standings from fixtures when matches exist
    const standings =
        standingsFromApi.length > 0
            ? standingsFromApi
            : isDummyDataEnabled()
                ? getDummyLeagueStandings(user?.id)
                : zeroStandingsFromFixtures;

    const closePaymentModal = async (cancelPendingRegistration: boolean) => {
        const registrationId = stripeClientSecret?.registrationId ?? activeUserRegistration?.id ?? null;
        setStripeClientSecret(null);

        if (!cancelPendingRegistration || !registrationId) {
            return;
        }

        try {
            await withdrawRegistration(registrationId).unwrap();
            await refetch();
            toast.success("Registration cancelled", {
                description: "Your unpaid registration was removed.",
            });
        } catch (err: any) {
            toast.error("Failed to cancel registration", {
                description: err?.data?.message || "Please try again.",
            });
        }
    };

    const getPlayerDisplayName = (player: any) =>
        player?.profile?.displayName || player?.email || "Unknown";

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/leagues"
                />
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    <DashboardHeader />
                    <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/10 hover:scrollbar-thumb-primary/20">
                        <div className="max-w-[1600px] mx-auto p-3 sm:p-4 md:p-6 lg:p-8 space-y-5 sm:space-y-8 pb-16 sm:pb-20">
                            {/* Hero Section */}
                            <div className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.35),transparent_36%),linear-gradient(135deg,#020617_0%,#0f172a_48%,#020617_100%)] p-4 sm:p-6 md:p-8 lg:p-10 shadow-2xl shadow-slate-950/30">
                                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:42px_42px] opacity-30 pointer-events-none" />
                                <div className="absolute -right-24 -top-24 size-[28rem] rounded-full bg-primary/25 blur-[120px] pointer-events-none" />
                                <div className="absolute -bottom-32 left-1/4 size-96 rounded-full bg-emerald-500/15 blur-[120px] pointer-events-none" />
                                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

                                <div className="relative z-10 space-y-5 sm:space-y-8">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                                        <Link
                                            href={leaguesListHref}
                                            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            Back to leagues
                                        </Link>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge className={cn("px-3 py-1 text-xs font-black uppercase tracking-widest border-none", tierConfig.bgColor, tierConfig.labelColor)}>
                                                {tierConfig.label}
                                            </Badge>
                                            <Badge variant="outline" className={cn(
                                                "px-3 py-1 text-xs font-black uppercase tracking-widest border",
                                                league.status === "IN_PROGRESS" ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30" :
                                                    league.status === "REGISTRATION_OPEN" ? "bg-primary/10 text-primary border-primary/30" :
                                                        "bg-white/5 text-white/60 border-white/10"
                                            )}>
                                                {league.status === "IN_PROGRESS" && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-300 animate-pulse" />}
                                                {LEAGUE_STATUS_LABELS[league.status as keyof typeof LEAGUE_STATUS_LABELS] ?? league.status}
                                            </Badge>
                                            {isAdmin && (
                                                <Badge variant="secondary" className="bg-amber-500/10 text-amber-300 border-amber-500/20 gap-1.5">
                                                    <ShieldCheck className="size-3" /> Admin View
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid gap-5 sm:gap-8 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-end">
                                        <div className="order-2 xl:order-1 space-y-5 sm:space-y-7">
                                            <div className="space-y-3 sm:space-y-4">
                                                <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-200 ring-1 ring-white/10">
                                                    <Swords className="size-3.5 text-primary" />
                                                    {league.division?.name} Division
                                                </div>
                                                <h1 className="max-w-4xl text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black font-heading text-white tracking-tight leading-[1.05] sm:leading-[0.95] break-words">
                                                    {league.name}
                                                </h1>
                                                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-6 sm:gap-y-3 text-indigo-100/75 font-medium text-sm md:text-base">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <Monitor className="size-4 text-indigo-300 shrink-0" />
                                                        <span className="truncate">{league.platform ? PLATFORM_LABELS[league.platform] : "Cross-Platform"}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <Users className="size-4 text-indigo-300 shrink-0" />
                                                        <span>{league.currentPlayerCount}/{league.maxPlayers} players registered</span>
                                                    </div>
                                                    <div className="flex items-start sm:items-center gap-2 min-w-0">
                                                        <CalendarClock className="size-4 text-indigo-300 shrink-0 mt-0.5 sm:mt-0" />
                                                        <span className="leading-snug">
                                                            {nextSeasonDate
                                                                ? `${nextSeasonLabel} ${formatInTimezone(nextSeasonDate, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT)}`
                                                                : `${nextSeasonLabel} TBA`}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                                                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-4 backdrop-blur-md">
                                                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40">Prize Pool</p>
                                                    <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-black font-heading text-emerald-300 truncate">{pricing?.grandPrize}</p>
                                                </div>
                                                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-4 backdrop-blur-md">
                                                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40">Entry Fee</p>
                                                    <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-black font-heading text-white truncate">{pricing?.entryFee}</p>
                                                </div>
                                                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-4 backdrop-blur-md">
                                                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40">Capacity</p>
                                                    <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-black font-heading text-white">{Math.round(capacityPercent)}%</p>
                                                </div>
                                                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-4 backdrop-blur-md">
                                                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40">Season</p>
                                                    <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-black font-heading text-white">{daysRemaining > 0 ? `${daysRemaining}d` : "Closed"}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="order-1 xl:order-2 rounded-[1.5rem] sm:rounded-[2rem] border border-white/10 bg-white/[0.08] p-4 md:p-5 backdrop-blur-xl shadow-2xl shadow-black/20">
                                            <div className="mb-5 flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-[0.24em] text-white/40">League Control</p>
                                                    <h2 className="mt-1 text-xl font-black font-heading text-white">Ready to compete?</h2>
                                                </div>
                                                <div className="rounded-2xl bg-primary/20 p-3 text-primary ring-1 ring-primary/30">
                                                    <Gamepad2 className="size-5" />
                                                </div>
                                            </div>

                                            <div className="mb-5 space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="uppercase tracking-widest text-white/45">Roster fill</span>
                                                    <span className="text-white">{league.currentPlayerCount}/{league.maxPlayers}</span>
                                                </div>
                                                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                                                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-300" style={{ width: `${capacityPercent}%` }} />
                                                </div>
                                                <div className="flex items-center justify-between text-xs text-white/55">
                                                    <span>{isFull ? "League is full" : `${league.spotsAvailable} spots available`}</span>
                                                    <span>{league.gameVersion ?? "FC26"}</span>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-3">
                                                {!isAdmin &&
                                                    !isUserRegistered &&
                                                    (matchingPromoCards.length > 0 || league.requiresPromotionalCard) && (
                                                        <div className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-3 text-left">
                                                            <Label className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                                                                Promotional card
                                                            </Label>
                                                            <Select
                                                                value={selectedPromoCardId}
                                                                onValueChange={setSelectedPromoCardId}
                                                            >
                                                                <SelectTrigger className="bg-white/10 border-white/10 text-white">
                                                                    <SelectValue
                                                                        placeholder={
                                                                            league.requiresPromotionalCard
                                                                                ? "Select a card (required)"
                                                                                : "Optional — fee discount"
                                                                        }
                                                                    />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {!league.requiresPromotionalCard && (
                                                                        <SelectItem value="none">None</SelectItem>
                                                                    )}
                                                                    {matchingPromoCards.map((c) => (
                                                                        <SelectItem key={c.id} value={c.id}>
                                                                            {(c.catalog?.label ??
                                                                                `${c.skillTier} · ${c.tierType}`) +
                                                                                ` — $${(c.valueCents / 100).toFixed(2)}`}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {league.requiresPromotionalCard &&
                                                                matchingPromoCards.length === 0 && (
                                                                    <p className="text-xs text-amber-200">
                                                                        No matching card in inventory. Earn one (top 3) or buy in
                                                                        the store.
                                                                    </p>
                                                                )}
                                                        </div>
                                                    )}
                                                {!isAdmin && (
                                                    <FollowActionButton
                                                        entityType="league"
                                                        entityId={leagueId}
                                                        isFollowing={isFollowingLeague}
                                                        className="h-12 border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                                                    />
                                                )}
                                                <Button
                                                    onClick={handleShare}
                                                    variant="outline"
                                                    className="h-12 rounded-xl border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white font-bold uppercase tracking-wide"
                                                >
                                                    <Share2 className="mr-2 size-4" /> Share League
                                                </Button>

                                                {/* Dynamic Action Button based on status */}
                                                {!isAdmin && (
                                                    league.status === "CANCELLED" ? (
                                                        <Button disabled variant="destructive" className="h-14 rounded-xl font-black uppercase tracking-wide opacity-50">
                                                            League Cancelled
                                                        </Button>
                                                    ) : isUserRegistered ? (
                                                        isRegistrationOpen ? (
                                                            <Button
                                                                onClick={handleWithdrawRegistration}
                                                                disabled={isWithdrawing}
                                                                variant="destructive"
                                                                className="h-14 rounded-xl font-black uppercase tracking-wide shadow-lg shadow-red-900/20 hover:scale-[1.02] transition-all"
                                                            >
                                                                {isWithdrawing ? <Loader2 className="mr-2 size-4 animate-spin" /> : <XCircle className="mr-2 size-4" />}
                                                                Leave League
                                                            </Button>
                                                        ) : (
                                                            <Button disabled className="h-14 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-black uppercase tracking-wide">
                                                                <CheckCircle className="mr-2 size-4" /> Registered
                                                            </Button>
                                                        )
                                                    ) : entryFeeCents > 0 ? (
                                                        <div className="flex flex-col gap-2">
                                                            {canPayWithWallet && (
                                                                <Button
                                                                    onClick={() => {
                                                                        if (!canJoinOrCompletePayment) {
                                                                            toast.error("Registration unavailable", {
                                                                                description: registerStatus.reason ?? "You are not eligible to join this league.",
                                                                            });
                                                                            return;
                                                                        }
                                                                        setShowWalletConfirm(true);
                                                                    }}
                                                                    disabled={!canJoinOrCompletePayment || isRegistering}
                                                                    className="h-14 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wide shadow-xl shadow-emerald-900/20 hover:scale-[1.02] transition-all"
                                                                >
                                                                    {isRegistering ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CreditCard className="mr-2 size-4" />}
                                                                    {canJoinOrCompletePayment
                                                                        ? (hasPendingPayment ? "Pay with Wallet" : "Join w/ Wallet")
                                                                        : paidCtaBlockedLabel}
                                                                </Button>
                                                            )}
                                                            <Button
                                                                onClick={() => handleRegister(false)}
                                                                disabled={!canJoinOrCompletePayment || isRegistering}
                                                                variant={canPayWithWallet ? "secondary" : "default"}
                                                                className={cn(
                                                                    "h-14 rounded-xl font-black uppercase tracking-wide shadow-xl transition-all hover:scale-[1.02]",
                                                                    !canPayWithWallet ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20" : "bg-white text-black hover:bg-white/90"
                                                                )}
                                                            >
                                                                {isRegistering ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CreditCard className="mr-2 size-4" />}
                                                                {canJoinOrCompletePayment
                                                                    ? (hasPendingPayment ? "Pay with Card" : "Join w/ Card")
                                                                    : paidCtaBlockedLabel}
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            onClick={() => handleRegister()}
                                                            disabled={!canJoin || isRegistering}
                                                            className={cn(
                                                                "h-14 rounded-xl font-black uppercase tracking-wide shadow-xl transition-all hover:scale-[1.02]",
                                                                !canJoin ? "opacity-50 cursor-not-allowed" : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20"
                                                            )}
                                                        >
                                                            {isRegistering ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Gamepad2 className="mr-2 size-4" />}
                                                            {atMaxLeagues ? "Max Leagues Reached" : !registerStatus.allowed ? "Not Eligible" : "Join League Now"}
                                                        </Button>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content Tabs */}
                            <Tabs value={mainTab} onValueChange={handleMainTabChange} className="w-full">
                                <div className="-mx-1 sm:mx-0 mb-5 sm:mb-8 overflow-x-auto pb-1 scrollbar-hide">
                                    <TabsList className="inline-flex w-max min-w-full sm:min-w-0 bg-muted/20 border border-white/5 p-1 h-auto rounded-xl backdrop-blur-md">
                                        <TabsTrigger value="overview" className="h-9 sm:h-10 rounded-lg px-3 sm:px-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all shrink-0">
                                            Overview
                                        </TabsTrigger>
                                        <TabsTrigger value="matches" className="h-9 sm:h-10 rounded-lg px-3 sm:px-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all shrink-0">
                                            Matches
                                        </TabsTrigger>
                                        <TabsTrigger value="standings" className="h-9 sm:h-10 rounded-lg px-3 sm:px-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all shrink-0">
                                            Standings
                                        </TabsTrigger>
                                        <TabsTrigger value="participants" className="h-9 sm:h-10 rounded-lg px-3 sm:px-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all shrink-0">
                                            Roster
                                        </TabsTrigger>
                                        {isAdmin && (
                                            <TabsTrigger value="admin" className="h-9 sm:h-10 rounded-lg px-3 sm:px-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider data-[state=active]:bg-amber-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all shrink-0">
                                                Admin
                                            </TabsTrigger>
                                        )}
                                    </TabsList>
                                </div>

                                <TabsContent value="overview" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    {/* Stats Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/90 to-primary/5 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 group">
                                            <div className="absolute -right-10 -top-10 size-28 rounded-full bg-primary/10 blur-2xl" />
                                            <div className="relative flex items-center gap-4 mb-5">
                                                <div className="p-3 rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                    <Users className="size-5" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Participants</p>
                                            </div>
                                            <div className="relative flex items-end justify-between">
                                                <h3 className="text-3xl font-black font-heading tabular-nums">{league.currentPlayerCount}<span className="text-lg text-muted-foreground/50 mx-1">/</span>{league.maxPlayers}</h3>
                                                <Badge variant="outline" className={cn("mb-1", isFull ? "border-red-500/30 text-red-500" : "border-emerald-500/30 text-emerald-500")}>
                                                    {isFull ? "Full" : "Open"}
                                                </Badge>
                                            </div>
                                            <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-muted">
                                                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${capacityPercent}%` }} />
                                            </div>
                                        </div>

                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/90 to-blue-500/5 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/10 group">
                                            <div className="absolute -right-10 -top-10 size-28 rounded-full bg-blue-500/10 blur-2xl" />
                                            <div className="relative flex items-center gap-4 mb-5">
                                                <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500 ring-1 ring-blue-500/15 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                                    <Calendar className="size-5" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Season</p>
                                            </div>
                                            <div className="relative">
                                                <h3 className="text-xl font-black font-heading tracking-tight mb-1">
                                                    {daysRemaining > 0 ? `${daysRemaining} Days Left` : "Season Ended"}
                                                </h3>
                                                <p className="text-xs font-medium text-muted-foreground mb-4">
                                                    {league.seasonStartDate && league.seasonEndDate ? "Progress through scheduled match window" : "Season dates are pending"}
                                                </p>
                                                <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                                                    <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/90 to-emerald-500/5 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10 group">
                                            <div className="absolute -right-10 -top-10 size-28 rounded-full bg-emerald-500/10 blur-2xl" />
                                            <div className="relative flex items-center gap-4 mb-5">
                                                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/15 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                                    <Trophy className="size-5" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Prize Pool</p>
                                            </div>
                                            <h3 className="relative text-3xl font-black font-heading text-emerald-500">{pricing?.grandPrize}</h3>
                                            <p className="relative mt-3 text-xs font-medium text-muted-foreground">Top performers earn the season payout.</p>
                                        </div>

                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/90 to-purple-500/5 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 group">
                                            <div className="absolute -right-10 -top-10 size-28 rounded-full bg-purple-500/10 blur-2xl" />
                                            <div className="relative flex items-center gap-4 mb-5">
                                                <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/15 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                                    <Swords className="size-5" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Fixtures</p>
                                            </div>
                                            <h3 className="relative text-3xl font-black font-heading">{matches.length}</h3>
                                            <p className="relative mt-3 text-xs font-medium text-muted-foreground">
                                                {showMyFixturesOnly && user?.id ? "Showing your schedule by default." : "Full league schedule available."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Announcements */}
                                    {leagueAnnouncements.length > 0 && (
                                        <div className="rounded-[1.5rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 md:p-8">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="p-2 rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                                                    <Megaphone className="size-5" />
                                                </div>
                                                <h3 className="text-xl font-bold font-heading uppercase tracking-wide">League Announcements</h3>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {leagueAnnouncements.map((a) => (
                                                    <div key={a.id} className="transform hover:-translate-y-1 transition-transform">
                                                        <AnnouncementCard announcement={a} showLeagueBadge={false} />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Dates & Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/95 to-primary/5 p-6 md:p-8 shadow-sm">
                                            <div className="absolute -right-16 -top-16 size-44 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-primary/50 to-transparent" />
                                            <div className="relative flex items-start justify-between gap-4 mb-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                                                        <CalendarClock className="size-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
                                                            Registration Period
                                                        </p>
                                                        <h3 className="mt-1 text-xl font-black font-heading tracking-tight">
                                                            Claim your spot
                                                        </h3>
                                                    </div>
                                                </div>
                                                <Badge
                                                    variant={league.status === "REGISTRATION_OPEN" ? "default" : "secondary"}
                                                    className={cn(
                                                        "shrink-0 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                                        league.status === "REGISTRATION_OPEN" && "bg-primary shadow-sm shadow-primary/20"
                                                    )}
                                                >
                                                    {league.status === "REGISTRATION_OPEN" ? "Open" : "Closed"}
                                                </Badge>
                                            </div>
                                            <div className="relative space-y-4">
                                                <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Opens</p>
                                                            <p className="mt-1 text-sm font-semibold text-foreground">Registration window begins</p>
                                                        </div>
                                                        <span className="max-w-[13rem] text-right font-mono text-sm font-black leading-snug">
                                                            {league.registrationStartDate
                                                                ? formatInTimezone(league.registrationStartDate, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT)
                                                                : "TBA"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Closes</p>
                                                            <p className="mt-1 text-sm font-semibold text-foreground">Final chance before fixtures lock</p>
                                                        </div>
                                                        <span className="max-w-[13rem] text-right font-mono text-sm font-black leading-snug">
                                                            {league.registrationEndDate
                                                                ? formatInTimezone(league.registrationEndDate, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT)
                                                                : "When season starts"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted/40 px-4 py-3">
                                                    <span className="text-xs font-bold text-muted-foreground">
                                                        {hasRegistrationPeriod ? "Registration schedule is published." : "Registration dates are still being finalized."}
                                                    </span>
                                                    <span className="text-xs font-black uppercase tracking-widest text-primary">
                                                        {isFull ? "Full" : `${league.spotsAvailable} spots left`}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border/50 bg-gradient-to-br from-card via-card/95 to-emerald-500/5 p-6 md:p-8 shadow-sm">
                                            <div className="absolute -right-16 -top-16 size-44 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-emerald-500/50 to-transparent" />
                                            <div className="relative flex items-start justify-between gap-4 mb-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/15">
                                                        <Calendar className="size-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
                                                            Season Schedule
                                                        </p>
                                                        <h3 className="mt-1 text-xl font-black font-heading tracking-tight">
                                                            Match window
                                                        </h3>
                                                    </div>
                                                </div>
                                                <Badge
                                                    variant={league.status === "IN_PROGRESS" ? "default" : "secondary"}
                                                    className={cn(
                                                        "shrink-0 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                                        league.status === "IN_PROGRESS" && "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-500"
                                                    )}
                                                >
                                                    {league.status === "IN_PROGRESS" ? "Active" : "Not Active"}
                                                </Badge>
                                            </div>
                                            <div className="relative space-y-4">
                                                <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Starts</p>
                                                            <p className="mt-1 text-sm font-semibold text-foreground">Fixtures and match rooms begin</p>
                                                        </div>
                                                        <span className="max-w-[13rem] text-right font-mono text-sm font-black leading-snug">
                                                            {league.seasonStartDate
                                                                ? formatInTimezone(league.seasonStartDate, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT)
                                                                : "TBA"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ends</p>
                                                            <p className="mt-1 text-sm font-semibold text-foreground">Final standings are settled</p>
                                                        </div>
                                                        <span className="max-w-[13rem] text-right font-mono text-sm font-black leading-snug">
                                                            {league.seasonEndDate
                                                                ? formatInTimezone(league.seasonEndDate, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT)
                                                                : "TBA"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 rounded-2xl bg-muted/40 px-4 py-3">
                                                    <div className="flex items-center justify-between gap-4">
                                                        <span className="text-xs font-bold text-muted-foreground">
                                                            {showRegistrationClosedAndSeason ? "Season timeline is visible to all registered players." : "Season has not opened yet."}
                                                        </span>
                                                        <span className="text-xs font-black uppercase tracking-widest text-emerald-500">
                                                            {Math.round(progressPercent)}%
                                                        </span>
                                                    </div>
                                                    <div className="h-2 overflow-hidden rounded-full bg-background">
                                                        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progressPercent}%` }} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="participants" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between mb-4 sm:mb-6">
                                        <div className="flex items-center gap-3 min-w-0 flex-wrap">
                                            <h2 className="text-lg sm:text-xl font-bold font-heading uppercase tracking-wide">Player Roster</h2>
                                            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary shrink-0">
                                                {approvedRegistrations.length}/{league.maxPlayers} Filled
                                            </Badge>
                                        </div>
                                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                                            {isAdmin && pendingRegistrations.length > 0 && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => setShowApproveAllConfirm(true)}
                                                    disabled={isApprovingAll || isApproving || isRejecting}
                                                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-wide text-xs w-full sm:w-auto"
                                                >
                                                    {isApprovingAll ? <Loader2 className="mr-2 size-3 animate-spin" /> : <CheckCircle className="mr-2 size-3" />}
                                                    Approve All ({pendingRegistrations.length})
                                                </Button>
                                            )}
                                            {isAdmin && allRegistrations.length > 0 && (
                                                <div className="flex rounded-lg border border-white/10 p-1 bg-black/20 w-full sm:w-auto justify-between sm:justify-start">
                                                    {(["all", "active", "withdrawn"] as const).map((filter) => (
                                                        <button
                                                            key={filter}
                                                            type="button"
                                                            onClick={() => setRegistrationListFilter(filter)}
                                                            className={cn(
                                                                "px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-colors",
                                                                registrationListFilter === filter
                                                                    ? "bg-white/10 text-white shadow-sm"
                                                                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                                                            )}
                                                        >
                                                            {filter}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {allRegistrations.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-dashed border-border/50 bg-muted/30 p-12 text-center">
                                            <div className="mx-auto size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                                <Users className="size-8 text-muted-foreground" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground mb-1">No Registrations Yet</h3>
                                            <p className="text-sm text-muted-foreground">Be the first to join the roster!</p>
                                        </div>
                                    ) : filteredByStatusRegistrations.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-border/50 bg-muted/30 p-8 text-center">
                                            <p className="text-muted-foreground text-sm">No registrations match this filter.</p>
                                            {isAdmin && registrationListFilter !== "all" && (
                                                <Button variant="link" onClick={() => setRegistrationListFilter("all")} className="mt-2 text-primary">
                                                    View all registrations
                                                </Button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {displayedRegistrations.map((registration: any) => {
                                                const player = registration.user;
                                                const skillVerification = player?.skillVerifications?.[0];
                                                const isPending = registration.status === "PENDING";
                                                const isRejected = registration.status === "REJECTED";

                                                return (
                                                    <div
                                                        key={registration.id}
                                                        className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/40 p-4 transition-all hover:border-primary/30 hover:bg-card/60"
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted font-black text-sm text-foreground shadow-inner ring-1 ring-border/10">
                                                                    {(player?.profile?.username || player?.profile?.displayName || player?.email || "?").charAt(0).toUpperCase()}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    {player?.id ? (
                                                                        <Link
                                                                            href={`/players/${player.id}`}
                                                                            className="truncate text-sm font-bold text-foreground hover:text-primary transition-colors inline-block"
                                                                        >
                                                                            {player?.profile?.username || player?.profile?.displayName || player?.email || "Unknown"}
                                                                        </Link>
                                                                    ) : (
                                                                        <p className="truncate text-sm font-bold text-foreground">
                                                                            {player?.profile?.username || player?.profile?.displayName || player?.email || "Unknown"}
                                                                        </p>
                                                                    )}
                                                                    <div className="flex items-center gap-2 mt-1">
                                                                        <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0 border-none",
                                                                            registration.status === "APPROVED" && "bg-emerald-500/20 text-emerald-400",
                                                                            registration.status === "PENDING" && "bg-amber-500/20 text-amber-400",
                                                                            registration.status === "WITHDRAWN" && "bg-muted text-muted-foreground",
                                                                            (isRejected || registration.status === "DRAFT") && "bg-red-500/20 text-red-400"
                                                                        )}>
                                                                            {registration.status}
                                                                        </Badge>
                                                                        {skillVerification && (
                                                                            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate">
                                                                                {skillVerification.skillTier}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Admin Actions */}
                                                            <div className="flex items-center gap-1">
                                                                <PlayerProfileQuickActions
                                                                    playerId={player?.id}
                                                                    playerName={player?.profile?.username || player?.profile?.displayName || player?.email}
                                                                    isFollowing={following?.followedPlayerIds.includes(player?.id ?? "") ?? false}
                                                                    showFollow={player?.id !== user?.id && !isAdmin}
                                                                />
                                                                {isAdmin && entryFeeCents > 0 && (
                                                                    <div className="flex flex-col items-end mr-2">
                                                                        {(registration as { payment?: RegistrationPayment | null }).payment?.status === "SUCCEEDED" ? (
                                                                            <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500 px-1.5 py-0">Paid</Badge>
                                                                        ) : (registration as { payment?: RegistrationPayment | null }).payment?.status === "REFUNDED" ? (
                                                                            <Badge variant="outline" className="text-[9px] border-border/50 text-muted-foreground px-1.5 py-0">Refunded</Badge>
                                                                        ) : (
                                                                            <Badge variant="outline" className="text-[9px] border-amber-500/30 text-amber-500 px-1.5 py-0">Unpaid</Badge>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                {isAdmin && (
                                                                    <>
                                                                        {entryFeeCents > 0 && (registration as { payment?: RegistrationPayment | null }).payment?.status === "PENDING" && (
                                                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-primary hover:bg-primary/10 hover:text-primary" onClick={() => setConfirmPaymentRegistrationId(registration.id)} disabled={isConfirmingPayment} title="Confirm Payment">
                                                                                {isConfirmingPayment ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                                                                            </Button>
                                                                        )}

                                                                        {entryFeeCents > 0 && (registration as { payment?: RegistrationPayment | null }).payment?.status === "SUCCEEDED" && (registration.status === "WITHDRAWN" || (registration.status === "APPROVED" && league?.status === "CANCELLED")) && (
                                                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:bg-red-500/10 hover:text-red-400" onClick={() => handleRefundWithdrawn(registration.id)} disabled={isRefunding} title="Refund">
                                                                                {isRefunding ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                                                                            </Button>
                                                                        )}

                                                                        {(isPending || isRejected) && (entryFeeCents === 0 || (registration as { payment?: RegistrationPayment | null }).payment?.status === "SUCCEEDED") && (
                                                                            <>
                                                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-400" onClick={() => handleApproveRegistration(registration.id)} disabled={isApproving || isRejecting} title="Approve">
                                                                                    {isApproving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle className="size-4" />}
                                                                                </Button>
                                                                                {isPending && (
                                                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:bg-red-500/10 hover:text-red-400" onClick={() => handleRejectRegistration(registration.id)} disabled={isApproving || isRejecting} title="Reject">
                                                                                        {isRejecting ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
                                                                                    </Button>
                                                                                )}
                                                                            </>
                                                                        )}
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                    {filteredByStatusRegistrations.length > 10 && (
                                        <div className="mt-6 text-center">
                                            <Button
                                                variant="outline"
                                                onClick={() => setShowAllParticipants(!showAllParticipants)}
                                                className="border-white/10 bg-white/5 text-xs font-bold uppercase tracking-widest hover:bg-white/10"
                                            >
                                                {showAllParticipants ? "Show Less" : `View All (${filteredByStatusRegistrations.length})`}
                                            </Button>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="standings" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                                                <ListOrdered className="size-5 sm:size-6" />
                                            </div>
                                            <h2 className="text-lg sm:text-xl font-bold font-heading uppercase tracking-wide truncate">League Standings</h2>
                                        </div>
                                        {isAdmin && (
                                            <Button
                                                onClick={async () => {
                                                    try {
                                                        await recalculateLeagueStatistics(leagueId).unwrap();
                                                        toast.success("League statistics recalculated");
                                                    } catch (err: any) {
                                                        toast.error(err?.data?.message || "Failed to recalculate statistics");
                                                    }
                                                }}
                                                disabled={isRecalculatingStats}
                                                variant="outline"
                                                size="sm"
                                                className="h-9 rounded-lg text-xs font-bold uppercase tracking-wider w-full sm:w-auto"
                                            >
                                                {isRecalculatingStats ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <RefreshCw className="mr-2 size-3.5" />}
                                                Recalculate Stats
                                            </Button>
                                        )}
                                    </div>

                                    {standings.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-dashed border-border/50 bg-muted/30 p-8 sm:p-12 text-center">
                                            <div className="mx-auto size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                                <Trophy className="size-8 text-muted-foreground" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground mb-1">No Standings Yet</h3>
                                            <p className="text-sm text-muted-foreground">Standings will update as matches are played.</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="md:hidden space-y-2">
                                                {standings.map((row) => {
                                                    const isCurrentUser = row.player.id === user?.id;
                                                    return (
                                                        <div
                                                            key={row.player.id}
                                                            className={cn(
                                                                "rounded-xl border border-border/50 bg-card/60 p-3 sm:p-4",
                                                                row.isPromotionZone && !isCurrentUser && "border-emerald-500/30 bg-emerald-500/5",
                                                                row.isRelegationZone && !isCurrentUser && "border-red-500/30 bg-red-500/5",
                                                                isCurrentUser && "border-primary/40 bg-primary/10",
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className={cn(
                                                                    "size-8 shrink-0 rounded-lg flex items-center justify-center text-[11px] font-black",
                                                                    row.position === 1 ? "bg-amber-500/20 text-amber-500" :
                                                                        row.position === 2 ? "bg-slate-400/20 text-slate-400" :
                                                                            row.position === 3 ? "bg-orange-700/20 text-orange-600" :
                                                                                isCurrentUser ? "bg-primary text-primary-foreground" :
                                                                                    "bg-muted text-muted-foreground",
                                                                )}>
                                                                    {row.position}
                                                                </div>
                                                                <Link
                                                                    href={`/players/${row.player.id}`}
                                                                    className="flex min-w-0 flex-1 items-center gap-2.5"
                                                                >
                                                                    <ProfileAvatar
                                                                        avatarUrl={row.player.avatarUrl}
                                                                        label={row.player.displayName}
                                                                        className="size-9 shrink-0 rounded-full ring-2 ring-background"
                                                                        fallbackClassName={cn(
                                                                            "size-9 rounded-full text-[10px]",
                                                                            isCurrentUser
                                                                                ? "bg-primary/20 text-primary"
                                                                                : "bg-muted text-muted-foreground",
                                                                        )}
                                                                        alt=""
                                                                    />
                                                                    <span className={cn(
                                                                        "font-bold text-sm truncate",
                                                                        isCurrentUser ? "text-primary" : "text-foreground",
                                                                    )}>
                                                                        {row.player.displayName}
                                                                    </span>
                                                                </Link>
                                                                <div className="text-right shrink-0">
                                                                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Pts</p>
                                                                    <p className={cn("text-xl font-black tabular-nums", isCurrentUser ? "text-primary" : "text-foreground")}>
                                                                        {row.points}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[11px]">
                                                                <div className="rounded-lg bg-muted/40 px-2 py-1.5">
                                                                    <p className="text-muted-foreground uppercase tracking-wide text-[9px]">P</p>
                                                                    <p className="font-bold">{row.matchesPlayed}</p>
                                                                </div>
                                                                <div className="rounded-lg bg-muted/40 px-2 py-1.5">
                                                                    <p className="text-muted-foreground uppercase tracking-wide text-[9px]">W</p>
                                                                    <p className="font-bold text-emerald-500">{row.wins}</p>
                                                                </div>
                                                                <div className="rounded-lg bg-muted/40 px-2 py-1.5">
                                                                    <p className="text-muted-foreground uppercase tracking-wide text-[9px]">D</p>
                                                                    <p className="font-bold">{row.draws}</p>
                                                                </div>
                                                                <div className="rounded-lg bg-muted/40 px-2 py-1.5">
                                                                    <p className="text-muted-foreground uppercase tracking-wide text-[9px]">L</p>
                                                                    <p className="font-bold text-red-500">{row.losses}</p>
                                                                </div>
                                                            </div>
                                                            <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground px-1">
                                                                <span>GF {row.goalsFor} · GA {row.goalsAgainst}</span>
                                                                <span className="font-semibold text-foreground">
                                                                    GD {row.goalDifference >= 0 ? `+${row.goalDifference}` : row.goalDifference}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <div className="hidden md:block rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden shadow-sm">
                                            <div className="overflow-x-auto">
                                                <Table>
                                                    <TableHeader className="bg-muted/50">
                                                        <TableRow className="border-border/10 hover:bg-transparent">
                                                            <TableHead className="w-12 font-black uppercase tracking-widest text-[10px] text-muted-foreground text-center">Pos</TableHead>
                                                            <TableHead className="font-black uppercase tracking-widest text-[10px] text-muted-foreground">Player</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">P</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">W</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">D</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">L</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">GF</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">GA</TableHead>
                                                            <TableHead className="text-center font-black uppercase tracking-widest text-[10px] text-muted-foreground">GD</TableHead>
                                                            <TableHead className="text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground pr-6">Pts</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {standings.map((row) => {
                                                            const isCurrentUser = row.player.id === user?.id;
                                                            return (
                                                                <TableRow
                                                                    key={row.player.id}
                                                                    className={cn(
                                                                        "border-border/10 transition-colors hover:bg-muted/30",
                                                                        row.isPromotionZone && !isCurrentUser && "bg-emerald-500/5",
                                                                        row.isRelegationZone && !isCurrentUser && "bg-red-500/5",
                                                                        isCurrentUser && "bg-primary/10"
                                                                    )}
                                                                >
                                                                    <TableCell className="text-center px-2 py-3">
                                                                        <div className={cn(
                                                                            "mx-auto size-6 rounded flex items-center justify-center text-[10px] font-black",
                                                                            row.position === 1 ? "bg-amber-500/20 text-amber-500" :
                                                                                row.position === 2 ? "bg-slate-400/20 text-slate-400" :
                                                                                    row.position === 3 ? "bg-orange-700/20 text-orange-600" :
                                                                                        isCurrentUser ? "bg-primary text-primary-foreground" :
                                                                                            "text-muted-foreground"
                                                                        )}>
                                                                            {row.position}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="py-3">
                                                                        <div className="flex min-w-0 items-center gap-2">
                                                                            <Link
                                                                                href={`/players/${row.player.id}`}
                                                                                className={cn(
                                                                                    "flex min-w-0 flex-1 items-center gap-3 font-bold text-sm hover:text-primary transition-colors",
                                                                                    isCurrentUser ? "text-primary" : "text-foreground",
                                                                                )}
                                                                            >
                                                                                <ProfileAvatar
                                                                                    avatarUrl={row.player.avatarUrl}
                                                                                    label={row.player.displayName}
                                                                                    className="size-8 shrink-0 rounded-full ring-2 ring-background"
                                                                                    fallbackClassName={cn(
                                                                                        "size-8 rounded-full text-[10px]",
                                                                                        isCurrentUser
                                                                                            ? "bg-primary/20 text-primary"
                                                                                            : "bg-muted text-muted-foreground",
                                                                                    )}
                                                                                    alt=""
                                                                                />
                                                                                <span className="truncate">{row.player.displayName}</span>
                                                                            </Link>
                                                                            <PlayerProfileQuickActions
                                                                                playerId={row.player.id}
                                                                                playerName={row.player.displayName}
                                                                                isFollowing={following?.followedPlayerIds.includes(row.player.id) ?? false}
                                                                                showFollow={!isCurrentUser && !isAdmin}
                                                                            />
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-muted-foreground">{row.matchesPlayed}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-emerald-500/80">{row.wins}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-muted-foreground">{row.draws}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-red-500/80">{row.losses}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-muted-foreground">{row.goalsFor}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-muted-foreground">{row.goalsAgainst}</TableCell>
                                                                    <TableCell className="text-center font-medium text-sm py-3 text-foreground">{row.goalDifference >= 0 ? `+${row.goalDifference}` : row.goalDifference}</TableCell>
                                                                    <TableCell className="text-right py-3 pr-6">
                                                                        <span className={cn("font-black text-lg tabular-nums", isCurrentUser ? "text-primary" : "text-foreground")}>
                                                                            {row.points}
                                                                        </span>
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </div>
                                        </>
                                    )}
                                </TabsContent>

                                <TabsContent value="matches" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                                                <Calendar className="size-5 sm:size-6" />
                                            </div>
                                            <h2 className="text-lg sm:text-xl font-bold font-heading uppercase tracking-wide">Fixtures</h2>
                                        </div>
                                        {matches.length > 0 && (
                                            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                                                {canRegenerateFixtures && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleRegenerateFixtures}
                                                        disabled={isRegeneratingFixtures}
                                                        className="border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider"
                                                    >
                                                        {isRegeneratingFixtures ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <RefreshCw className="mr-2 size-3.5" />}
                                                        Regenerate
                                                    </Button>
                                                )}
                                                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-1.5">
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Sort</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setFixtureSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
                                                        className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-white transition-colors"
                                                    >
                                                        {fixtureSortOrder === "asc" ? "Earliest" : "Latest"} <ArrowUpDown className="size-3" />
                                                    </button>
                                                </div>
                                                {user?.id && !isAdmin && (
                                                    <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 hover:bg-white/5 transition-colors">
                                                        <input
                                                            type="checkbox"
                                                            checked={showMyFixturesOnly}
                                                            onChange={(e) => setShowMyFixturesOnly(e.target.checked)}
                                                            className="rounded border-white/20 bg-transparent text-primary focus:ring-0 size-3.5"
                                                        />
                                                        <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-muted-foreground">
                                                            <User className="size-3" /> My Matches
                                                        </span>
                                                    </label>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {matches.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-dashed border-border/50 bg-muted/30 p-12 text-center">
                                            <div className="mx-auto size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                                <Calendar className="size-8 text-muted-foreground" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground mb-1">No Fixtures Yet</h3>
                                            <p className="text-sm text-muted-foreground">The schedule hasn&apos;t been generated yet.</p>
                                        </div>
                                    ) : sortedAndFilteredMatches.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-border/50 bg-muted/30 p-8 text-center">
                                            <p className="text-muted-foreground text-sm">No fixtures found matching your filters.</p>
                                            <Button variant="link" onClick={() => setShowMyFixturesOnly(false)} className="mt-2 text-primary">
                                                View all matches
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                            {sortedAndFilteredMatches.map((match: any) => {
                                                const isMyFixture = user?.id && (match.player1Id === user.id || match.player2Id === user.id);
                                                const matchDate = new Date(match.scheduledDate ?? match.scheduledAt);
                                                const proofGraceExpired = match.status === "PENDING_PROOF"
                                                    && match.matchRoom?.proofDeadline
                                                    && (new Date(match.matchRoom.proofDeadline).getTime() + 20 * 60 * 1000) < Date.now();
                                                const canSubmitOrConfirm = isMyFixture && league?.status === "IN_PROGRESS" && (match.status === "COMPLETED" || proofGraceExpired);
                                                const p1Name = getPlayerDisplayName(match.player1);
                                                const p2Name = getPlayerDisplayName(match.player2);
                                                const resultScreenshotUrl = getResultScreenshotUrl(match.result);
                                                const ocrAutoConfirmed =
                                                    isFixtureAutoBadge(match.result) && !match.pipelineProcessing;
                                                const canDisputeAutoConfirmed =
                                                    canDisputeAutoConfirmedResult(match.result, user?.id) &&
                                                    !match.pipelineProcessing;
                                                const showAdminOcrDetails = isAdmin && hasOcrDetails(match.result);

                                                return (
                                                    <div
                                                        key={match.id}
                                                        id={`match-${match.id}`}
                                                        ref={(el) => {
                                                            matchCardRefs.current[match.id] = el;
                                                        }}
                                                        className={cn(
                                                            "group relative flex flex-col rounded-2xl border bg-card/40 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card/60 hover:-translate-y-1 overflow-hidden",
                                                            isMyFixture ? "border-primary/30 ring-1 ring-primary/10" : "border-border/50",
                                                            highlightedMatchId === match.id && "ring-2 ring-amber-500 border-amber-500/60 animate-pulse"
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between border-b border-border/10 bg-muted/30 px-4 py-3">
                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                                {formatInTimezone(matchDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                                {isMyFixture && user?.id && match.status !== "COMPLETED" && (
                                                                    <MatchChatDialog
                                                                        matchId={match.id}
                                                                        currentUserId={user.id}
                                                                        opponentName={match.player1Id === user.id ? p2Name : p1Name}
                                                                    />
                                                                )}
                                                                {match.status === "IN_PROGRESS" || match.status === "ROOM_ACTIVE" ? (
                                                                    <Badge variant="default" className="bg-emerald-600/80 text-emerald-300 hover:bg-emerald-600/90 border-none text-[9px] px-1.5 animate-pulse">
                                                                        LIVE
                                                                    </Badge>
                                                                ) : match.pipelineProcessing ? (
                                                                    <Badge variant="default" className="bg-sky-600/85 text-sky-100 hover:bg-sky-600/90 border-none text-[9px] px-1.5 animate-pulse">
                                                                        PROCESSING
                                                                    </Badge>
                                                                ) : match.status === "PENDING_PROOF" && match.matchRoom?.review?.decision === "INFO_REQUESTED" ? (
                                                                    <Badge variant="default" className="bg-rose-600/80 text-rose-200 hover:bg-rose-600/90 border-none text-[9px] px-1.5">
                                                                        MORE INFO NEEDED
                                                                    </Badge>
                                                                ) : match.status === "PENDING_PROOF" && match.matchRoom?.proofs?.some((p: { playerId: string }) => p.playerId === user?.id) ? (
                                                                    <Badge variant="secondary" className="bg-slate-600/80 text-slate-300 hover:bg-slate-600/90 border-none text-[9px] px-1.5">
                                                                        FINISHED
                                                                    </Badge>
                                                                ) : match.status === "PENDING_PROOF" && !proofGraceExpired ? (
                                                                    <Badge variant="default" className="bg-amber-600/80 text-amber-200 hover:bg-amber-600/90 border-none text-[9px] px-1.5">
                                                                        PROOF NEEDED
                                                                    </Badge>
                                                                ) : match.status === "COMPLETED" || proofGraceExpired ? (
                                                                    <Badge variant="secondary" className="bg-slate-600/80 text-slate-300 hover:bg-slate-600/90 border-none text-[9px] px-1.5">
                                                                        FINISHED
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge variant="secondary" className="bg-muted text-muted-foreground hover:bg-muted border-none text-[9px] px-1.5">
                                                                        {match.status}
                                                                    </Badge>
                                                                )}
                                                                {resultScreenshotUrl && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <a href={resultScreenshotUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors">
                                                                                <ImageIcon className="size-3.5" />
                                                                            </a>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>View Screenshot</TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                                {isAdmin && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => setTrackingMatchId(match.id)}
                                                                                className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                                                                                aria-label="View match tracking"
                                                                            >
                                                                                <Info className="size-3.5" />
                                                                            </button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>Match tracking</TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                                {showAdminOcrDetails && (
                                                                    <DropdownMenu>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <DropdownMenuTrigger asChild>
                                                                                    <button
                                                                                        type="button"
                                                                                        className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                                                                    >
                                                                                        <MoreVertical className="size-3.5" />
                                                                                    </button>
                                                                                </DropdownMenuTrigger>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>OCR details</TooltipContent>
                                                                        </Tooltip>
                                                                        <DropdownMenuContent align="end">
                                                                            <DropdownMenuItem onClick={() => openOcrDetailsModal(match)}>
                                                                                View OCR details
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-1 flex-col justify-center p-5">
                                                            <div className="flex items-center justify-between gap-4">
                                                                <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                                                                    <div className={cn("size-10 rounded-xl flex items-center justify-center text-xs font-black", match.player1Id === user?.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "bg-muted text-muted-foreground")}>
                                                                        {p1Name.substring(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <Link
                                                                        href={`/players/${match.player1Id}`}
                                                                        className="text-xs font-bold text-center w-full truncate hover:text-primary transition-colors"
                                                                        title={p1Name}
                                                                    >
                                                                        {p1Name}
                                                                    </Link>
                                                                </div>

                                                                <div className="flex flex-col items-center">
                                                                    {match.pipelineProcessing ? (
                                                                        <div className="flex flex-col items-center gap-1.5 py-0.5">
                                                                            <Loader2 className="size-5 animate-spin text-sky-500" />
                                                                            <Badge variant="outline" className="text-[8px] py-0 h-4 border-sky-500/40 text-sky-500 font-black uppercase tracking-wider">
                                                                                PROCESSING
                                                                            </Badge>
                                                                            <span className="text-[9px] text-muted-foreground text-center max-w-[9rem] leading-tight">
                                                                                Confirming stream / VOD checks…
                                                                            </span>
                                                                            {match.pipelineScorePreview ? (
                                                                                <div className="flex flex-col items-center gap-0.5 pt-1">
                                                                                    <div className="flex items-center gap-2 text-lg font-black font-heading tabular-nums">
                                                                                        <span>{match.pipelineScorePreview.player1Score}</span>
                                                                                        <span className="text-muted-foreground/40">-</span>
                                                                                        <span>{match.pipelineScorePreview.player2Score}</span>
                                                                                    </div>
                                                                                    <span className="text-[8px] font-bold uppercase tracking-wide text-sky-600/90 dark:text-sky-400/90 text-center max-w-[10rem] leading-tight">
                                                                                        {match.pipelineScorePreview.source === "vod"
                                                                                            ? "From stream check (provisional)"
                                                                                            : "Room score (provisional)"}
                                                                                    </span>
                                                                                </div>
                                                                            ) : null}
                                                                        </div>
                                                                    ) : isDisplayedFixtureFinal(match) ? (
                                                                        <div className="flex flex-col items-center gap-1">
                                                                            <div className="flex items-center gap-2 text-xl font-black font-heading">
                                                                                <span className={match.result.player1Score > match.result.player2Score ? "text-primary" : "text-muted-foreground"}>{match.result.player1Score}</span>
                                                                                <span className="text-muted-foreground/30">-</span>
                                                                                <span className={match.result.player2Score > match.result.player1Score ? "text-primary" : "text-muted-foreground"}>{match.result.player2Score}</span>
                                                                            </div>
                                                                            {ocrAutoConfirmed && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => showAdminOcrDetails && openOcrDetailsModal(match)}
                                                                                    className={cn(showAdminOcrDetails ? "cursor-pointer" : "cursor-default")}
                                                                                    disabled={!showAdminOcrDetails}
                                                                                >
                                                                                    <Badge variant="outline" className="text-[8px] py-0 h-4 border-emerald-500/30 text-emerald-500">
                                                                                        AUTO
                                                                                    </Badge>
                                                                                </button>
                                                                            )}
                                                                            {isAdminOverridden(match.result) && (
                                                                                <Badge variant="outline" className="text-[8px] py-0 h-4 border-primary/40 text-primary">
                                                                                    OFFICIAL
                                                                                </Badge>
                                                                            )}
                                                                            {match.result?.status === "FORFEIT" && (
                                                                                <Badge
                                                                                    variant="outline"
                                                                                    className={cn(
                                                                                        "text-[8px] py-0 h-4 border-orange-500/30 text-orange-500",
                                                                                        isAdmin && "cursor-pointer hover:bg-orange-500/10 transition-colors",
                                                                                    )}
                                                                                    onClick={isAdmin ? () => setTrackingMatchId(match.id) : undefined}
                                                                                >
                                                                                    FORFEIT
                                                                                </Badge>
                                                                            )}
                                                                        </div>
                                                                    ) : match.result?.status === "PENDING" ? (
                                                                        <div className="flex flex-col items-center gap-1">
                                                                            <div className="flex items-center gap-2 text-base font-bold text-muted-foreground opacity-70">
                                                                                <span>{match.result.player1Score}</span>
                                                                                <span>-</span>
                                                                                <span>{match.result.player2Score}</span>
                                                                            </div>
                                                                            <Badge variant="outline" className="text-[8px] py-0 h-4 border-amber-500/30 text-amber-500">PENDING</Badge>
                                                                        </div>
                                                                    ) : match.result?.status === "DISPUTED" ? (
                                                                        <div className="flex flex-col items-center gap-1">
                                                                            <div className="flex items-center gap-2 text-base font-bold text-muted-foreground opacity-70">
                                                                                <span>{match.result.player1Score}</span>
                                                                                <span>-</span>
                                                                                <span>{match.result.player2Score}</span>
                                                                            </div>
                                                                            <Badge variant="outline" className="text-[8px] py-0 h-4 border-rose-500/30 text-rose-500">DISPUTED</Badge>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="size-8 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-black text-muted-foreground/50">VS</div>
                                                                    )}
                                                                </div>

                                                                <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                                                                    <div className={cn("size-10 rounded-xl flex items-center justify-center text-xs font-black", match.player2Id === user?.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "bg-muted text-muted-foreground")}>
                                                                        {p2Name.substring(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <Link
                                                                        href={`/players/${match.player2Id}`}
                                                                        className="text-xs font-bold text-center w-full truncate hover:text-primary transition-colors"
                                                                        title={p2Name}
                                                                    >
                                                                        {p2Name}
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Actions */}
                                                        {isMyFixture && (() => {
                                                            const msUntilKickOffForRoom = matchDate.getTime() - Date.now();
                                                            const canJoinMatchRoomEarly =
                                                                match.status === "SCHEDULED" &&
                                                                msUntilKickOffForRoom <= MATCH_ROOM_JOIN_WINDOW_MS;
                                                            const showLiveMatchRoomActions =
                                                                ["ROOM_ACTIVE", "IN_PROGRESS", "PENDING_PROOF"].includes(match.status) &&
                                                                (match.matchRoom?.review?.decision === "INFO_REQUESTED" ||
                                                                    (!proofGraceExpired &&
                                                                        !(match.status === "PENDING_PROOF" &&
                                                                            match.matchRoom?.proofs?.some((p: { playerId: string }) => p.playerId === user?.id))));

                                                            const joinRoomExpired = match.matchRoom
                                                                ? (() => {
                                                                      const mr = match.matchRoom;
                                                                      const expired = mr.status === "EXPIRED" || new Date(mr.expiresAt).getTime() < Date.now();
                                                                      if (!expired) return false;
                                                                      if (mr.matchStartedAt && !mr.matchEndedAt) {
                                                                          return new Date(mr.expiresAt).getTime() + 10 * 60 * 1000 < Date.now();
                                                                      }
                                                                      return true;
                                                                  })()
                                                                : false;

                                                            if (!canJoinMatchRoomEarly && !showLiveMatchRoomActions) return null;

                                                            return (
                                                            <div className="border-t border-border/10 bg-muted/30 p-3">
                                                                {canJoinMatchRoomEarly ? (
                                                                    joinRoomExpired ? (
                                                                        <Button size="sm" disabled className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-60">
                                                                            <Clock className="size-3" /> Room Expired
                                                                        </Button>
                                                                    ) : (
                                                                        <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                                                            <Button size="sm" className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500">
                                                                                <Swords className="size-3" /> Join Match Room
                                                                            </Button>
                                                                        </Link>
                                                                    )
                                                                ) : match.matchRoom?.review?.decision === "INFO_REQUESTED" ? (
                                                                    <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                                                        <Button size="sm" className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-rose-600 hover:bg-rose-500">
                                                                            <Upload className="size-3" /> Upload More Proof
                                                                        </Button>
                                                                    </Link>
                                                                ) : match.status === "PENDING_PROOF" ? (
                                                                    <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                                                        <Button size="sm" className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-amber-600 hover:bg-amber-500">
                                                                            <Swords className="size-3" /> Submit Proof
                                                                        </Button>
                                                                    </Link>
                                                                ) : joinRoomExpired ? (
                                                                    <Button size="sm" disabled className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-60">
                                                                        <Clock className="size-3" /> Room Expired
                                                                    </Button>
                                                                ) : (
                                                                    <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                                                        <Button size="sm" className="w-full h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500">
                                                                            <Swords className="size-3" /> Join Match Room
                                                                        </Button>
                                                                    </Link>
                                                                )}
                                                            </div>
                                                            );
                                                        })()}
                                                        {(canSubmitOrConfirm ||
                                                            (isMyFixture && match.status === "SCHEDULED") ||
                                                            (isMyFixture && match.status === "COMPLETED" && match.result?.status === "FORFEIT")) && (
                                                            <div className="border-t border-border/10 bg-muted/30 p-3">
                                                                {isMyFixture && match.status === "COMPLETED" && match.result?.status === "FORFEIT" && (
                                                                    <Link href={`/dashboard/match-room?matchId=${match.id}`} className="block mb-2">
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            className="w-full h-8 text-[10px] font-bold uppercase tracking-wider border-orange-500/30 text-orange-600 hover:bg-orange-500/10"
                                                                        >
                                                                            <Swords className="size-3 mr-1.5" />
                                                                            View outcome
                                                                        </Button>
                                                                    </Link>
                                                                )}
                                                                {isMyFixture && match.status === "SCHEDULED" && (() => {
                                                                    const msUntilKickOff = matchDate.getTime() - Date.now();
                                                                    const canRequestReschedule = msUntilKickOff >= RESCHEDULE_WINDOW_MS;
                                                                    const pendingRequest = (match.rescheduleRequests as any[])?.[0];
                                                                    const requesterId =
                                                                        pendingRequest?.requestedById ?? pendingRequest?.requestedBy?.id;
                                                                    const isOpponent =
                                                                        Boolean(pendingRequest && user?.id && requesterId && requesterId !== user.id);

                                                                    if (pendingRequest) {
                                                                        const requesterLabel =
                                                                            pendingRequest.requestedBy?.profile?.displayName?.trim() ||
                                                                            "Your opponent";
                                                                        const proposedWhen = pendingRequest.proposedScheduledDate
                                                                            ? formatInTimezone(
                                                                                  new Date(pendingRequest.proposedScheduledDate),
                                                                                  userTimezone,
                                                                                  LEAGUE_SCHEDULE_DATETIME_FMT,
                                                                              )
                                                                            : "—";
                                                                        return (
                                                                            <div className="space-y-2">
                                                                                <p className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-wider">
                                                                                    Reschedule requested
                                                                                </p>
                                                                                {isOpponent ? (
                                                                                    <>
                                                                                        <Button
                                                                                            type="button"
                                                                                            size="sm"
                                                                                            variant="outline"
                                                                                            className="w-full h-8 text-[10px] font-bold uppercase tracking-wider border-amber-500/30 text-amber-700 hover:bg-amber-500/10"
                                                                                            onClick={() =>
                                                                                                setRescheduleReviewOpen({
                                                                                                    requestId: pendingRequest.id,
                                                                                                    currentScheduledIso: String(
                                                                                                        match.scheduledDate ?? match.scheduledAt ?? "",
                                                                                                    ),
                                                                                                    proposedScheduledIso: String(
                                                                                                        pendingRequest.proposedScheduledDate ?? "",
                                                                                                    ),
                                                                                                    requesterName: requesterLabel,
                                                                                                })
                                                                                            }
                                                                                        >
                                                                                            <CalendarClock className="mr-2 size-3" />
                                                                                            View request
                                                                                        </Button>
                                                                                    </>
                                                                                ) : (
                                                                                    <p className="text-[10px] text-center text-foreground/90 leading-snug px-1">
                                                                                        You proposed{" "}
                                                                                        <span className="font-semibold text-foreground">{proposedWhen}</span>.
                                                                                        Your opponent must approve or decline.
                                                                                    </p>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    }
                                                                    if (canRequestReschedule) {
                                                                        return (
                                                                            <Button variant="ghost" size="sm" onClick={() => openRescheduleModal(match)} className="w-full h-8 text-[10px] font-bold uppercase tracking-wider hover:bg-muted">
                                                                                <CalendarClock className="mr-2 size-3" /> Reschedule
                                                                            </Button>
                                                                        );
                                                                    }
                                                                    return null;
                                                                })()}

                                                                {canSubmitOrConfirm &&
                                                                    !isResolvedFixtureResult(match.result) &&
                                                                    match.result?.status !== "DISPUTED" && (
                                                                    <div className="flex gap-2">
                                                                        {match.result?.status === "PENDING" && match.result.submittedBy !== user?.id ? (
                                                                            <>
                                                                                <Button size="sm" onClick={() => handleConfirmResultClick(match.result.id)} disabled={isConfirmingResult} className="flex-1 h-8 text-[10px] bg-emerald-600 hover:bg-emerald-500 font-bold uppercase tracking-wider">
                                                                                    Confirm
                                                                                </Button>
                                                                                <Button size="sm" variant="outline" onClick={() => setDisputeResult({ resultId: match.result.id, reportedScore: `${match.result.player1Score} – ${match.result.player2Score}` })} className="flex-1 h-8 text-[10px] border-amber-500/30 text-amber-500 hover:bg-amber-500/10 font-bold uppercase tracking-wider">
                                                                                    Dispute
                                                                                </Button>
                                                                            </>
                                                                        ) : (
                                                                            <Button size="sm" onClick={() => openSubmitModal(match)} variant="default" className="w-full h-8 text-[10px] font-bold uppercase tracking-wider">
                                                                                {match.result?.status === "PENDING" ? "Update Result" : "Submit Result"}
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                {canSubmitOrConfirm && canDisputeAutoConfirmed && match.result && (
                                                                    <Button size="sm" variant="outline" onClick={() => setDisputeResult({ resultId: match.result.id, reportedScore: `${match.result.player1Score} – ${match.result.player2Score}` })} className="w-full h-8 text-[10px] border-amber-500/30 text-amber-500 hover:bg-amber-500/10 font-bold uppercase tracking-wider mt-2">
                                                                        Dispute auto-confirmed result
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </TabsContent>

                                {isAdmin && (
                                    <TabsContent value="admin" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="rounded-[1.5rem] border border-amber-500/20 bg-amber-500/5 p-8">
                                            <div className="flex items-center gap-3 mb-8">
                                                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500">
                                                    <Settings2 className="size-6" />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-bold font-heading uppercase tracking-wide text-grey">League Administration</h2>
                                                    <p className="text-sm text-muted-foreground">Manage status, dates, and fixtures</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</Label>
                                                        <select
                                                            value={editStatus}
                                                            onChange={(e) => setEditStatus(e.target.value)}
                                                            disabled={league?.status === "CANCELLED" || league?.status === "COMPLETED"}
                                                            className="w-full h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                                                        >
                                                            {(Object.keys(LEAGUE_STATUS_LABELS) as LeagueStatus[]).map((s) => (
                                                                <option key={s} value={s}>{LEAGUE_STATUS_LABELS[s]}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Season Start</Label>
                                                            <DatePicker
                                                                date={editSeasonStart}
                                                                setDate={setEditSeasonStart}
                                                                placeholder="Select date"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Season End</Label>
                                                            <DatePicker
                                                                date={editSeasonEnd}
                                                                setDate={setEditSeasonEnd}
                                                                placeholder="Select date"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-4">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Registration Opens</Label>
                                                            <DatePicker
                                                                date={editRegStart}
                                                                setDate={setEditRegStart}
                                                                placeholder="Select date"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Registration Closes</Label>
                                                            <DatePicker
                                                                date={editRegEnd}
                                                                setDate={setEditRegEnd}
                                                                placeholder="Select date"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="pt-6 flex flex-wrap gap-3">
                                                        <Button onClick={handleUpdateLeague} disabled={isUpdatingLeague} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase tracking-wide">
                                                            {isUpdatingLeague ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CheckCircle className="mr-2 size-4" />}
                                                            Save Changes
                                                        </Button>
                                                        <Button onClick={handleGenerateFixtures} disabled={!isRegistrationClosed || isGeneratingFixtures} variant="secondary" className="flex-1 font-bold uppercase tracking-wide">
                                                            {isGeneratingFixtures ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CalendarPlus className="mr-2 size-4" />}
                                                            Generate Fixtures
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="pt-6 border-t border-amber-500/20 flex items-center justify-between">
                                                <p className="text-xs text-amber-500/70 font-medium">
                                                    Danger Zone: Actions here cannot be undone.
                                                </p>
                                                <Button variant="destructive" size="sm" onClick={() => setShowDraftConfirm(true)} disabled={isUpdatingLeague} className="text-xs font-bold uppercase tracking-wider">
                                                    Reset to Draft
                                                </Button>
                                            </div>
                                        </div>
                                    </TabsContent>
                                )}
                            </Tabs>

                            {/* Confirmation Dialogs */}
                            <Dialog open={showDraftConfirm} onOpenChange={setShowDraftConfirm}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-rose-600" />
                                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                                        <div className="relative size-20 mb-6">
                                            <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative size-full bg-white border border-red-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                                                <AlertCircle className="size-10 text-red-500 drop-shadow-md" />
                                            </div>
                                        </div>
                                        <DialogHeader className="mb-6 w-full text-center">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                                Reset league to Draft?
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                                Switching to Draft will reset the league: all fixtures, standings, and registrations will be removed.
                                                <span className="font-bold text-red-500 ml-1">This cannot be undone.</span>
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                                            <Button variant="destructive" onClick={handleConfirmDraftReset} disabled={isUpdatingLeague} className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-red-500/20 m-0">
                                                {isUpdatingLeague ? <Loader2 className="size-4 animate-spin mr-2" /> : null} Yes, Reset
                                            </Button>
                                            <Button variant="ghost" onClick={() => setShowDraftConfirm(false)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={showApproveAllConfirm} onOpenChange={setShowApproveAllConfirm}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                                        <div className="relative size-20 mb-6">
                                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative size-full bg-white border border-emerald-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                                <CheckCircle className="size-10 text-emerald-500 drop-shadow-md" />
                                            </div>
                                        </div>
                                        <DialogHeader className="mb-6 w-full text-center">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                                Approve all pending registrations?
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                                This will approve all <span className="font-bold text-gray-900">{pendingRegistrations.length}</span> pending registration(s).
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                                            <Button onClick={handleApproveAll} disabled={isApprovingAll} className="w-full h-14 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/20 m-0">
                                                {isApprovingAll ? <Loader2 className="size-4 animate-spin mr-2" /> : null} Approve All
                                            </Button>
                                            <Button variant="ghost" onClick={() => setShowApproveAllConfirm(false)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={!!confirmPaymentRegistrationId} onOpenChange={(open) => !open && setConfirmPaymentRegistrationId(null)}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                                        <div className="relative size-20 mb-6">
                                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                                                <CreditCard className="size-10 text-primary drop-shadow-md" />
                                            </div>
                                        </div>
                                        <DialogHeader className="mb-6 w-full text-center">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                                Confirm payment received?
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                                This verifies the payment in Stripe. Only use if the roster status is stuck on "Pending".
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                                            <Button onClick={handleConfirmPayment} disabled={isConfirmingPayment} className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                                                {isConfirmingPayment ? <Loader2 className="size-4 animate-spin mr-2" /> : null} Confirm Payment
                                            </Button>
                                            <Button variant="ghost" onClick={() => setConfirmPaymentRegistrationId(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={showWalletConfirm} onOpenChange={setShowWalletConfirm}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                                        <div className="relative size-20 mb-6">
                                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                                                <Wallet className="size-10 text-primary drop-shadow-md" />
                                            </div>
                                        </div>
                                        <DialogHeader className="mb-6 w-full text-center">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                                Pay with Wallet?
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                                {pricing?.entryFee != null ? <><span className="font-bold text-gray-900">{pricing.entryFee}</span> will be deducted from your wallet.</> : "The entry fee will be deducted from your wallet."}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                                            <Button onClick={async () => { setShowWalletConfirm(false); await handleRegister(true); }} disabled={!canJoin || isRegistering} className="w-full h-14 rounded-xl bg-primary text-white font-bold text-sm uppercase tracking-widest hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 m-0">
                                                {isRegistering ? <Loader2 className="size-4 animate-spin mr-2" /> : null} Confirm Payment
                                            </Button>
                                            <Button variant="ghost" onClick={() => setShowWalletConfirm(false)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={!!submitModalMatch} onOpenChange={(open) => !open && closeSubmitModal()}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                                    <div className="p-8 sm:p-10 relative z-10">
                                        <DialogHeader className="mb-6 space-y-3">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                                                    <Trophy className="size-5 text-primary" />
                                                </div>
                                                Submit Match Result
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                                Enter the final score. Your opponent will be asked to confirm.
                                            </DialogDescription>
                                        </DialogHeader>

                                        {submitModalMatch && (
                                            <div className="space-y-6 py-2">
                                                <div className="grid grid-cols-2 gap-5">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="score-p1" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1 truncate block" title={getPlayerDisplayName(submitModalMatch.player1)}>{getPlayerDisplayName(submitModalMatch.player1)}</Label>
                                                        <Input
                                                            id="score-p1"
                                                            type="number"
                                                            min={0}
                                                            value={submitScoreP1}
                                                            onChange={(e) => setSubmitScoreP1(parseInt(e.target.value, 10) || 0)}
                                                            className="h-14 text-2xl text-center font-black font-heading rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="score-p2" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1 truncate block" title={getPlayerDisplayName(submitModalMatch.player2)}>{getPlayerDisplayName(submitModalMatch.player2)}</Label>
                                                        <Input
                                                            id="score-p2"
                                                            type="number"
                                                            min={0}
                                                            value={submitScoreP2}
                                                            onChange={(e) => setSubmitScoreP2(parseInt(e.target.value, 10) || 0)}
                                                            className="h-14 text-2xl text-center font-black font-heading rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="screenshot" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Screenshot (optional)</Label>
                                                    <Input
                                                        id="screenshot"
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => setSubmitScreenshot(e.target.files?.[0] ?? null)}
                                                        className="h-12 file:h-full file:-ml-3 file:px-4 file:border-0 file:bg-gray-50 file:text-gray-700 file:font-semibold rounded-xl border-gray-200 focus:border-primary focus:ring-primary/20 transition-all text-sm font-medium"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <DialogFooter className="pt-6 mt-2 border-t border-gray-100 flex flex-row justify-end space-x-3">
                                            <Button variant="ghost" onClick={closeSubmitModal} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-200">
                                                Cancel
                                            </Button>
                                            <Button onClick={handleSubmitResult} disabled={isSubmittingResult} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all bg-primary hover:bg-primary/90 text-white">
                                                {isSubmittingResult ? <Loader2 className="size-4 animate-spin mr-2" /> : <Send className="size-4 mr-2" />}
                                                Submit
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={!!rescheduleModalMatch} onOpenChange={(open) => !open && closeRescheduleModal()}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-visible font-display outline-none">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />

                                    <div className="p-8 sm:p-10 relative z-10">
                                        <DialogHeader className="mb-6 space-y-3">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                                    <CalendarClock className="size-5 text-amber-500" />
                                                </div>
                                                Request Reschedule
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                                Propose a new date and time. Your opponent must approve for the match to be rescheduled.
                                            </DialogDescription>
                                        </DialogHeader>

                                        {rescheduleModalMatch && (
                                            <div className="space-y-6 py-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="reschedule-datetime" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Proposed date & time</Label>
                                                    <DatePicker
                                                        triggerId="reschedule-datetime"
                                                        date={rescheduleProposedAt}
                                                        setDate={setRescheduleProposedAt}
                                                        showTime
                                                        disablePastCalendarDays
                                                        placeholder="Select date and time"
                                                        className="h-14 rounded-xl border-gray-200 shadow-none hover:border-amber-500/40 focus-within:border-amber-500 focus-within:ring-amber-500/20 [&_button]:h-14 [&_button]:text-base [&_button]:font-semibold"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <DialogFooter className="pt-6 mt-2 flex flex-row justify-end space-x-3 border-t border-gray-100">
                                            <Button variant="ghost" onClick={closeRescheduleModal} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-200">
                                                Cancel
                                            </Button>
                                            <Button onClick={handleCreateRescheduleRequest} disabled={isCreatingReschedule || !rescheduleProposedAt} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all bg-amber-500 hover:bg-amber-600 text-white">
                                                {isCreatingReschedule ? <Loader2 className="size-4 animate-spin mr-2" /> : <CalendarClock className="size-4 mr-2" />}
                                                Send request
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={!!rescheduleReviewOpen} onOpenChange={(open) => !open && setRescheduleReviewOpen(null)}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />
                                    <div className="p-8 sm:p-10 relative z-10">
                                        <DialogHeader className="mb-6 space-y-3">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                                    <CalendarClock className="size-5 text-amber-500" />
                                                </div>
                                                Reschedule request
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                                {rescheduleReviewOpen ? (
                                                    <>
                                                        <span className="font-semibold text-gray-800">{rescheduleReviewOpen.requesterName}</span>{" "}
                                                        proposed a new kickoff time. Compare the times below, then approve or decline.
                                                    </>
                                                ) : null}
                                            </DialogDescription>
                                        </DialogHeader>
                                        {rescheduleReviewOpen ? (
                                            <div className="space-y-4 py-1">
                                                {(() => {
                                                    const formatKickoff = (iso: string) => {
                                                        if (!iso) return "—";
                                                        const d = new Date(iso);
                                                        return Number.isNaN(d.getTime())
                                                            ? "—"
                                                            : formatInTimezone(d, userTimezone, LEAGUE_SCHEDULE_DATETIME_FMT);
                                                    };
                                                    const currentLabel = formatKickoff(rescheduleReviewOpen.currentScheduledIso);
                                                    const proposedLabel = formatKickoff(rescheduleReviewOpen.proposedScheduledIso);
                                                    return (
                                                        <div className="rounded-2xl border border-gray-200 bg-gray-50/80 divide-y divide-gray-200/80 overflow-hidden">
                                                            <div className="px-4 py-3">
                                                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                                                                    Current kickoff
                                                                </p>
                                                                <p className="text-sm font-semibold text-gray-900">{currentLabel}</p>
                                                            </div>
                                                            <div className="px-4 py-3 bg-amber-500/5">
                                                                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-800/80 mb-1">
                                                                    Proposed kickoff
                                                                </p>
                                                                <p className="text-sm font-semibold text-gray-900">{proposedLabel}</p>
                                                            </div>
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        ) : null}
                                        <DialogFooter className="pt-6 mt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-100">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="h-12 rounded-xl font-bold uppercase tracking-widest border-gray-300 text-gray-700 hover:bg-gray-100"
                                                disabled={isRespondingReschedule || !rescheduleReviewOpen}
                                                onClick={() =>
                                                    rescheduleReviewOpen &&
                                                    handleRespondToReschedule(rescheduleReviewOpen.requestId, "REJECT")
                                                }
                                            >
                                                {isRespondingReschedule ? (
                                                    <Loader2 className="size-4 animate-spin mr-2" />
                                                ) : (
                                                    <XCircle className="size-4 mr-2" />
                                                )}
                                                Decline
                                            </Button>
                                            <Button
                                                type="button"
                                                className="h-12 rounded-xl font-bold uppercase tracking-widest bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                                disabled={isRespondingReschedule || !rescheduleReviewOpen}
                                                onClick={() =>
                                                    rescheduleReviewOpen &&
                                                    handleRespondToReschedule(rescheduleReviewOpen.requestId, "APPROVE")
                                                }
                                            >
                                                {isRespondingReschedule ? (
                                                    <Loader2 className="size-4 animate-spin mr-2" />
                                                ) : (
                                                    <Check className="size-4 mr-2" />
                                                )}
                                                Approve
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={confirmResultId !== null} onOpenChange={(open) => !open && setConfirmResultId(null)}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="p-8 sm:p-10 relative z-10 text-center flex flex-col items-center">
                                        <div className="relative size-20 mb-6">
                                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative size-full bg-white border border-emerald-500/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                                <Check className="size-10 text-emerald-500 drop-shadow-md" />
                                            </div>
                                        </div>
                                        <DialogHeader className="mb-6 w-full text-center">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full text-center mb-4">
                                                Confirm result?
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base text-center leading-relaxed">
                                                Confirming will lock the result and update standings. This action cannot be undone.
                                                <br /><br />
                                                If the reported score is wrong, close this and use <span className="font-bold text-gray-900">"Dispute result"</span> instead so an admin can review.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-6 mt-2 border-t border-gray-100">
                                            <Button onClick={handleConfirmResultConfirm} disabled={isConfirmingResult} className="w-full h-14 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/20 m-0">
                                                {isConfirmingResult ? <Loader2 className="size-4 animate-spin mr-2" /> : <Check className="size-4 mr-2" />} Confirm result
                                            </Button>
                                            <Button variant="ghost" onClick={() => setConfirmResultId(null)} className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-3 sm:mt-3 border hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={disputeResult !== null} onOpenChange={(open) => !open && (setDisputeResult(null), setDisputeReason(""), setDisputeEvidence(null))}>
                                <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />

                                    <div className="p-8 sm:p-10 relative z-10">
                                        <DialogHeader className="mb-6 space-y-3">
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                                    <AlertCircle className="size-5 text-amber-500" />
                                                </div>
                                                Dispute Result
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium leading-relaxed">
                                                The reported score was <span className="font-bold text-gray-900">{disputeResult?.reportedScore}</span>. Explain why you are disputing. An admin will review your dispute.
                                            </DialogDescription>
                                        </DialogHeader>

                                        {disputeResult && (
                                            <div className="space-y-6 py-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="dispute-reason" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Reason (required)</Label>
                                                    <textarea
                                                        id="dispute-reason"
                                                        className="flex min-h-[120px] w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all resize-none shadow-sm outline-none"
                                                        placeholder="Describe why the reported score is incorrect..."
                                                        value={disputeReason}
                                                        onChange={(e) => setDisputeReason(e.target.value)}
                                                        maxLength={1000}
                                                    />
                                                    <div className="flex justify-end">
                                                        <p className={`text-xs font-bold ${disputeReason.length < 10 ? "text-red-500" : "text-gray-400"}`}>
                                                            {disputeReason.length}/1000 {disputeReason.length < 10 ? "(min 10)" : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="dispute-evidence" className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Evidence (optional)</Label>
                                                    <Input
                                                        id="dispute-evidence"
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => setDisputeEvidence(e.target.files?.[0] ?? null)}
                                                        className="h-12 file:h-full file:-ml-3 file:px-4 file:border-0 file:bg-gray-50 file:text-gray-700 file:font-semibold rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500/20 transition-all text-sm font-medium"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <DialogFooter className="pt-6 mt-2 border-t border-gray-100 flex flex-row justify-end space-x-3">
                                            <Button variant="ghost" onClick={() => { setDisputeResult(null); setDisputeReason(""); setDisputeEvidence(null); }} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-200 hover:bg-gray-50">
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={handleDisputeSubmit}
                                                disabled={isFilingDispute || !disputeReason.trim() || disputeReason.trim().length < 10}
                                                className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all bg-amber-500 hover:bg-amber-600 text-white"
                                            >
                                                {isFilingDispute ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                                Submit dispute
                                            </Button>
                                        </DialogFooter>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={ocrDetailsMatch !== null} onOpenChange={(open) => !open && setOcrDetailsMatch(null)}>
                                <DialogContent className="sm:max-w-lg">
                                    <DialogHeader>
                                        <DialogTitle>OCR Match Result Details</DialogTitle>
                                        <DialogDescription>
                                            Review the OCR metadata captured for this match result.
                                        </DialogDescription>
                                    </DialogHeader>
                                    {ocrDetailsMatch && (
                                        <div className="grid gap-4 py-2">
                                            <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div>
                                                        <p className="text-sm font-bold">
                                                            {getPlayerDisplayName(ocrDetailsMatch.player1)} vs {getPlayerDisplayName(ocrDetailsMatch.player2)}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Result status: {ocrDetailsMatch.result?.status ?? "—"}
                                                        </p>
                                                    </div>
                                                    {getResultScreenshotUrl(ocrDetailsMatch.result) && (
                                                        <a
                                                            href={getResultScreenshotUrl(ocrDetailsMatch.result) ?? "#"}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold hover:bg-muted transition-colors"
                                                        >
                                                            <ImageIcon className="size-3.5" />
                                                            Open screenshot
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Reported Score</p>
                                                    <p className="mt-2 text-lg font-black">
                                                        {typeof ocrDetailsMatch.result?.player1Score === "number" && typeof ocrDetailsMatch.result?.player2Score === "number"
                                                            ? `${ocrDetailsMatch.result.player1Score} - ${ocrDetailsMatch.result.player2Score}`
                                                            : "—"}
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">OCR Score</p>
                                                    <p className="mt-2 text-lg font-black">
                                                        {ocrDetailsMatch.result?.ocrDetectedScore ?? "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Submitted By</p>
                                                    <p className="mt-2 text-sm font-semibold">
                                                        {getResultActorName(ocrDetailsMatch, ocrDetailsMatch.result?.submittedBy)}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {ocrDetailsMatch.result?.submittedAt
                                                            ? formatInTimezone(new Date(ocrDetailsMatch.result.submittedAt), userTimezone, {
                                                                month: "short",
                                                                day: "numeric",
                                                                year: "numeric",
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                            })
                                                            : "—"}
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Confirmed By</p>
                                                    <p className="mt-2 text-sm font-semibold">
                                                        {getResultActorName(ocrDetailsMatch, ocrDetailsMatch.result?.confirmedBy)}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {ocrDetailsMatch.result?.confirmedAt
                                                            ? formatInTimezone(new Date(ocrDetailsMatch.result.confirmedAt), userTimezone, {
                                                                month: "short",
                                                                day: "numeric",
                                                                year: "numeric",
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                            })
                                                            : "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">OCR Player 1</p>
                                                    <p className="mt-2 break-all font-mono text-sm">
                                                        {ocrDetailsMatch.result?.ocrDetectedPlayer1 ?? "—"}
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-border/50 bg-card p-4">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">OCR Player 2</p>
                                                    <p className="mt-2 break-all font-mono text-sm">
                                                        {ocrDetailsMatch.result?.ocrDetectedPlayer2 ?? "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className={cn(
                                                "rounded-xl border p-4",
                                                ocrDetailsMatch.result?.ocrFailureReason
                                                    ? "border-destructive/30 bg-destructive/10"
                                                    : "border-emerald-500/30 bg-emerald-500/10"
                                            )}>
                                                <p className={cn(
                                                    "text-[11px] font-bold uppercase tracking-wider",
                                                    ocrDetailsMatch.result?.ocrFailureReason ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"
                                                )}>
                                                    {ocrDetailsMatch.result?.ocrFailureReason ? "OCR Failure Reason" : "OCR Outcome"}
                                                </p>
                                                <p className="mt-2 text-sm text-foreground">
                                                    {ocrDetailsMatch.result?.ocrFailureReason ?? "OCR metadata is available and no failure was recorded."}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => setOcrDetailsMatch(null)}>
                                            Close
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            <Dialog
                                open={!!stripeClientSecret}
                                onOpenChange={(open) => {
                                    if (!open) {
                                        void closePaymentModal(true);
                                    }
                                }}
                            >
                                <DialogContent className="max-w-md bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden font-display outline-none flex flex-col max-h-[90vh]">
                                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-primary/80" />
                                    <div className="p-8 sm:p-10 relative z-10 flex flex-col h-full min-h-0">
                                        <DialogHeader className="mb-6 shrink-0 text-center flex flex-col items-center">
                                            <div className="relative size-16 mb-4">
                                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                                                <div className="relative size-full bg-white border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                                                    <CreditCard className="size-8 text-primary drop-shadow-md" />
                                                </div>
                                            </div>
                                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-gray-900 w-full">
                                                Pay entry fee
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-500 font-medium text-base mt-2">
                                                Complete payment to register for this league.
                                            </DialogDescription>
                                        </DialogHeader>
                                        {stripeClientSecret && stripePromise && (
                                            <div className="flex-1 overflow-y-auto px-1 pb-4 flex flex-col space-y-4 pt-2">
                                                <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret.clientSecret }}>
                                                    <LeaguePaymentForm
                                                        leagueId={leagueId}
                                                        amountCents={stripeClientSecret.amountCents}
                                                        returnPath={league ? getLeaguePath(leagueId, league) : undefined}
                                                        onSuccess={() => {
                                                            setStripeClientSecret(null);
                                                            refetch();
                                                            toast.success("Payment successful");
                                                        }}
                                                        onCancel={() => {
                                                            void closePaymentModal(true);
                                                        }}
                                                    />
                                                </Elements>
                                            </div>
                                        )}
                                        <div className="shrink-0 pt-4 mt-auto border-t border-gray-100 flex justify-end">
                                            <Button variant="ghost" onClick={() => { void closePaymentModal(true); }} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-200 hover:bg-gray-50">
                                                Close
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <AdminMatchTrackingDialog
                            open={!!trackingMatchId}
                            onOpenChange={(open) => { if (!open) setTrackingMatchId(null); }}
                            isLoading={isMatchTrackingLoading}
                            data={matchTracking}
                            timezone={userTimezone}
                        />
                    </main>
                </div>
            </div>
        </RouteGuard>
    );
};

export default LeagueDetails;
