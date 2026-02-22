"use client";

import Link from "next/link";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { User, Wallet, Bell, LogOut, Settings, User as UserIcon, ChevronDown, Sparkles, CreditCard, LifeBuoy, Megaphone, CheckCircle, Send, AlertTriangle, Clock, Play } from "lucide-react";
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
                return <Clock className="size-4 text-purple-500" />;
            case "LEAGUE_STARTING":
                return <Play className="size-4 text-green-500" />;
            default:
                return <Bell className="size-4 text-muted-foreground" />;
        }
    };

    return (
        <header className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 bg-card/60 backdrop-blur-lg border-b border-border/30">
            <div className="flex items-center gap-6">
                {/* Empty left side for now, can be used for page titles */}
            </div>
            <div className="flex items-center gap-4">
                {!isAdmin && (
                    <Link
                        href="/wallet"
                        className="flex items-center gap-2 bg-card px-4 py-1.5 rounded-xl border border-border/50 shadow-sm hover:bg-muted/50 transition-colors"
                    >
                        <Wallet className="size-5 text-primary" />
                        <span className="text-sm font-bold">
                            ${((wallet?.balanceCents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </Link>
                )}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="relative p-2 rounded-xl bg-card text-muted-foreground hover:text-foreground border border-border/50 shadow-sm transition-all hover:bg-slate-100 dark:hover:bg-slate-800">
                            <Bell className="size-5" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 max-h-[24rem] overflow-hidden flex flex-col">
                        <div className="p-3 border-b border-border flex items-center justify-between">
                            <span className="font-bold text-sm">Notifications</span>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={() => markAllRead()}
                                    className="text-xs text-primary hover:underline"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>
                        <div className="overflow-y-auto flex-1">
                            {notifications.length === 0 ? (
                                <p className="p-4 text-sm text-muted-foreground text-center">No notifications yet.</p>
                            ) : (
                                <ul className="py-1">
                                    {notifications.map((n) => (
                                        <li key={n.id}>
                                            <DropdownMenuItem asChild className="cursor-pointer">
                                                <Link
                                                    href={n.linkUrl || "#"}
                                                    className="flex items-start gap-3 px-4 py-3 hover:bg-muted/50 focus:bg-muted/50 transition-colors"
                                                    onClick={() => !n.readAt && markRead(n.id)}
                                                >
                                                    <div className="mt-0.5 shrink-0 p-1.5 bg-muted/50 rounded-full">
                                                        {getNotificationIcon(n.type)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={cn("text-sm leading-tight", n.readAt ? "font-normal text-muted-foreground" : "font-semibold text-foreground")}>
                                                            {n.title}
                                                        </p>
                                                        {n.body && <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{n.body}</p>}
                                                        <p className="text-[10px] text-muted-foreground/70 mt-1.5 font-medium">
                                                            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                                        </p>
                                                    </div>
                                                    {!n.readAt && (
                                                        <span className="size-2 rounded-full bg-primary shrink-0 mt-1.5" />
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
                <div className="h-8 w-px bg-border mx-2" />

                <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-3 pl-2 outline-none cursor-pointer group data-[state=open]:opacity-80 transition-all">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold group-hover:text-primary transition-colors">
                                {isUserLoading ? "Loading..." : user?.profile?.displayName || "Player"}
                            </p>
                            <p className="text-[10px] text-primary font-extrabold uppercase tracking-wider">
                                {isNewUser ? "Starting Journey" : "Online"}
                            </p>
                        </div>
                        <div className="relative">
                            {user?.profile?.avatarUrl ? (
                                <Image
                                    src={user.profile.avatarUrl}
                                    alt={user.profile.displayName || "Avatar"}
                                    width={40}
                                    height={40}
                                    className="h-10 w-10 rounded-xl border-2 border-primary shadow-md object-cover group-hover:ring-4 group-hover:ring-primary/10 transition-all"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent border-2 border-primary shadow-md flex items-center justify-center group-hover:ring-4 group-hover:ring-primary/10 transition-all">
                                    <User className="size-5 text-primary-foreground" />
                                </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-950 rounded-full p-0.5 shadow-sm">
                                <ChevronDown className="size-3 text-muted-foreground group-data-[state=open]:rotate-180 transition-transform duration-300" />
                            </div>
                        </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-72 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-2 mt-2">
                        <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3 mb-2 flex items-center gap-3 border border-slate-100 dark:border-slate-800">
                            {user?.profile?.avatarUrl ? (
                                <Image
                                    src={user.profile.avatarUrl}
                                    alt={user.profile.displayName || "Avatar"}
                                    width={40}
                                    height={40}
                                    className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 object-cover"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                                    <User className="size-5 text-primary" />
                                </div>
                            )}
                            <div className="flex flex-col overflow-hidden">
                                <span className="font-bold text-sm truncate">{user?.profile?.displayName || "Player"}</span>
                                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                            </div>
                            <div className="ml-auto">
                                <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                    PRO
                                </span>
                            </div>
                        </div>

                        <div className="px-2 py-1.5 flex flex-col gap-1">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2 mb-1">Account</span>

                            <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors">
                                <Link href="/profile" className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                                        <UserIcon className="size-4" />
                                    </div>
                                    <span className="font-medium">My Profile</span>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors">
                                <Link href="/profile" className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                                        <Settings className="size-4" />
                                    </div>
                                    <span className="font-medium">Settings</span>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors">
                                <Link href="/dashboard/billing" className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                                        <CreditCard className="size-4" />
                                    </div>
                                    <span className="font-medium">Billing</span>
                                </Link>
                            </DropdownMenuItem>
                        </div>

                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800 my-1" />

                        <div className="px-2 py-1.5 flex flex-col gap-1">
                            <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-amber-500/10 focus:text-amber-600 cursor-pointer transition-colors">
                                <Link href="/premium" className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-500">
                                        <Sparkles className="size-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-amber-600 dark:text-amber-500 text-sm">Upgrade Plan</span>
                                        <span className="text-[10px] text-muted-foreground">Unlock exclusive features</span>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        </div>

                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800 my-1" />

                        <div className="px-2 py-1.5 flex flex-col gap-1">
                            <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors">
                                <Link href="/support" className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                                        <LifeBuoy className="size-4" />
                                    </div>
                                    <span className="font-medium">Support</span>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem onClick={handleLogout} className="rounded-xl p-3 text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20 focus:text-red-700 cursor-pointer transition-colors mt-1">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/10">
                                        <LogOut className="size-4" />
                                    </div>
                                    <span className="font-bold">Log out</span>
                                </div>
                            </DropdownMenuItem>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
