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
    { icon: Megaphone, label: "Announcements", href: "/admin/announcements" },
    { icon: Scale, label: "Disputes", href: "/admin/disputes" },
    { icon: BadgeCheck, label: "Skill Verification", href: "/admin/skill-verification" },
    { icon: ArrowUpDown, label: "Promotion & Relegation", href: "/admin/promotion-relegation" },
    { icon: PieChart, label: "Analytics", href: "/admin/analytics" },
    { icon: FileBarChart, label: "Reporting", href: "/admin/reporting" },
    { icon: ClipboardList, label: "Audit log", href: "/admin/audit" },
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

            {/* Admin Navigation */}
            {isAdmin && (
                <nav className="px-4 mt-2 mb-2 flex flex-col gap-1">
                    <div className="mb-2 px-2">
                        {!isCollapsed && (
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                Admin
                            </p>
                        )}
                    </div>
                    {adminNavItems.map((item) => {
                        const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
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
                        const profileHref = item.href === "/profile" && isAdmin ? "/admin/profile" : item.href;
                        const isActive = activePath === profileHref || (item.href === "/profile" && activePath === "/admin/profile");
                        return (
                            <Link
                                key={item.label}
                                href={profileHref}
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
