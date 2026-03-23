"use client";

import Link from "next/link";
import { Swords } from "lucide-react";
import { AchievementBadgeIcons } from "@/components/achievements/AchievementBadgeIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SeasonScoresMatch } from "@/lib/redux/features/leagues/leaguesApiSlice";
import type { ScoresTheme } from "@/components/scores/theme";
import { formatInTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";

interface ScoresMatchRowProps {
    match: SeasonScoresMatch;
    timezone: string;
    theme?: ScoresTheme;
    playerBadgesById?: Record<string, Array<{ code: string; title: string; icon: string; unlockedAt: string }>>;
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

export function ScoresMatchRow({
    match,
    timezone,
    theme = "dark",
    playerBadgesById = {},
    onOpenH2H,
}: ScoresMatchRowProps) {
    const player1Name = getPlayerName(match.player1);
    const player2Name = getPlayerName(match.player2);
    const isLight = theme === "light";
    const isAwaitingConfirmation =
        !match.result &&
        match.status !== "IN_PROGRESS" &&
        new Date(match.scheduledDate).getTime() <= Date.now();

    return (
        <div className={cn(
            "grid grid-cols-[60px_52px_minmax(0,1fr)_40px] items-center gap-2 border-b px-3 py-0.5 text-sm last:border-b-0",
            isLight ? "border-slate-200" : "border-white/10",
        )}>
            <div className={cn("text-xs font-medium", isLight ? "text-slate-500" : "text-white/70")}>
                {formatInTimezone(match.scheduledDate, timezone, {
                    hour: "2-digit",
                    minute: "2-digit",
                })}
            </div>

            <div>
                {match.status === "IN_PROGRESS" ? (
                    <Badge className="border-none bg-emerald-600/80 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-100 animate-pulse">
                        Live
                    </Badge>
                ) : match.status === "COMPLETED" ? (
                    <Badge className={cn(
                        "border-none px-2 py-1 text-[10px] font-black uppercase tracking-widest",
                        isLight ? "bg-slate-200 text-slate-700" : "bg-slate-600/80 text-slate-100",
                    )}>
                        FT
                    </Badge>
                ) : isAwaitingConfirmation ? (
                    <Badge className={cn(
                        "border-none px-2 py-1 text-[10px] font-black uppercase tracking-widest",
                        isLight ? "bg-slate-200 text-slate-700" : "bg-slate-600/80 text-slate-100",
                    )}>
                        FT
                    </Badge>
                ) : (
                    <Badge className={cn(
                        "border-none px-2 py-1 text-[10px] font-black uppercase tracking-widest",
                        isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                    )}>
                        Sch
                    </Badge>
                )}
            </div>

            <div className="min-w-0">
                <div className="grid grid-cols-[minmax(0,1fr)_84px_minmax(0,1fr)] items-center gap-3">
                    <span className="min-w-0">
                        <Link
                            href={`/players/${match.player1Id}`}
                            className={cn(
                                "flex items-center justify-end gap-2",
                                isLight ? "text-slate-700" : "text-white/85",
                            )}
                        >
                            <span className="truncate text-right font-medium">{player1Name}</span>
                            <AchievementBadgeIcons badges={playerBadgesById[match.player1Id] ?? []} />
                        </Link>
                    </span>
                    <div className={cn("w-[84px] justify-self-center text-center text-base font-black", isLight ? "text-slate-900" : "text-white")}>
                        {match.status === "COMPLETED" && match.result ? (
                            <>
                                {match.result.player1Score} <span className={isLight ? "text-slate-400" : "text-white/35"}>:</span> {match.result.player2Score}
                            </>
                        ) : isAwaitingConfirmation ? (
                            <span className="text-amber-200">TBC</span>
                        ) : (
                            <span className={isLight ? "text-slate-400" : "text-white/40"}>- : -</span>
                        )}
                    </div>
                    <span className="min-w-0">
                        <Link
                            href={`/players/${match.player2Id}`}
                            className={cn(
                                "flex items-center gap-2",
                                isLight ? "text-slate-700" : "text-white/85",
                            )}
                        >
                            <span className="truncate text-left font-medium">{player2Name}</span>
                            <AchievementBadgeIcons badges={playerBadgesById[match.player2Id] ?? []} />
                        </Link>
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-end">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "h-8 px-2",
                        isLight ? "text-slate-500 hover:bg-slate-100 hover:text-slate-900" : "text-white/60 hover:bg-white/10 hover:text-white",
                    )}
                    onClick={() =>
                        onOpenH2H({
                            player1Id: match.player1Id,
                            player2Id: match.player2Id,
                            player1Name,
                            player2Name,
                        })
                    }
                >
                    <Swords className="size-3.5" />
                </Button>
            </div>
        </div>
    );
}
