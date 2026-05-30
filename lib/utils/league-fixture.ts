/**
 * Shared helpers for league fixture display: result state classification,
 * screenshot URL resolution, and dispute eligibility for auto-confirmed results.
 *
 * Used by `LeagueFixtureCard` (fixture grid) and the OCR-details modal in the
 * league page; keeping them in one place ensures both surfaces agree on what
 * counts as "final", "pending", etc.
 */

import { isFixtureAutoBadge } from "@/lib/utils/match-result-auto";

export const OCR_AUTO_DISPUTE_WINDOW_MS = 60 * 60 * 1000;

/** 6h cutoff before kickoff after which reschedule requests are blocked. */
export const RESCHEDULE_WINDOW_MS = 6 * 60 * 60 * 1000;

/** Registration period + season schedule display: date + time in user's tz. */
export const LEAGUE_SCHEDULE_DATETIME_FMT: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
};

export type MatchResultUiState = {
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

export function getResultScreenshotUrl(result?: MatchResultUiState | null): string | null {
    if (!result?.screenshotUrl) {
        return null;
    }

    if (result.screenshotUrl.startsWith("http")) {
        return result.screenshotUrl;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    return `${apiUrl}${result.screenshotUrl.startsWith("/") ? "" : "/"}${result.screenshotUrl}`;
}

export function isAdminOverridden(result?: MatchResultUiState | null): boolean {
    return result?.status === "ADMIN_OVERRIDE";
}

export function isFinalScoreOnFixtures(result?: MatchResultUiState | null): boolean {
    return (
        result?.status === "CONFIRMED" ||
        result?.status === "ADMIN_OVERRIDE" ||
        result?.status === "FORFEIT"
    );
}

/** Treat as final only after replay/VOD pipeline has settled (not while `pipelineProcessing`). */
export function isDisplayedFixtureFinal(match: {
    result?: MatchResultUiState | null;
    pipelineProcessing?: boolean;
}): boolean {
    return isFinalScoreOnFixtures(match.result) && !match.pipelineProcessing;
}

export function isResolvedFixtureResult(result?: MatchResultUiState | null): boolean {
    return isFinalScoreOnFixtures(result);
}

export function hasOcrDetails(result?: MatchResultUiState | null): boolean {
    return Boolean(
        result?.ocrDetectedScore ||
        result?.ocrDetectedPlayer1 ||
        result?.ocrDetectedPlayer2 ||
        result?.ocrFailureReason
    );
}

export function getResultActorName(match: any, userId?: string | null): string {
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

/**
 * OCR self-confirm or match-room / VOD pipeline auto (see backend
 * `isAutoConfirmedResultEligibleForDispute`). The opponent has a limited
 * window after auto-confirm to dispute.
 */
export function canDisputeAutoConfirmedResult(
    result: MatchResultUiState | null | undefined,
    userId?: string,
): boolean {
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

export function getPlayerDisplayName(player: any): string {
    return player?.profile?.displayName || player?.email || "Unknown";
}
