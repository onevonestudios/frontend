"use client";

import Link from "next/link";
import {
    CalendarClock,
    Check,
    Clock,
    Flag,
    ImageIcon,
    Info,
    Loader2,
    MessageCircle,
    MoreVertical,
    Swords,
    Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MatchChatDialog } from "@/components/match-room/MatchChatDialog";
import { MATCH_ROOM_JOIN_WINDOW_MS } from "@/lib/constants/match-room";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { isFixtureAutoBadge } from "@/lib/utils/match-result-auto";
import {
    LEAGUE_SCHEDULE_DATETIME_FMT,
    RESCHEDULE_WINDOW_MS,
    canDisputeAutoConfirmedResult,
    getPlayerDisplayName,
    getResultScreenshotUrl,
    hasOcrDetails,
    isAdminOverridden,
    isDisplayedFixtureFinal,
    isResolvedFixtureResult,
} from "@/lib/utils/league-fixture";

export interface LeagueFixtureCardProps {
    match: any;
    currentUserId?: string;
    isAdmin: boolean;
    leagueStatus?: string;
    userTimezone: string;
    isHighlighted: boolean;
    isConfirmingResult: boolean;
    /**
     * Server-reported count of messages from other senders the current viewer
     * has not yet read in this match. Drives the small badge on the Chat chip.
     * Sourced from the league page's single poll of `/matches/me/chat-unread-counts`.
     */
    unreadChatCount?: number;
    cardRef?: (el: HTMLDivElement | null) => void;
    onOpenTracking: (matchId: string) => void;
    onOpenOcrDetails: (match: any) => void;
    onOpenReschedule: (match: any) => void;
    onOpenRescheduleReview: (payload: {
        requestId: string;
        currentScheduledIso: string;
        proposedScheduledIso: string;
        requesterName: string;
    }) => void;
    onConfirmResult: (resultId: string) => void;
    onDispute: (payload: { resultId: string; reportedScore: string }) => void;
    onOpenSubmit: (match: any) => void;
}

type RescheduleRequest = {
    id: string;
    requestedById?: string;
    proposedScheduledDate?: string | null;
    requestedBy?: { id?: string; profile?: { displayName?: string | null } | null } | null;
};

type FooterPrimaryAction =
    | { kind: "none" }
    | { kind: "join-room" }
    | { kind: "room-expired" }
    | { kind: "upload-more-proof" }
    | { kind: "submit-proof" }
    | { kind: "view-outcome" }
    | { kind: "confirm-or-dispute"; resultId: string; reportedScore: string }
    | { kind: "submit-or-update-result"; isUpdate: boolean }
    | { kind: "dispute-auto"; resultId: string; reportedScore: string };

interface PrimaryActionContext {
    /** A live match-room action exists (join, submit/upload proof, etc.). */
    matchRoomAction: FooterPrimaryAction;
    /** A result action exists (forfeit view, submit/update, confirm+dispute). */
    resultAction: FooterPrimaryAction;
    /** Extra dispute-auto-confirmed action that renders below the primary CTA. */
    disputeAuto: FooterPrimaryAction;
}

/**
 * League fixture card used on the matches tab.
 *
 * Layout:
 *   Header  : date/time + status badge + admin/screenshot/OCR icons
 *   Body    : P1  -  score / VS / processing / pending / disputed  -  P2
 *   Footer  : single action row combining Chat + Reschedule + primary CTA
 *             (Join Room / Submit Proof / Confirm-Dispute / Submit Result / etc.)
 *
 * The card preserves every gating rule from the previous inline implementation
 * (proof grace expiry, room expiry, reschedule window, auto-confirm dispute
 * window, etc.) but consolidates two stacked footers into one consistent row.
 */
export function LeagueFixtureCard({
    match,
    currentUserId,
    isAdmin,
    leagueStatus,
    userTimezone,
    isHighlighted,
    isConfirmingResult,
    unreadChatCount = 0,
    cardRef,
    onOpenTracking,
    onOpenOcrDetails,
    onOpenReschedule,
    onOpenRescheduleReview,
    onConfirmResult,
    onDispute,
    onOpenSubmit,
}: LeagueFixtureCardProps) {
    const isMyFixture = Boolean(
        currentUserId && (match.player1Id === currentUserId || match.player2Id === currentUserId),
    );
    const matchDate = new Date(match.scheduledDate ?? match.scheduledAt);
    const matchDateValid = !Number.isNaN(matchDate.getTime());
    const msUntilKickOff = matchDateValid ? matchDate.getTime() - Date.now() : 0;

    const proofGraceExpired = Boolean(
        match.status === "PENDING_PROOF" &&
            match.matchRoom?.proofDeadline &&
            new Date(match.matchRoom.proofDeadline).getTime() + 20 * 60 * 1000 < Date.now(),
    );
    const canSubmitOrConfirm = Boolean(
        isMyFixture &&
            leagueStatus === "IN_PROGRESS" &&
            (match.status === "COMPLETED" || proofGraceExpired),
    );

    const p1Name = getPlayerDisplayName(match.player1);
    const p2Name = getPlayerDisplayName(match.player2);
    const opponent = currentUserId
        ? match.player1Id === currentUserId
            ? match.player2
            : match.player2Id === currentUserId
                ? match.player1
                : null
        : null;
    const opponentName = opponent ? getPlayerDisplayName(opponent) : undefined;

    const resultScreenshotUrl = getResultScreenshotUrl(match.result);
    const ocrAutoConfirmed = isFixtureAutoBadge(match.result) && !match.pipelineProcessing;
    const canDisputeAutoConfirmed =
        canDisputeAutoConfirmedResult(match.result, currentUserId) && !match.pipelineProcessing;
    const showAdminOcrDetails = isAdmin && hasOcrDetails(match.result);

    const pendingReschedule: RescheduleRequest | undefined =
        (match.rescheduleRequests as RescheduleRequest[] | undefined)?.[0];
    const rescheduleRequesterId =
        pendingReschedule?.requestedById ?? pendingReschedule?.requestedBy?.id;
    const isRescheduleOpponent = Boolean(
        pendingReschedule && currentUserId && rescheduleRequesterId && rescheduleRequesterId !== currentUserId,
    );
    const canRequestReschedule =
        isMyFixture && match.status === "SCHEDULED" && matchDateValid && msUntilKickOff >= RESCHEDULE_WINDOW_MS;

    const matchRoomAction = resolveMatchRoomAction({
        match,
        currentUserId,
        isMyFixture,
        matchDateValid,
        msUntilKickOff,
        proofGraceExpired,
    });
    const resultAction = resolveResultAction({
        match,
        currentUserId,
        isMyFixture,
        canSubmitOrConfirm,
    });
    const disputeAutoAction: FooterPrimaryAction =
        canSubmitOrConfirm && canDisputeAutoConfirmed && match.result
            ? {
                  kind: "dispute-auto",
                  resultId: match.result.id,
                  reportedScore: `${match.result.player1Score} – ${match.result.player2Score}`,
              }
            : { kind: "none" };

    const showChat = Boolean(
        isMyFixture &&
            currentUserId &&
            opponent?.id &&
            ["SCHEDULED", "ROOM_ACTIVE", "IN_PROGRESS", "PENDING_PROOF"].includes(match.status),
    );
    const showRescheduleControl = isMyFixture && match.status === "SCHEDULED" && (pendingReschedule || canRequestReschedule);
    const showFooter =
        showChat ||
        showRescheduleControl ||
        matchRoomAction.kind !== "none" ||
        resultAction.kind !== "none" ||
        disputeAutoAction.kind !== "none";

    return (
        <div
            key={match.id}
            id={`match-${match.id}`}
            ref={cardRef}
            className={cn(
                "group relative flex flex-col rounded-2xl border bg-card/40 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card/60 hover:-translate-y-1 overflow-hidden",
                isMyFixture ? "border-primary/30 ring-1 ring-primary/10" : "border-border/50",
                isHighlighted && "ring-2 ring-amber-500 border-amber-500/60 animate-pulse",
            )}
        >
            <CardHeader
                matchDate={matchDate}
                matchDateValid={matchDateValid}
                userTimezone={userTimezone}
                match={match}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
                proofGraceExpired={proofGraceExpired}
                resultScreenshotUrl={resultScreenshotUrl}
                showAdminOcrDetails={showAdminOcrDetails}
                onOpenTracking={onOpenTracking}
                onOpenOcrDetails={onOpenOcrDetails}
            />

            <CardBody
                match={match}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
                p1Name={p1Name}
                p2Name={p2Name}
                ocrAutoConfirmed={ocrAutoConfirmed}
                showAdminOcrDetails={showAdminOcrDetails}
                onOpenOcrDetails={onOpenOcrDetails}
                onOpenTracking={onOpenTracking}
            />

            {showFooter && (
                <CardFooter
                    match={match}
                    currentUserId={currentUserId}
                    userTimezone={userTimezone}
                    opponentName={opponentName}
                    showChat={showChat}
                    unreadChatCount={unreadChatCount}
                    showRescheduleControl={Boolean(showRescheduleControl)}
                    canRequestReschedule={canRequestReschedule}
                    pendingReschedule={pendingReschedule}
                    isRescheduleOpponent={isRescheduleOpponent}
                    matchRoomAction={matchRoomAction}
                    resultAction={resultAction}
                    disputeAutoAction={disputeAutoAction}
                    isConfirmingResult={isConfirmingResult}
                    onOpenReschedule={onOpenReschedule}
                    onOpenRescheduleReview={onOpenRescheduleReview}
                    onConfirmResult={onConfirmResult}
                    onDispute={onDispute}
                    onOpenSubmit={onOpenSubmit}
                />
            )}
        </div>
    );
}

interface CardHeaderProps {
    matchDate: Date;
    matchDateValid: boolean;
    userTimezone: string;
    match: any;
    currentUserId?: string;
    isAdmin: boolean;
    proofGraceExpired: boolean;
    resultScreenshotUrl: string | null;
    showAdminOcrDetails: boolean;
    onOpenTracking: (matchId: string) => void;
    onOpenOcrDetails: (match: any) => void;
}

function CardHeader({
    matchDate,
    matchDateValid,
    userTimezone,
    match,
    currentUserId,
    isAdmin,
    proofGraceExpired,
    resultScreenshotUrl,
    showAdminOcrDetails,
    onOpenTracking,
    onOpenOcrDetails,
}: CardHeaderProps) {
    return (
        <div className="flex items-center justify-between border-b border-border/10 bg-muted/30 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground tabular-nums">
                {matchDateValid
                    ? formatInTimezone(matchDate, userTimezone, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                      })
                    : "—"}
            </span>
            <div className="flex items-center gap-2">
                <StatusBadge
                    status={match.status}
                    pipelineProcessing={Boolean(match.pipelineProcessing)}
                    matchRoom={match.matchRoom}
                    currentUserId={currentUserId}
                    proofGraceExpired={proofGraceExpired}
                />
                {resultScreenshotUrl && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <a
                                href={resultScreenshotUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-white transition-colors"
                            >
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
                                onClick={() => onOpenTracking(match.id)}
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
                            <DropdownMenuItem onClick={() => onOpenOcrDetails(match)}>
                                View OCR details
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </div>
    );
}

interface StatusBadgeProps {
    status: string;
    pipelineProcessing: boolean;
    matchRoom: any;
    currentUserId?: string;
    proofGraceExpired: boolean;
}

function StatusBadge({
    status,
    pipelineProcessing,
    matchRoom,
    currentUserId,
    proofGraceExpired,
}: StatusBadgeProps) {
    if (status === "IN_PROGRESS" || status === "ROOM_ACTIVE") {
        return (
            <Badge
                variant="default"
                className="bg-emerald-600/80 text-emerald-300 hover:bg-emerald-600/90 border-none text-[9px] px-1.5 animate-pulse"
            >
                LIVE
            </Badge>
        );
    }

    if (pipelineProcessing) {
        return (
            <Badge
                variant="default"
                className="bg-sky-600/85 text-sky-100 hover:bg-sky-600/90 border-none text-[9px] px-1.5 animate-pulse"
            >
                PROCESSING
            </Badge>
        );
    }

    if (status === "PENDING_PROOF" && matchRoom?.review?.decision === "INFO_REQUESTED") {
        return (
            <Badge
                variant="default"
                className="bg-rose-600/80 text-rose-200 hover:bg-rose-600/90 border-none text-[9px] px-1.5"
            >
                MORE INFO NEEDED
            </Badge>
        );
    }

    if (
        status === "PENDING_PROOF" &&
        matchRoom?.proofs?.some((p: { playerId: string }) => p.playerId === currentUserId)
    ) {
        return (
            <Badge
                variant="secondary"
                className="bg-slate-600/80 text-slate-300 hover:bg-slate-600/90 border-none text-[9px] px-1.5"
            >
                FINISHED
            </Badge>
        );
    }

    if (status === "PENDING_PROOF" && !proofGraceExpired) {
        return (
            <Badge
                variant="default"
                className="bg-amber-600/80 text-amber-200 hover:bg-amber-600/90 border-none text-[9px] px-1.5"
            >
                PROOF NEEDED
            </Badge>
        );
    }

    if (status === "COMPLETED" || proofGraceExpired) {
        return (
            <Badge
                variant="secondary"
                className="bg-slate-600/80 text-slate-300 hover:bg-slate-600/90 border-none text-[9px] px-1.5"
            >
                FINISHED
            </Badge>
        );
    }

    return (
        <Badge
            variant="secondary"
            className="bg-muted text-muted-foreground hover:bg-muted border-none text-[9px] px-1.5"
        >
            {status}
        </Badge>
    );
}

interface CardBodyProps {
    match: any;
    currentUserId?: string;
    isAdmin: boolean;
    p1Name: string;
    p2Name: string;
    ocrAutoConfirmed: boolean;
    showAdminOcrDetails: boolean;
    onOpenOcrDetails: (match: any) => void;
    onOpenTracking: (matchId: string) => void;
}

function CardBody({
    match,
    currentUserId,
    isAdmin,
    p1Name,
    p2Name,
    ocrAutoConfirmed,
    showAdminOcrDetails,
    onOpenOcrDetails,
    onOpenTracking,
}: CardBodyProps) {
    return (
        <div className="flex flex-1 flex-col justify-center p-5">
            <div className="flex items-center justify-between gap-4">
                <PlayerSlot
                    name={p1Name}
                    playerId={match.player1Id}
                    isYou={match.player1Id === currentUserId}
                />

                <div className="flex flex-col items-center">
                    <ScoreCell
                        match={match}
                        isAdmin={isAdmin}
                        ocrAutoConfirmed={ocrAutoConfirmed}
                        showAdminOcrDetails={showAdminOcrDetails}
                        onOpenOcrDetails={onOpenOcrDetails}
                        onOpenTracking={onOpenTracking}
                    />
                </div>

                <PlayerSlot
                    name={p2Name}
                    playerId={match.player2Id}
                    isYou={match.player2Id === currentUserId}
                />
            </div>
        </div>
    );
}

interface PlayerSlotProps {
    name: string;
    playerId: string;
    isYou: boolean;
}

function PlayerSlot({ name, playerId, isYou }: PlayerSlotProps) {
    return (
        <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
            <div
                className={cn(
                    "size-10 rounded-xl flex items-center justify-center text-xs font-black",
                    isYou
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                        : "bg-muted text-muted-foreground",
                )}
            >
                {name.substring(0, 2).toUpperCase()}
            </div>
            <Link
                href={`/players/${playerId}`}
                className="text-xs font-bold text-center w-full truncate hover:text-primary transition-colors"
                title={name}
            >
                {name}
            </Link>
        </div>
    );
}

interface ScoreCellProps {
    match: any;
    isAdmin: boolean;
    ocrAutoConfirmed: boolean;
    showAdminOcrDetails: boolean;
    onOpenOcrDetails: (match: any) => void;
    onOpenTracking: (matchId: string) => void;
}

function ScoreCell({
    match,
    isAdmin,
    ocrAutoConfirmed,
    showAdminOcrDetails,
    onOpenOcrDetails,
    onOpenTracking,
}: ScoreCellProps) {
    if (match.pipelineProcessing) {
        return (
            <div className="flex flex-col items-center gap-1.5 py-0.5">
                <Loader2 className="size-5 animate-spin text-sky-500" />
                <Badge
                    variant="outline"
                    className="text-[8px] py-0 h-4 border-sky-500/40 text-sky-500 font-black uppercase tracking-wider"
                >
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
        );
    }

    if (isDisplayedFixtureFinal(match)) {
        const p1Win = match.result.player1Score > match.result.player2Score;
        const p2Win = match.result.player2Score > match.result.player1Score;
        return (
            <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-xl font-black font-heading tabular-nums">
                    <span className={p1Win ? "text-primary" : "text-muted-foreground"}>
                        {match.result.player1Score}
                    </span>
                    <span className="text-muted-foreground/30">-</span>
                    <span className={p2Win ? "text-primary" : "text-muted-foreground"}>
                        {match.result.player2Score}
                    </span>
                </div>
                {ocrAutoConfirmed && (
                    <button
                        type="button"
                        onClick={() => showAdminOcrDetails && onOpenOcrDetails(match)}
                        className={cn(showAdminOcrDetails ? "cursor-pointer" : "cursor-default")}
                        disabled={!showAdminOcrDetails}
                    >
                        <Badge
                            variant="outline"
                            className="text-[8px] py-0 h-4 border-emerald-500/30 text-emerald-500"
                        >
                            AUTO
                        </Badge>
                    </button>
                )}
                {isAdminOverridden(match.result) && (
                    <Badge
                        variant="outline"
                        className="text-[8px] py-0 h-4 border-primary/40 text-primary"
                    >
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
                        onClick={isAdmin ? () => onOpenTracking(match.id) : undefined}
                    >
                        FORFEIT
                    </Badge>
                )}
            </div>
        );
    }

    if (match.result?.status === "PENDING") {
        return (
            <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-base font-bold text-muted-foreground opacity-70 tabular-nums">
                    <span>{match.result.player1Score}</span>
                    <span>-</span>
                    <span>{match.result.player2Score}</span>
                </div>
                <Badge variant="outline" className="text-[8px] py-0 h-4 border-amber-500/30 text-amber-500">
                    PENDING
                </Badge>
            </div>
        );
    }

    if (match.result?.status === "DISPUTED") {
        return (
            <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-base font-bold text-muted-foreground opacity-70 tabular-nums">
                    <span>{match.result.player1Score}</span>
                    <span>-</span>
                    <span>{match.result.player2Score}</span>
                </div>
                <Badge variant="outline" className="text-[8px] py-0 h-4 border-rose-500/30 text-rose-500">
                    DISPUTED
                </Badge>
            </div>
        );
    }

    return (
        <div className="size-8 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-black text-muted-foreground/50">
            VS
        </div>
    );
}

interface ResolveMatchRoomActionArgs {
    match: any;
    currentUserId?: string;
    isMyFixture: boolean;
    matchDateValid: boolean;
    msUntilKickOff: number;
    proofGraceExpired: boolean;
}

function resolveMatchRoomAction({
    match,
    currentUserId,
    isMyFixture,
    matchDateValid,
    msUntilKickOff,
    proofGraceExpired,
}: ResolveMatchRoomActionArgs): FooterPrimaryAction {
    if (!isMyFixture) return { kind: "none" };

    const canJoinMatchRoomEarly =
        match.status === "SCHEDULED" && matchDateValid && msUntilKickOff <= MATCH_ROOM_JOIN_WINDOW_MS;
    const showLiveMatchRoomActions =
        ["ROOM_ACTIVE", "IN_PROGRESS", "PENDING_PROOF"].includes(match.status) &&
        (match.matchRoom?.review?.decision === "INFO_REQUESTED" ||
            (!proofGraceExpired &&
                !(
                    match.status === "PENDING_PROOF" &&
                    match.matchRoom?.proofs?.some(
                        (p: { playerId: string }) => p.playerId === currentUserId,
                    )
                )));

    if (!canJoinMatchRoomEarly && !showLiveMatchRoomActions) return { kind: "none" };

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

    if (canJoinMatchRoomEarly) {
        return joinRoomExpired ? { kind: "room-expired" } : { kind: "join-room" };
    }

    if (match.matchRoom?.review?.decision === "INFO_REQUESTED") {
        return { kind: "upload-more-proof" };
    }

    if (match.status === "PENDING_PROOF") {
        return { kind: "submit-proof" };
    }

    if (joinRoomExpired) return { kind: "room-expired" };

    return { kind: "join-room" };
}

interface ResolveResultActionArgs {
    match: any;
    currentUserId?: string;
    isMyFixture: boolean;
    canSubmitOrConfirm: boolean;
}

function resolveResultAction({
    match,
    currentUserId,
    isMyFixture,
    canSubmitOrConfirm,
}: ResolveResultActionArgs): FooterPrimaryAction {
    if (
        isMyFixture &&
        match.status === "COMPLETED" &&
        match.result?.status === "FORFEIT"
    ) {
        return { kind: "view-outcome" };
    }

    if (
        canSubmitOrConfirm &&
        !isResolvedFixtureResult(match.result) &&
        match.result?.status !== "DISPUTED"
    ) {
        if (match.result?.status === "PENDING" && match.result.submittedBy !== currentUserId) {
            return {
                kind: "confirm-or-dispute",
                resultId: match.result.id,
                reportedScore: `${match.result.player1Score} – ${match.result.player2Score}`,
            };
        }

        return {
            kind: "submit-or-update-result",
            isUpdate: match.result?.status === "PENDING",
        };
    }

    return { kind: "none" };
}

interface CardFooterProps {
    match: any;
    currentUserId?: string;
    userTimezone: string;
    opponentName?: string;
    showChat: boolean;
    /** Server-reported unread chat count for the current viewer in this match. */
    unreadChatCount: number;
    showRescheduleControl: boolean;
    canRequestReschedule: boolean;
    pendingReschedule?: RescheduleRequest;
    isRescheduleOpponent: boolean;
    matchRoomAction: FooterPrimaryAction;
    resultAction: FooterPrimaryAction;
    disputeAutoAction: FooterPrimaryAction;
    isConfirmingResult: boolean;
    onOpenReschedule: (match: any) => void;
    onOpenRescheduleReview: CardFooterRescheduleReviewHandler;
    onConfirmResult: (resultId: string) => void;
    onDispute: (payload: { resultId: string; reportedScore: string }) => void;
    onOpenSubmit: (match: any) => void;
}

type CardFooterRescheduleReviewHandler = (payload: {
    requestId: string;
    currentScheduledIso: string;
    proposedScheduledIso: string;
    requesterName: string;
}) => void;

function CardFooter({
    match,
    currentUserId,
    userTimezone,
    opponentName,
    showChat,
    unreadChatCount,
    showRescheduleControl,
    canRequestReschedule,
    pendingReschedule,
    isRescheduleOpponent,
    matchRoomAction,
    resultAction,
    disputeAutoAction,
    isConfirmingResult,
    onOpenReschedule,
    onOpenRescheduleReview,
    onConfirmResult,
    onDispute,
    onOpenSubmit,
}: CardFooterProps) {
    const primaryAction = matchRoomAction.kind !== "none" ? matchRoomAction : resultAction;

    const rescheduleNote =
        pendingReschedule && !isRescheduleOpponent && pendingReschedule.proposedScheduledDate
            ? formatInTimezone(
                  new Date(pendingReschedule.proposedScheduledDate),
                  userTimezone,
                  LEAGUE_SCHEDULE_DATETIME_FMT,
              )
            : null;

    return (
        <div className="border-t border-border/10 bg-muted/30 px-3 py-3 space-y-2">
            {(showChat || showRescheduleControl) && (
                <div className="flex items-center gap-2">
                    {showChat && currentUserId && (
                        <MatchChatDialog
                            matchId={match.id}
                            currentUserId={currentUserId}
                            opponentName={opponentName}
                            customTrigger={
                                <button
                                    type="button"
                                    aria-label={
                                        unreadChatCount > 0
                                            ? `Chat with ${opponentName ?? "opponent"}, ${unreadChatCount} unread`
                                            : opponentName
                                              ? `Chat with ${opponentName}`
                                              : "Chat with opponent"
                                    }
                                    title="Chat with opponent"
                                    className={cn(
                                        "relative inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors",
                                        unreadChatCount > 0
                                            ? "border-primary/50 bg-primary/10 text-primary hover:border-primary/70 hover:bg-primary/15"
                                            : "border-border/40 bg-background/50 text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
                                    )}
                                >
                                    <MessageCircle className="size-3" />
                                    Chat
                                    {unreadChatCount > 0 && (
                                        <span
                                            className="ml-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground"
                                            aria-hidden="true"
                                        >
                                            {unreadChatCount > 9 ? "9+" : unreadChatCount}
                                        </span>
                                    )}
                                </button>
                            }
                        />
                    )}
                    {showRescheduleControl && (
                        <RescheduleControl
                            match={match}
                            pendingReschedule={pendingReschedule}
                            isRescheduleOpponent={isRescheduleOpponent}
                            canRequestReschedule={canRequestReschedule}
                            onOpenReschedule={onOpenReschedule}
                            onOpenRescheduleReview={onOpenRescheduleReview}
                        />
                    )}
                </div>
            )}

            {rescheduleNote && (
                <p className="text-[10px] text-foreground/80 leading-snug px-1">
                    You proposed{" "}
                    <span className="font-semibold text-foreground">{rescheduleNote}</span>.
                    Awaiting opponent approval.
                </p>
            )}

            {primaryAction.kind !== "none" && (
                <PrimaryAction
                    action={primaryAction}
                    matchId={match.id}
                    isConfirmingResult={isConfirmingResult}
                    onConfirmResult={onConfirmResult}
                    onDispute={onDispute}
                    onOpenSubmit={() => onOpenSubmit(match)}
                />
            )}

            {disputeAutoAction.kind === "dispute-auto" && (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                        onDispute({
                            resultId: disputeAutoAction.resultId,
                            reportedScore: disputeAutoAction.reportedScore,
                        })
                    }
                    className="w-full h-8 text-[10px] border-amber-500/30 text-amber-500 hover:bg-amber-500/10 font-bold uppercase tracking-wider"
                >
                    <Flag className="mr-1.5 size-3" />
                    Dispute auto-confirmed result
                </Button>
            )}
        </div>
    );
}

interface RescheduleControlProps {
    match: any;
    pendingReschedule?: RescheduleRequest;
    isRescheduleOpponent: boolean;
    canRequestReschedule: boolean;
    onOpenReschedule: (match: any) => void;
    onOpenRescheduleReview: CardFooterRescheduleReviewHandler;
}

function RescheduleControl({
    match,
    pendingReschedule,
    isRescheduleOpponent,
    canRequestReschedule,
    onOpenReschedule,
    onOpenRescheduleReview,
}: RescheduleControlProps) {
    if (pendingReschedule) {
        if (isRescheduleOpponent) {
            const requesterLabel =
                pendingReschedule.requestedBy?.profile?.displayName?.trim() || "Your opponent";
            return (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 flex-1 text-[10px] font-bold uppercase tracking-wider border-amber-500/40 text-amber-600 hover:bg-amber-500/10"
                    onClick={() =>
                        onOpenRescheduleReview({
                            requestId: pendingReschedule.id,
                            currentScheduledIso: String(match.scheduledDate ?? match.scheduledAt ?? ""),
                            proposedScheduledIso: String(pendingReschedule.proposedScheduledDate ?? ""),
                            requesterName: requesterLabel,
                        })
                    }
                >
                    <CalendarClock className="mr-1.5 size-3" />
                    Review request
                </Button>
            );
        }

        return (
            <span className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/5 px-2 text-[10px] font-bold uppercase tracking-wider text-amber-600">
                <CalendarClock className="size-3" />
                Reschedule pending
            </span>
        );
    }

    if (canRequestReschedule) {
        return (
            <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenReschedule(match)}
                className="h-8 flex-1 text-[10px] font-bold uppercase tracking-wider border-border/40 bg-background/50 text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
                <CalendarClock className="mr-1.5 size-3" />
                Reschedule
            </Button>
        );
    }

    return null;
}

interface PrimaryActionProps {
    action: FooterPrimaryAction;
    matchId: string;
    isConfirmingResult: boolean;
    onConfirmResult: (resultId: string) => void;
    onDispute: (payload: { resultId: string; reportedScore: string }) => void;
    onOpenSubmit: () => void;
}

function PrimaryAction({
    action,
    matchId,
    isConfirmingResult,
    onConfirmResult,
    onDispute,
    onOpenSubmit,
}: PrimaryActionProps) {
    const matchRoomHref = `/dashboard/match-room?matchId=${matchId}`;

    switch (action.kind) {
        case "join-room":
            return (
                <Link href={matchRoomHref}>
                    <Button
                        size="sm"
                        className="w-full h-9 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500"
                    >
                        <Swords className="size-3.5" /> Join Match Room
                    </Button>
                </Link>
            );
        case "room-expired":
            return (
                <Button
                    size="sm"
                    disabled
                    className="w-full h-9 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-60"
                >
                    <Clock className="size-3.5" /> Room Expired
                </Button>
            );
        case "upload-more-proof":
            return (
                <Link href={matchRoomHref}>
                    <Button
                        size="sm"
                        className="w-full h-9 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-rose-600 hover:bg-rose-500"
                    >
                        <Upload className="size-3.5" /> Upload More Proof
                    </Button>
                </Link>
            );
        case "submit-proof":
            return (
                <Link href={matchRoomHref}>
                    <Button
                        size="sm"
                        className="w-full h-9 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-amber-600 hover:bg-amber-500"
                    >
                        <Swords className="size-3.5" /> Submit Proof
                    </Button>
                </Link>
            );
        case "view-outcome":
            return (
                <Link href={matchRoomHref}>
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full h-9 text-[10px] font-bold uppercase tracking-wider gap-1.5 border-orange-500/30 text-orange-600 hover:bg-orange-500/10"
                    >
                        <Swords className="size-3.5" /> View outcome
                    </Button>
                </Link>
            );
        case "confirm-or-dispute":
            return (
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        onClick={() => onConfirmResult(action.resultId)}
                        disabled={isConfirmingResult}
                        className="flex-1 h-9 text-[10px] bg-emerald-600 hover:bg-emerald-500 font-bold uppercase tracking-wider gap-1.5"
                    >
                        <Check className="size-3.5" /> Confirm
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                            onDispute({
                                resultId: action.resultId,
                                reportedScore: action.reportedScore,
                            })
                        }
                        className="flex-1 h-9 text-[10px] border-amber-500/30 text-amber-500 hover:bg-amber-500/10 font-bold uppercase tracking-wider gap-1.5"
                    >
                        <Flag className="size-3.5" /> Dispute
                    </Button>
                </div>
            );
        case "submit-or-update-result":
            return (
                <Button
                    size="sm"
                    onClick={onOpenSubmit}
                    variant="default"
                    className="w-full h-9 text-[10px] font-bold uppercase tracking-wider"
                >
                    {action.isUpdate ? "Update Result" : "Submit Result"}
                </Button>
            );
        default:
            return null;
    }
}
