/**
 * Fixture / scores badges: OCR self-confirm vs match-room risk + VOD pipeline (system) confirm.
 */

export type MatchResultAutoFields = {
    status?: string;
    screenshotUrl?: string | null;
    submittedBy?: string | null;
    confirmedBy?: string | null;
    /** Set for risk-pipeline auto-confirm (preferred over inferring from confirmedBy). */
    confirmedBySystem?: boolean | null;
    confirmedAt?: string | null;
    ocrDetectedScore?: string | null;
    player1Score?: number;
    player2Score?: number;
};

/** Classic: screenshot proof + OCR line matches final score + self-confirm. */
export function isOcrAutoConfirmed(result?: MatchResultAutoFields | null): boolean {
    if (!result || result.status !== "CONFIRMED" || !result.screenshotUrl) {
        return false;
    }

    if (!result.submittedBy || !result.confirmedBy || result.submittedBy !== result.confirmedBy) {
        return false;
    }

    if (typeof result.player1Score !== "number" || typeof result.player2Score !== "number") {
        return false;
    }

    return result.ocrDetectedScore === `${result.player1Score}-${result.player2Score}`;
}

/** Match room: risk AUTO_APPROVE after proofs / VOD — CONFIRMED with no human confirmer. */
export function isSystemPipelineAutoConfirmed(result?: MatchResultAutoFields | null): boolean {
    if (!result || result.status !== "CONFIRMED") return false;
    if (result.confirmedBySystem === true) return true;
    if (result.confirmedBy != null) return false;
    return Boolean(result.submittedBy);
}

export function isFixtureAutoBadge(result?: MatchResultAutoFields | null): boolean {
    return isOcrAutoConfirmed(result) || isSystemPipelineAutoConfirmed(result);
}
