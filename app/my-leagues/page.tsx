"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
    Trophy, Calendar, ChevronRight, Loader2, AlertCircle, User, Clock, Radio, LogOut, CalendarPlus, Medal, Activity,
} from "lucide-react";
import { getToken, ACCESS_TOKEN_KEY } from "@/lib/redux/api/apiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useWithdrawRegistrationMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getMyLeagueTierSortRank } from "@/types/league";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { isDummyDataEnabled } from "@/lib/dummy/dashboard";
import {
    DUMMY_MY_LEAGUES,
    DUMMY_MY_CHAMPIONS_LEAGUES,
} from "@/lib/dummy/my-leagues";
import { DUMMY_RECENT_FORM, DUMMY_PERSONAL_STATS } from "@/lib/dummy/dashboard";
import { MyLeaguesAllSection } from "@/components/my-leagues/MyLeaguesAllSection";

const INITIAL_MATCHES = 2;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, 
    });
    const { data: myChampionsLeagues = [], isLoading: isChampionsLeaguesLoading } = useGetMyChampionsLeaguesQuery(
        undefined,
        { skip: !user, pollingInterval: 30_000 },
    );
    const [withdrawRegistration, { isLoading: isWithdrawing }] = useWithdrawRegistrationMutation();

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    const [calendarUrls, setCalendarUrls] = useState<{
        apple: string;
        google: string;
        outlook: string;
        download: string;
    } | null>(null);
    const [calendarUrlsLoading, setCalendarUrlsLoading] = useState(false);
    const [leaveConfirm, setLeaveConfirm] = useState<{ registrationId: string; leagueName: string } | null>(null);
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();

    useEffect(() => {
        if (!isCalendarModalOpen || !user) return;
        let cancelled = false;
        (async () => {
            setCalendarUrlsLoading(true);
            try {
                const token = getToken(ACCESS_TOKEN_KEY);
                if (!token) {
                    throw new Error("Not signed in");
                }
                const res = await fetch("/api/v1/users/me/calendar-feed", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const json = (await res.json()) as {
                    status?: boolean;
                    message?: string;
                    data?: {
                        webcalUrl: string;
                        googleCalendarUrl: string;
                        outlookUrl: string;
                        downloadUrl: string;
                    };
                };
                if (!res.ok || !json.status || !json.data) {
                    throw new Error(json.message || "Failed to load calendar feed");
                }
                const d = json.data;
                if (!cancelled) {
                    setCalendarUrls({
                        apple: d.webcalUrl,
                        google: d.googleCalendarUrl,
                        outlook: d.outlookUrl,
                        download: d.downloadUrl,
                    });
                }
            } catch {
                if (!cancelled) {
                    setCalendarUrls(null);
                    toast.error("Could not load calendar subscription links");
                }
            } finally {
                if (!cancelled) setCalendarUrlsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [isCalendarModalOpen, user]);

    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) {
            return isDummyDataEnabled() ? DUMMY_RECENT_FORM : [];
        }
        return myMatchHistory.slice(0, 5).map((h) =>
            h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"
        );
    }, [myMatchHistory]);

    const personalStats = useMemo(() => {
        if (combinedStats) return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
        return isDummyDataEnabled() ? DUMMY_PERSONAL_STATS : null;
    }, [combinedStats]);

    const handleLeaveLeague = async (registrationId: string) => {
        try {
            await withdrawRegistration(registrationId).unwrap();
            toast.success("You have left the league");
            setLeaveConfirm(null);
            refetch();
        } catch (err: unknown) {
            const raw = err && typeof err === "object" && "data" in err && (err as { data?: { message?: unknown } }).data?.message;
            const message = typeof raw === "string" ? raw : "Failed to leave league";
            toast.error(message);
        }
    };

    const statusOrder: Record<string, number> = {
        IN_PROGRESS: 0,
        REGISTRATION_CLOSED: 1,
        REGISTRATION_OPEN: 2,
        COMPLETED: 3,
        DRAFT: 4,
        CANCELLED: 5,
    };
    const sortedMyLeagues = useMemo(() => {
        const source = isDummyDataEnabled() && (!myLeagues || myLeagues.length === 0)
            ? DUMMY_MY_LEAGUES
            : (myLeagues ?? []);
        if (!source.length) return source;
        return [...source].sort((a, b) => {
            const aSeason = a.league.season?.startDate ? new Date(a.league.season.startDate).getTime() : 0;
            const bSeason = b.league.season?.startDate ? new Date(b.league.season.startDate).getTime() : 0;
            if (bSeason !== aSeason) {
                return bSeason - aSeason;
            }
            const ta = getMyLeagueTierSortRank(a.league);
            const tb = getMyLeagueTierSortRank(b.league);
            if (ta !== tb) {
                return ta - tb;
            }
            const aDiv = typeof a.league.division?.order === "number" ? a.league.division.order : 999;
            const bDiv = typeof b.league.division?.order === "number" ? b.league.division.order : 999;
            if (aDiv !== bDiv) {
                return aDiv - bDiv;
            }
            const aRank = statusOrder[a.league.status] ?? 99;
            const bRank = statusOrder[b.league.status] ?? 99;
            return aRank - bRank;
        });
    }, [myLeagues]);

    const visibleMyLeagues = useMemo(
        () => sortedMyLeagues.filter(({ league }) => league.status !== "DRAFT"),
        [sortedMyLeagues]
    );

    const displayChampionsLeagues = isDummyDataEnabled() && myChampionsLeagues.length === 0
        ? DUMMY_MY_CHAMPIONS_LEAGUES
        : myChampionsLeagues;

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/my-leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1400px] mx-auto w-full">
                        {/* Header Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-border/50">
                            <div>
                                <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight mb-2">
                                    My Leagues
                                </h1>
                                <p className="text-muted-foreground font-medium text-sm max-w-lg">
                                    Track your fixtures, match history, and real-time form across all your active competitions.
                                </p>
                            </div>
                            <Button
                                onClick={() => setIsCalendarModalOpen(true)}
                                className="h-12 px-6 rounded-xl font-bold gap-2 bg-card border border-border/50 hover:bg-muted text-foreground transition-all shrink-0 shadow-sm"
                            >
                                <CalendarPlus className="size-4 text-primary" />
                                Sync Calendar
                            </Button>
                        </div>

                        {/* Stats Overview */}
                        {!isNewUser && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                        <Medal className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Matches Played</p>
                                        <p className="text-2xl font-black font-heading leading-none">{personalStats?.matchesPlayed ?? "—"}</p>
                                    </div>
                                </div>
                                
                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                                        <Trophy className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Global Win Rate</p>
                                        <p className="text-2xl font-black font-heading leading-none">{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</p>
                                    </div>
                                </div>

                                <div className="bg-card border border-border/50 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:border-border transition-colors">
                                    <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
                                        <Activity className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Recent Form</p>
                                        <div className="flex gap-1.5">
                                            {recentForm.length > 0 ? recentForm.map((r, i) => (
                                                <span 
                                                    key={i} 
                                                    className={cn(
                                                        "w-6 h-6 rounded flex items-center justify-center text-[10px] font-black",
                                                        r === "W" ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : 
                                                        r === "L" ? "bg-red-500/20 text-red-600 dark:text-red-400" : 
                                                        "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                                    )}
                                                >
                                                    {r}
                                                </span>
                                            )) : <span className="text-xs text-muted-foreground italic">No matches</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Champions League Section — only while loading (live API) or when there are entries */}
                        {user &&
                            (displayChampionsLeagues.length > 0 ||
                                (isChampionsLeaguesLoading && !isDummyDataEnabled())) && (
                            <section className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-gradient-to-b from-amber-400 to-amber-600 rounded-full" />
                                    <h3 className="text-2xl font-black font-heading uppercase tracking-tight text-foreground flex items-center gap-3">
                                        Champions League
                                        <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest pointer-events-none">Elite</Badge>
                                    </h3>
                                </div>

                                {isChampionsLeaguesLoading && !isDummyDataEnabled() && (
                                    <div className="flex items-center justify-center py-12 rounded-[2rem] border border-border/50 bg-card/50">
                                        <Loader2 className="size-8 animate-spin text-amber-500" />
                                    </div>
                                )}

                                {(!isChampionsLeaguesLoading || isDummyDataEnabled()) && displayChampionsLeagues.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {displayChampionsLeagues.map((entry) => {
                                            const league = entry.championsLeague;
                                            const matches = entry.matches ?? [];
                                            const prizeCents = league.grandPrizeCents ?? 0;
                                            const nextMatch = matches[0];
                                            const opp = nextMatch ? (nextMatch.player1Id === user?.id ? nextMatch.player2 : nextMatch.player1) : null;
                                            return (
                                                <div
                                                    key={league.id}
                                                    className="bg-card border border-amber-500/30 rounded-2xl p-5 hover:border-amber-500/50 transition-all flex flex-col gap-4 shadow-sm"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                                                                <Trophy className="size-5" />
                                                            </div>
                                                            <div>
                                                                <h3 className="font-black text-lg leading-tight">{league.name}</h3>
                                                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-1">
                                                                    Prize Pool: <span className="text-amber-500">${(prizeCents / 100).toLocaleString()}</span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {nextMatch ? (
                                                        <div className="p-3 bg-muted/50 rounded-xl flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <User className="size-4 text-muted-foreground" />
                                                                <span className="text-sm font-bold">vs {opp?.profile?.displayName ?? "TBD"}</span>
                                                            </div>
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                                                {nextMatch.scheduledDate ? formatInTimezone(nextMatch.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBD"}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="p-3 bg-muted/30 rounded-xl text-center">
                                                            <p className="text-xs font-medium text-muted-foreground">No upcoming fixtures</p>
                                                        </div>
                                                    )}

                                                    <Link
                                                        href={`/champions-league/bracket?championsLeagueId=${league.id}`}
                                                        className="mt-auto"
                                                    >
                                                        <Button variant="ghost" className="w-full h-8 text-xs font-bold text-amber-600 hover:text-amber-700 hover:bg-amber-500/10">
                                                            View Bracket
                                                        </Button>
                                                    </Link>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        )}

                        <MyLeaguesAllSection
                            leagues={visibleMyLeagues}
                            isLoading={isLeaguesLoading}
                            userTimezone={userTimezone}
                            onLeaveRequest={(registrationId, leagueName) =>
                                setLeaveConfirm({ registrationId, leagueName })
                            }
                            isWithdrawing={isWithdrawing}
                        />
                    </div>
                </main>
            </div>

            <Dialog open={!!leaveConfirm} onOpenChange={(open) => !open && setLeaveConfirm(null)}>
                <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-0 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-red-600" />
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="size-16 rounded-[1.5rem] bg-rose-500/10 flex items-center justify-center mb-6 text-rose-500 mx-auto ring-1 ring-rose-500/20">
                                <AlertCircle className="size-8" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading text-center">Leave League?</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-center pt-3 text-sm font-medium leading-relaxed">
                                    {leaveConfirm
                                        ? `Are you sure you want to withdraw from `
                                        : ""}
                                    {leaveConfirm && <span className="font-bold text-foreground">{leaveConfirm.leagueName}</span>}
                                    {leaveConfirm ? "? This action cannot be undone once registration closes." : ""}
                                </p>
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-3 sm:gap-4 flex-col sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLeaveConfirm(null)}
                                className="flex-1 rounded-[1rem] font-black uppercase tracking-wider text-xs h-14 border-border/50 hover:bg-muted"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isWithdrawing}
                                onClick={() => leaveConfirm && handleLeaveLeague(leaveConfirm.registrationId)}
                                className="flex-1 rounded-[1rem] font-black uppercase tracking-wider text-xs h-14 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 border-none"
                            >
                                {isWithdrawing ? <Loader2 className="size-5 animate-spin" /> : "Confirm Leave"}
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isCalendarModalOpen} onOpenChange={setIsCalendarModalOpen}>
                <DialogContent className="max-w-md bg-card border-border/50 rounded-3xl p-0 overflow-hidden shadow-xl">
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary mx-auto">
                                <CalendarPlus className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading text-center">Sync Calendar</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-center pt-3 text-sm font-medium leading-relaxed">
                                    Subscribe to your match schedule to see upcoming fixtures directly in your preferred calendar app.
                                </p>
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                            {calendarUrlsLoading ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                </div>
                            ) : calendarUrls ? (
                                <>
                                    <a href={calendarUrls.apple} className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                        <div className="size-8 rounded-lg bg-foreground text-background flex items-center justify-center shrink-0">🍎</div>
                                        <span>Apple Calendar</span>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                    </a>
                                    <a href={calendarUrls.google} target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                        <div className="size-8 rounded-lg bg-[#4285F4] text-white flex items-center justify-center shrink-0">G</div>
                                        <span>Google Calendar</span>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                    </a>
                                    <a href={calendarUrls.outlook} target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted transition-colors font-bold text-sm">
                                        <div className="size-8 rounded-lg bg-[#0078D4] text-white flex items-center justify-center shrink-0">O</div>
                                        <span>Outlook</span>
                                        <ChevronRight className="size-4 ml-auto text-muted-foreground" />
                                    </a>
                                    <div className="pt-4 mt-4 border-t border-border/50">
                                        <a href={calendarUrls.download} className="w-full flex items-center justify-center gap-2 p-3 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">
                                            Download .ics file directly
                                        </a>
                                    </div>
                                </>
                            ) : (
                                <p className="text-center text-sm text-muted-foreground py-4">
                                    Unable to load calendar links. Try again later.
                                </p>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
};

export default MyLeaguesPage;