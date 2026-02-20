"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, Settings,
    BarChart3, ShoppingBag, ChevronLeft, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Trophy, label: "My Leagues", href: "/leagues" },
    { icon: Calendar, label: "Match Schedule", href: "/champions-league" },
    { icon: Settings, label: "Stream Settings", href: "/profile" },
    { icon: BarChart3, label: "Leaderboards", href: "/tournament-bracket" },
    { icon: ShoppingBag, label: "Store", href: "#" },
];

interface DashboardSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    activePath?: string;
}

export function DashboardSidebar({ isCollapsed, setIsCollapsed, isNewUser, activePath }: DashboardSidebarProps) {
    return (
        <aside
            className={cn(
                "flex flex-col border-r border-border/50 bg-card/80 backdrop-blur-md transition-all duration-300 ease-in-out relative z-30 shrink-0",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            {/* Toggle Button - above page content (e.g. leagues filter bar) */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-20 z-40 size-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
                {isCollapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>

            {/* Logo */}
            <div className={cn(
                "p-6 flex items-center gap-3 transition-all",
                isCollapsed ? "justify-center px-2" : ""
            )}>
                <div className="size-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-md shrink-0">
                    <Gamepad2 className="size-5" />
                </div>
                {!isCollapsed && (
                    <h2 className="text-xl font-bold tracking-tight font-heading whitespace-nowrap overflow-hidden">
                        <span className="italic text-primary">oneVone</span> <span className="font-light">Play</span>
                    </h2>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1 mt-4 overflow-hidden">
                {navItems.map((item) => {
                    const isActive = activePath === item.href;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            title={isCollapsed ? item.label : ""}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all",
                                isActive
                                    ? "bg-primary/20 text-foreground font-semibold shadow-sm"
                                    : "text-muted-foreground hover:text-foreground hover:bg-card",
                                isCollapsed ? "justify-center px-0" : ""
                            )}
                        >
                            <item.icon className="size-5 shrink-0" />
                            {!isCollapsed && <p className="text-sm whitespace-nowrap">{item.label}</p>}
                        </Link>
                    );
                })}
            </nav>

            {/* Rank Card & Upgrade */}
            <div className={cn(
                "p-4 mt-auto border-t border-border/50 transition-all",
                isCollapsed ? "p-2 items-center" : ""
            )}>
                {!isCollapsed ? (
                    <>
                        <div className="bg-gradient-to-br from-primary/20 to-muted/50 p-4 rounded-2xl border border-border/30 mb-4 shadow-sm">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                                {isNewUser ? "Onboarding Progress" : "Current Rank"}
                            </p>
                            <p className="text-lg font-bold text-foreground mb-2">
                                {isNewUser ? "Getting Started" : "Elite Tier #42"}
                            </p>
                            <div className="w-full bg-background/50 h-2 rounded-full overflow-hidden">
                                <div
                                    className="bg-primary h-full rounded-full transition-all duration-1000"
                                    style={{ width: isNewUser ? "15%" : "75%" }}
                                />
                            </div>
                        </div>
                        <button className="w-full py-3 bg-primary text-white hover:bg-primary/90 rounded-xl font-bold text-sm transition-all shadow-md font-heading uppercase tracking-wider">
                            {isNewUser ? "Join Community" : "Upgrade Pro"}
                        </button>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-4">
                        <div className="size-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary shadow-sm hover:scale-110 transition-transform cursor-pointer">
                            <Trophy className="size-5" />
                        </div>
                        <div className="size-1 w-full bg-border/50" />
                    </div>
                )}
            </div>
        </aside>
    );
}
