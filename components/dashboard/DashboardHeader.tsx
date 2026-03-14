"use client";

import Link from "next/link";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { User, Wallet, Bell, LogOut, User as UserIcon, ChevronDown, LifeBuoy, Megaphone, CheckCircle, Send, AlertTriangle, Clock, Play, CalendarClock, LogIn, Search, Command } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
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
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { openSupportChat } from "@/components/support/SupportChatWidget";

interface DashboardHeaderProps {
    user?: any;
    isUserLoading?: boolean;
    isNewUser?: boolean;
    title?: string;
    subtitle?: string;
}

export function DashboardHeader({ user: userProp, isUserLoading: isUserLoadingProp, isNewUser: isNewUserProp }: DashboardHeaderProps) {
    const dispatch = useDispatch();
    const { logout } = useAuth();
    const { data: meData, isLoading: isMeLoading } = useGetMeQuery(undefined, { skip: !!userProp });
    const user = userProp ?? meData;
    const isUserLoading = userProp !== undefined ? (isUserLoadingProp ?? false) : isMeLoading;
    const isNewUser = user !== undefined ? (isNewUserProp ?? !user?.profile?.displayName) : !meData?.profile?.displayName;
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !user || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const { data: notifications = [] } = useGetNotificationsQuery({ limit: 15 }, { skip: !user, pollingInterval: 60_000 });
    const { data: unreadCount = 0 } = useGetUnreadCountQuery(undefined, { skip: !user, pollingInterval: 60_000 });
    const [markRead] = useMarkNotificationReadMutation();
    const [markAllRead] = useMarkAllNotificationsReadMutation();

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
            case "MATCH_RESULT_SUBMITTED":
                return <Send className="size-4 text-amber-500" />;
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
        <header className="sticky top-0 z-40 flex items-center justify-between px-6 lg:px-8 py-3 bg-card/60 backdrop-blur-2xl border-b border-border/50">
            <div className="flex items-center flex-1 gap-6">
                {/* Search Bar / Command Palette Trigger */}
                <button className="hidden md:flex items-center gap-2 px-3 py-2 bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl border border-border/50 transition-all w-64 text-sm group">
                    <Search className="size-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                    <span className="flex-1 text-left font-medium">Search anything...</span>
                    <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-background border border-border/50 text-[10px] font-mono font-bold opacity-70">
                        <Command className="size-3" /> K
                    </kbd>
                </button>
            </div>
            
            <div className="flex items-center gap-3 md:gap-4">
                {!isAdmin && (
                    <Link
                        href="/wallet"
                        className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 md:px-4 md:py-2 rounded-xl border border-emerald-500/20 shadow-sm hover:bg-emerald-500/20 transition-colors group"
                    >
                        <Wallet className="size-4 md:size-5 text-emerald-600 dark:text-emerald-500 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                            ${((wallet?.balanceCents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </Link>
                )}
                
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="relative p-2 rounded-xl bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/20">
                            <Bell className="size-5" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-[1.25rem] px-1 rounded-full bg-red-500 text-[10px] font-black text-white flex items-center justify-center shadow-sm border-2 border-card animate-in zoom-in">
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 max-h-[24rem] overflow-hidden flex flex-col rounded-[1.5rem] border-border/50 shadow-2xl bg-card/95 backdrop-blur-xl">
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
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer">
                                                <Link
                                                    href={n.linkUrl || "#"}
                                                    className={cn(
                                                        "flex items-start gap-3 p-3 transition-colors",
                                                        n.readAt ? "hover:bg-muted/50 focus:bg-muted/50 opacity-70" : "bg-primary/5 hover:bg-primary/10 focus:bg-primary/10"
                                                    )}
                                                    onClick={() => !n.readAt && markRead(n.id)}
                                                >
                                                    <div className={cn(
                                                        "mt-0.5 shrink-0 p-2 rounded-xl shadow-sm",
                                                        n.readAt ? "bg-card border border-border/50" : "bg-background border border-primary/20"
                                                    )}>
                                                        {getNotificationIcon(n.type)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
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
                                                </Link>
                                            </DropdownMenuItem>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="h-8 w-px bg-border/50 mx-1 md:mx-2 hidden sm:block" />

                {user ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger className="flex items-center gap-3 outline-none cursor-pointer group focus:ring-2 focus:ring-primary/20 rounded-full md:rounded-xl p-1 md:pr-3 md:pl-1 transition-all hover:bg-muted/50 border border-transparent hover:border-border/50 data-[state=open]:bg-muted/50 data-[state=open]:border-border/50">
                            <div className="relative">
                                {user?.profile?.avatarUrl ? (
                                    <Image
                                        src={user.profile.avatarUrl}
                                        alt={user.profile.displayName || "Avatar"}
                                        width={36}
                                        height={36}
                                        className="size-9 rounded-full md:rounded-lg border border-border shadow-sm object-cover group-hover:border-primary/50 transition-colors"
                                    />
                                ) : (
                                    <div className="size-9 rounded-full md:rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-sm">
                                        <User className="size-4" />
                                    </div>
                                )}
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
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-72 bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl rounded-[1.5rem] p-2 mt-2">
                            <div className="bg-muted/30 rounded-xl p-4 mb-2 flex items-center gap-4 border border-border/50">
                                {user?.profile?.avatarUrl ? (
                                    <Image
                                        src={user.profile.avatarUrl}
                                        alt={user.profile.displayName || "Avatar"}
                                        width={48}
                                        height={48}
                                        className="size-12 rounded-xl border border-border object-cover shadow-sm"
                                    />
                                ) : (
                                    <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary shadow-inner">
                                        <User className="size-6" />
                                    </div>
                                )}
                                <div className="flex flex-col overflow-hidden">
                                    <span className="font-black font-heading text-base truncate">{user?.profile?.displayName || "Player"}</span>
                                    <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                                </div>
                            </div>

                            <div className="px-2 py-1.5 flex flex-col gap-1">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1">Account</span>

                                <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors">
                                    <Link href={isAdmin ? "/admin/profile" : "/profile"} className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-background border border-border/50 shadow-sm text-foreground group-hover:text-primary transition-colors">
                                            <UserIcon className="size-4" />
                                        </div>
                                        <span className="font-bold text-sm">My Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                            </div>

                            {!isAdmin && (
                                <>
                                    <DropdownMenuSeparator className="bg-border/50 my-1" />
                                    <div className="px-2 py-1.5 flex flex-col gap-1">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1">Help</span>
                                        <DropdownMenuItem
                                            className="rounded-xl p-3 focus:bg-muted cursor-pointer transition-colors"
                                            onClick={() => openSupportChat()}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-1.5 rounded-lg bg-background border border-border/50 shadow-sm text-foreground group-hover:text-primary transition-colors">
                                                    <LifeBuoy className="size-4" />
                                                </div>
                                                <span className="font-bold text-sm">Support</span>
                                            </div>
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
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all text-sm uppercase tracking-wide"
                    >
                        <LogIn className="size-4" />
                        <span>Sign In</span>
                    </Link>
                )}
            </div>
        </header>
    );
}
