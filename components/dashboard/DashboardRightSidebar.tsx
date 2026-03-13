"use client";

import { Bell, BarChart3, Flame, Crown, ShieldCheck, Target, Award, Trophy } from "lucide-react";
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
        bgGradient: "from-purple-500/10 to-purple-500/5",
        borderColor: "border-purple-500/30",
        shadowColor: "rgba(168,85,247,0.5)"
    },
    ADVANCED: {
        color: "text-red-500",
        icon: ShieldCheck,
        label: "Advanced",
        bgGradient: "from-red-500/10 to-red-500/5",
        borderColor: "border-red-500/30",
        shadowColor: "rgba(239,68,68,0.5)"
    },
    INTERMEDIATE: {
        color: "text-blue-500",
        icon: Target,
        label: "Intermediate",
        bgGradient: "from-blue-500/10 to-blue-500/5",
        borderColor: "border-blue-500/30",
        shadowColor: "rgba(59,130,246,0.5)"
    },
    BEGINNER: {
        color: "text-emerald-500",
        icon: Award,
        label: "Beginner",
        bgGradient: "from-emerald-500/10 to-emerald-500/5",
        borderColor: "border-emerald-500/30",
        shadowColor: "rgba(16,185,129,0.5)"
    }
};

const DEFAULT_RANK_CONFIG = {
    color: "text-amber-500",
    icon: Trophy,
    label: "Rank",
    bgGradient: "from-amber-500/10 to-amber-500/5",
    borderColor: "border-amber-500/30",
    shadowColor: "rgba(245,158,11,0.5)"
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
                "border-l border-border/40 bg-card/60 backdrop-blur-2xl transition-all duration-300 ease-in-out relative flex flex-col z-20",
                isCollapsed ? "w-20" : "w-80"
            )}
        >
            {/* Toggle Button */}
            <SidebarToggle
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
                side="right"
                className="-left-2.5 top-16 shadow-lg"
            />

            <div className={cn(
                "flex-1 overflow-y-auto overflow-x-hidden p-6 flex flex-col gap-8 no-scrollbar",
                isCollapsed ? "p-4 items-center" : "p-8"
            )}>
                {/* Personal Stats / Support */}
                <section className={cn(isCollapsed ? "flex flex-col items-center" : "w-full")}>
                    {!isCollapsed && (
                        <h3 className="text-[10px] font-black font-heading text-muted-foreground uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                            <BarChart3 className="size-3 text-primary" />
                            {isNewUser ? "Support Hub" : "Mini Stats"}
                        </h3>
                    )}
                    {isNewUser ? (
                        <div className={cn(
                            "bg-muted/30 rounded-[1.5rem] border border-border/50 shadow-lg transition-all overflow-hidden relative group",
                            isCollapsed ? "size-12 flex items-center justify-center rounded-2xl" : "p-5"
                        )}>
                            {!isCollapsed ? (
                                <>
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-[30px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors" />
                                    <p className="text-xs text-foreground leading-relaxed relative z-10 font-medium font-body mb-4">
                                        Welcome to oneVone! Our community is ready to help you find your first match.
                                    </p>
                                    <div className="flex gap-2 relative z-10">
                                        {['FB', 'DC', 'TW'].map((platform) => (
                                            <div key={platform} className="flex-1 py-1.5 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black text-[10px] uppercase tracking-widest cursor-pointer hover:bg-primary hover:text-primary-foreground hover:-translate-y-0.5 transition-all shadow-sm">
                                                {platform}
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <Bell className="size-5 text-primary drop-shadow-[0_0_5px_rgba(0,209,157,0.5)] animate-pulse" />
                            )}
                        </div>
                    ) : (
                        <div className={cn(
                            "bg-muted/30 rounded-[1.5rem] border border-border/50 shadow-lg transition-all overflow-hidden relative group",
                            isCollapsed ? "size-12 flex items-center justify-center rounded-2xl" : "p-5 space-y-4"
                        )}>
                            {!isCollapsed ? (
                                <>
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-[30px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors" />
                                    <div className="flex justify-between items-center relative z-10 bg-card p-3 rounded-xl border border-border/40">
                                        <span className="text-[10px] font-black uppercase tracking-[0.1em] text-muted-foreground">Matches</span>
                                        <span className="text-lg font-black font-heading tracking-wider tabular-nums text-foreground">
                                            {personalStats?.matchesPlayed ?? "—"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center relative z-10 bg-primary/10 p-3 rounded-xl border border-primary/20">
                                        <span className="text-[10px] font-black uppercase tracking-[0.1em] text-primary/70">Win Rate</span>
                                        <span className="text-lg font-black font-heading tracking-wider tabular-nums text-primary drop-shadow-[0_0_5px_rgba(0,209,157,0.5)]">
                                            {personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <BarChart3 className="size-5 text-primary" />
                            )}
                        </div>
                    )}
                </section>

                {/* Current Rank Section */}
                {!isNewUser && nextSeasonEligibility && (
                    <section className={cn(isCollapsed ? "flex flex-col items-center mt-4" : "w-full")}>
                        {!isCollapsed ? (
                            <div className={cn(
                                "rounded-[1.5rem] border bg-gradient-to-br p-6 relative overflow-hidden group shadow-lg transition-all duration-500",
                                rankConfig.borderColor,
                                rankConfig.bgGradient,
                                "hover:shadow-md" // We'll add dynamic shadow color inline
                            )}
                            style={{ 
                                boxShadow: `0 10px 15px -3px ${rankConfig.shadowColor.replace('0.5', '0.1')}, 0 4px 6px -2px ${rankConfig.shadowColor.replace('0.5', '0.05')}`
                            }}
                            >
                                {/* Animated background effects */}
                                <div className={cn(
                                    "absolute top-0 left-0 w-32 h-32 blur-[40px] rounded-full pointer-events-none transition-colors duration-700 opacity-20",
                                    rankConfig.color.replace('text-', 'bg-')
                                )} />
                                <div className={cn(
                                    "absolute -bottom-10 -right-10 w-24 h-24 blur-[30px] rounded-full pointer-events-none transition-colors duration-700 opacity-20",
                                    rankConfig.color.replace('text-', 'bg-')
                                )} />
                                
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className={cn(
                                        "p-4 rounded-full mb-3 shadow-inner ring-1 group-hover:scale-110 transition-transform duration-500 bg-background/50 backdrop-blur-sm",
                                        rankConfig.borderColor
                                    )}>
                                        <RankIcon 
                                            className={cn("size-8", rankConfig.color)} 
                                            style={{ filter: `drop-shadow(0 0 8px ${rankConfig.shadowColor})` }}
                                        />
                                    </div>
                                    <p className={cn(
                                        "text-[10px] font-black uppercase tracking-[0.25em] mb-1 opacity-80",
                                        rankConfig.color
                                    )}>
                                        Current Rank
                                    </p>
                                    <p className="text-2xl font-black font-heading text-foreground tracking-tight drop-shadow-sm">
                                        {nextSeasonEligibility}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div 
                                title={`Current Rank: ${nextSeasonEligibility}`} 
                                className={cn(
                                    "size-12 rounded-2xl border flex items-center justify-center mt-4 transition-colors",
                                    rankConfig.borderColor,
                                    rankConfig.bgGradient.split(' ')[0].replace('/10', '/20') // Use the first part of gradient but darker
                                )}
                            >
                                <RankIcon 
                                    className={cn("size-5", rankConfig.color)} 
                                    style={{ filter: `drop-shadow(0 0 5px ${rankConfig.shadowColor})` }}
                                />
                            </div>
                        )}
                    </section>
                )}

                {/* Recent form */}
                {!isNewUser && (
                    <section className={cn(isCollapsed ? "flex flex-col items-center mt-4" : "w-full flex-1")}>
                        {!isCollapsed ? (
                            <>
                                <h3 className="text-[10px] font-black font-heading text-muted-foreground uppercase tracking-[0.2em] mb-4 flex items-center gap-2 mt-4">
                                    <Flame className="size-3 text-orange-500" />
                                    Recent Form
                                </h3>
                                {recentForm.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {recentForm.map((r, i) => (
                                            <span
                                                key={i}
                                                className={cn(
                                                    "size-10 rounded-xl flex items-center justify-center text-xs font-black shadow-md transition-all hover:scale-110 hover:-translate-y-0.5",
                                                    r === "W" && "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 drop-shadow-[0_0_3px_rgba(52,211,153,0.5)]",
                                                    r === "L" && "bg-destructive/20 border border-destructive/30 text-destructive drop-shadow-[0_0_3px_rgba(239,68,68,0.5)]",
                                                    r === "D" && "bg-muted border border-border/50 text-muted-foreground"
                                                )}
                                            >
                                                {r}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-muted/30 rounded-xl border border-border/50 p-4 text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">No recent matches</p>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="relative size-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mt-4">
                                <Flame className="size-5 text-orange-500 drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]" />
                            </div>
                        )}
                    </section>
                )}
            </div>
        </aside>
    );
}