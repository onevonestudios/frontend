"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { usePathname } from "next/navigation";
import { User, Wallet, Bell, LogOut, User as UserIcon, ChevronDown, LifeBuoy, Megaphone, CheckCircle, Send, AlertTriangle, Clock, Play, CalendarClock, LogIn, Search, Command, Menu, Trophy, Ticket, ClipboardList } from "lucide-react";
import { Logo } from "@/components/brand";
import { useAuth } from "@/lib/hooks/useAuth";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetWalletQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkNotificationReadMutation,
    useMarkAllNotificationsReadMutation,
} from "@/lib/redux/features/notifications/notificationsApiSlice";
import type { Notification } from "@/lib/redux/features/notifications/notificationsApiSlice";
import { cn } from "@/lib/utils";
import { resolveAppLinkHref } from "@/lib/resolveAppLinkHref";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { formatDistanceToNow } from "date-fns";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    navItems,
    adminNavGroups,
    hasAnyPermission,
    filterUserNavItemsForChampionsLeague,
} from "@/components/dashboard/DashboardSidebar";
import { useGetAdminActionQueueQuery } from "@/lib/redux/features/adminActionQueue/adminActionQueueApiSlice";
import { adminNavPendingCount } from "@/lib/admin/actionQueueNav";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
    user?: any;
    isUserLoading?: boolean;
    isNewUser?: boolean;
    title?: string;
    subtitle?: string;
}

export function DashboardHeader({ user: userProp, isUserLoading: isUserLoadingProp, isNewUser: isNewUserProp }: DashboardHeaderProps) {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const { logout } = useAuth();
    const { data: meData, isLoading: isMeLoading } = useGetMeQuery(undefined, { skip: !!userProp });
    const user = userProp ?? meData;
    const isUserLoading = userProp !== undefined ? (isUserLoadingProp ?? false) : isMeLoading;
    const isNewUser = user !== undefined ? (isNewUserProp ?? !user?.profile?.displayName) : !meData?.profile?.displayName;
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !user || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const { data: adminActionQueue } = useGetAdminActionQueueQuery(undefined, {
        skip: !isAdmin,
        pollingInterval: 45_000,
    });
    const adminQueueTotal = adminActionQueue?.total ?? 0;
    const { data: championsLeagues = [] } = useGetChampionsLeaguesQuery(undefined, {
        skip: !user || isAdmin,
        pollingInterval: 60_000,
    });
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
    const { data: notifications = [] } = useGetNotificationsQuery({ limit: 15 }, { skip: !user, pollingInterval: 60_000 });
    const { data: unreadCount = 0 } = useGetUnreadCountQuery(undefined, { skip: !user, pollingInterval: 60_000 });
    const [markRead] = useMarkNotificationReadMutation();
    const [markAllRead] = useMarkAllNotificationsReadMutation();
    const [detailNotification, setDetailNotification] = useState<Notification | null>(null);
    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => {
        setHasMounted(true);
    }, []);

    const openNotificationDetail = (n: Notification) => {
        setDetailNotification(n);
        if (!n.readAt) {
            markRead(n.id);
        }
    };

    const handleLogout = () => {
        dispatch(apiSlice.util.resetApiState());
        logout();
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case "ANNOUNCEMENT":
                return <Megaphone className="size-4 text-blue-500" />;
            case "MATCH_RESULT_CONFIRMED":
                return <CheckCircle className="size-4 text-emerald-500" />;
            case "ACHIEVEMENT_UNLOCKED":
                return <Trophy className="size-4 text-amber-500" />;
            case "MATCH_RESULT_SUBMITTED":
                return <Send className="size-4 text-amber-500" />;
            case "FOLLOWED_PLAYER_MATCH":
            case "FOLLOWED_PLAYER_RESULT":
                return <UserIcon className="size-4 text-primary" />;
            case "DISPUTE_FILED":
            case "DISPUTE_RESOLVED":
                return <AlertTriangle className="size-4 text-red-500" />;
            case "MATCH_REMINDER_1H":
            case "MATCH_REMINDER_24H":
            case "MATCH_REMINDER_15M":
            case "MATCH_REMINDER_5M":
            case "MATCH_REMINDER_1M":
                return <Clock className="size-4 text-purple-500" />;
            case "MATCH_RESCHEDULE_REQUESTED":
            case "MATCH_RESCHEDULE_APPROVED":
            case "MATCH_RESCHEDULE_REJECTED":
            case "MATCH_SCHEDULE_UPDATED":
                return <CalendarClock className="size-4 text-blue-500" />;
            case "LEAGUE_STARTING":
                return <Play className="size-4 text-green-500" />;
            default:
                return <Bell className="size-4 text-muted-foreground" />;
        }
    };

    return (
        <header className="sticky top-0 z-40 flex items-center justify-between px-4 md:px-6 lg:px-8 py-3 bg-card/60 backdrop-blur-2xl border-b border-border/50">
            <div className="flex items-center flex-1 gap-4 md:gap-6">
                <div className="md:hidden flex items-center">
                    <Sheet>
                        <SheetTrigger asChild>
                            <button className="p-2 rounded-xl bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50 transition-all focus:outline-none">
                                <Menu className="size-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[280px] p-0 border-r border-border/50 bg-card/95 backdrop-blur-3xl flex flex-col h-full">
                            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                            <div className="h-[88px] flex items-center px-6 border-b border-border/10 shrink-0">
                                <Link href="/dashboard" className="flex items-center gap-3.5 w-full">
                                    <Logo size="md" />
                                </Link>
                            </div>
                            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 scrollbar-hide space-y-6">
                                {isAdmin ? (
                                    <div className="w-full space-y-8">
                                        {adminNavGroups
                                            .map((group) => ({
                                                ...group,
                                                visibleItems: group.items.filter(
                                                    (item) => !item.requiredPermissions || hasAnyPermission(user?.permissions ?? [], item.requiredPermissions)
                                                ),
                                            }))
                                            .filter((group) => group.visibleItems.length > 0)
                                            .map((group) => (
                                                <div key={group.title} className="space-y-2">
                                                    <h4 className="px-3 text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">{group.title}</h4>
                                                    <div className="space-y-1">
                                                        {group.visibleItems.map((item) => {
                                                            const isActive = pathname === item.href || (item.href === "/admin/dashboard" && pathname === "/dashboard");
                                                            const navPending = adminNavPendingCount(item.href, adminActionQueue);
                                                            return (
                                                                <Link key={item.label} href={item.href} className={cn("group flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden", isActive ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium")}>
                                                                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />}
                                                                    <item.icon className={cn("size-5 shrink-0 transition-all duration-300", isActive ? "text-primary" : "group-hover:text-foreground group-hover:scale-110")} />
                                                                    <p className="text-sm whitespace-nowrap flex-1 min-w-0 truncate">{item.label}</p>
                                                                    {navPending > 0 && (
                                                                        <span className="shrink-0 min-w-[1.25rem] h-5 px-1.5 rounded-full bg-amber-500 text-[10px] font-black text-amber-950 flex items-center justify-center tabular-nums">
                                                                            {navPending > 99 ? "99+" : navPending}
                                                                        </span>
                                                                    )}
                                                                </Link>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <div className="space-y-1 w-full">
                                        {visibleUserNavItems.map((item) => {
                                            const isActive = pathname === item.href;
                                            return (
                                                <Link key={item.label} href={item.href} className={cn("group flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden", isActive ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium")}>
                                                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />}
                                                    <item.icon className={cn("size-5 shrink-0 transition-all duration-300", isActive ? "text-primary" : "group-hover:text-foreground group-hover:scale-110")} />
                                                    <p className="text-sm whitespace-nowrap">{item.label}</p>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
                {/* <button className="hidden md:flex items-center gap-2 px-3 py-2 bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl border border-border/50 transition-all w-64 text-sm group">
 <Search className="size-4 opacity-50 group-hover:opacity-100 transition-opacity"/>
 <span className="flex-1 text-left font-medium">Search anything...</span>
 <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-background border border-border/50 text-[10px] font-mono font-bold opacity-70">
 <Command className="size-3"/> K
 </kbd>
 </button> */}
            </div>

            <div className="flex items-center gap-3 md:gap-4">
                {isAdmin && adminQueueTotal > 0 && (
                    <Link
                        href="/admin/dashboard#action-center"
                        className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3 md:px-4 md:py-2 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/15 text-amber-900 dark:text-amber-100 font-bold text-[11px] sm:text-xs md:text-sm transition-colors"
                        title="Open Action Center"
                    >
                        <ClipboardList className="size-3.5 sm:size-4 md:size-5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="tabular-nums max-sm:sr-only">{adminQueueTotal} pending</span>
                        <span className="tabular-nums sm:hidden">{adminQueueTotal}</span>
                    </Link>
                )}

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="relative p-2 rounded-xl bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20">
                            <Bell className="size-5" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-[1.25rem] px-1 rounded-full bg-red-500 text-[10px] font-black text-white flex items-center justify-center border-2 border-card animate-in zoom-in">
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 max-h-[24rem] overflow-hidden flex flex-col rounded-[1.5rem] border-border/50 bg-card/95 backdrop-blur-xl">
                        <div className="p-4 border-b border-border/50 flex items-center justify-between bg-muted/20">
                            <div className="flex items-center gap-2">
                                <span className="font-black font-heading text-sm">Notifications</span>
                                {unreadCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={() => markAllRead()}
                                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>
                        <div className="overflow-y-auto flex-1 p-2">
                            {notifications.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-8 text-center gap-3">
                                    <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                                        <Bell className="size-5 text-muted-foreground/50" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">All caught up</p>
                                        <p className="text-xs text-muted-foreground">No new notifications.</p>
                                    </div>
                                </div>
                            ) : (
                                <ul className="space-y-1">
                                    {notifications.map((n) => (
                                        <li key={n.id}>
                                            <DropdownMenuItem
                                                className={cn(
                                                    "rounded-xl cursor-pointer p-0 focus:bg-transparent",
                                                )}
                                                onSelect={() => openNotificationDetail(n)}
                                            >
                                                <div
                                                    className={cn(
                                                        "flex items-start gap-3 p-3 w-full transition-colors rounded-xl",
                                                        n.readAt ? "hover:bg-muted/50 opacity-70" : "bg-primary/5 hover:bg-primary/10",
                                                    )}
                                                >
                                                    <div className={cn(
                                                        "mt-0.5 shrink-0 p-2 rounded-xl",
                                                        n.readAt ? "bg-card border border-border/50" : "bg-background border border-primary/20"
                                                    )}>
                                                        {getNotificationIcon(n.type)}
                                                    </div>
                                                    <div className="flex-1 min-w-0 text-left">
                                                        <p className={cn("text-sm leading-tight", n.readAt ? "font-medium text-muted-foreground" : "font-bold text-foreground")}>
                                                            {n.title}
                                                        </p>
                                                        {n.body && <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{n.body}</p>}
                                                        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider mt-2">
                                                            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                                        </p>
                                                    </div>
                                                    {!n.readAt && (
                                                        <span className="size-2 rounded-full bg-primary shrink-0 mt-1.5 shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                                                    )}
                                                </div>
                                            </DropdownMenuItem>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Dialog open={!!detailNotification} onOpenChange={(open) => !open && setDetailNotification(null)}>
                    <DialogContent className="sm:max-w-md rounded-[2.5rem] p-0 border-border/50 shadow-2xl bg-card overflow-hidden outline-none">
                        {detailNotification && (
                            <div className="relative flex flex-col">
                                {/* Decorative Background */}
                                <div className={cn(
                                    "absolute top-0 left-0 right-0 h-32 opacity-20 pointer-events-none",
                                    detailNotification.readAt ? "bg-gradient-to-b from-muted to-transparent" : "bg-gradient-to-b from-primary to-transparent"
                                )} />
                                
                                <div className="p-8 sm:p-10 flex flex-col items-center text-center relative z-10">
                                    <div className={cn(
                                        "size-20 rounded-[1.5rem] flex items-center justify-center mb-6 shadow-xl border-4 rotate-3 hover:rotate-0 transition-transform duration-300",
                                        detailNotification.readAt 
                                            ? "bg-muted border-card text-muted-foreground" 
                                            : "bg-primary border-card text-primary-foreground shadow-primary/20"
                                    )}>
                                        <div className="scale-150">
                                            {getNotificationIcon(detailNotification.type)}
                                        </div>
                                    </div>
                                    
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/50 text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-4">
                                        <Clock className="size-3" />
                                        {formatDistanceToNow(new Date(detailNotification.createdAt), { addSuffix: true })}
                                    </div>

                                    <DialogTitle className="text-2xl font-black font-heading tracking-tight text-foreground mb-3 leading-tight">
                                        {detailNotification.title}
                                    </DialogTitle>
                                    
                                    <DialogDescription asChild>
                                        <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words max-h-[40vh] overflow-y-auto subtle-scrollbar w-full px-2">
                                            {detailNotification.body?.trim() || "No additional details."}
                                        </div>
                                    </DialogDescription>
                                </div>

                                <div className="p-6 bg-muted/10 border-t border-border/50 flex flex-col sm:flex-row gap-3">
                                    {detailNotification.linkUrl && detailNotification.linkUrl !== "#" ? (
                                        <>
                                            <Button variant="outline" className="flex-1 rounded-xl font-bold h-12 border-border/50 hover:bg-muted/50" onClick={() => setDetailNotification(null)}>
                                                Dismiss
                                            </Button>
                                            <Button asChild className="flex-1 rounded-xl font-bold h-12 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                                                <Link href={resolveAppLinkHref(detailNotification.linkUrl)} onClick={() => setDetailNotification(null)}>
                                                    View Details
                                                </Link>
                                            </Button>
                                        </>
                                    ) : (
                                        <Button className="w-full rounded-xl font-bold h-12 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5" onClick={() => setDetailNotification(null)}>
                                            Got it, thanks
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                <div className="h-8 w-px bg-border/50 mx-1 md:mx-2 hidden sm:block" />

                {!hasMounted ? (
                    <div
                        className="flex items-center gap-3 rounded-full md:rounded-xl p-1 md:pr-3 md:pl-1 min-h-10 min-w-[8.5rem] border border-transparent"
                        aria-hidden
                    >
                        <div className="size-9 rounded-full md:rounded-lg bg-muted/60 animate-pulse shrink-0" />
                        <div className="hidden md:flex flex-col gap-1.5 flex-1 min-w-0">
                            <div className="h-3.5 w-24 max-w-full bg-muted/60 rounded animate-pulse" />
                            <div className="h-2.5 w-16 max-w-full bg-muted/50 rounded animate-pulse" />
                        </div>
                    </div>
                ) : user ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="flex items-center gap-3 outline-none cursor-pointer group focus:ring-2 focus:ring-primary/20 rounded-full md:rounded-xl p-1 md:pr-3 md:pl-1 transition-all hover:bg-muted/50 border border-transparent hover:border-border/50 data-[state=open]:bg-muted/50 data-[state=open]:border-border/50"
                            >
                            <div className="relative">
                                <ProfileAvatar
                                    avatarUrl={user?.profile?.avatarUrl ?? null}
                                    label={user?.profile?.displayName || user?.email || "Player"}
                                    className="size-9 shrink-0 rounded-full md:rounded-lg border border-primary/20 transition-colors group-hover:ring-2 group-hover:ring-primary/30"
                                    fallbackClassName="size-9 rounded-full md:rounded-lg bg-primary/10 text-xs text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                                    alt=""
                                />
                                <div className={cn(
                                    "absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card",
                                    isNewUser ? "bg-amber-500" : "bg-emerald-500"
                                )} />
                            </div>
                            <div className="text-left hidden md:block">
                                <p className="text-sm font-bold leading-none mb-1 group-hover:text-primary transition-colors">
                                    {isUserLoading ? "Loading..." : user?.profile?.displayName || "Player"}
                                </p>
                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest leading-none">
                                    {isNewUser ? "Starting Journey" : "Online"}
                                </p>
                            </div>
                            <ChevronDown className="size-4 text-muted-foreground hidden md:block group-data-[state=open]:rotate-180 transition-transform duration-300 ml-1" />
                            </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-72 bg-card/95 backdrop-blur-xl border-border/50 rounded-[1.5rem] p-2 mt-2">
                            <div className="bg-muted/30 rounded-xl p-4 mb-2 flex items-center gap-4 border border-border/50">
                                <ProfileAvatar
                                    avatarUrl={user?.profile?.avatarUrl ?? null}
                                    label={user?.profile?.displayName || user?.email || "Player"}
                                    className="size-12 shrink-0 rounded-xl border border-primary/20 overflow-hidden"
                                    fallbackClassName="size-12 rounded-xl bg-primary/10 text-sm text-primary"
                                    alt=""
                                />
                                <div className="flex flex-col overflow-hidden">
                                    <span className="font-black font-heading text-base truncate">{user?.profile?.displayName || "Player"}</span>
                                    <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                                </div>
                            </div>

                            <div className="px-2 py-1.5 flex flex-col gap-1">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1">Account</span>

                                <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors">
                                    <Link href={isAdmin ? "/admin/profile" : "/profile"} className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-background border border-border/50 text-foreground group-hover:text-primary transition-colors">
                                            <UserIcon className="size-4" />
                                        </div>
                                        <span className="font-bold text-sm">My Profile</span>
                                    </Link>
                                </DropdownMenuItem>

                                {!isAdmin && (
                                    <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors mt-1">
                                        <Link href="/wallet" className="flex items-center gap-3 min-w-0">
                                            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-500 shrink-0">
                                                <Wallet className="size-4" />
                                            </div>
                                            <div className="flex flex-col min-w-0 text-left">
                                                <span className="font-bold text-sm">Wallet</span>
                                                <span className="text-xs text-muted-foreground font-semibold tabular-nums">
                                                    ${((wallet?.balanceCents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors mt-1">
                                    <Link href="/dashboard/promotional-cards" className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-background border border-border/50 text-foreground group-hover:text-primary transition-colors">
                                            <Ticket className="size-4" />
                                        </div>
                                        <span className="font-bold text-sm">Promo Cards</span>
                                    </Link>
                                </DropdownMenuItem>
                            </div>

                            {!isAdmin && (
                                <>
                                    <DropdownMenuSeparator className="bg-border/50 my-1" />
                                    <div className="px-2 py-1.5 flex flex-col gap-1">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1">Help</span>
                                        <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors">
                                            <Link href="/support" className="flex items-center gap-3">
                                                <div className="p-1.5 rounded-lg bg-background border border-border/50 text-foreground group-hover:text-primary transition-colors">
                                                    <LifeBuoy className="size-4" />
                                                </div>
                                                <span className="font-bold text-sm">Support</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    </div>
                                </>
                            )}

                            <DropdownMenuSeparator className="bg-border/50 my-1" />

                            <div className="px-2 py-1.5 flex flex-col gap-1">
                                <DropdownMenuItem onClick={handleLogout} className="rounded-xl p-3 text-red-600 focus:bg-red-500/10 focus:text-red-600 cursor-pointer transition-colors mt-1 group">
                                    <div className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-red-500/10 text-red-600 group-hover:bg-red-500 group-hover:text-white transition-colors">
                                            <LogOut className="size-4" />
                                        </div>
                                        <span className="font-bold text-sm">Log out</span>
                                    </div>
                                </DropdownMenuItem>
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <Link
                        href="/signin"
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-xl font-bold hover:scale-105 transition-all text-sm uppercase tracking-wide"
                    >
                        <LogIn className="size-4" />
                        <span>Sign In</span>
                    </Link>
                )}
            </div>
        </header>
    );
}
