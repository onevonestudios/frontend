"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trophy, Clock, Users, Video, Megaphone,
    ChevronRight, Send, CheckCircle, Activity, Pin,
    ArrowRight,
    Gamepad2,
    Calendar,
    Medal,
    Wallet,
    Sparkles,
    Swords,
    TrendingUp,
    Zap,
    AlertCircle,
    ArrowUpRight
} from "lucide-react";
import { useGetAnnouncementsForDashboardQuery, type Announcement } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { useGetNotificationsQuery } from "@/lib/redux/features/notifications/notificationsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { useGetWalletQuery } from "@/lib/redux/features/wallet/walletApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { format } from "date-fns";
import { getLeaguePath } from "@/types/league";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const ONBOARDING_TUTORIAL_SEEN_KEY = "onboarding_tutorial_seen";

const Dashboard = () => {
    const router = useRouter();
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [showOnboardingModal, setShowOnboardingModal] = useState(false);
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: wallet } = useGetWalletQuery(undefined, { skip: !user });
    const { data: myLeagues, isLoading: isLeaguesLoading } = useGetMyLeaguesQuery(undefined, { pollingInterval: 30_000 });
    const { data: myChampionsLeagues } = useGetMyChampionsLeaguesQuery(undefined, { pollingInterval: 30_000, skip: !user });

    // Redirect admins
    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [user?.role, router]);

    // Onboarding check
    useEffect(() => {
        if (!user || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") return;
        if (typeof window !== "undefined" && !window.localStorage.getItem(ONBOARDING_TUTORIAL_SEEN_KEY)) {
            setShowOnboardingModal(true);
        }
    }, [user]);

    const setTutorialSeenAndClose = () => {
        if (typeof window !== "undefined") window.localStorage.setItem(ONBOARDING_TUTORIAL_SEEN_KEY, "true");
        setShowOnboardingModal(false);
    };

    // Data Aggregation
    const nextMatch = useMemo(() => {
        const list: { match: any; leagueName: string; leagueId: string; isLive?: boolean; isChampionsLeague?: boolean; championsLeagueId?: string }[] = [];
        (myLeagues ?? []).forEach((entry) => {
            (entry.liveMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }));
            (entry.upcomingMatches ?? []).forEach((m) => list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }));
        });
        (myChampionsLeagues ?? []).forEach((entry) => {
            if (entry.nextMatch?.scheduledDate) {
                list.push({
                    match: entry.nextMatch,
                    leagueName: entry.championsLeague.name,
                    leagueId: entry.championsLeague.id,
                    isLive: entry.nextMatch.status === 'IN_PLAY',
                    isChampionsLeague: true,
                    championsLeagueId: entry.championsLeague.id
                });
            }
        });
        const now = Date.now();
        const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= now || x.isLive);
        return future.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
        })[0] ?? null;
    }, [myLeagues, myChampionsLeagues]);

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
        return {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hrs: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            min: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            sec: Math.floor((diff % (1000 * 60)) / 1000),
            isLive: diff <= 0
        };
    }, [nextMatch?.match?.scheduledDate, countdownNow]);

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);
    const { data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, { skip: !user, refetchOnMountOrArgChange: true });
    const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });
    const { data: notifications = [] } = useGetNotificationsQuery({ limit: 10 }, { skip: !user });
    
    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => h.result === "win" ? "W" : h.result === "loss" ? "L" : "D");
    }, [myMatchHistory]);

    const personalStats = useMemo(() => combinedStats ? { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate } : null, [combinedStats]);

    const getTimeGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20 font-display">
                <DashboardSidebar isCollapsed={isLeftCollapsed} setIsCollapsed={setIsLeftCollapsed} isNewUser={isNewUser} activePath="/dashboard" />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className="flex-1 p-6 lg:p-10 space-y-10 max-w-[1800px] mx-auto w-full">
                        
                        {/* Greeting & Header */}
                        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                                    {getTimeGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">{user?.profile?.displayName ?? "Player"}</span>
                                </h1>
                                <p className="text-muted-foreground font-medium">Here's what's happening in your arena today.</p>
                            </div>
                            
                            <div className="flex gap-3">
                                <Link href="/leagues" className="group flex items-center gap-2 px-5 py-2.5 bg-card border border-border/50 rounded-xl shadow-sm hover:border-primary/30 transition-all">
                                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <Trophy className="size-4" />
                                    </div>
                                    <span className="text-sm font-bold">Find League</span>
                                </Link>
                                <Link href="/wallet" className="group flex items-center gap-2 px-5 py-2.5 bg-card border border-border/50 rounded-xl shadow-sm hover:border-emerald-500/30 transition-all">
                                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                        <Wallet className="size-4" />
                                    </div>
                                    <span className="text-sm font-bold">${((wallet?.balanceCents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                                </Link>
                            </div>
                        </div>

                        {/* Bento Grid Layout */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            
                            {/* HERO SECTION (Span 8) */}
                            <div className="md:col-span-12 lg:col-span-8 space-y-6">
                                {/* Primary Action Card */}
                                <div className={cn(
                                    "relative overflow-hidden rounded-[2.5rem] p-8 min-h-[340px] flex flex-col justify-between shadow-2xl transition-all group",
                                    nextMatch?.isLive 
                                        ? "bg-emerald-950 border-emerald-500/30"
                                        : pendingActions.toSubmit.length > 0
                                            ? "bg-amber-950 border-amber-500/30"
                                            : "bg-slate-950 border-slate-800"
                                )}>
                                    {/* Dynamic Backgrounds */}
                                    <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 pointer-events-none" />
                                    <div className={cn(
                                        "absolute -top-24 -right-24 w-96 h-96 blur-[100px] rounded-full pointer-events-none transition-colors duration-700",
                                        nextMatch?.isLive ? "bg-emerald-500/20" : pendingActions.toSubmit.length > 0 ? "bg-amber-500/20" : "bg-primary/20"
                                    )} />
                                    
                                    <div className="relative z-10 flex items-start justify-between">
                                        <div className="space-y-4">
                                            {nextMatch?.isLive ? (
                                                <Badge className="bg-emerald-500 text-white border-none animate-pulse px-3 py-1 text-xs uppercase tracking-widest">Live Match</Badge>
                                            ) : pendingActions.toSubmit.length > 0 ? (
                                                <Badge className="bg-amber-500 text-white border-none px-3 py-1 text-xs uppercase tracking-widest">Action Required</Badge>
                                            ) : nextMatch ? (
                                                <Badge variant="outline" className="text-white border-white/20 px-3 py-1 text-xs uppercase tracking-widest">Upcoming</Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-white/10 text-white border-none px-3 py-1 text-xs uppercase tracking-widest">Status</Badge>
                                            )}
                                            
                                            <div className="space-y-2">
                                                <h2 className="text-4xl sm:text-5xl font-black font-heading text-white tracking-tight leading-none">
                                                    {nextMatch?.isLive ? "Match in Progress" 
                                                     : pendingActions.toSubmit.length > 0 ? "Pending Results" 
                                                     : nextMatch ? "Next Challenge" 
                                                     : "Ready to Compete"}
                                                </h2>
                                                <p className="text-white/60 font-medium max-w-lg text-lg">
                                                    {nextMatch?.isLive ? "Focus up! Play your sets and report the score immediately after." 
                                                     : pendingActions.toSubmit.length > 0 ? `You have ${pendingActions.toSubmit.length} match result(s) waiting to be reported.` 
                                                     : nextMatch ? `Scheduled against ${nextMatch.match.opponent?.profile?.displayName} in ${nextMatch.leagueName}.` 
                                                     : "No active matches scheduled. Join a league to start your journey."}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {/* Dynamic Icon/Graphic */}
                                        <div className="hidden sm:block">
                                            {nextMatch?.isLive ? (
                                                <div className="size-20 rounded-full bg-emerald-500/20 flex items-center justify-center animate-pulse">
                                                    <Swords className="size-10 text-emerald-400" />
                                                </div>
                                            ) : pendingActions.toSubmit.length > 0 ? (
                                                <div className="size-20 rounded-full bg-amber-500/20 flex items-center justify-center">
                                                    <AlertCircle className="size-10 text-amber-400" />
                                                </div>
                                            ) : (
                                                <div className="size-20 rounded-full bg-white/10 flex items-center justify-center">
                                                    <Gamepad2 className="size-10 text-white/80" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Area */}
                                    <div className="relative z-10 pt-8">
                                        {nextMatch ? (
                                            <div className="flex flex-wrap items-center gap-4">
                                                <Button className={cn("h-14 px-8 rounded-2xl font-black uppercase tracking-wide text-sm shadow-xl hover:-translate-y-1 transition-all", nextMatch.isLive ? "bg-emerald-500 hover:bg-emerald-400 text-white" : "bg-white text-black hover:bg-white/90")} asChild>
                                                    <Link href={nextMatch.isChampionsLeague ? `/champions-league/bracket?championsLeagueId=${nextMatch.championsLeagueId}` : `/league/${nextMatch.leagueId}`}>
                                                        {nextMatch.isLive ? "Enter Match Hub" : "View Match Details"}
                                                    </Link>
                                                </Button>
                                                {!nextMatch.isLive && countdown && (
                                                    <div className="flex gap-2 text-white/80 font-mono text-sm bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                                                        <Clock className="size-4" />
                                                        <span>{countdown.days}d {countdown.hrs}h {countdown.min}m</span>
                                                    </div>
                                                )}
                                            </div>
                                        ) : pendingActions.toSubmit.length > 0 ? (
                                            <Button className="h-14 px-8 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-black uppercase tracking-wide text-sm shadow-xl shadow-amber-900/20 hover:-translate-y-1 transition-all" asChild>
                                                <Link href={`/league/${pendingActions.toSubmit[0].leagueId}`}>
                                                    Resolve Actions <ArrowRight className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button className="h-14 px-8 rounded-2xl bg-white text-black hover:bg-white/90 font-black uppercase tracking-wide text-sm shadow-xl hover:-translate-y-1 transition-all" asChild>
                                                <Link href="/leagues">
                                                    Browse Leagues <Trophy className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Active Leagues Strip */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {(myLeagues || []).slice(0, 2).map(({ league, liveMatches }) => (
                                        <Link 
                                            key={league.id} 
                                            href={getLeaguePath(league.id, { seasonTier: league.season ? { season: { name: league.season.name } } : undefined, division: league.division, gameVersion: league.gameVersion })}
                                            className="group flex items-center justify-between p-5 rounded-[1.5rem] bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-primary/20 transition-all"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                    <Trophy className="size-6" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold font-heading text-lg leading-tight">{league.name}</h3>
                                                    <p className="text-xs text-muted-foreground font-medium">{league.division.name}</p>
                                                </div>
                                            </div>
                                            {liveMatches && liveMatches.length > 0 && (
                                                <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20 animate-pulse">
                                                    Live
                                                </div>
                                            )}
                                        </Link>
                                    ))}
                                    {(myLeagues?.length || 0) < 2 && (
                                        <Link href="/leagues" className="flex items-center justify-center p-5 rounded-[1.5rem] border border-dashed border-border/60 hover:border-primary/40 hover:bg-muted/30 transition-all gap-2 text-muted-foreground hover:text-primary">
                                            <Sparkles className="size-5" />
                                            <span className="font-bold text-sm">Join another league</span>
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {/* SIDEBAR STATS SECTION (Span 4) */}
                            <div className="md:col-span-12 lg:col-span-4 space-y-6">
                                {/* Rank/Eligibility Card */}
                                <div className="rounded-[2.5rem] bg-gradient-to-b from-card to-muted/20 border border-border/50 p-6 shadow-sm">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Current Standing</h3>
                                        <div className="p-2 bg-muted rounded-full">
                                            <Activity className="size-4 text-muted-foreground" />
                                        </div>
                                    </div>
                                    <div className="text-center py-4">
                                        {myEligibility ? (
                                            <>
                                                <div className="inline-flex p-4 rounded-3xl bg-primary/10 text-primary mb-4 ring-4 ring-primary/5">
                                                    <Medal className="size-12" />
                                                </div>
                                                <h2 className="text-3xl font-black font-heading tracking-tight mb-1">{myEligibility.label}</h2>
                                                <p className="text-sm text-muted-foreground font-medium">{myEligibility.seasonName} Season</p>
                                            </>
                                        ) : (
                                            <div className="py-8">
                                                <p className="text-muted-foreground font-medium">No rank data yet</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-border/50 grid grid-cols-2 gap-4">
                                        <div className="text-center">
                                            <p className="text-xs text-muted-foreground font-bold uppercase mb-1">Win Rate</p>
                                            <p className="text-xl font-black text-foreground">{personalStats?.winRate ?? 0}%</p>
                                        </div>
                                        <div className="text-center border-l border-border/50">
                                            <p className="text-xs text-muted-foreground font-bold uppercase mb-1">Matches</p>
                                            <p className="text-xl font-black text-foreground">{personalStats?.matchesPlayed ?? 0}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Form & Announcements */}
                                <div className="space-y-4">
                                    <div className="bg-card rounded-[1.5rem] border border-border/50 p-5 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Recent Form</h4>
                                            <TrendingUp className="size-4 text-muted-foreground" />
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            {recentForm.length > 0 ? recentForm.map((r, i) => (
                                                <div key={i} className={cn(
                                                    "flex-1 h-10 rounded-lg flex items-center justify-center text-xs font-black",
                                                    r === "W" ? "bg-emerald-500 text-white" : r === "L" ? "bg-red-500/10 text-red-500" : "bg-muted text-muted-foreground"
                                                )}>
                                                    {r}
                                                </div>
                                            )) : <span className="text-xs text-muted-foreground w-full text-center py-2">No recent matches</span>}
                                        </div>
                                    </div>

                                    {/* Mini Announcements */}
                                    {dashboardAnnouncements.length > 0 && (
                                        <div className="bg-orange-500/5 rounded-[1.5rem] border border-orange-500/10 p-5">
                                            <div className="flex items-center gap-2 mb-3 text-orange-600 dark:text-orange-400">
                                                <Megaphone className="size-4" />
                                                <h4 className="text-xs font-bold uppercase tracking-widest">Latest News</h4>
                                            </div>
                                            <div className="space-y-3">
                                                {dashboardAnnouncements.slice(0, 2).map(a => (
                                                    <div key={a.id} onClick={() => setSelectedAnnouncement(a)} className="cursor-pointer hover:bg-orange-500/5 p-2 -mx-2 rounded-lg transition-colors">
                                                        <p className="text-sm font-bold text-foreground line-clamp-1">{a.title}</p>
                                                        <p className="text-[10px] text-muted-foreground mt-0.5">{format(new Date(a.createdAt), "MMM d")}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Quick Access Footer */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { icon: Users, label: "Community", desc: "Find players", href: "/community", color: "text-blue-500", bg: "bg-blue-500/10" },
                                { icon: Trophy, label: "Tournaments", desc: "View brackets", href: "/champions-league", color: "text-amber-500", bg: "bg-amber-500/10" },
                                { icon: Video, label: "Streams", desc: "Watch live", href: "/community", color: "text-purple-500", bg: "bg-purple-500/10" },
                                { icon: Zap, label: "Support", desc: "Get help", href: "/support", color: "text-rose-500", bg: "bg-rose-500/10" },
                            ].map((item, i) => (
                                <Link key={i} href={item.href} className="group p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/20 hover:shadow-lg transition-all flex items-center gap-4">
                                    <div className={cn("size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", item.bg, item.color)}>
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{item.label}</p>
                                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                                    </div>
                                    <ArrowUpRight className="ml-auto size-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                </Link>
                            ))}
                        </div>

                    </div>
                </main>

                <DashboardRightSidebar isCollapsed={isRightCollapsed} setIsCollapsed={setIsRightCollapsed} isNewUser={isNewUser} recentForm={recentForm} personalStats={personalStats} nextSeasonEligibility={myEligibility?.label} />
            </div>

            {/* Announcement Modal */}
            <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
                <DialogContent className="max-w-2xl bg-card/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-8">
                    {selectedAnnouncement && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center gap-2 mb-2 text-orange-500">
                                    <Megaphone className="size-5" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Announcement</span>
                                </div>
                                <DialogTitle className="text-3xl font-black font-heading">{selectedAnnouncement.title}</DialogTitle>
                                <DialogDescription>{format(new Date(selectedAnnouncement.createdAt), "MMMM do, yyyy")}</DialogDescription>
                            </DialogHeader>
                            <div className="prose prose-sm dark:prose-invert max-w-none mt-4">
                                <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{selectedAnnouncement.body}</p>
                            </div>
                            <div className="mt-8 flex justify-end">
                                <Button onClick={() => setSelectedAnnouncement(null)} className="rounded-xl font-bold">Dismiss</Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Onboarding Modal */}
            <Dialog open={showOnboardingModal} onOpenChange={(open) => !open && setTutorialSeenAndClose()}>
                <DialogContent className="max-w-md bg-card border-border/50 rounded-[2rem] p-8 text-center">
                    <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 text-primary">
                        <Trophy className="size-10" />
                    </div>
                    <DialogTitle className="text-2xl font-black font-heading mb-2">Welcome to the Arena</DialogTitle>
                    <DialogDescription className="mb-8">Your competitive journey starts here. Join a league to begin.</DialogDescription>
                    <Button onClick={() => { setTutorialSeenAndClose(); router.push("/leagues"); }} className="w-full h-12 rounded-xl font-black uppercase tracking-wide shadow-lg shadow-primary/25">Find a League</Button>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default Dashboard;