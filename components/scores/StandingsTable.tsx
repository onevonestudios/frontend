"use client";

import Link from "next/link";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { ScoresTheme } from "@/components/scores/theme";
import type { LeagueStandingsEntry } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { cn } from "@/lib/utils";

interface StandingsTableProps {
    standings: LeagueStandingsEntry[];
    currentUserId?: string;
    theme?: ScoresTheme;
}

export function StandingsTable({
    standings,
    currentUserId,
    theme = "dark",
}: StandingsTableProps) {
    const isLight = theme === "light";
    return (
        <div className={cn(
            "overflow-hidden rounded-2xl border backdrop-blur-xl shadow-sm",
            isLight ? "border-slate-200 bg-slate-50/50" : "border-white/10 bg-white/[0.02]",
        )}>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className={isLight ? "bg-slate-100/50" : "bg-white/[0.02]"}>
                        <TableRow className={cn(isLight ? "border-slate-200 hover:bg-transparent" : "border-white/10 hover:bg-transparent")}>
                            <TableHead className={cn("w-12 text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>Pos</TableHead>
                            <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>Player</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>P</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>W</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>D</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>L</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>GF</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>GA</TableHead>
                            <TableHead className={cn("text-center text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>GD</TableHead>
                            <TableHead className={cn("text-right text-[10px] font-black uppercase tracking-widest pr-6", isLight ? "text-slate-500" : "text-white/50")}>Pts</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {standings.map((row) => {
                            const isCurrentUser = row.player.id === currentUserId;

                            return (
                                <TableRow
                                    key={row.player.id}
                                    className={cn(
                                        "transition-colors",
                                        isLight ? "border-slate-200 hover:bg-slate-100/50" : "border-white/10 hover:bg-white/[0.03]",
                                        row.isPromotionZone && !isCurrentUser && "bg-emerald-500/5",
                                        row.isRelegationZone && !isCurrentUser && "bg-red-500/5",
                                        isCurrentUser && "bg-primary/10",
                                    )}
                                >
                                    <TableCell className="px-2 py-3 text-center">
                                        <div
                                            className={cn(
                                                "mx-auto flex size-6 items-center justify-center rounded text-[10px] font-black",
                                                row.position === 1 ? "bg-amber-500/20 text-amber-500" :
                                                row.position === 2 ? "bg-slate-400/20 text-slate-400" :
                                                row.position === 3 ? "bg-orange-700/20 text-orange-600" :
                                                isCurrentUser ? "bg-primary text-primary-foreground" :
                                                (isLight ? "text-slate-500" : "text-white/50"),
                                            )}
                                        >
                                            {row.position}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <Link
                                            href={`/players/${row.player.id}`}
                                            className={cn(
                                                "flex min-w-0 items-center gap-3 font-bold text-sm hover:text-primary transition-colors",
                                                isCurrentUser ? "text-primary" : (isLight ? "text-slate-900" : "text-white"),
                                            )}
                                        >
                                            <ProfileAvatar
                                                avatarUrl={row.player.avatarUrl}
                                                label={row.player.displayName}
                                                className="size-8 shrink-0 rounded-full ring-2 ring-background"
                                                fallbackClassName={cn(
                                                    "size-8 rounded-full text-[10px]",
                                                    isLight ? "bg-slate-200 text-slate-700" : "bg-white/15 text-white/90",
                                                )}
                                                alt=""
                                            />
                                            <span className="truncate">{row.player.displayName}</span>
                                        </Link>
                                    </TableCell>
                                    <TableCell className={cn("py-3 text-center font-medium text-sm", isLight ? "text-slate-500" : "text-white/50")}>{row.matchesPlayed}</TableCell>
                                    <TableCell className="py-3 text-center font-medium text-sm text-emerald-500/80">{row.wins}</TableCell>
                                    <TableCell className={cn("py-3 text-center font-medium text-sm", isLight ? "text-slate-500" : "text-white/50")}>{row.draws}</TableCell>
                                    <TableCell className="py-3 text-center font-medium text-sm text-red-500/80">{row.losses}</TableCell>
                                    <TableCell className={cn("py-3 text-center font-medium text-sm", isLight ? "text-slate-500" : "text-white/50")}>{row.goalsFor}</TableCell>
                                    <TableCell className={cn("py-3 text-center font-medium text-sm", isLight ? "text-slate-500" : "text-white/50")}>{row.goalsAgainst}</TableCell>
                                    <TableCell className={cn("py-3 text-center font-medium text-sm", isLight ? "text-slate-900" : "text-white")}>
                                        {row.goalDifference >= 0 ? `+${row.goalDifference}` : row.goalDifference}
                                    </TableCell>
                                    <TableCell className="py-3 pr-6 text-right">
                                        <span className={cn("font-black text-lg tabular-nums", isCurrentUser ? "text-primary" : (isLight ? "text-slate-900" : "text-white"))}>
                                            {row.points}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
