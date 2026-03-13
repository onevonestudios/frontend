"use client";

import { Bell, BarChart3, Flame, Crown, ShieldCheck, Target, Award, Trophy, Zap, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarToggle } from "./SidebarToggle";

interface DashboardRightSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    recentForm: string[];
    personalStats: { matchesPlayed: number; winRate: number } | null;
    nextSeasonEligibility?: string | null;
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
}: DashboardRightSidebarProps) {
    
    const rankKey = nextSeasonEligibility?.toUpperCase() || "";
    const rankConfig = RANK_CONFIG[rankKey] || DEFAULT_RANK_CONFIG;
    const RankIcon = rankConfig.icon;

    return (
        <aside
            className={cn(
                "border-l border-border/50 bg-card/60 backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] relative z-30 flex flex-col shrink-0",
                isCollapsed ? "w-[72px]" : "w-[300px]"
            )}
        >
            {/* Toggle Button */}
            <SidebarToggle
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
                side="right"
                className="absolute -left-3 top-20 z-50 bg-card border border-border shadow-md rounded-full p-1.5"
            />

            <div className={cn(
                "flex-1 overflow-y-auto overflow-x-hidden p-5 flex flex-col gap-6 scrollbar-none",
                isCollapsed ? "px-2 items-center" : ""
            )}>
                
                {/* Header / Top Action */}
                <div className={cn(
                    "flex items-center justify-between mb-2",
                    isCollapsed ? "flex-col gap-4" : ""
                )}>
                    {!isCollapsed && (
                        <h3 className="text-xs font-black font-heading text-muted-foreground uppercase tracking-[0.2em]">
                            Quick View
                        </h3>
                    )}
                    <div className={cn(
                        "size-8 rounded-full bg-muted/30 border border-border/40 flex items-center justify-center hover:bg-muted/50 transition-colors cursor-pointer",
                        isCollapsed ? "mt-4" : ""
                    )}>
                        <Bell className="size-4 text-muted-foreground" />
                    </div>
                </div>

                {/* Main Stats Block */}
                {!isCollapsed ? (
                    <div className="space-y-4">
                        {/* Rank Card */}
                        {!isNewUser && nextSeasonEligibility && (
                            <div className={cn(
                                "relative overflow-hidden rounded-[20px] p-5 border group hover:shadow-lg transition-all duration-500",
                                rankConfig.borderColor,
                                rankConfig.bgGradient
                            )}
                            style={{ 
                                boxShadow: `0 0 20px -5px ${rankConfig.shadowColor.replace('0.4', '0.1')}`
                            }}
                            >
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20 mix-blend-overlay" />
                                <div className={cn("absolute -top-10 -right-10 w-32 h-32 blur-[60px] rounded-full opacity-40 transition-colors", rankConfig.color.replace('text-', 'bg-'))} />
                                
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className={cn(
                                        "p-3 rounded-2xl bg-card/60 mb-3 shadow-inner ring-1 ring-border/20 backdrop-blur-md group-hover:scale-110 transition-transform duration-500",
                                        rankConfig.borderColor
                                    )}>
                                        <RankIcon 
                                            className={cn("size-8", rankConfig.color)} 
                                            style={{ filter: `drop-shadow(0 0 10px ${rankConfig.shadowColor})` }}
                                        />
                                    </div>
                                    <p className={cn("text-[10px] font-black uppercase tracking-[0.25em] mb-1 opacity-80", rankConfig.color)}>
                                        Current Rank
                                    </p>
                                    <p className="text-2xl font-black font-heading text-foreground tracking-tight drop-shadow-sm">
                                        {nextSeasonEligibility}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Recent Form Strip */}
                        {!isNewUser && recentForm.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Form</span>
                                    <Flame className="size-3 text-orange-500" />
                                </div>
                                <div className="flex justify-between gap-1.5">
                                    {recentForm.slice(0, 5).map((r, i) => (
                                        <div 
                                            key={i}
                                            className={cn(
                                                "h-10 flex-1 rounded-lg flex items-center justify-center text-[10px] font-black shadow-sm transition-all hover:scale-105",
                                                r === "W" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : 
                                                r === "L" ? "bg-red-500/10 text-red-500 border border-red-500/20" : 
                                                "bg-muted/30 text-muted-foreground border border-border/40"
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
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="bg-muted/20 border border-border/30 rounded-2xl p-3 flex flex-col items-center justify-center hover:bg-muted/40 transition-colors">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">Win Rate</span>
                                        <span className="text-lg font-black font-heading text-primary mt-1">{personalStats.winRate}%</span>
                                    </div>
                                    <div className="bg-muted/20 border border-border/30 rounded-2xl p-3 flex flex-col items-center justify-center hover:bg-muted/40 transition-colors">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">Matches</span>
                                        <span className="text-lg font-black font-heading text-foreground mt-1">{personalStats.matchesPlayed}</span>
                                    </div>
                                </div>
                            )}
                    </div>
                ) : (
                    /* Collapsed State Icons */
                    <div className="flex flex-col gap-4 items-center w-full">
                        {!isNewUser && (
                            <div className={cn(
                                    "size-10 rounded-xl flex items-center justify-center border transition-colors",
                                    rankConfig.borderColor,
                                    "bg-muted/30"
                                )}>
                                <RankIcon className={cn("size-5", rankConfig.color)} />
                            </div>
                        )}
                            <div className="size-1 w-8 bg-border/40 rounded-full" />
                            <div className="size-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
                                <Flame className="size-5" />
                            </div>
                            <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                                <BarChart3 className="size-5" />
                            </div>
                    </div>
                )}

                {/* Support / Help Block at bottom */}
                <div className="mt-auto">
                    {!isCollapsed ? (
                        <div className="rounded-2xl bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/30 p-4 relative overflow-hidden group cursor-pointer hover:border-blue-500/50 transition-all">
                            <div className="relative z-10 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-500 text-white shadow-lg shadow-blue-500/30">
                                    <MessageCircle className="size-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-blue-100">Need Help?</p>
                                    <p className="text-[10px] text-blue-300">Contact Support</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="size-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 hover:text-blue-300 hover:bg-blue-500/30 transition-all cursor-pointer">
                            <Zap className="size-5" />
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}