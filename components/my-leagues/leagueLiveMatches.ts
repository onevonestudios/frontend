import type { MyLeagueUpcomingMatch } from "@/types/league";

const GRACE_MS = 20 * 60 * 1000;
const ROOM_GRACE_MS = 10 * 60 * 1000;

export function isRoomEffectivelyExpired(
    mr: NonNullable<MyLeagueUpcomingMatch["matchRoom"]>,
): boolean {
    const expired = mr.status === "EXPIRED" || new Date(mr.expiresAt).getTime() < Date.now();
    if (!expired) return false;
    if (mr.matchStartedAt && !mr.matchEndedAt) {
        return new Date(mr.expiresAt).getTime() + ROOM_GRACE_MS < Date.now();
    }
    return true;
}

/** Live / actionable matches shown in My Leagues (same rules as previous page). */
export function getDisplayableLiveMatches(rawLiveMatches: MyLeagueUpcomingMatch[]): MyLeagueUpcomingMatch[] {
    return rawLiveMatches.filter((m) => {
        if (m.status !== "PENDING_PROOF") return true;
        if (m.matchRoom?.reviewDecision === "INFO_REQUESTED") return true;
        if (m.matchRoom?.userProofSubmitted) return false;
        const pd = m.matchRoom?.proofDeadline;
        if (!pd) return true;
        return new Date(pd).getTime() + GRACE_MS > Date.now();
    });
}
