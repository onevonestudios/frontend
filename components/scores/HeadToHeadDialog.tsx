"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { ScoresTheme } from "@/components/scores/theme";
import { cn } from "@/lib/utils";
import { useGetPublicHeadToHeadQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";

interface HeadToHeadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    player1Id?: string;
    player2Id?: string;
    player1Name?: string;
    player2Name?: string;
    theme?: ScoresTheme;
}

export function HeadToHeadDialog({
    open,
    onOpenChange,
    player1Id,
    player2Id,
    player1Name,
    player2Name,
    theme = "dark",
}: HeadToHeadDialogProps) {
    const isLight = theme === "light";
    const { data, isLoading } = useGetPublicHeadToHeadQuery(
        {
            player1Id: player1Id ?? "",
            player2Id: player2Id ?? "",
        },
        {
            skip: !open || !player1Id || !player2Id,
        },
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn(
                "sm:max-w-xl",
                isLight ? "border-slate-200 bg-white text-slate-900" : "border-white/10 bg-slate-950 text-white",
            )}>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black tracking-tight">
                        H2H: {player1Name} vs {player2Name}
                    </DialogTitle>
                    <DialogDescription className={isLight ? "text-slate-500" : "text-white/60"}>
                        Public head-to-head summary across league and Champions League matches.
                    </DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className={cn("py-8 text-center text-sm", isLight ? "text-slate-500" : "text-white/60")}>Loading H2H...</div>
                ) : data ? (
                    <div className="space-y-5">
                        <div className="grid grid-cols-4 gap-3">
                            <div className={cn("rounded-2xl border p-4 text-center", isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-white/[0.03]")}>
                                <p className={cn("text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/45")}>Matches</p>
                                <p className="mt-2 text-2xl font-black">{data.totalMatches}</p>
                            </div>
                            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center">
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200/70">Wins</p>
                                <p className="mt-2 text-2xl font-black text-emerald-200">{data.wins}</p>
                            </div>
                            <div className={cn("rounded-2xl border p-4 text-center", isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-white/[0.03]")}>
                                <p className={cn("text-[10px] font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/45")}>Draws</p>
                                <p className="mt-2 text-2xl font-black">{data.draws}</p>
                            </div>
                            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                                <p className="text-[10px] font-black uppercase tracking-widest text-red-200/70">Losses</p>
                                <p className="mt-2 text-2xl font-black text-red-200">{data.losses}</p>
                            </div>
                        </div>

                        <div className={cn("rounded-2xl border", isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]")}>
                            <div className={cn("border-b px-4 py-3", isLight ? "border-slate-200" : "border-white/10")}>
                                <p className={cn("text-xs font-black uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/45")}>Recent meetings</p>
                            </div>
                            <div className={cn("divide-y", isLight ? "divide-slate-200" : "divide-white/10")}>
                                {data.matches.slice(0, 5).map((match) => (
                                    <div key={match.id} className="flex items-center justify-between gap-4 px-4 py-3">
                                        <div>
                                            <p className={cn("text-sm font-semibold", isLight ? "text-slate-900" : "text-white")}>{match.score}</p>
                                            <p className={cn("text-xs", isLight ? "text-slate-500" : "text-white/50")}>
                                                {new Date(match.date).toLocaleDateString()}{" "}
                                                {match.match?.league?.name ? `• ${match.match.league.name}` : ""}
                                            </p>
                                        </div>
                                        <Badge
                                            className={
                                                match.result === "win"
                                                    ? "border-none bg-emerald-600/80 text-emerald-100"
                                                    : match.result === "loss"
                                                      ? "border-none bg-red-600/80 text-red-100"
                                                      : "border-none bg-white/10 text-white/70"
                                            }
                                        >
                                            {match.result}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className={cn("py-8 text-center text-sm", isLight ? "text-slate-500" : "text-white/60")}>No H2H data found.</div>
                )}
            </DialogContent>
        </Dialog>
    );
}
