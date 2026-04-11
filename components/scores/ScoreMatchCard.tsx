"use client";

import Link from "next/link";
import { Clock3, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { SeasonScoresMatch } from "@/lib/redux/features/leagues/leaguesApiSlice";
import type { ScoresTheme } from "@/components/scores/theme";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn, getInitials } from "@/lib/utils";
import { isFixtureAutoBadge } from "@/lib/utils/match-result-auto";

interface ScoreMatchCardProps {
    match: SeasonScoresMatch;
    href?: string;
    timezone: string;
    isHighlighted?: boolean;
    theme?: ScoresTheme;
}

function getPlayerName(player: SeasonScoresMatch["player1"]) {
    return player.profile?.displayName || player.email || "Unknown";
}

function getStatusLabel(status: SeasonScoresMatch["status"]) {
    if (status === "IN_PROGRESS" || status === "ROOM_ACTIVE") {
        return "Live";
    }

    if (status === "COMPLETED" || status === "PENDING_PROOF") {
        return "Finished";
    }

    return "Scheduled";
}

export function ScoreMatchCard({
    match,
    href,
    timezone,
    isHighlighted = false,
    theme = "dark",
}: ScoreMatchCardProps) {
    const player1Name = getPlayerName(match.player1);
    const player2Name = getPlayerName(match.player2);
    const hasFinalResult =
        Boolean(match.result) &&
        !match.pipelineProcessing &&
        (match.result!.status === "CONFIRMED" ||
            match.result!.status === "ADMIN_OVERRIDE" ||
            match.result!.status === "FORFEIT");
    const isProcessing = Boolean(match.pipelineProcessing && !hasFinalResult);
    const preview = match.pipelineScorePreview;
    const isCompleted = match.status === "COMPLETED" && !!hasFinalResult;
    const isLive = match.status === "IN_PROGRESS" || match.status === "ROOM_ACTIVE";
    const isTBC =
        !hasFinalResult &&
        !isProcessing &&
        (match.status === "PENDING_PROOF" || (match.status === "COMPLETED" && !hasFinalResult));
    const isLight = theme === "light";
    const cardClassName = cn(
        "block rounded-2xl border p-4 transition-all",
        isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
        href && (isLight ? "hover:border-primary/30 hover:bg-slate-50 hover:-translate-y-0.5" : "hover:border-primary/40 hover:bg-white/[0.05] hover:-translate-y-0.5"),
        isHighlighted && "ring-2 ring-primary/60 border-primary/50",
    );

    const content = (
        <>
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className={cn("flex items-center gap-2 text-xs font-medium", isLight ? "text-slate-500" : "text-white/65")}>
                    <Clock3 className="size-3.5 shrink-0" />
                    <span className="whitespace-nowrap tabular-nums">
                        {formatInTimezone(match.scheduledDate, timezone, {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </span>
                </div>
                <Badge
                    variant="secondary"
                    className={cn(
                        "border-none px-2 py-1 text-[10px] font-black uppercase tracking-widest",
                        isLive && "bg-emerald-600/80 text-emerald-200 animate-pulse",
                        isProcessing && (isLight ? "bg-sky-100 text-sky-800" : "bg-sky-500/25 text-sky-300 animate-pulse"),
                        isTBC && (isLight ? "bg-amber-100 text-amber-700" : "bg-amber-500/20 text-amber-400"),
                        (match.status === "COMPLETED" && !isTBC && !isProcessing) && (isLight ? "bg-slate-200 text-slate-700" : "bg-slate-600/80 text-slate-200"),
                        match.status === "SCHEDULED" && (isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70"),
                    )}
                >
                    {isProcessing ? "Processing" : getStatusLabel(match.status)}
                </Badge>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="min-w-0 text-left">
                    <div className="mb-2 flex items-center gap-2">
                        <Avatar className="size-9 border border-white/10">
                            <AvatarFallback>{getInitials(player1Name)}</AvatarFallback>
                        </Avatar>
                        <p className={cn("truncate text-sm font-semibold", isLight ? "text-slate-900" : "text-white")}>{player1Name}</p>
                    </div>
                </div>

                <div className="min-w-[52px] text-center">
                    {isLive ? (
                        <div className={cn("text-lg font-black tracking-tight", isLight ? "text-emerald-700" : "text-emerald-400")}>
                            {match.liveScores?.player1Score ?? 0}{" "}
                            <span className={isLight ? "text-slate-400" : "text-white/30"}>-</span>{" "}
                            {match.liveScores?.player2Score ?? 0}
                        </div>
                    ) : isProcessing ? (
                        <div className="flex flex-col items-center gap-1">
                            <Loader2 className={cn("size-5 animate-spin", isLight ? "text-sky-600" : "text-sky-400")} />
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isLight ? "text-sky-700" : "text-sky-400")}>
                                Processing
                            </span>
                            {preview ? (
                                <div className="flex flex-col items-center gap-0.5 pt-1">
                                    <div
                                        className={cn(
                                            "text-base font-black tabular-nums leading-tight",
                                            isLight ? "text-slate-800" : "text-white",
                                        )}
                                    >
                                        {preview.player1Score}{" "}
                                        <span className={isLight ? "text-slate-400" : "text-white/30"}>-</span>{" "}
                                        {preview.player2Score}
                                    </div>
                                    <span
                                        className={cn(
                                            "text-[8px] font-bold uppercase tracking-wider max-w-[7rem] text-center leading-tight",
                                            isLight ? "text-sky-800/80" : "text-sky-400/90",
                                        )}
                                    >
                                        {preview.source === "vod" ? "From stream check" : "Room score (provisional)"}
                                    </span>
                                </div>
                            ) : null}
                        </div>
                    ) : isCompleted ? (
                        <div className="flex flex-col items-center gap-1">
                            <div className={cn("text-lg font-black tracking-tight", isLight ? "text-slate-900" : "text-white")}>
                                {match.result?.player1Score}{" "}
                                <span className={isLight ? "text-slate-400" : "text-white/30"}>-</span>{" "}
                                {match.result?.player2Score}
                            </div>
                            {match.result?.status === "FORFEIT" && (
                                <Badge
                                    variant="secondary"
                                    className={cn(
                                        "border-none px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
                                        isLight ? "bg-orange-100 text-orange-800" : "bg-orange-500/20 text-orange-300",
                                    )}
                                >
                                    Forfeit
                                </Badge>
                            )}
                            {match.result && !match.pipelineProcessing && isFixtureAutoBadge(match.result) && (
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        "border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
                                        isLight
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                            : "border-emerald-500/30 text-emerald-400",
                                    )}
                                >
                                    AUTO
                                </Badge>
                            )}
                        </div>
                    ) : isTBC ? (
                        <div className="text-sm font-black uppercase tracking-widest text-amber-500">TBC</div>
                    ) : (
                        <div className={cn(
                            "rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                            isLight ? "bg-slate-100 text-slate-500" : "bg-white/5 text-white/55",
                        )}>
                            VS
                        </div>
                    )}
                </div>

                <div className="min-w-0 text-right">
                    <div className="mb-2 flex items-center justify-end gap-2">
                        <p className={cn("truncate text-sm font-semibold", isLight ? "text-slate-900" : "text-white")}>{player2Name}</p>
                        <Avatar className="size-9 border border-white/10">
                            <AvatarFallback>{getInitials(player2Name)}</AvatarFallback>
                        </Avatar>
                    </div>
                </div>
            </div>
        </>
    );

    if (href) {
        return (
            <Link href={href} className={cardClassName}>
                {content}
            </Link>
        );
    }

    return <div className={cardClassName}>{content}</div>;
}
