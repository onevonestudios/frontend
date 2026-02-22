"use client";

import { Bell, BarChart3, ChevronLeft, ChevronRight, Trophy, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardRightSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    recentForm: string[];
    personalStats: { matchesPlayed: number; winRate: number } | null;
    nextSeasonEligibility?: string | null;
}

export function DashboardRightSidebar({
    isCollapsed,
    setIsCollapsed,
    isNewUser,
    recentForm,
    personalStats,
    nextSeasonEligibility,
}: DashboardRightSidebarProps) {
    return (
        <aside
            className={cn(
                "border-l border-border/40 bg-card/60 backdrop-blur-2xl transition-all duration-300 ease-in-out relative flex flex-col z-20",
                isCollapsed ? "w-20" : "w-80"
            )}
        >
            {/* Toggle Button */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -left-4 top-16 z-50 size-8 bg-primary/20 backdrop-blur-md border border-primary/50 text-primary rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(0,209,157,0.3)] hover:scale-110 hover:bg-primary hover:text-primary-foreground transition-all"
            >
                {isCollapsed ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
            </button>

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

                {/* Next season eligibility */}
                {!isNewUser && nextSeasonEligibility && (
                    <section className={cn(isCollapsed ? "flex flex-col items-center mt-4" : "w-full")}>
                        {!isCollapsed ? (
                            <div className="rounded-[1.5rem] border border-accent-purple/30 bg-accent-purple/10 p-5 relative overflow-hidden group shadow-lg">
                                <div className="absolute top-0 left-0 w-24 h-24 bg-accent-purple/20 blur-[30px] rounded-full pointer-events-none group-hover:bg-accent-purple/30 transition-colors" />
                                <div className="relative z-10 flex items-center gap-3 mb-2">
                                    <div className="p-1.5 rounded-lg bg-accent-purple/20">
                                        <Trophy className="size-4 text-accent-purple shrink-0" />
                                    </div>
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                                        Next Season
                                    </p>
                                </div>
                                <p className="text-lg font-black font-heading text-foreground tracking-wide relative z-10">{nextSeasonEligibility}</p>
                            </div>
                        ) : (
                            <div title={`Next season: ${nextSeasonEligibility}`} className="size-12 rounded-2xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center mt-4">
                                <Trophy className="size-5 text-accent-purple drop-shadow-[0_0_5px_rgba(168,85,247,0.5)]" />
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
                                                    "size-10 rounded-xl flex items-center justify-center text-xs font-black shadow-md",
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
