"use client";

import Link from "next/link";
import { Loader2, Swords, Video } from "lucide-react";
import { AchievementBadgeIcons } from "@/components/achievements/AchievementBadgeIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { SeasonScoresMatch } from "@/lib/redux/features/leagues/leaguesApiSlice";
import type { ScoresTheme } from "@/components/scores/theme";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import dashboard from "./dashboardScores.module.css";

interface ScoresMatchRowProps {
    match: SeasonScoresMatch;
    timezone: string;
    theme?: ScoresTheme;
    /** Used to deep-link back from the live watch page (e.g. `/dashboard/scores`). */
    scoresHubBasePath?: string;
    playerBadgesById?: Record<string, Array<{ code: string; title: string; icon: string; unlockedAt: string }>>;
    liveScoresOverride?: { player1Score: number; player2Score: number };
    onOpenH2H: (args: {
        player1Id: string;
        player2Id: string;
        player1Name: string;
        player2Name: string;
    }) => void;
}

function getPlayerName(player: SeasonScoresMatch["player1"]) {
    return player.profile?.displayName || player.email || "Unknown";
}

function getInitials(name: string) {
    return name.substring(0, 2).toUpperCase();
}

function isFinalResult(result: SeasonScoresMatch["result"]): boolean {
    if (!result) return false;
    return (
        result.status === "CONFIRMED" ||
        result.status === "ADMIN_OVERRIDE" ||
        result.status === "FORFEIT"
    );
}

export function ScoresMatchRow({
    match,
    timezone,
    theme = "dark",
    scoresHubBasePath = "/scores",
    playerBadgesById = {},
    liveScoresOverride,
    onOpenH2H,
}: ScoresMatchRowProps) {
    const player1Name = getPlayerName(match.player1);
    const player2Name = getPlayerName(match.player2);
    const p1Avatar = match.player1.profile?.avatarUrl;
    const p2Avatar = match.player2.profile?.avatarUrl;

    const isLight = theme === "light";
    const inDashboard = scoresHubBasePath === "/dashboard/scores";
    const isLive = match.status === "IN_PROGRESS" || match.status === "ROOM_ACTIVE";
    const isFinished = match.status === "COMPLETED" || match.status === "PENDING_PROOF";
    const hasFinalResult =
        isFinalResult(match.result) && !match.pipelineProcessing;

    const isPipelineProcessing = Boolean(match.pipelineProcessing && !hasFinalResult);
    const preview = match.pipelineScorePreview;
    const isResultTBC = isFinished && !hasFinalResult && !isPipelineProcessing;

    const liveP1 = liveScoresOverride?.player1Score ?? match.liveScores?.player1Score ?? 0;
    const liveP2 = liveScoresOverride?.player2Score ?? match.liveScores?.player2Score ?? 0;

    const p1Score = hasFinalResult ? (match.result?.player1Score ?? 0) : 0;
    const p2Score = hasFinalResult ? (match.result?.player2Score ?? 0) : 0;

    const p1Won = hasFinalResult && p1Score > p2Score;
    const p2Won = hasFinalResult && p2Score > p1Score;

    const liveP1Leading = isLive && liveP1 > liveP2;
    const liveP2Leading = isLive && liveP2 > liveP1;

    const hasLiveEmbed = isLive && !!match.liveStream;
    const hasPublicSpectatorLink = isLive && !!match.publicSpectatorUrl;
    const showReplayStream = isFinished && match.replayWatchAvailable;
    const showWatchControl = hasLiveEmbed || hasPublicSpectatorLink || showReplayStream;
    const liveWatchHref =
        scoresHubBasePath !== "/scores"
            ? `/scores/live/${match.id}?returnTo=${encodeURIComponent(scoresHubBasePath)}`
            : `/scores/live/${match.id}`;

    return (
        <div
            className={cn(
                "w-full border-b last:border-b-0",
                isLight ? "border-slate-100" : "border-white/5",
            )}
        >
        <div className={cn(
            inDashboard && dashboard.fixture,
            "group grid grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-cols-[minmax(5rem,max-content)_3.25rem_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 sm:py-4 text-sm transition-colors",
            isLight ? "hover:bg-slate-50/50" : "hover:bg-white/[0.02]",
        )}>
            <div className="flex shrink-0 items-center gap-2 min-w-[3.25rem] sm:min-w-0 sm:contents">
                <div
                    className={cn(
                        "shrink-0 whitespace-nowrap tabular-nums text-[11px] sm:text-xs font-bold tracking-wide sm:tracking-wider",
                        isLight ? "text-slate-500" : "text-white/60",
                    )}
                >
                    {formatInTimezone(match.scheduledDate, timezone, {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </div>

                <div>
                    {isLive ? (
                        <Badge className="border-none bg-emerald-500/10 px-1.5 sm:px-2 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-emerald-500 shadow-none">
                            <span className="mr-1.5 size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live
                        </Badge>
                    ) : isFinished ? (
                        <Badge className={cn(
                            "hidden sm:inline-flex border-none px-2 py-1 text-[10px] font-black uppercase tracking-widest shadow-none",
                            isLight ? "bg-slate-100 text-slate-500" : "bg-white/5 text-white/50",
                        )}>
                            FT
                        </Badge>
                    ) : (
                        <span className={cn("hidden sm:inline-block text-[10px] font-black uppercase tracking-widest pl-2", isLight ? "text-slate-400" : "text-white/40")}>
                            —
                        </span>
                    )}
                </div>
            </div>

            <div className="min-w-0">
                <div className="grid grid-cols-[minmax(0,1fr)_60px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] items-center gap-1 sm:gap-4">

                    <div className="min-w-0 flex items-center justify-end gap-3">
                        <span className="hidden sm:inline-flex">
                            <AchievementBadgeIcons badges={playerBadgesById[match.player1Id] ?? []} />
                        </span>
                        <Link
                            href={`/players/${match.player1Id}`}
                            className={cn(
                                "truncate whitespace-nowrap text-right font-bold transition-colors hover:text-primary text-[13px] sm:text-base leading-tight",
                                isLight ? "text-slate-800" : "text-white/90",
                                p1Won && "text-emerald-600 dark:text-emerald-400",
                                hasFinalResult && !p1Won && (isLight ? "text-slate-500" : "text-white/50"),
                                liveP1Leading && "text-emerald-600 dark:text-emerald-400",
                            )}
                        >
                            {player1Name}
                        </Link>
                        <Avatar className="size-6 sm:size-8 border rounded-lg hidden sm:block">
                            <AvatarImage src={p1Avatar || ""} />
                            <AvatarFallback className={cn("text-[10px] font-bold rounded-lg", isLight ? "bg-slate-100" : "bg-white/10")}>
                                {getInitials(player1Name)}
                            </AvatarFallback>
                        </Avatar>
                    </div>

                    <div className={cn(
                        inDashboard && (isLive || hasFinalResult) && dashboard.score,
                        "flex items-center justify-center gap-1.5 sm:gap-3 rounded-xl py-1 sm:py-2 px-1.5 sm:px-2",
                        isLive
                            ? (isLight ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-emerald-500/5 ring-1 ring-emerald-500/20")
                            : isFinished
                              ? (isLight ? "bg-slate-100" : "bg-white/5")
                              : (isLight ? "bg-slate-50" : "bg-white/[0.02]")
                    )}>
                        {isLive ? (
                            <>
                                <span className={cn(
                                    "text-base sm:text-xl font-black tabular-nums leading-none",
                                    liveP1Leading ? "text-emerald-500" : (isLight ? "text-slate-900" : "text-white"),
                                )}>
                                    {liveP1}
                                </span>
                                <span className={cn("text-xs font-bold opacity-30", isLight ? "text-slate-900" : "text-white")}>-</span>
                                <span className={cn(
                                    "text-base sm:text-xl font-black tabular-nums leading-none",
                                    liveP2Leading ? "text-emerald-500" : (isLight ? "text-slate-900" : "text-white"),
                                )}>
                                    {liveP2}
                                </span>
                            </>
                        ) : isPipelineProcessing ? (
                            <div className="flex flex-col items-center gap-0.5 py-0.5 max-w-[5.5rem] sm:max-w-none">
                                <Loader2 className={cn("size-4 sm:size-5 animate-spin shrink-0", isLight ? "text-sky-600" : "text-sky-400")} />
                                <span className={cn("text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-center", isLight ? "text-sky-800" : "text-sky-400")}>
                                    Processing
                                </span>
                                {preview ? (
                                    <>
                                        <div className="flex items-center gap-1 sm:gap-2 pt-0.5">
                                            <span
                                                className={cn(
                                                    "text-sm sm:text-lg font-black tabular-nums leading-none",
                                                    isLight ? "text-slate-900" : "text-white",
                                                )}
                                            >
                                                {preview.player1Score}
                                            </span>
                                            <span className={cn("text-[10px] font-bold opacity-30", isLight ? "text-slate-900" : "text-white")}>-</span>
                                            <span
                                                className={cn(
                                                    "text-sm sm:text-lg font-black tabular-nums leading-none",
                                                    isLight ? "text-slate-900" : "text-white",
                                                )}
                                            >
                                                {preview.player2Score}
                                            </span>
                                        </div>
                                        <span
                                            className={cn(
                                                "text-[7px] sm:text-[8px] font-bold uppercase tracking-wide text-center leading-tight px-0.5",
                                                isLight ? "text-sky-900/80" : "text-sky-400/90",
                                            )}
                                        >
                                            {preview.source === "vod" ? "Stream check" : "Room (provisional)"}
                                        </span>
                                    </>
                                ) : null}
                            </div>
                        ) : hasFinalResult ? (
                            <div className="flex flex-col items-center gap-1">
                                <div className="flex items-center gap-1 sm:gap-3">
                                    <span className={cn("text-base sm:text-xl font-black tabular-nums leading-none", isLight ? "text-slate-900" : "text-white", p1Won && "text-emerald-500")}>
                                        {p1Score}
                                    </span>
                                    <span className={cn("text-xs font-bold opacity-30", isLight ? "text-slate-900" : "text-white")}>-</span>
                                    <span className={cn("text-base sm:text-xl font-black tabular-nums leading-none", isLight ? "text-slate-900" : "text-white", p2Won && "text-emerald-500")}>
                                        {p2Score}
                                    </span>
                                </div>
                                {match.result?.status === "FORFEIT" && (
                                    <Badge
                                        className={cn(
                                            "border-none px-1.5 py-0 text-[8px] sm:text-[9px] font-black uppercase tracking-widest shadow-none",
                                            isLight ? "bg-orange-100 text-orange-800" : "bg-orange-500/15 text-orange-400",
                                        )}
                                    >
                                        Forfeit
                                    </Badge>
                                )}
                            </div>
                        ) : isResultTBC ? (
                            <span className="text-xs font-black uppercase tracking-widest text-amber-500">TBC</span>
                        ) : (
                            <span className={cn("text-sm font-bold opacity-30", isLight ? "text-slate-900" : "text-white")}>vs</span>
                        )}
                    </div>

                    <div className="min-w-0 flex items-center justify-start gap-3">
                        <Avatar className="size-6 sm:size-8 border rounded-lg hidden sm:block">
                            <AvatarImage src={p2Avatar || ""} />
                            <AvatarFallback className={cn("text-[10px] font-bold rounded-lg", isLight ? "bg-slate-100" : "bg-white/10")}>
                                {getInitials(player2Name)}
                            </AvatarFallback>
                        </Avatar>
                        <Link
                            href={`/players/${match.player2Id}`}
                            className={cn(
                                "truncate whitespace-nowrap text-left font-bold transition-colors hover:text-primary text-[13px] sm:text-base leading-tight",
                                isLight ? "text-slate-800" : "text-white/90",
                                p2Won && "text-emerald-600 dark:text-emerald-400",
                                hasFinalResult && !p2Won && (isLight ? "text-slate-500" : "text-white/50"),
                                liveP2Leading && "text-emerald-600 dark:text-emerald-400",
                            )}
                        >
                            {player2Name}
                        </Link>
                        <span className="hidden sm:inline-flex">
                            <AchievementBadgeIcons badges={playerBadgesById[match.player2Id] ?? []} />
                        </span>
                    </div>
                </div>
            </div>

            {/* Fixed two-slot width so watch/replay rows don’t squeeze names + score vs rows with only H2H */}
            <div
                className={cn(
                    "grid shrink-0 grid-cols-2 place-items-center gap-0.5 sm:gap-1",
                    "w-[3.5rem] sm:w-[4.75rem]",
                )}
            >
                <div className="flex h-full w-full items-center justify-center">
                    {showWatchControl ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            asChild
                            className={cn(
                                "size-6 sm:size-8 rounded-xl",
                                showReplayStream
                                    ? isLight
                                        ? "text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                                        : "text-sky-400 hover:bg-sky-500/15 hover:text-sky-300"
                                    : isLight
                                      ? "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                                      : "text-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300",
                            )}
                            title={
                                showReplayStream
                                    ? "Watch match replay"
                                    : "Watch live stream (chat & poll)"
                            }
                        >
                            <Link href={liveWatchHref}>
                                <Video className="size-4" />
                            </Link>
                        </Button>
                    ) : (
                        <span
                            className="inline-block size-6 sm:size-8 shrink-0"
                            aria-hidden
                        />
                    )}
                </div>
                <div className="flex h-full w-full items-center justify-center">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn(
                            "size-6 sm:size-8 rounded-xl",
                            isLight ? "text-slate-400 hover:bg-slate-100 hover:text-primary" : "text-white/40 hover:bg-white/10 hover:text-primary",
                        )}
                        onClick={() =>
                            onOpenH2H({
                                player1Id: match.player1Id,
                                player2Id: match.player2Id,
                                player1Name,
                                player2Name,
                            })
                        }
                        title="View Head to Head"
                    >
                        <Swords className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
        </div>
    );
}
