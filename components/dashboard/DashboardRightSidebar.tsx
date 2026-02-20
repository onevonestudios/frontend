"use client";

import { Bell, BarChart3, ChevronLeft, ChevronRight, Trophy } from "lucide-react";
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
                "border-l border-border/50 bg-card/80 backdrop-blur-md transition-all duration-300 ease-in-out relative flex flex-col",
                isCollapsed ? "w-20" : "w-80"
            )}
        >
            {/* Toggle Button */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -left-3 top-20 z-50 size-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
                {isCollapsed ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
            </button>

            <div className={cn(
                "flex-1 overflow-y-auto overflow-x-hidden p-6 flex flex-col gap-8 custom-scrollbar",
                isCollapsed ? "p-2 items-center" : "p-6"
            )}>
                {/* Personal Stats / Support */}
                <section className={cn(isCollapsed ? "flex flex-col items-center" : "w-full")}>
                    {!isCollapsed && (
                        <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                            {isNewUser ? "Support Hub" : "Personal Stats"}
                        </h3>
                    )}
                    {isNewUser ? (
                        <div className={cn(
                            "bg-card rounded-2xl border border-border/30 shadow-sm transition-all overflow-hidden",
                            isCollapsed ? "size-10 flex items-center justify-center" : "p-5 space-y-4"
                        )}>
                            {!isCollapsed ? (
                                <>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Welcome to oneVone Play! Our community guides are ready to help you find your first match.
                                    </p>
                                    <div className="flex gap-2">
                                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">FB</div>
                                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">DC</div>
                                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">TW</div>
                                    </div>
                                </>
                            ) : (
                                <Bell className="size-5 text-primary animate-pulse" />
                            )}
                        </div>
                    ) : (
                        <div className={cn(
                            "bg-card rounded-2xl border border-border/30 shadow-sm transition-all overflow-hidden",
                            isCollapsed ? "size-10 flex items-center justify-center" : "p-5 space-y-4"
                        )}>
                            {!isCollapsed ? (
                                <>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Matches</span>
                                        <span className="text-sm font-bold tabular-nums">
                                            {personalStats?.matchesPlayed ?? "—"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Win Rate</span>
                                        <span className="text-sm font-bold text-primary tabular-nums">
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
                    <section className={cn(isCollapsed ? "flex flex-col items-center" : "w-full")}>
                        {!isCollapsed ? (
                            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                                    Next season
                                </p>
                                <p className="text-sm font-bold text-primary">{nextSeasonEligibility}</p>
                            </div>
                        ) : (
                            <div title={`Next season: ${nextSeasonEligibility}`}>
                                <Trophy className="size-5 text-primary" />
                            </div>
                        )}
                    </section>
                )}

                {/* Recent form */}
                {!isNewUser && (
                    <section className={cn("flex-1", isCollapsed ? "flex flex-col items-center" : "w-full")}>
                        {!isCollapsed ? (
                            <>
                                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                                    Recent form
                                </h3>
                                {recentForm.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {recentForm.map((r, i) => (
                                            <span
                                                key={i}
                                                className={cn(
                                                    "size-8 rounded-lg flex items-center justify-center text-xs font-bold",
                                                    r === "W" && "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                                                    r === "L" && "bg-destructive/20 text-destructive",
                                                    r === "D" && "bg-muted text-muted-foreground"
                                                )}
                                            >
                                                {r}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted-foreground">No recent matches</p>
                                )}
                            </>
                        ) : (
                            <div className="relative">
                                <Trophy className="size-5 text-muted-foreground" />
                            </div>
                        )}
                    </section>
                )}
            </div>
        </aside>
    );
}
