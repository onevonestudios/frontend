"use client";

import { BarChart3, Flame, Crown, ShieldCheck, Target, Award, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarToggle } from "./SidebarToggle";

interface DashboardRightSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    recentForm: string[];
    personalStats: { matchesPlayed: number; winRate: number } | null;
    nextSeasonEligibility?: string | null;
    nextSeasonEligibilitySummary?: string | null;
    eligibilitySeasonName?: string | null;
    eligibilityRankKey?: string | null;
}

const RANK_CONFIG: Record<string, { color: string; icon: any; label: string; bgGradient: string; borderColor: string; shadowColor: string }> = {
    ELITE: {
        color: "text-purple-500",
        icon: Crown,
        label: "Elite",
        bgGradient: "from-purple-500/10 via-purple-500/5 to-transparent",
        borderColor: "border-purple-500/20",
        shadowColor: "rgba(168,85,247,0.2)"
    },
    ADVANCED: {
        color: "text-red-500",
        icon: ShieldCheck,
        label: "Advanced",
        bgGradient: "from-red-500/10 via-red-500/5 to-transparent",
        borderColor: "border-red-500/20",
        shadowColor: "rgba(239,68,68,0.2)"
    },
    INTERMEDIATE: {
        color: "text-blue-500",
        icon: Target,
        label: "Intermediate",
        bgGradient: "from-blue-500/10 via-blue-500/5 to-transparent",
        borderColor: "border-blue-500/20",
        shadowColor: "rgba(59,130,246,0.2)"
    },
    BEGINNER: {
        color: "text-emerald-500",
        icon: Award,
        label: "Beginner",
        bgGradient: "from-emerald-500/10 via-emerald-500/5 to-transparent",
        borderColor: "border-emerald-500/20",
        shadowColor: "rgba(16,185,129,0.2)"
    }
};

const DEFAULT_RANK_CONFIG = {
    color: "text-amber-500",
    icon: Trophy,
    label: "Rank",
    bgGradient: "from-amber-500/10 via-amber-500/5 to-transparent",
    borderColor: "border-amber-500/20",
    shadowColor: "rgba(245,158,11,0.2)"
};

export function DashboardRightSidebar({
    isCollapsed,
    setIsCollapsed,
    isNewUser,
    recentForm,
    personalStats,
    nextSeasonEligibility,
    nextSeasonEligibilitySummary,
    eligibilitySeasonName,
    eligibilityRankKey,
}: DashboardRightSidebarProps) {

    const rankKey = eligibilityRankKey?.toUpperCase() || "";
    const rankConfig = RANK_CONFIG[rankKey] || DEFAULT_RANK_CONFIG;
    const RankIcon = rankConfig.icon;

    return (
        <aside
            className={cn(
                "hidden xl:flex border-l border-border/50 bg-card/60 backdrop-blur-3xl transition-all duration-300 ease-smooth relative z-30 flex-col shrink-0",
                isCollapsed ? "w-[80px]" : "w-[320px]"
            )}
        >
            {/* Toggle Button */}
            <SidebarToggle
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
                side="right"
                className="absolute -left-3 top-8 z-50 bg-card border border-border rounded-full p-1.5"
            />

            <div className={cn(
                "flex-1 overflow-y-auto overflow-x-hidden p-6 flex flex-col gap-8 scrollbar-hide",
                isCollapsed ? "px-3 items-center" : ""
            )}>

                {/* Main Stats Block */}
                {!isCollapsed ? (
                    <div className="space-y-6">
                        {/* Rank Card */}
                        {!isNewUser && (nextSeasonEligibility || nextSeasonEligibilitySummary) && (
                            <div className={cn(
                                "relative overflow-hidden rounded-[2rem] p-6 border group hover: hover:-translate-y-1 transition-all duration-500",
                                rankConfig.borderColor,
                                rankConfig.bgGradient
                            )}
                                style={{

                                }}
                            >
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 mix-blend-overlay" />
                                <div className={cn("absolute -top-12 -right-12 w-40 h-40 blur-[50px] rounded-full opacity-60 transition-colors group-hover:opacity-80", rankConfig.color.replace('text-', 'bg-'))} />

                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className={cn(
                                        "p-4 rounded-3xl bg-card mb-4 ring-1 ring-white/10 backdrop-blur-md group-hover:scale-110 transition-transform duration-500",
                                        rankConfig.borderColor
                                    )}>
                                        <RankIcon
                                            className={cn("size-10", rankConfig.color)}

                                        />
                                    </div>
                                    <p className={cn("text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 opacity-90", rankConfig.color)}>
                                        Season registration
                                    </p>
                                    {eligibilitySeasonName && (
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                                            {eligibilitySeasonName}
                                        </p>
                                    )}
                                    <p className="text-xl font-black font-heading text-foreground tracking-tight">
                                        {nextSeasonEligibility ?? "Eligibility"}
                                    </p>
                                    {nextSeasonEligibilitySummary && (
                                        <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                                            {nextSeasonEligibilitySummary}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Recent Form Strip */}
                        {!isNewUser && recentForm.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.15em]">Form</span>
                                    <Flame className="size-4 text-orange-500" />
                                </div>
                                <div className="flex justify-between gap-2">
                                    {recentForm.slice(0, 5).map((r, i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                "h-12 flex-1 rounded-xl flex items-center justify-center text-xs font-black transition-all hover:scale-105 hover:-translate-y-0.5",
                                                r === "W" ? "bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border border-emerald-500/50" :
                                                    r === "L" ? "bg-gradient-to-b from-red-400 to-red-600 text-white border border-red-500/50" :
                                                        "bg-gradient-to-b from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-300 border border-border"
                                            )}
                                        >
                                            {r}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quick Stats Grid */}
                        {!isNewUser && personalStats && (
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-muted/30 border border-border/50 rounded-[1.5rem] p-4 flex flex-col items-center justify-center hover:bg-muted/50 hover:border-primary/30 transition-all group">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 group-hover:text-primary transition-colors">Win Rate</span>
                                    <span className="text-2xl font-black font-heading text-foreground">{personalStats.winRate}%</span>
                                </div>
                                <div className="bg-muted/30 border border-border/50 rounded-[1.5rem] p-4 flex flex-col items-center justify-center hover:bg-muted/50 transition-all">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Matches</span>
                                    <span className="text-2xl font-black font-heading text-foreground">{personalStats.matchesPlayed}</span>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Collapsed State Icons */
                    <div className="flex flex-col gap-6 items-center w-full">
                        {!isNewUser && (
                            <div className={cn(
                                "size-12 rounded-[1.25rem] flex items-center justify-center border transition-colors",
                                rankConfig.borderColor,
                                "bg-card"
                            )}>
                                <RankIcon className={cn("size-6", rankConfig.color)} />
                            </div>
                        )}
                        <div className="size-1.5 w-10 bg-border/50 rounded-full" />
                        <div className="size-12 rounded-[1.25rem] bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
                            <Flame className="size-6" />
                        </div>
                        <div className="size-12 rounded-[1.25rem] bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                            <BarChart3 className="size-6" />
                        </div>
                    </div>
                )}

            </div>
        </aside>
    );
}