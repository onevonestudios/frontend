"use client";

import Link from "next/link";
import { Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { SeasonScoresMatch } from "@/lib/redux/features/leagues/leaguesApiSlice";
import type { ScoresTheme } from "@/components/scores/theme";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";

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
    if (status === "IN_PROGRESS") {
        return "Live";
    }

    if (status === "COMPLETED") {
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
    const isCompleted = match.status === "COMPLETED" && !!match.result;
    const isLive = match.status === "IN_PROGRESS";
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
                    <Clock3 className="size-3.5" />
                    <span>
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
                        match.status === "COMPLETED" && (isLight ? "bg-slate-200 text-slate-700" : "bg-slate-600/80 text-slate-200"),
                        match.status === "SCHEDULED" && (isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70"),
                    )}
                >
                    {getStatusLabel(match.status)}
                </Badge>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="min-w-0 text-left">
                    <div className="mb-2 flex items-center gap-2">
                        <Avatar className="size-9 border border-white/10">
                            <AvatarImage src={match.player1.profile?.avatarUrl ?? undefined} alt={player1Name} />
                            <AvatarFallback>{player1Name.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <p className={cn("truncate text-sm font-semibold", isLight ? "text-slate-900" : "text-white")}>{player1Name}</p>
                    </div>
                </div>

                <div className="min-w-[52px] text-center">
                    {isCompleted ? (
                        <div className={cn("text-lg font-black tracking-tight", isLight ? "text-slate-900" : "text-white")}>
                            {match.result?.player1Score} <span className={isLight ? "text-slate-400" : "text-white/30"}>-</span>{" "}
                            {match.result?.player2Score}
                        </div>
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
                            <AvatarImage src={match.player2.profile?.avatarUrl ?? undefined} alt={player2Name} />
                            <AvatarFallback>{player2Name.slice(0, 2).toUpperCase()}</AvatarFallback>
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
