"use client";

import { ConsoleHeading } from "@/components/dashboard/ConsoleHeading";
import s from "@/components/dashboard/console.module.css";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
    Trophy, ChevronRight, Loader2, AlertCircle, CalendarPlus, ArrowUpRight,
} from "lucide-react";
import { getAccessToken } from "@/lib/redux/api/apiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery, useWithdrawRegistrationMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getMyLeagueTierSortRank } from "@/types/league";
import { formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import styles from "@/components/my-leagues/memberships.module.css";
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

import { isDummyDataEnabled } from "@/lib/dummy/dashboard";
import {
    DUMMY_MY_LEAGUES,
    DUMMY_MY_CHAMPIONS_LEAGUES,
} from "@/lib/dummy/my-leagues";
import { DUMMY_RECENT_FORM, DUMMY_PERSONAL_STATS } from "@/lib/dummy/dashboard";
import { MyLeaguesAllSection } from "@/components/my-leagues/MyLeaguesAllSection";

const statusOrder: Record<string, number> = {
    IN_PROGRESS: 0,
    REGISTRATION_CLOSED: 1,
    REGISTRATION_OPEN: 2,
    COMPLETED: 3,
    DRAFT: 4,
    CANCELLED: 5,
};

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
                const token = getAccessToken();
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
            <div className={s.page}>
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

                    <div className={`${s.body} space-y-8`}>
                        <ConsoleHeading page="memberships">
                            <Button
                                onClick={() => setIsCalendarModalOpen(true)}
                                className={s.secondary}
                            >
                                <CalendarPlus className="size-4 text-primary" />
                                Sync Calendar
                            </Button>
                        </ConsoleHeading>

                        {!isNewUser && (
                            <section className={styles.strip} aria-label="Performance">
                                <div><small>Matches played</small><strong>{personalStats?.matchesPlayed ?? "—"}</strong></div>
                                <div><small>Global win rate</small><strong>{personalStats?.winRate != null ? `${personalStats.winRate}%` : "—"}</strong></div>
                                <div>
                                    <small>Recent form</small>
                                    <div className={styles.form}>
                                        {recentForm.length ? recentForm.map((r, i) => (
                                            <span key={i} data-result={r}>{r}</span>
                                        )) : "No matches"}
                                    </div>
                                </div>
                                <Link href="/stats" className="flex items-center gap-2 text-sm font-semibold hover:underline">
                                    My stats <ArrowUpRight size={16} />
                                </Link>
                            </section>
                        )}

                        {/* Champions League Section — only while loading (live API) or when there are entries */}
                        {user &&
                            (displayChampionsLeagues.length > 0 ||
                                (isChampionsLeaguesLoading && !isDummyDataEnabled())) && (
                            <section className="space-y-6">
                                <div className={styles.heading}>
                                    <h2>Champions League<span>.</span></h2>
                                </div>

                                {isChampionsLeaguesLoading && !isDummyDataEnabled() && (
                                    <div className="flex items-center justify-center py-12 rounded-[2rem] border border-border/50 bg-card/50">
                                        <Loader2 className="size-8 animate-spin text-amber-500" />
                                    </div>
                                )}

                                {(!isChampionsLeaguesLoading || isDummyDataEnabled()) && displayChampionsLeagues.length > 0 && (
                                    <div className={styles.grid}>
                                        {displayChampionsLeagues.map((entry) => {
                                            const league = entry.championsLeague;
                                            const matches = entry.matches ?? [];
                                            const prizeCents = league.grandPrizeCoins ?? 0;
                                            const nextMatch = matches[0];
                                            const opp = nextMatch ? (nextMatch.player1Id === user?.id ? nextMatch.player2 : nextMatch.player1) : null;
                                            return (
                                                <article key={league.id} className={`${styles.ticket} ${styles.gold}`}>
                                                    <header>
                                                        <span className={styles.crest}><Trophy size={24} /></span>
                                                        <div>
                                                            <p>Elite · Champions League</p>
                                                            <h3>{league.name}</h3>
                                                            <small>Prize pool: {prizeCents.toLocaleString()} coins</small>
                                                        </div>
                                                    </header>
                                                    <div className={styles.stub}>
                                                        {nextMatch ? (
                                                            <div className={styles.fixture}>
                                                                <strong>vs {opp?.profile?.displayName ?? "TBD"}</strong>
                                                                <small>{nextMatch.scheduledDate ? formatInTimezone(nextMatch.scheduledDate, userTimezone, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBD"}</small>
                                                            </div>
                                                        ) : <small>No upcoming fixtures</small>}
                                                    </div>
                                                    <footer>
                                                        <Link href={`/champions-league/bracket?championsLeagueId=${league.id}`} className={styles.action}>
                                                            View bracket <ArrowUpRight size={16} />
                                                        </Link>
                                                    </footer>
                                                </article>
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
                <DialogContent className="sm:max-w-md p-0">
                    <div className="p-5 sm:p-8">
                        <DialogHeader className="mb-6">
                            <div className="mb-4 grid size-12 place-items-center rounded-full bg-rose-50 text-rose-700">
                                <AlertCircle className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-bold text-left">Leave League?</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-left pt-2 text-sm font-medium leading-relaxed">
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
                                className="flex-1 rounded-[1rem] font-black uppercase tracking-wider text-xs h-14 bg-rose-600 hover:bg-rose-700 text-white border-none"
                            >
                                {isWithdrawing ? <Loader2 className="size-5 animate-spin" /> : "Confirm Leave"}
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isCalendarModalOpen} onOpenChange={setIsCalendarModalOpen}>
                <DialogContent className="sm:max-w-md p-0">
                    <div className="p-5 sm:p-8">
                        <DialogHeader className="mb-6">
                            <div className="mb-4 grid size-12 place-items-center rounded-full bg-primary/15 text-teal-800">
                                <CalendarPlus className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-bold text-left">Sync Calendar</DialogTitle>
                            <DialogDescription asChild>
                                <p className="text-muted-foreground text-left pt-2 text-sm font-medium leading-relaxed">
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