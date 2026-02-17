"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, Settings, BarChart3,
    ShoppingBag, Search, Wallet, Bell, Video, Eye, ChevronLeft, ChevronRight, User, ShieldCheck, Layers, Radio, Clock, Users
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery, useGetAllUsersQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";

const liveStreams = [
    {
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=225&fit=crop",
        title: "Grand Finals: SniperElite vs DarkKnight",
        channel: "oneVone Elite League",
        viewers: "1.2k",
    },
    {
        image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=400&h=225&fit=crop",
        title: "FC 25 Meta Tactics Tutorial - Live",
        channel: "Coach_Zizou",
        viewers: "850",
    },
    {
        image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=225&fit=crop",
        title: "Global Qualifier: Group Stage A",
        channel: "oneVone Play Official",
        viewers: "3.4k",
    },
];

const recentForm = ["W", "W", "L", "W", "W"];

const Dashboard = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 60_000,
    });

    const inProgressLeagues = useMemo(
        () => (myLeagues ?? []).filter((entry) => entry.league.status === "IN_PROGRESS"),
        [myLeagues]
    );

    const nextMatch = useMemo(() => {
        const list: { match: { id: string; scheduledDate: string; opponent: { id: string; profile?: { displayName?: string } | null } | null }; leagueName: string; leagueId: string; isLive?: boolean }[] = [];
        (myLeagues ?? []).forEach((entry) => {
            (entry.liveMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }));
            (entry.upcomingMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }));
        });
        const now = Date.now();
        const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= now || x.isLive);
        const byDate = future.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
        });
        return byDate[0] ?? null;
    }, [myLeagues]);

    const [countdownNow, setCountdownNow] = useState(() => Date.now());
    useEffect(() => {
        if (!nextMatch) return;
        const t = setInterval(() => setCountdownNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [nextMatch?.match?.id]);

    const countdown = useMemo(() => {
        if (!nextMatch?.match?.scheduledDate) return null;
        const end = new Date(nextMatch.match.scheduledDate).getTime();
        const diff = Math.max(0, end - countdownNow);
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const min = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const sec = Math.floor((diff % (1000 * 60)) / 1000);
        return { hrs, min, sec, isLive: diff <= 0 };
    }, [nextMatch?.match?.scheduledDate, countdownNow]);

    const isNewUser = !user?.profile?.bio;
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isSuperAdmin = user?.role === "SUPER_ADMIN";
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const { data: leaguesMeta } = useGetLeaguesQuery({ limit: 1 }, { skip: !isAdmin });
    const { data: leaguesInProgressMeta } = useGetLeaguesQuery({ status: "IN_PROGRESS", limit: 1 }, { skip: !isAdmin });
    const { data: leaguesRegistrationOpenMeta } = useGetLeaguesQuery({ status: "REGISTRATION_OPEN", limit: 1 }, { skip: !isAdmin });
    const { data: usersMeta } = useGetAllUsersQuery({ limit: 1 }, { skip: !isAdmin });

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 space-y-8">
                            {isNewUser && (
                                <section>
                                    <Link
                                        href="/profile"
                                        className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:bg-primary/10 transition-colors"
                                    >
                                        <p className="font-medium text-primary">Complete your profile</p>
                                        <p className="text-sm text-muted-foreground mt-0.5">Add a bio so others can get to know you.</p>
                                    </Link>
                                </section>
                            )}
                            {/* Admin: Manage Leagues (visible to ADMIN / SUPER_ADMIN) */}
                            {isAdmin && (
                                <section>
                                    <Link
                                        href="/admin/leagues"
                                        className="block relative overflow-hidden rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 p-8 hover:bg-amber-500/15 transition-colors group"
                                    >
                                        <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/20 blur-[60px] rounded-full" />
                                        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                            <div className="flex items-center gap-4">
                                                <div className="size-14 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                                                    <ShieldCheck className="size-8" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-black font-heading text-amber-800 dark:text-amber-200 mb-1">
                                                        Manage Leagues
                                                    </h2>
                                                    <p className="text-sm text-amber-700/80 dark:text-amber-300/80">
                                                        View all leagues, registrations, standings, and fixtures. Approve or reject sign-ups.
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-amber-950 font-bold rounded-xl shadow-md group-hover:bg-amber-400 transition-colors shrink-0">
                                                <Layers className="size-5" />
                                                Go to Leagues
                                            </span>
                                        </div>
                                    </Link>
                                </section>
                            )}

                            {/* Admin: Application overview (stats + league breakdown + quick links) */}
                            {isAdmin && (
                                <section>
                                    <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
                                        <BarChart3 className="size-5 text-muted-foreground" />
                                        Application overview
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total users</p>
                                            <p className="text-2xl font-black tabular-nums">{usersMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total leagues</p>
                                            <p className="text-2xl font-black tabular-nums">{leaguesMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">In progress</p>
                                            <p className="text-2xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">{leaguesInProgressMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                        <div className="rounded-2xl border border-border/50 bg-card p-5">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Registration open</p>
                                            <p className="text-2xl font-black tabular-nums text-primary">{leaguesRegistrationOpenMeta?.meta?.total ?? "—"}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <Link
                                            href="/admin/leagues"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <Layers className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Manage Leagues</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Fixtures, registrations, status</p>
                                        </Link>
                                        <Link
                                            href="/admin/users"
                                            className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition-colors flex flex-col justify-center"
                                        >
                                            <Users className="size-8 text-primary mb-2" />
                                            <p className="font-bold font-heading">Manage Users</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Roles, skill tier</p>
                                        </Link>
                                    </div>
                                </section>
                            )}

                            {/* Upcoming Match, Join Community, Browse Leagues, Active Leagues (users only) */}
                            {!isAdmin && (
                            <>
                            <section>
                                <div className="relative overflow-hidden rounded-3xl bg-card border border-border/30 p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-lg group">
                                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/20 blur-[80px] rounded-full" />
                                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-accent/10 blur-[80px] rounded-full" />

                                    <div className="relative z-10 flex-1">
                                        {nextMatch ? (
                                            <>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                                        nextMatch.isLive ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-primary/20 text-foreground"
                                                    )}>
                                                        {nextMatch.isLive ? "Live now" : "Upcoming Match"}
                                                    </span>
                                                    {nextMatch.isLive && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
                                                    <span className="text-muted-foreground text-xs font-semibold">{nextMatch.leagueName}</span>
                                                </div>
                                                <h2 className="text-3xl font-bold mb-2 font-heading">
                                                    {nextMatch.isLive ? "Live" : "Next match"} vs. {nextMatch.match.opponent?.profile?.displayName ?? "Opponent"}
                                                </h2>
                                                <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
                                                    {nextMatch.isLive
                                                        ? "Your match is in progress. Submit your result after the match ends."
                                                        : `Scheduled ${format(new Date(nextMatch.match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}`}
                                                </p>
                                                <Link href={`/league/${nextMatch.leagueId}`} className="inline-block">
                                                    <span className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all shadow-md">
                                                        <Video className="size-5" />
                                                        {nextMatch.isLive ? "Go to match" : "View league"}
                                                    </span>
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
                                                        Upcoming Match
                                                    </span>
                                                </div>
                                                <h2 className="text-3xl font-bold mb-2 font-heading">No upcoming match</h2>
                                                <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
                                                    Join a league and wait for fixtures to be generated, or check My Leagues for your schedule.
                                                </p>
                                                <Link href="/my-leagues" className="inline-block">
                                                    <span className="inline-flex items-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-bold border border-border/50 transition-all">
                                                        My Leagues
                                                    </span>
                                                </Link>
                                            </>
                                        )}
                                    </div>

                                    {/* Countdown */}
                                    {nextMatch && (
                                        <div className="relative z-10 bg-card/60 backdrop-blur-md p-8 rounded-3xl border border-border/50 w-full max-w-xs shadow-lg">
                                            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">
                                                {countdown?.isLive ? "Match in progress" : "Match begins in"}
                                            </p>
                                            {countdown?.isLive ? (
                                                <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                                                    <span className="inline-block size-3 rounded-full bg-emerald-500 animate-pulse" />
                                                    Live
                                                </div>
                                            ) : countdown ? (
                                                <div className="flex gap-4 justify-center">
                                                    {[
                                                        { value: String(countdown.hrs).padStart(2, "0"), label: "Hrs" },
                                                        { value: String(countdown.min).padStart(2, "0"), label: "Min" },
                                                        { value: String(countdown.sec).padStart(2, "0"), label: "Sec" },
                                                    ].map((item) => (
                                                        <div key={item.label} className="flex flex-col items-center">
                                                            <div className="w-14 h-14 bg-card flex items-center justify-center rounded-2xl border border-border/50 shadow-sm">
                                                                <p className="text-2xl font-bold tabular-nums">{item.value}</p>
                                                            </div>
                                                            <p className="text-[10px] mt-2 text-muted-foreground font-bold uppercase">{item.label}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Join Community & Browse League */}
                            <section>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Link
                                        href="/community"
                                        className="flex-1 flex items-center gap-4 p-6 rounded-2xl border-2 border-primary/40 bg-primary/10 hover:bg-primary/15 transition-colors group"
                                    >
                                        <div className="size-14 rounded-2xl bg-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Users className="size-7 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold font-heading">Join Community</h3>
                                            <p className="text-sm text-muted-foreground">Connect with players and stay updated.</p>
                                        </div>
                                        <ChevronRight className="size-5 text-primary shrink-0" />
                                    </Link>
                                    <Link
                                        href="/leagues"
                                        className="flex-1 flex items-center gap-4 p-6 rounded-2xl border border-border/50 bg-card hover:bg-muted/30 transition-colors group"
                                    >
                                        <div className="size-14 rounded-2xl bg-muted flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Trophy className="size-7 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold font-heading">Browse Leagues</h3>
                                            <p className="text-sm text-muted-foreground">Discover and join leagues.</p>
                                        </div>
                                        <ChevronRight className="size-5 text-muted-foreground shrink-0" />
                                    </Link>
                                </div>
                            </section>

                            {/* Active Leagues (in progress) */}
                            <section>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold flex items-center gap-2 font-heading">
                                        <Trophy className="size-5 text-accent" />
                                        Active Leagues
                                    </h3>
                                    <Link className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors" href="/my-leagues">
                                        My Leagues
                                    </Link>
                                </div>
                                {isLeaguesLoading ? (
                                    <div className="flex gap-6 overflow-x-auto pb-6">
                                        {[1, 2].map((i) => (
                                            <div key={i} className="flex-none w-72 bg-card rounded-3xl border border-border/30 overflow-hidden animate-pulse">
                                                <div className="h-28 bg-muted/50" />
                                                <div className="p-5 space-y-3">
                                                    <div className="h-5 bg-muted/50 rounded w-3/4" />
                                                    <div className="h-3 bg-muted/50 rounded w-1/2" />
                                                    <div className="h-8 bg-muted/50 rounded" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (inProgressLeagues.length === 0 && (!myLeagues || myLeagues.length === 0)) ? (
                                    <div className="rounded-3xl border border-border/30 bg-card p-8 text-center">
                                        <Trophy className="size-12 text-muted-foreground/50 mx-auto mb-3" />
                                        <p className="text-muted-foreground font-medium">No active leagues</p>
                                        <p className="text-sm text-muted-foreground mt-1">Leagues you join will appear here when the season is in progress.</p>
                                        <Link href="/leagues" className="inline-block mt-4 px-6 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90">
                                            Discover Leagues
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex gap-6 overflow-x-auto pb-6">
                                        {(inProgressLeagues.length > 0 ? inProgressLeagues : myLeagues ?? []).map(({ league, liveMatches = [], upcomingMatches = [] }) => (
                                            <div
                                                key={league.id}
                                                className="flex-none w-72 bg-card rounded-3xl border border-border/30 overflow-hidden group hover:-translate-y-1 transition-all shadow-md"
                                            >
                                                <div className="h-28 bg-gradient-to-br from-primary/20 to-emerald-500/20 flex items-center justify-center">
                                                    <Trophy className="size-12 text-primary/60" />
                                                </div>
                                                <div className="p-5">
                                                    <h4 className="font-bold mb-1">{league.name}</h4>
                                                    <p className="text-xs text-muted-foreground mb-3">
                                                        {league.division?.name ?? "—"} · {league.gameVersion}
                                                    </p>
                                                    <span className={cn(
                                                        "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-4",
                                                        league.status === "IN_PROGRESS" && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                                        league.status === "REGISTRATION_OPEN" && "bg-primary/15 text-primary",
                                                        (league.status === "REGISTRATION_CLOSED" || league.status === "COMPLETED" || !league.status) && "bg-muted text-muted-foreground"
                                                    )}>
                                                        {league.status === "IN_PROGRESS" ? "In progress" : league.status === "REGISTRATION_OPEN" ? "Registration open" : league.status ?? "—"}
                                                    </span>
                                                    {league.status === "IN_PROGRESS" && (
                                                        <div className="space-y-2 mb-4">
                                                            {liveMatches.length > 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                                                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                    <Radio className="size-3.5" />
                                                                    {liveMatches.length} live match{liveMatches.length !== 1 ? "es" : ""}
                                                                </div>
                                                            )}
                                                            {upcomingMatches.length > 0 && liveMatches.length === 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                                    <Clock className="size-3.5" />
                                                                    Next: {format(new Date(upcomingMatches[0].scheduledDate), "EEE, HH:mm")}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    <Link href={`/league/${league.id}`} className="block">
                                                        <button className="w-full py-2.5 bg-muted hover:bg-primary/20 text-foreground text-xs font-bold rounded-xl transition-colors">
                                                            Enter Hub
                                                        </button>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                            </>
                            )}
                        </div>
                </main>

                <DashboardRightSidebar
                    isCollapsed={isRightCollapsed}
                    setIsCollapsed={setIsRightCollapsed}
                    isNewUser={isNewUser}
                    liveStreams={liveStreams}
                    recentForm={recentForm}
                />
            </div>
        </RouteGuard>
    );
};

export default Dashboard;
