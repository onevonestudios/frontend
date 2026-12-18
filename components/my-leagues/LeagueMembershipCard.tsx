"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LogOut, Loader2 } from "lucide-react";
import styles from "./memberships.module.css";
import {
    getLeaguePath,
    getMyLeaguePrimarySkillTier,
    LEAGUE_STATUS_LABELS,
    SKILL_TIER_CONFIG,
    type MyLeagueUpcomingMatch,
    type MyLeagueWithUpcoming,
} from "@/types/league";
import { formatInTimezone } from "@/lib/utils/date-time";

import { MATCH_ROOM_JOIN_WINDOW_MS } from "@/lib/constants/match-room";
import { getDisplayableLiveMatches, isRoomEffectivelyExpired } from "./leagueLiveMatches";

export interface LeagueMembershipCardProps {
    entry: MyLeagueWithUpcoming;
    userTimezone: string;
    onLeaveRequest: (registrationId: string, leagueName: string) => void;
    isWithdrawing: boolean;
    layout?: "grid" | "list";
}

type ActionProps = { match: MyLeagueUpcomingMatch; hubHref: string };

function ScheduledRoom({ match, hubHref }: ActionProps) {
    const opensAt = new Date(match.scheduledDate).getTime() - MATCH_ROOM_JOIN_WINDOW_MS;
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        if (!Number.isFinite(opensAt) || now >= opensAt) return;
        const timer = setTimeout(() => setNow(Date.now()), Math.min(opensAt - Date.now(), 2_147_483_647));
        return () => clearTimeout(timer);
    }, [now, opensAt]);
    return now >= opensAt
        ? <Link className={styles.action} href={`/dashboard/match-room?matchId=${match.id}`}>Room</Link>
        : <Link className={styles.action} href={hubHref}>Details</Link>;
}

function RoomAction({ match, hubHref }: ActionProps) {
    const room = match.matchRoom;
    const roomHref = room?.roomCode ? `/dashboard/match-room?code=${room.roomCode}` : null;
    if (roomHref && room?.reviewDecision === "INFO_REQUESTED") {
        return <Link className={styles.action} href={roomHref}>Upload</Link>;
    }
    if (match.status === "PENDING_PROOF" && room?.userProofSubmitted) {
        return <button disabled>Sent</button>;
    }
    if (roomHref && match.status === "PENDING_PROOF") {
        return <Link className={styles.action} href={roomHref}>Proof</Link>;
    }
    if (roomHref && room) {
        return isRoomEffectivelyExpired(room)
            ? <button disabled>Expired</button>
            : <Link className={styles.action} href={roomHref}>Join</Link>;
    }
    if (match.status === "SCHEDULED") {
        return <ScheduledRoom match={match} hubHref={hubHref} />;
    }
    return <Link className={styles.action} href={hubHref}>Details</Link>;
}

export function LeagueMembershipCard({
    entry,
    userTimezone,
    onLeaveRequest,
    isWithdrawing,
    layout = "grid",
}: LeagueMembershipCardProps) {
    const { league, registrationId, liveMatches: rawLive = [], upcomingMatches } = entry;
    const liveMatches = getDisplayableLiveMatches(rawLive);
    const hubHref = getLeaguePath(league.id, {
        seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
        division: league.division,
        gameVersion: league.gameVersion,
    });

    const primaryTier = getMyLeaguePrimarySkillTier(league);
    const tierConfig = primaryTier ? SKILL_TIER_CONFIG[primaryTier] : null;

    const initials = league.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

    return (
        <article className={styles.ticket}>
            <header>
                <span className={styles.crest} aria-hidden>{initials}</span>
                <div>
                    <p>{tierConfig && `${tierConfig.label} · `}{LEAGUE_STATUS_LABELS[league.status]}</p>
                    <h3>{league.name}</h3>
                    <small>{league.division.name} · {league.gameVersion}</small>
                </div>
            </header>
            <div className={styles.stub}>
                {liveMatches.length > 0 ? (
                    <>
                        <h4>Match room</h4>
                        {liveMatches.map(match => (
                            <div className={styles.fixture} key={match.id}>
                                <div>
                                    <strong>vs {match.opponent?.profile?.displayName ?? "TBD"}</strong>
                                    <small>
                                        {match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                            ? "More info requested"
                                            : match.status === "PENDING_PROOF"
                                              ? "Awaiting proof"
                                              : match.status === "SCHEDULED"
                                                ? "Room open — match starting soon"
                                                : `Started ${formatInTimezone(match.scheduledDate, userTimezone, { hour: "2-digit", minute: "2-digit" })}`}
                                    </small>
                                </div>
                                <RoomAction match={match} hubHref={hubHref} />
                            </div>
                        ))}
                    </>
                ) : upcomingMatches.length > 0 ? (
                    <>
                        <h4>Next up</h4>
                        {upcomingMatches.slice(0, layout === "list" ? 1 : 2).map(match => (
                            <div className={styles.fixture} key={match.id}>
                                <strong>vs {match.opponent?.profile?.displayName ?? "TBD"}</strong>
                                <time dateTime={match.scheduledDate}>
                                    {formatInTimezone(match.scheduledDate, userTimezone, {
                                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                                    })}
                                </time>
                            </div>
                        ))}
                    </>
                ) : <small>No upcoming fixtures</small>}
            </div>
            <footer>
                <Link href={hubHref} className={styles.action}>Open league hub <ArrowUpRight size={16} /></Link>
                {league.status === "REGISTRATION_OPEN" && registrationId && (
                    <button
                        type="button"
                        aria-label={`Leave ${league.name}`}
                        onClick={() => onLeaveRequest(registrationId, league.name)}
                        disabled={isWithdrawing}
                    >
                        {isWithdrawing ? <Loader2 className="size-4 animate-spin" /> : <LogOut size={16} />}
                    </button>
                )}
            </footer>
        </article>
    );
}
