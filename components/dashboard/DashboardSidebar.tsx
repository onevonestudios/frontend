"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, CalendarRange, Settings,
    BarChart3, ShoppingBag, ChevronLeft, ChevronRight, Layers, Users, Scale, ArrowUpDown, Wallet, PieChart, FileBarChart, BadgeCheck, Megaphone, ClipboardList, TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Trophy, label: "My Leagues", href: "/my-leagues" },
    { icon: Layers, label: "Discover Leagues", href: "/leagues" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: TrendingUp, label: "My Stats", href: "/stats" },
    { icon: Calendar, label: "Match Schedule", href: "/champions-league" },
    { icon: Settings, label: "Profile", href: "/profile" },
    { icon: BarChart3, label: "Leaderboards", href: "/tournament-bracket" },
    { icon: ShoppingBag, label: "Store", href: "/store" },
];
const adminNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    { icon: CalendarRange, label: "Seasons", href: "/admin/seasons" },
    { icon: Layers, label: "Manage Leagues", href: "/admin/leagues" },
    { icon: Users, label: "Manage Users", href: "/admin/users" },
    { icon: Scale, label: "Disputes", href: "/admin/disputes" },
    { icon: BadgeCheck, label: "Skill Verification", href: "/admin/skill-verification" },
    { icon: ArrowUpDown, label: "Promotion & Relegation", href: "/admin/promotion-relegation" },
    { icon: PieChart, label: "Analytics", href: "/admin/analytics" },
    { icon: FileBarChart, label: "Reporting", href: "/admin/reporting" },
];

interface DashboardSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    activePath?: string;
}

export function DashboardSidebar({ isCollapsed, setIsCollapsed, isNewUser, activePath }: DashboardSidebarProps) {
    const { data: user } = useGetMeQuery();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isSuperAdmin = user?.role === "SUPER_ADMIN";

    const commonLinkClass = "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all";
    const activeLinkClass = "bg-primary text-primary-foreground shadow-md shadow-primary/20 font-bold";
    const inactiveLinkClass = "text-muted-foreground hover:bg-muted font-medium hover:text-foreground";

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

            {/* Admin: Manage Leagues (visible to ADMIN / SUPER_ADMIN) */}
            {isAdmin && (
                <nav className="px-4 mt-2 mb-2 flex flex-col gap-1">
                    <div className="mb-2 px-2">
                        {!isCollapsed && (
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                Admin
                            </p>
                        )}
                    </div>
                    <Link
                        href="/dashboard"
                        title={isCollapsed ? "Dashboard" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border",
                            activePath === "/dashboard"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <LayoutDashboard className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Dashboard</p>}
                    </Link>
                    <Link
                        href="/admin/seasons"
                        title={isCollapsed ? "Seasons" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/seasons"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <CalendarRange className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Seasons</p>}
                    </Link>
                    <Link
                        href="/admin/leagues"
                        title={isCollapsed ? "Manage Leagues" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/leagues"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <Layers className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Manage Leagues</p>}
                    </Link>
                    <Link
                        href="/admin/users"
                        title={isCollapsed ? "Manage Users" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/users"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <Users className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Manage Users</p>}
                    </Link>
                    <Link
                        href="/admin/announcements"
                        title={isCollapsed ? "Announcements" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/announcements"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <Megaphone className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Announcements</p>}
                    </Link>
                    <Link
                        href="/admin/disputes"
                        title={isCollapsed ? "Disputes" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/disputes"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <Scale className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Disputes</p>}
                    </Link>
                    <Link
                        href="/admin/skill-verification"
                        title={isCollapsed ? "Skill Verification" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/skill-verification"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <BadgeCheck className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Skill Verification</p>}
                    </Link>
                    <Link
                        href="/admin/promotion-relegation"
                        title={isCollapsed ? "Promotion & Relegation" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/promotion-relegation"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <ArrowUpDown className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Promotion & Relegation</p>}
                    </Link>
                    <Link
                        href="/admin/analytics"
                        title={isCollapsed ? "Analytics" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/analytics"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <PieChart className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Analytics</p>}
                    </Link>
                    <Link
                        href="/admin/reporting"
                        title={isCollapsed ? "Reporting" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/reporting"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <FileBarChart className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Reporting</p>}
                    </Link>
                    <Link
                        href="/admin/audit"
                        title={isCollapsed ? "Audit log" : ""}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border mt-1",
                            activePath === "/admin/audit"
                                ? "bg-amber-500/30 text-amber-900 dark:text-amber-100 border-amber-500/60 shadow-md ring-1 ring-amber-500/30"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
                            isCollapsed ? "justify-center px-0" : ""
                        )}
                    >
                        <ClipboardList className="size-5 shrink-0" />
                        {!isCollapsed && <p className="text-sm font-medium whitespace-nowrap">Audit log</p>}
                    </Link>
                </nav>
            )}

            {/* Navigation (hide Dashboard, My Leagues, Discover Leagues for admin; hide all for SUPER_ADMIN) */}
            <nav className="flex-1 px-4 flex flex-col gap-1 mt-4 overflow-hidden mb-4">
                {navItems
                    .filter((item) => {
                        if (isSuperAdmin) return false;
                        if (isAdmin) return !["/dashboard", "/my-leagues", "/leagues"].includes(item.href);
                        return true;
                    })
                    .map((item) => {
                        const isActive = activePath === item.href;
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                title={isCollapsed ? item.label : ""}
                                className={cn(
                                    commonLinkClass,
                                    isActive ? activeLinkClass : inactiveLinkClass,
                                    isCollapsed ? "justify-center px-0" : ""
                                )}
                            >
                                <item.icon className="size-5 shrink-0" />
                                {!isCollapsed && <p className="text-sm whitespace-nowrap">{item.label}</p>}
                            </Link>
                        );
                    })}
            </nav>

            {/* Rank Card (hidden for admin) */}
            {!isAdmin && (
                <div className={cn(
                    "p-4 mt-auto border-t border-border/50 transition-all",
                    isCollapsed ? "p-2 items-center" : ""
                )}>
                    {!isCollapsed ? (
                        <div className="bg-gradient-to-br from-primary/20 to-muted/50 p-4 rounded-2xl border border-border/30 shadow-sm">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                                {isNewUser ? "Onboarding Progress" : "Current Rank"}
                            </p>
                            <p className="text-lg font-bold text-foreground">
                                {isNewUser
                                    ? "Getting Started"
                                    : user?.skillTier
                                        ? user.skillTier.charAt(0) + user.skillTier.slice(1).toLowerCase()
                                        : "Unranked"}
                            </p>
                            {isNewUser && (
                                <div className="w-full bg-background/50 h-2 rounded-full overflow-hidden mt-2">
                                    <div
                                        className="bg-primary h-full rounded-full transition-all duration-1000"
                                        style={{ width: "15%" }}
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <div className="size-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary shadow-sm hover:scale-110 transition-transform cursor-pointer">
                                <Trophy className="size-5" />
                            </div>
                            <div className="size-1 w-full bg-border/50" />
                        </div>
                    )}
                </div>
            )}
        </aside>
    );
}
