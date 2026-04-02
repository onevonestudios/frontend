"use client";

import Link from "next/link";
import {
    Trophy,
    Calendar,
    ChevronRight,
    Loader2,
    User,
    Clock,
    LogOut,
    Activity,
    Swords,
    Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    getLeaguePath,
    getMyLeaguePrimarySkillTier,
    LEAGUE_STATUS_LABELS,
    SKILL_TIER_CONFIG,
    type MyLeagueWithUpcoming,
} from "@/types/league";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { MATCH_ROOM_JOIN_WINDOW_MS } from "@/lib/constants/match-room";
import { getDisplayableLiveMatches, isRoomEffectivelyExpired } from "./leagueLiveMatches";

export interface LeagueMembershipCardProps {
    entry: MyLeagueWithUpcoming;
    userTimezone: string;
    onLeaveRequest: (registrationId: string, leagueName: string) => void;
    isWithdrawing: boolean;
    layout?: "grid" | "list";
}

const statusStripe: Record<string, string> = {
    IN_PROGRESS: "bg-gradient-to-b from-emerald-500 to-teal-600",
    REGISTRATION_OPEN: "bg-gradient-to-b from-sky-500 to-blue-600",
    REGISTRATION_CLOSED: "bg-gradient-to-b from-amber-500 to-orange-600",
    COMPLETED: "bg-gradient-to-b from-muted-foreground/40 to-muted-foreground/20",
    CANCELLED: "bg-gradient-to-b from-rose-500 to-red-600",
};

export function LeagueMembershipCard({
    entry,
    userTimezone,
    onLeaveRequest,
    isWithdrawing,
    layout = "grid",
}: LeagueMembershipCardProps) {
    const { league, registrationId, liveMatches: rawLive = [], upcomingMatches } = entry;
    const liveMatches = getDisplayableLiveMatches(rawLive);
    const stripe = statusStripe[league.status] ?? "bg-gradient-to-b from-primary to-primary/60";

    const hubHref = getLeaguePath(league.id, {
        seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
        division: league.division,
        gameVersion: league.gameVersion,
    });

    const primaryTier = getMyLeaguePrimarySkillTier(league);
    const tierConfig = primaryTier ? SKILL_TIER_CONFIG[primaryTier] : null;

    const matchBlock =
        liveMatches.length > 0 ? (
            <div className="space-y-4 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-emerald-500 mb-2">
                    <div className="relative flex size-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400" />
                        <span className="relative inline-flex rounded-full size-3 bg-emerald-500" />
                    </div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest">Live now</h4>
                </div>
                <div className="space-y-3">
                    {liveMatches.map((match) => (
                        <div
                            key={match.id}
                            className={cn(
                                "flex flex-wrap items-center justify-between gap-3 p-4 rounded-[1.25rem] border group/live",
                                match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                    ? "border-rose-500/30 bg-gradient-to-r from-rose-500/10 to-rose-500/5"
                                    : match.status === "PENDING_PROOF" && !match.matchRoom?.userProofSubmitted
                                      ? "border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-amber-500/5"
                                      : match.status === "PENDING_PROOF" && match.matchRoom?.userProofSubmitted
                                        ? "border-sky-500/30 bg-gradient-to-r from-sky-500/10 to-sky-500/5"
                                        : "border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5",
                            )}
                        >
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="size-10 shrink-0 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/30 shadow-sm">
                                    <User className="size-4 text-emerald-600/70 dark:text-emerald-400/70" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-black font-heading text-sm truncate">
                                        vs {match.opponent?.profile?.displayName ?? "TBD"}
                                    </p>
                                    <p
                                        className={cn(
                                            "text-[11px] font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5",
                                            match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                                ? "text-rose-600/80 dark:text-rose-400/80"
                                                : match.status === "PENDING_PROOF"
                                                  ? "text-amber-600/80 dark:text-amber-400/80"
                                                  : "text-emerald-600/80 dark:text-emerald-400/80",
                                        )}
                                    >
                                        <Activity className="size-3 shrink-0" />
                                        {match.matchRoom?.reviewDecision === "INFO_REQUESTED"
                                            ? "More info requested"
                                            : match.status === "PENDING_PROOF"
                                              ? match.matchRoom?.userProofSubmitted
                                                  ? "Proof submitted"
                                                  : "Awaiting proof"
                                              : match.status === "SCHEDULED"
                                                ? "Room open — match starting soon"
                                                : `Started ${formatInTimezone(match.scheduledDate, userTimezone, { hour: "2-digit", minute: "2-digit" })}`}
                                    </p>
                                </div>
                            </div>
                            <div className="shrink-0">
                                {match.matchRoom?.reviewDecision === "INFO_REQUESTED" && match.matchRoom?.roomCode ? (
                                    <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                        <Button
                                            size="sm"
                                            className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-rose-600 hover:bg-rose-500"
                                        >
                                            <Upload className="size-3" /> Upload
                                        </Button>
                                    </Link>
                                ) : match.status === "PENDING_PROOF" && match.matchRoom?.userProofSubmitted ? (
                                    <Button
                                        size="sm"
                                        disabled
                                        className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-70 bg-emerald-600/50"
                                    >
                                        <Swords className="size-3" /> Sent
                                    </Button>
                                ) : match.status === "PENDING_PROOF" && match.matchRoom?.roomCode ? (
                                    <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                        <Button
                                            size="sm"
                                            className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-amber-600 hover:bg-amber-500"
                                        >
                                            <Swords className="size-3" /> Proof
                                        </Button>
                                    </Link>
                                ) : match.matchRoom?.roomCode && match.matchRoom && isRoomEffectivelyExpired(match.matchRoom) ? (
                                    <Button
                                        size="sm"
                                        disabled
                                        className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 opacity-60"
                                    >
                                        <Clock className="size-3" /> Expired
                                    </Button>
                                ) : match.matchRoom?.roomCode ? (
                                    <Link href={`/dashboard/match-room?code=${match.matchRoom.roomCode}`}>
                                        <Button
                                            size="sm"
                                            className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500"
                                        >
                                            <Swords className="size-3" /> Join
                                        </Button>
                                    </Link>
                                ) : match.status === "SCHEDULED" &&
                                  new Date(match.scheduledDate).getTime() - Date.now() <= MATCH_ROOM_JOIN_WINDOW_MS ? (
                                    <Link href={`/dashboard/match-room?matchId=${match.id}`}>
                                        <Button
                                            size="sm"
                                            className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 bg-emerald-600 hover:bg-emerald-500"
                                        >
                                            <Swords className="size-3" /> Room
                                        </Button>
                                    </Link>
                                ) : (
                                    <Link href={hubHref}>
                                        <div className="size-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center hover:scale-110 transition-transform">
                                            <ChevronRight className="size-4" />
                                        </div>
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : upcomingMatches.length > 0 ? (
            <div className="space-y-4 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <div className="p-1.5 bg-muted/50 rounded-lg">
                        <Calendar className="size-4" />
                    </div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest">Next matches</h4>
                </div>
                <div className="space-y-3">
                    {upcomingMatches.slice(0, layout === "list" ? 1 : 2).map((match) => (
                        <div
                            key={match.id}
                            className="flex items-center gap-4 p-4 rounded-[1.25rem] border border-border/50 bg-background/50 hover:bg-background/80 transition-colors group/match"
                        >
                            <div className="size-12 shrink-0 rounded-xl bg-muted flex items-center justify-center border border-border/50 group-hover/match:border-primary/20 transition-colors shadow-sm">
                                <User className="size-5 text-muted-foreground group-hover/match:text-primary/70 transition-colors" />
                            </div>
                            <div className="min-w-0">
                                <p className="font-black font-heading text-sm group-hover/match:text-primary transition-colors truncate">
                                    vs {match.opponent?.profile?.displayName ?? "TBD"}
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-1 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                    <Clock className="size-3 shrink-0" />
                                    {formatInTimezone(match.scheduledDate, userTimezone, {
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 bg-muted/5 rounded-[1.5rem] border border-dashed border-border/50 min-h-[140px]">
                <div className="size-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                    <Clock className="size-5 text-muted-foreground/50" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No upcoming fixtures</p>
                <p className="text-xs text-muted-foreground/70 mt-1 max-w-[200px]">Schedule is clear for now.</p>
            </div>
        );

    const header = (
        <div className="flex justify-between items-start gap-3 min-w-0">
            <div className="flex gap-3 items-center min-w-0 flex-1">
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0">
                    <Trophy className="size-5" />
                </div>
                <div className="min-w-0 space-y-2">
                    <h3 className="font-black text-lg leading-tight group-hover:text-primary transition-colors truncate">
                        {league.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                        {tierConfig && (
                            <Badge
                                className={cn(
                                    "px-3 py-1 text-xs font-black uppercase tracking-widest border-none shrink-0",
                                    tierConfig.bgColor,
                                    tierConfig.labelColor,
                                )}
                            >
                                {tierConfig.label}
                            </Badge>
                        )}
                        <Badge
                            variant="outline"
                            className="shrink-0 text-[10px] font-black uppercase tracking-wider border-border/60 bg-background/80"
                        >
                            {LEAGUE_STATUS_LABELS[league.status]}
                        </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider truncate">
                        {league.division.name} · {league.gameVersion}
                    </p>
                </div>
            </div>
        </div>
    );

    const footer = (
        <div className="flex items-center gap-2 mt-auto pt-2 border-t border-border/40">
            <Link href={hubHref} className="flex-1 min-w-0">
                <Button
                    type="button"
                    className="w-full h-10 text-xs font-black uppercase tracking-wide rounded-xl bg-primary/80 text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary/90 border-0"
                >
                    Open league hub
                </Button>
            </Link>
            {league.status === "REGISTRATION_OPEN" && registrationId && (
                <Button
                    variant="ghost"
                    className="h-9 px-3 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-xl shrink-0"
                    onClick={() => onLeaveRequest(registrationId, league.name)}
                    disabled={isWithdrawing}
                >
                    {isWithdrawing ? <Loader2 className="size-3 animate-spin" /> : <LogOut className="size-3" />}
                </Button>
            )}
        </div>
    );

    if (layout === "list") {
        return (
            <div
                className={cn(
                    "relative flex flex-col sm:flex-row sm:items-stretch gap-4 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm overflow-hidden group hover:border-primary/25 hover:shadow-md transition-all duration-300",
                )}
            >
                <div className={cn("w-full sm:w-1.5 shrink-0 sm:min-h-[120px]", stripe)} aria-hidden />
                <div className="flex-1 flex flex-col gap-4 p-4 sm:py-5 min-w-0">
                    {header}
                    {matchBlock}
                    {footer}
                </div>
            </div>
        );
    }

    return (
        <div className="relative rounded-[1.35rem] border border-border/50 bg-card/90 backdrop-blur-sm shadow-sm overflow-hidden group hover:border-primary/30 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
            <div className={cn("h-1.5 w-full", stripe)} />
            <div className="p-5 flex flex-col gap-4 flex-1">
                {header}
                <div className="flex-1 flex flex-col rounded-2xl bg-muted/20 border border-border/30 p-4 md:p-5">{matchBlock}</div>
                {footer}
            </div>
        </div>
    );
}
