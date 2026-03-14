"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Medal, Calendar, CalendarRange, Settings,
    ShoppingBag, Layers, Users, Scale, ArrowUpDown, Wallet, PieChart, FileBarChart, BadgeCheck, Megaphone, ClipboardList, TrendingUp, ShieldCheck, BookOpen, Heart, LifeBuoy
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SidebarToggle } from "./SidebarToggle";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Medal, label: "My Leagues", href: "/my-leagues" },
    { icon: Layers, label: "Discover Leagues", href: "/leagues" },
    { icon: Trophy, label: "CL Bracket", href: "/champions-league/bracket" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: TrendingUp, label: "My Stats", href: "/stats" },
    { icon: Calendar, label: "CL Overview", href: "/champions-league" },
    { icon: Users, label: "Community", href: "/community" },
    { icon: Settings, label: "Profile", href: "/profile" },
    { icon: ShoppingBag, label: "Store", href: "/store" },
];

/** Admin nav item; show only if user has any of requiredPermissions (or always for admin if none). */
const adminNavGroups: Array<{
    title: string;
    items: Array<{ icon: typeof LayoutDashboard; label: string; href: string; requiredPermissions?: string[] }>;
}> = [
    {
        title: "Overview",
        items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
        ]
    },
    {
        title: "Competition",
        items: [
            { icon: CalendarRange, label: "Seasons", href: "/admin/seasons", requiredPermissions: ["VIEW_SEASONS"] },
            { icon: Gamepad2, label: "Game Versions", href: "/admin/game-versions", requiredPermissions: ["VIEW_GAME_VERSIONS"] },
            { icon: Layers, label: "Manage Divisions", href: "/admin/divisions", requiredPermissions: ["VIEW_DIVISIONS"] },
            { icon: Layers, label: "Manage Leagues", href: "/admin/leagues", requiredPermissions: ["VIEW_LEAGUES"] },
            { icon: Trophy, label: "Champions League", href: "/admin/champions-league", requiredPermissions: ["MANAGE_CHAMPIONS_LEAGUE"] },
            { icon: ArrowUpDown, label: "Promotion & Relegation", href: "/admin/promotion-relegation", requiredPermissions: ["VIEW_PROMOTION_RELEGATION"] },
        ]
    },
    {
        title: "Users",
        items: [
            { icon: Users, label: "Manage Users", href: "/admin/users", requiredPermissions: ["VIEW_USERS"] },
            { icon: ShieldCheck, label: "Manage Admins", href: "/admin/admins", requiredPermissions: ["VIEW_ADMINS", "INVITE_ADMIN"] },
            { icon: BadgeCheck, label: "Skill Verification", href: "/admin/skill-verification", requiredPermissions: ["VIEW_SKILL_VERIFICATION"] },
        ]
    },
    {
        title: "Operations",
        items: [
            { icon: Scale, label: "Disputes", href: "/admin/disputes", requiredPermissions: ["RESOLVE_DISPUTES"] },
            { icon: LifeBuoy, label: "Support", href: "/admin/support", requiredPermissions: ["VIEW_SUPPORT"] },
            { icon: Megaphone, label: "Announcements", href: "/admin/announcements", requiredPermissions: ["VIEW_ANNOUNCEMENTS"] },
        ]
    },
    {
        title: "System",
        items: [
            { icon: PieChart, label: "Analytics", href: "/admin/analytics", requiredPermissions: ["VIEW_ANALYTICS"] },
            { icon: FileBarChart, label: "Reporting", href: "/admin/reporting", requiredPermissions: ["VIEW_FINANCIALS"] },
            { icon: Wallet, label: "Wallet Transactions", href: "/admin/wallet/transactions", requiredPermissions: ["VIEW_FINANCIALS"] },
            { icon: Heart, label: "Support Donations", href: "/admin/wallet/donations", requiredPermissions: ["VIEW_FINANCIALS"] },
            { icon: ClipboardList, label: "Audit log", href: "/admin/audit", requiredPermissions: ["VIEW_AUDIT_LOG"] },
        ]
    }
];

interface DashboardSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
    isNewUser: boolean;
    activePath?: string;
}

function hasAnyPermission(permissions: string[] | undefined, required: string[]): boolean {
    if (required.length === 0) {
        return true;
    }
    if (!permissions || permissions.length === 0) {
        return false;
    }
    return required.some((p) => permissions.includes(p));
}

export function DashboardSidebar({ isCollapsed, setIsCollapsed, isNewUser, activePath }: DashboardSidebarProps) {
    const { data: user } = useGetMeQuery();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const permissions = user?.permissions ?? [];

    const commonLinkClass = "group flex items-center gap-3 px-3 py-2.5 rounded-[12px] cursor-pointer transition-all duration-200 relative overflow-hidden";
    const activeLinkClass = "bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25";
    const inactiveLinkClass = "text-muted-foreground hover:bg-muted/50 hover:text-foreground font-medium hover:backdrop-blur-md";

    const visibleGroups = adminNavGroups
        .map((group) => ({
            ...group,
            visibleItems: group.items.filter(
                (item) => !item.requiredPermissions || hasAnyPermission(permissions, item.requiredPermissions)
            ),
        }))
        .filter((group) => group.visibleItems.length > 0);

    return (
        <aside
            className={cn(
                "flex flex-col border-r border-border/50 bg-card/60 backdrop-blur-3xl transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] relative z-30 shrink-0",
                isCollapsed ? "w-[80px]" : "w-[280px]"
            )}
        >
            {/* Toggle Button - positioned relative to container */}
            <SidebarToggle
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-8 z-50 bg-card border border-border shadow-md rounded-full p-1.5"
            />

            {/* Logo */}
            <div className={cn(
                "h-[88px] flex items-center px-6 transition-all mb-4 mt-2",
                isCollapsed ? "justify-center px-0" : ""
            )}>
                <div className="flex items-center gap-3.5 group cursor-pointer w-full">
                    <div className="size-10 bg-gradient-to-br from-primary to-emerald-500 rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 shrink-0 ring-1 ring-white/10 group-hover:scale-105 transition-transform duration-300">
                        <Gamepad2 className="size-5" />
                    </div>
                    {!isCollapsed && (
                        <div className="flex flex-col">
                            <h2 className="text-2xl font-black tracking-tight font-heading leading-none">
                                oneVone
                            </h2>
                            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.25em] mt-0.5">
                                Play
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-2 scrollbar-hide space-y-6">
                
                {/* Admin Navigation */}
                {isAdmin ? (
                    <div className="space-y-6">
                        {isCollapsed ? (
                            visibleGroups.map((group) => (
                                <div key={group.title} className="flex flex-col gap-2 pb-4 border-b border-border/40 last:border-0">
                                    {group.visibleItems.map((item) => {
                                        const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
                                        return (
                                            <Link
                                                key={item.label}
                                                href={item.href}
                                                title={item.label}
                                                className={cn(
                                                    "group flex items-center justify-center size-12 rounded-2xl cursor-pointer transition-all duration-300 mx-auto relative",
                                                    isActive ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                                                )}
                                            >
                                                <item.icon className={cn("size-5 shrink-0", isActive ? "" : "group-hover:scale-110 transition-transform")} />
                                            </Link>
                                        );
                                    })}
                                </div>
                            ))
                        ) : (
                            <div className="w-full space-y-8">
                                {visibleGroups.map((group) => (
                                    <div key={group.title} className="space-y-2">
                                        <h4 className="px-3 text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">
                                            {group.title}
                                        </h4>
                                        <div className="space-y-1">
                                            {group.visibleItems.map((item) => {
                                                const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
                                                return (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        className={cn(
                                                            "group flex items-center gap-3 px-3 py-3 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden",
                                                            isActive ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium"
                                                        )}
                                                    >
                                                        {isActive && (
                                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                                                        )}
                                                        <item.icon className={cn("size-5 shrink-0 transition-all duration-300", isActive ? "text-primary" : "group-hover:text-foreground group-hover:scale-110")} />
                                                        <p className="text-sm whitespace-nowrap">{item.label}</p>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    /* User Navigation */
                    <nav className="flex flex-col gap-2">
                        {isNewUser && (
                            <Link
                                href="/getting-started"
                                title={isCollapsed ? "Getting started" : ""}
                                className={cn(
                                    "group flex items-center gap-3 px-3 py-3 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden",
                                    activePath === "/getting-started" ? "bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25" : "bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 text-primary hover:bg-primary/20 font-bold",
                                    isCollapsed ? "justify-center px-0 size-12 mx-auto" : ""
                                )}
                            >
                                <BookOpen className="size-5 shrink-0" />
                                {!isCollapsed && <p className="text-sm whitespace-nowrap">Getting Started</p>}
                            </Link>
                        )}
                        
                        {navItems.map((item) => {
                            const isActive = activePath === item.href;
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    title={isCollapsed ? item.label : ""}
                                    className={cn(
                                        "group flex items-center gap-3 px-3 py-3 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden",
                                        isActive ? "bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                                        isCollapsed ? "justify-center px-0 size-12 mx-auto" : ""
                                    )}
                                >
                                    <item.icon className={cn("size-5 shrink-0 transition-all duration-300", isActive ? "" : "group-hover:scale-110")} />
                                    {!isCollapsed && <p className="text-sm whitespace-nowrap">{item.label}</p>}
                                    {isActive && !isCollapsed && <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none" />}
                                </Link>
                            );
                        })}
                    </nav>
                )}
            </div>

            {/* Bottom Section (Rank) */}
            {!isAdmin && (
                <div className={cn(
                    "p-5 mt-auto transition-all",
                    isCollapsed ? "p-3 items-center" : ""
                )}>
                        {!isCollapsed ? (
                            <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-card to-muted/30 border border-border/50 p-5 shadow-sm group cursor-default">
                                {/* Texture */}
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 pointer-events-none" />
                                
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                                            <Trophy className="size-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">
                                                {isNewUser ? "Onboarding" : "Current Rank"}
                                            </p>
                                            <p className="text-lg font-black font-heading text-foreground tracking-tight leading-none">
                                                {isNewUser
                                                    ? "Rookie"
                                                    : user?.skillTier
                                                        ? user.skillTier.charAt(0) + user.skillTier.slice(1).toLowerCase()
                                                        : "Unranked"}
                                            </p>
                                        </div>
                                    </div>
                                    {isNewUser && (
                                        <div className="w-full bg-muted h-2 rounded-full overflow-hidden mt-3 border border-border/50">
                                            <div
                                                className="bg-primary h-full rounded-full"
                                                style={{ width: "15%" }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4 py-2">
                                <div className="size-1 w-8 bg-border/40 rounded-full" />
                                <div className="size-12 bg-card border border-border/50 rounded-2xl flex items-center justify-center text-primary shadow-sm cursor-pointer hover:bg-muted/50 hover:scale-105 transition-all">
                                    <Trophy className="size-5" />
                                </div>
                            </div>
                        )}
                </div>
            )}
        </aside>
    );
}