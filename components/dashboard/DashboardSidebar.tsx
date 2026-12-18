"use client";

import { useMemo, useSyncExternalStore } from "react";
import { PlayerMenu, RankPass } from "./PlayerMenu";
import s from "./console.module.css";
import Link from "next/link";
import {
  LayoutDashboard,
  Trophy,
  Medal,
  CalendarRange,
  ShoppingBag,
  Layers,
  Users,
  Scale,
  ArrowUpDown,
  Wallet,
  PieChart,
  FileBarChart,
  BadgeCheck,
  Megaphone,
  ClipboardList,
  TrendingUp,
  ShieldCheck,
  Heart,
  LifeBuoy,
  ArrowUpRight,
  Award,
  Gamepad2,
  BarChart3,
  Ticket,
  Shield,
  Swords,
  Activity,
  SlidersHorizontal,
  Rocket,
  CircleHelp,
  Smartphone,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { cn } from "@/lib/utils";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SidebarToggle } from "./SidebarToggle";
import { useGetAdminActionQueueQuery } from "@/lib/redux/features/adminActionQueue/adminActionQueueApiSlice";
import { adminNavPendingCount } from "@/lib/admin/actionQueueNav";

export type UserNavItem = {
  icon: typeof LayoutDashboard;
  label: string;
  href: string;
  /** When true, link is hidden unless a CL is OPEN or IN_PROGRESS */
  requiresActiveChampionsLeague?: boolean;
};

export const navItems: UserNavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Medal, label: "My Leagues", href: "/my-leagues" },
  { icon: Layers, label: "Discover Leagues", href: "/leagues" },
  {
    icon: Trophy,
    label: "CL Bracket",
    href: "/champions-league/bracket",
    requiresActiveChampionsLeague: true,
  },
  { icon: TrendingUp, label: "My Stats", href: "/stats" },
  { icon: CircleHelp, label: "Trivia", href: "/trivia" },
  { icon: Users, label: "Community", href: "/community" },
  { icon: BarChart3, label: "Scores", href: "/dashboard/scores" },
  { icon: Swords, label: "Match Room", href: "/dashboard/match-room" },
  { icon: Shield, label: "Trust Score", href: "/dashboard/trust" },
  { icon: ShoppingBag, label: "Store", href: "/store" },
];

/** Admin nav item; show only if user has any of requiredPermissions (or always for admin if none). */
export const adminNavGroups: Array<{
  title: string;
  items: Array<{
    icon: typeof LayoutDashboard;
    label: string;
    href: string;
    requiredPermissions?: string[];
  }>;
}> = [
  {
    title: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    ],
  },
  {
    title: "Competition",
    items: [
      {
        icon: CalendarRange,
        label: "Seasons",
        href: "/admin/seasons",
        requiredPermissions: ["VIEW_SEASONS"],
      },
      {
        icon: Gamepad2,
        label: "Game Versions",
        href: "/admin/game-versions",
        requiredPermissions: ["VIEW_GAME_VERSIONS"],
      },
      {
        icon: Layers,
        label: "Manage Divisions",
        href: "/admin/divisions",
        requiredPermissions: ["VIEW_DIVISIONS"],
      },
      {
        icon: Layers,
        label: "Manage Leagues",
        href: "/admin/leagues",
        requiredPermissions: ["VIEW_LEAGUES"],
      },
      {
        icon: Trophy,
        label: "Champions League",
        href: "/admin/champions-league",
        requiredPermissions: ["MANAGE_CHAMPIONS_LEAGUE"],
      },
      {
        icon: CircleHelp,
        label: "Trivia",
        href: "/admin/trivia",
        requiredPermissions: ["MANAGE_TRIVIA", "VIEW_TRIVIA"],
      },
      {
        icon: Smartphone,
        label: "FC Mobile",
        href: "/admin/fc-mobile",
        requiredPermissions: ["MANAGE_FC_MOBILE", "VIEW_FC_MOBILE"],
      },
      {
        icon: ArrowUpDown,
        label: "Promotion & Relegation",
        href: "/admin/promotion-relegation",
        requiredPermissions: ["VIEW_PROMOTION_RELEGATION"],
      },
    ],
  },
  {
    title: "Users",
    items: [
      {
        icon: Users,
        label: "Manage Users",
        href: "/admin/users",
        requiredPermissions: ["VIEW_USERS"],
      },
      {
        icon: Award,
        label: "Rank Thresholds",
        href: "/admin/rank-thresholds",
        requiredPermissions: ["SET_USER_SKILL_TIER"],
      },
      {
        icon: ShieldCheck,
        label: "Manage Admins",
        href: "/admin/admins",
        requiredPermissions: ["VIEW_ADMINS", "INVITE_ADMIN"],
      },
      {
        icon: BadgeCheck,
        label: "Skill Verification",
        href: "/admin/skill-verification",
        requiredPermissions: ["VIEW_SKILL_VERIFICATION"],
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        icon: Scale,
        label: "Disputes",
        href: "/admin/disputes",
        requiredPermissions: ["RESOLVE_DISPUTES"],
      },
      {
        icon: Swords,
        label: "Match Review",
        href: "/admin/match-review",
        requiredPermissions: ["VIEW_MATCH_REVIEWS"],
      },
      {
        icon: Activity,
        label: "Anti-Cheat",
        href: "/admin/anti-cheat",
        requiredPermissions: ["VIEW_MATCH_REVIEWS"],
      },
      {
        icon: SlidersHorizontal,
        label: "Risk Thresholds",
        href: "/admin/risk-thresholds",
        requiredPermissions: ["VIEW_MATCH_REVIEWS"],
      },
      {
        icon: LifeBuoy,
        label: "Support",
        href: "/admin/support",
        requiredPermissions: ["VIEW_SUPPORT"],
      },
      {
        icon: Rocket,
        label: "Pilot applications",
        href: "/admin/pilot-applications",
        requiredPermissions: ["VIEW_PILOT_APPLICATIONS"],
      },
      {
        icon: Megaphone,
        label: "Announcements",
        href: "/admin/announcements",
        requiredPermissions: ["VIEW_ANNOUNCEMENTS"],
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        icon: PieChart,
        label: "Analytics",
        href: "/admin/analytics",
        requiredPermissions: ["VIEW_ANALYTICS"],
      },
      {
        icon: FileBarChart,
        label: "Reporting",
        href: "/admin/reporting",
        requiredPermissions: ["VIEW_FINANCIALS"],
      },
      {
        icon: Wallet,
        label: "Wallet Transactions",
        href: "/admin/wallet/transactions",
        requiredPermissions: ["VIEW_FINANCIALS"],
      },
      {
        icon: ArrowUpRight,
        label: "Withdrawal Requests",
        href: "/admin/wallet/withdrawals",
        requiredPermissions: ["VIEW_FINANCIALS"],
      },
      {
        icon: Heart,
        label: "Support Donations",
        href: "/admin/wallet/donations",
        requiredPermissions: ["VIEW_FINANCIALS"],
      },
      {
        icon: Ticket,
        label: "Promotional Cards",
        href: "/admin/promotional-cards",
        requiredPermissions: ["VIEW_PROMOTIONAL_CARDS", "VIEW_FINANCIALS"],
      },
      {
        icon: ClipboardList,
        label: "Audit log",
        href: "/admin/audit",
        requiredPermissions: ["VIEW_AUDIT_LOG"],
      },
    ],
  },
];

interface DashboardSidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isNewUser: boolean;
  activePath?: string;
}

export function filterUserNavItemsForChampionsLeague(
  items: UserNavItem[],
  hasActiveChampionsLeague: boolean,
): UserNavItem[] {
  return items.filter(
    (item) =>
      !item.requiresActiveChampionsLeague || hasActiveChampionsLeague,
  );
}

export function hasAnyPermission(
  permissions: string[] | undefined,
  required: string[],
): boolean {
  if (required.length === 0) {
    return true;
  }
  if (!permissions || permissions.length === 0) {
    return false;
  }
  return required.some((p) => permissions.includes(p));
}

const subscribeToHydration = () => () => {};

export function DashboardSidebar({
  isCollapsed,
  setIsCollapsed,
  isNewUser,
  activePath,
}: DashboardSidebarProps) {
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const { data: user } = useGetMeQuery();

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const permissions = user?.permissions ?? [];

  const effectiveIsAdmin = mounted ? isAdmin : false;
  const effectiveIsNewUser = mounted ? isNewUser : false;

  const { data: adminActionQueue } = useGetAdminActionQueueQuery(undefined, {
    skip: !effectiveIsAdmin,
    pollingInterval: 45_000,
  });

  const { data: championsLeagues = [] } = useGetChampionsLeaguesQuery(
    undefined,
    {
      skip: !user || effectiveIsAdmin,
      pollingInterval: 60_000,
    },
  );
  const hasActiveChampionsLeague = useMemo(
    () =>
      championsLeagues.some(
        (cl) => cl.status === "OPEN" || cl.status === "IN_PROGRESS",
      ),
    [championsLeagues],
  );
  const visibleUserNavItems = useMemo(
    () =>
      filterUserNavItemsForChampionsLeague(navItems, hasActiveChampionsLeague),
    [hasActiveChampionsLeague],
  );


  const visibleGroups = adminNavGroups
    .map((group) => ({
      ...group,
      visibleItems: group.items.filter(
        (item) =>
          !item.requiredPermissions ||
          hasAnyPermission(permissions, item.requiredPermissions),
      ),
    }))
    .filter((group) => group.visibleItems.length > 0);

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border/50 bg-card/60 backdrop-blur-3xl transition-all duration-300 ease-smooth relative z-30 shrink-0",
        !effectiveIsAdmin && s.rail,
        isCollapsed ? "w-[80px]" : effectiveIsAdmin ? "w-[280px]" : "w-[248px]",
      )}
    >
      {/* Toggle Button - positioned relative to container */}
      <SidebarToggle
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 z-50 bg-card border border-border rounded-full p-1.5"
      />

      {/* Logo */}
      <div
        className={cn(
          "h-20 shrink-0 flex items-center px-6 transition-all mb-2",
          isCollapsed ? "justify-center px-0" : "",
        )}
      >
        <Link
          href="/dashboard"
          className="flex items-center gap-3.5 group cursor-pointer w-full"
        >
          <Logo
            size={isCollapsed || !effectiveIsAdmin ? "sm" : "md"}
            showText={!isCollapsed}
            className={isCollapsed ? "mx-auto [&_img]:max-w-[64px]" : ""}
          />
        </Link>
      </div>

      {/* Navigation Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-2 scrollbar-hide space-y-6">
        {/* Admin Navigation */}
        {effectiveIsAdmin ? (
          <div className="space-y-6">
            {isCollapsed ? (
              visibleGroups.map((group) => (
                <div
                  key={group.title}
                  className="flex flex-col gap-2 pb-4 border-b border-border/40 last:border-0"
                >
                  {group.visibleItems.map((item) => {
                    const isActive =
                      activePath === item.href ||
                      (item.href === "/admin/dashboard" &&
                        activePath === "/dashboard");
                    const navPending = adminNavPendingCount(item.href, adminActionQueue);
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        title={item.label}
                        className={cn(
                          "group flex items-center justify-center size-12 rounded-2xl cursor-pointer transition-all duration-300 mx-auto relative",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "size-5 shrink-0",
                            isActive
                              ? ""
                              : "group-hover:scale-110 transition-transform",
                          )}
                        />
                        {navPending > 0 && (
                          <span
                            className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-0.5 rounded-full bg-amber-500 text-[9px] font-black text-amber-950 flex items-center justify-center border-2 border-card"
                            aria-label={`${navPending} pending`}
                          >
                            {navPending > 9 ? "9+" : navPending}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              ))
            ) : (
              <Accordion
                type="multiple"
                defaultValue={visibleGroups.map((g) => g.title)}
                className="w-full space-y-2"
              >
                {visibleGroups.map((group) => (
                  <AccordionItem
                    key={group.title}
                    value={group.title}
                    className="border-b-0"
                  >
                    <AccordionTrigger className="px-3 py-2 text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:no-underline hover:text-foreground [&>svg]:size-3.5 [&>svg]:text-muted-foreground mb-1">
                      {group.title}
                    </AccordionTrigger>
                    <AccordionContent className="pb-0 pt-0">
                      <div className="space-y-1">
                        {group.visibleItems.map((item) => {
                          const isActive =
                            activePath === item.href ||
                            (item.href === "/admin/dashboard" &&
                              activePath === "/dashboard");
                          const navPending = adminNavPendingCount(item.href, adminActionQueue);
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              className={cn(
                                "group flex items-center gap-3 px-3 py-3 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden",
                                isActive
                                  ? "bg-primary/10 text-primary font-bold"
                                  : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                              )}
                            >
                              {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                              )}
                              <item.icon
                                className={cn(
                                  "size-5 shrink-0 transition-all duration-300",
                                  isActive
                                    ? "text-primary"
                                    : "group-hover:text-foreground group-hover:scale-110",
                                )}
                              />
                              <p className="text-sm whitespace-nowrap flex-1 min-w-0 truncate">
                                {item.label}
                              </p>
                              {navPending > 0 && (
                                <span className="shrink-0 min-w-[1.25rem] h-5 px-1.5 rounded-full bg-amber-500 text-[10px] font-black text-amber-950 flex items-center justify-center tabular-nums">
                                  {navPending > 99 ? "99+" : navPending}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        ) : (
          <PlayerMenu items={visibleUserNavItems} activePath={activePath}
            newPlayer={effectiveIsNewUser} collapsed={isCollapsed} />
        )}
      </div>

      {!effectiveIsAdmin && (
        <RankPass newPlayer={effectiveIsNewUser} tier={user?.skillTier}
          points={user?.rankPoints ?? 0} collapsed={isCollapsed} />
      )}
    </aside>
  );
}
