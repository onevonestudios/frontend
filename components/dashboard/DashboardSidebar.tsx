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
                "flex flex-col border-r border-border/50 bg-card/60 backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] relative z-30 shrink-0",
                isCollapsed ? "w-[72px]" : "w-[260px]"
            )}
        >
            {/* Toggle Button - positioned relative to container */}
            <SidebarToggle
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-20 z-50 bg-card border border-border shadow-md rounded-full p-1.5"
            />

            {/* Logo */}
            <div className={cn(
                "h-[88px] flex items-center px-5 transition-all mb-2",
                isCollapsed ? "justify-center px-0" : ""
            )}>
                <div className="flex items-center gap-3.5 group cursor-pointer">
                    <div className="size-10 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 shrink-0 ring-1 ring-border/20 group-hover:scale-105 transition-transform duration-300">
                        <Gamepad2 className="size-5" />
                    </div>
                    {!isCollapsed && (
                        <div className="flex flex-col">
                            <h2 className="text-xl font-black tracking-tight font-heading leading-none">
                                oneVone
                            </h2>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                Play
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 scrollbar-none space-y-6">
                
                {/* Admin Navigation */}
                {isAdmin ? (
                    <div className="space-y-4">
                        {isCollapsed ? (
                            visibleGroups.map((group) => (
                                <div key={group.title} className="flex flex-col gap-1 pb-2 border-b border-border/40 last:border-0">
                                    {group.visibleItems.map((item) => {
                                        const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
                                        return (
                                            <Link
                                                key={item.label}
                                                href={item.href}
                                                title={item.label}
                                                className={cn(
                                                    commonLinkClass,
                                                    isActive ? activeLinkClass : inactiveLinkClass,
                                                    "justify-center px-0 size-10 mx-auto"
                                                )}
                                            >
                                                <item.icon className="size-5 shrink-0" />
                                            </Link>
                                        );
                                    })}
                                </div>
                            ))
                        ) : (
                            <Accordion type="multiple" defaultValue={["Overview", "Competition"]} className="w-full space-y-1">
                                {visibleGroups.map((group) => (
                                    <AccordionItem key={group.title} value={group.title} className="border-none">
                                        <AccordionTrigger className="py-2 px-2 text-[10px] font-black text-muted-foreground uppercase tracking-[0.15em] hover:no-underline hover:text-primary opacity-60 hover:opacity-100 transition-opacity">
                                            {group.title}
                                        </AccordionTrigger>
                                        <AccordionContent className="pb-2 pt-1 space-y-1">
                                            {group.visibleItems.map((item) => {
                                                const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
                                                return (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        className={cn(
                                                            commonLinkClass,
                                                            isActive ? activeLinkClass : inactiveLinkClass,
                                                        )}
                                                    >
                                                        <item.icon className={cn("size-4 shrink-0 transition-colors", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                                                        <p className="text-sm font-medium whitespace-nowrap">{item.label}</p>
                                                        {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white/20 rounded-l-full" />}
                                                    </Link>
                                                );
                                            })}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        )}
                    </div>
                ) : (
                    /* User Navigation */
                    <nav className="flex flex-col gap-1.5">
                        {isNewUser && (
                            <Link
                                href="/getting-started"
                                title={isCollapsed ? "Getting started" : ""}
                                className={cn(
                                    commonLinkClass,
                                    activePath === "/getting-started" ? activeLinkClass : "bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 text-primary hover:bg-primary/20",
                                    isCollapsed ? "justify-center px-0 size-10 mx-auto" : ""
                                )}
                            >
                                <BookOpen className="size-5 shrink-0" />
                                {!isCollapsed && <p className="text-sm font-bold whitespace-nowrap">Getting Started</p>}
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
                                        commonLinkClass,
                                        isActive ? activeLinkClass : inactiveLinkClass,
                                        isCollapsed ? "justify-center px-0 size-10 mx-auto" : ""
                                    )}
                                >
                                    <item.icon className={cn("size-5 shrink-0 transition-all duration-300", isActive ? "scale-110" : "group-hover:scale-110")} />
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
                    "p-4 mt-auto transition-all",
                    isCollapsed ? "p-2 items-center" : ""
                )}>
                        {!isCollapsed ? (
                            <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-primary via-primary/90 to-card/60 p-5 shadow-xl shadow-primary/20 group cursor-default">
                                {/* Texture */}
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />
                                <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/20 blur-2xl rounded-full group-hover:bg-white/30 transition-colors" />
                                
                                <div className="relative z-10">
                                    <p className="text-[10px] font-black text-primary-foreground/60 uppercase tracking-widest mb-1.5">
                                        {isNewUser ? "Onboarding" : "Current Rank"}
                                    </p>
                                    <div className="flex items-end justify-between">
                                        <p className="text-xl font-black font-heading text-white tracking-tight">
                                            {isNewUser
                                                ? "Rookie"
                                                : user?.skillTier
                                                    ? user.skillTier.charAt(0) + user.skillTier.slice(1).toLowerCase()
                                                    : "Unranked"}
                                        </p>
                                        <Trophy className="size-6 text-white/80 mb-1" />
                                    </div>
                                    {isNewUser && (
                                        <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden mt-3">
                                            <div
                                                className="bg-white h-full rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                                                style={{ width: "15%" }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4 py-2">
                                <div className="size-1 w-8 bg-border/40 rounded-full" />
                                <div className="size-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 cursor-pointer hover:scale-110 transition-transform">
                                    <Trophy className="size-5" />
                                </div>
                            </div>
                        )}
                </div>
            )}
        </aside>
    );
}