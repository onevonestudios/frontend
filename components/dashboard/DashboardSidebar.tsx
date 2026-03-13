"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Medal, Calendar, CalendarRange, Settings,
    ShoppingBag, ChevronLeft, ChevronRight, Layers, Users, Scale, ArrowUpDown, Wallet, PieChart, FileBarChart, BadgeCheck, Megaphone, ClipboardList, TrendingUp, ShieldCheck, BookOpen, Heart, LifeBuoy
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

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

    const commonLinkClass = "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all";
    const activeLinkClass = "bg-primary text-primary-foreground shadow-md shadow-primary/20 font-bold";
    const inactiveLinkClass = "text-muted-foreground hover:bg-muted font-medium hover:text-foreground";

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
                <nav className="px-4 mt-2 mb-2 flex flex-col gap-2 overflow-y-auto scrollbar-none flex-1">
                    {isCollapsed ? (
                        visibleGroups.map((group) => (
                            <div key={group.title} className="flex flex-col gap-1 border-b border-border/50 pb-2 last:border-0">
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
                                                "justify-center px-0"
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
                                    <AccordionTrigger className="py-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:no-underline hover:text-primary opacity-70 hover:opacity-100">
                                        {group.title}
                                    </AccordionTrigger>
                                    <AccordionContent className="pb-2">
                                        <div className="flex flex-col gap-1">
                                            {group.visibleItems.map((item) => {
                                                const isActive = activePath === item.href || (item.href === "/admin/dashboard" && activePath === "/dashboard");
                                                return (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        className={cn(
                                                            commonLinkClass,
                                                            isActive ? activeLinkClass : inactiveLinkClass,
                                                            "py-2.5"
                                                        )}
                                                    >
                                                        <item.icon className="size-5 shrink-0" />
                                                        <p className="text-sm whitespace-nowrap">{item.label}</p>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    )}
                </nav>
            )}

            {/* Navigation (hide all user nav items for admins) */}
            {!isAdmin && (
                <nav className="flex-1 px-4 flex flex-col gap-1 mt-4 overflow-hidden mb-4">
                    {isNewUser && (
                        <Link
                            href="/getting-started"
                            title={isCollapsed ? "Getting started" : ""}
                            className={cn(
                                commonLinkClass,
                                activePath === "/getting-started" ? activeLinkClass : inactiveLinkClass,
                                isCollapsed ? "justify-center px-0" : ""
                            )}
                        >
                            <BookOpen className="size-5 shrink-0" />
                            {!isCollapsed && <p className="text-sm whitespace-nowrap">Getting started</p>}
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
