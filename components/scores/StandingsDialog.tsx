"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { StandingsTable } from "@/components/scores/StandingsTable";
import type { ScoresTheme } from "@/components/scores/theme";
import type { SeasonScoresLeagueSummary } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetLeagueStandingsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { PLATFORM_LABELS, SKILL_TIER_CONFIG, type SkillTier } from "@/types";
import { cn } from "@/lib/utils";

interface StandingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    league?: SeasonScoresLeagueSummary | null;
    theme?: ScoresTheme;
}

export function StandingsDialog({
    open,
    onOpenChange,
    league,
    theme = "dark",
}: StandingsDialogProps) {
    const primaryTier = (league?.tiers?.[0] ?? "INTERMEDIATE") as SkillTier;
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const isLight = theme === "light";

    const { data, isLoading, error } = useGetLeagueStandingsQuery(
        { leagueId: league?.id ?? "" },
        { skip: !open || !league?.id },
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn(
                "max-h-[90vh] overflow-y-auto sm:max-w-5xl",
                isLight ? "border-slate-200 bg-white text-slate-900" : "border-white/10 bg-slate-950 text-white",
            )}>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black tracking-tight">
                        {league?.name ?? "League"} standings
                    </DialogTitle>
                    <DialogDescription className={isLight ? "text-slate-500" : "text-white/60"}>
                        Current table only, without leaving the scores page.
                    </DialogDescription>
                </DialogHeader>

                {league ? (
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                {tierConfig.label}
                            </Badge>
                            <Badge className={cn(
                                "border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                            )}>
                                {league.division.name}
                            </Badge>
                            {league.platform && (
                                <Badge className={cn(
                                    "border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                    isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                                )}>
                                    {PLATFORM_LABELS[league.platform]}
                                </Badge>
                            )}
                        </div>

                        {isLoading ? (
                            <div className={cn(
                                "rounded-3xl border p-10 text-center",
                                isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-white/[0.03] text-white/65",
                            )}>
                                Loading standings...
                            </div>
                        ) : error ? (
                            <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-10 text-center text-red-100">
                                Standings could not be loaded right now.
                            </div>
                        ) : (
                            <StandingsTable standings={data?.standings ?? []} theme={theme} />
                        )}
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
