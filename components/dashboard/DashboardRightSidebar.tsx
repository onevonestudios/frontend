"use client";

import { Bell, BarChart3, Video, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardRightSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    liveStreams: any[];
    recentForm: string[];
}

export function DashboardRightSidebar({
    isCollapsed,
    setIsCollapsed,
    isNewUser,
    liveStreams,
    recentForm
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
                                        <span className="text-sm font-bold">1.2k</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Win Rate</span>
                                        <span className="text-sm font-bold text-primary">68%</span>
                                    </div>
                                </>
                            ) : (
                                <BarChart3 className="size-5 text-primary" />
                            )}
                        </div>
                    )}
                </section>

                {/* Community Live */}
                <section className={cn("flex-1", isCollapsed ? "flex flex-col items-center" : "w-full")}>
                    {!isCollapsed ? (
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Community Live</h3>
                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent/10">
                                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                                <span className="text-[9px] font-extrabold text-accent uppercase">124 Live</span>
                            </span>
                        </div>
                    ) : (
                        <div className="relative mb-6">
                            <Video className="size-5 text-accent" />
                            <span className="absolute -top-1 -right-1 size-2 bg-accent rounded-full border-2 border-card" />
                        </div>
                    )}

                    <div className="space-y-6 w-full">
                        {liveStreams.map((stream) => (
                            <div key={stream.title} className="group cursor-pointer w-full text-center flex flex-col items-center">
                                <div className={cn(
                                    "relative rounded-2xl overflow-hidden shadow-md transition-all duration-500 shrink-0",
                                    isCollapsed ? "size-12" : "aspect-video w-full mb-3"
                                )}>
                                    <img
                                        alt="Stream preview"
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        src={stream.image}
                                    />
                                    {!isCollapsed && (
                                        <>
                                            <div className="absolute top-3 left-3 bg-accent text-[8px] font-bold px-2 py-0.5 rounded-full text-accent-foreground uppercase">
                                                Live
                                            </div>
                                            <div className="absolute bottom-3 left-3 bg-card/80 backdrop-blur-sm text-[9px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                                                <Eye className="size-3" /> {stream.viewers}
                                            </div>
                                        </>
                                    )}
                                </div>
                                {!isCollapsed && (
                                    <div className="w-full text-left">
                                        <p className="text-xs font-bold line-clamp-1 group-hover:text-accent transition-colors">
                                            {stream.title}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground mt-1 font-medium">{stream.channel}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </aside>
    );
}
