"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { BracketScore } from "./BracketScore";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Share2, Trophy, Loader2, ChevronDown, Eye, EyeOff, CalendarClock, Check, X } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    useCreateChampionsLeagueRescheduleRequestMutation,
    useRespondToChampionsLeagueRescheduleRequestMutation,
    type ChampionsLeagueMatchDto,
    type ChampionsLeagueRound,
    type ChampionsLeagueStatus,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { formatDateTimeLocalInput, formatInTimezone, getBrowserTimezone } from "@/lib/utils/date-time";
import { cn, getInitials } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { isDummyDataEnabled, DUMMY_RECENT_FORM, DUMMY_PERSONAL_STATS } from "@/lib/dummy/dashboard";
import { DUMMY_CHAMPIONS_LEAGUE_ID, DUMMY_CHAMPIONS_LEAGUE_SUMMARY, getDummyChampionsLeague } from "@/lib/dummy/champions-league";

const ROUND_LABELS: Record<ChampionsLeagueRound, string> = {
    ROUND_OF_16: "Round of 16",
    QUARTER_FINAL: "Round of 8 (Quarter-Finals)",
    SEMI_FINAL: "Semi-Finals",
    FINAL: "Final",
};

const ROUND_ORDER: ChampionsLeagueRound[] = ["ROUND_OF_16", "QUARTER_FINAL", "SEMI_FINAL", "FINAL"];

const CL_STATUS_LABEL: Record<ChampionsLeagueStatus, string> = {
    DRAFT: "Draft",
    OPEN: "Open",
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed",
};

function getClStatusDescription(status: ChampionsLeagueStatus | undefined): string {
    switch (status) {
        case "DRAFT":
            return "Preparation in progress. Bracket will be available when the competition opens.";
        case "OPEN":
            return "Competition is open. Progression is tracked live.";
        case "IN_PROGRESS":
            return "Elite knockout in progress. Progression is tracked live.";
        case "COMPLETED":
            return "Competition has concluded. View the bracket and champion below.";
        default:
            return "Elite knockout. Progression is tracked live.";
    }
}

function formatMatchDate(iso: string | null | undefined, timezone?: string): string {
    if (!iso) return "TBD";
    return formatInTimezone(iso, timezone, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

const MATCH_STATUS_LABEL: Record<string, string> = {
    SCHEDULED: "Scheduled",
    IN_PLAY: "In play",
    COMPLETED: "Completed",
};

function isScheduledDateInPast(scheduledDate: string | null | undefined): boolean {
    if (!scheduledDate) return false;
    try {
        return new Date(scheduledDate).getTime() < Date.now();
    } catch {
        return false;
    }
}

function RescheduleModal({ match }: { match: ChampionsLeagueMatchDto }) {
    const [open, setOpen] = useState(false);
    const [date, setDate] = useState("");
    const [createRequest, { isLoading }] = useCreateChampionsLeagueRescheduleRequestMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date) {
            toast.error("Please select a date and time");
            return;
        }

        try {
            await createRequest({
                championsLeagueId: match.championsLeagueId,
                matchId: match.id,
                body: { proposedScheduledDate: new Date(date).toISOString() },
            }).unwrap();
            toast.success("Reschedule request sent");
            setOpen(false);
        } catch (err: unknown) {
            toast.error((err as { data?: { message?: string } })?.data?.message || "Failed to send request");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 border-amber-500/20 text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300">
                    <CalendarClock className="size-3" />
                    Reschedule
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request Reschedule</DialogTitle>
                    <DialogDescription>
                        Propose a new date and time for your match. Your opponent must approve this request.
                        Requests must be made at least 24 hours before the current scheduled time.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Proposed Date & Time</label>
                        <Input
                            type="datetime-local"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            min={formatDateTimeLocalInput(new Date())}
                            required
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Send Request
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function MatchCard({ m, currentUserId, isFinal, timezone }: { m: ChampionsLeagueMatchDto; currentUserId?: string; isFinal?: boolean; timezone: string }) {
    const isComplete = m.status === "COMPLETED";
    const isMyMatch = !!currentUserId && (m.player1Id === currentUserId || m.player2Id === currentUserId);
    const pendingRequest = m.rescheduleRequests?.find((r) => r.status === "PENDING");
    const isRequester = pendingRequest?.requestedBy.id === currentUserId;
    const [respondToRequest, { isLoading: isResponding }] = useRespondToChampionsLeagueRescheduleRequestMutation();

    const handleRespond = async (action: "APPROVE" | "REJECT") => {
        if (!pendingRequest) return;
        try {
            await respondToRequest({
                championsLeagueId: m.championsLeagueId,
                requestId: pendingRequest.id,
                body: { action },
            }).unwrap();
            toast.success(action === "APPROVE" ? "Request approved" : "Request rejected");
        } catch (err: unknown) {
            toast.error((err as { data?: { message?: string } })?.data?.message || "Failed to respond");
        }
    };

    return (
        <div className={cn(
            "w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white",
            isMyMatch && "ring-2 ring-teal-500"
        )}>
            <BracketScore match={m} currentUserId={currentUserId} isFinal={isFinal} />
            <div className="flex flex-col gap-1.5 border-t border-dashed border-slate-300 bg-slate-50 px-3 py-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                        {formatMatchDate(m.scheduledDate ?? null, timezone)}
                    </p>
                    <span
                        className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md",
                            m.status === "COMPLETED" && "bg-[#baf4e8] text-teal-900",
                            m.status === "IN_PLAY" && "bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse",
                            m.status === "SCHEDULED" && "bg-muted text-muted-foreground"
                        )}
                    >
                        {MATCH_STATUS_LABEL[m.status] ?? m.status}
                    </span>
                </div>
                {isMyMatch && !isComplete && m.status === "SCHEDULED" && !isScheduledDateInPast(m.scheduledDate) && currentUserId && m.player1Id && m.player2Id && (
                    <>
                        {!pendingRequest && (
                            <div className="flex justify-end">
                                <RescheduleModal match={m} />
                            </div>
                        )}
                    </>
                )}
            </div>
            {pendingRequest && !isComplete && (
                <div className="px-4 py-2 border-t border-amber-500/20 bg-amber-500/5">
                    <div className="flex flex-col gap-2">
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                            {isRequester ? "You requested reschedule to:" : "Opponent requested reschedule to:"}
                            <br />
                            <span className="font-bold">
                                {formatMatchDate(pendingRequest.proposedScheduledDate, timezone)}
                            </span>
                        </p>
                        {!isRequester && isMyMatch && (
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    className="h-6 text-[10px] px-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                                    onClick={() => handleRespond("APPROVE")}
                                    disabled={isResponding}
                                >
                                    <Check className="size-3 mr-1" /> Accept
                                </Button>
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    className="h-6 text-[10px] px-2"
                                    onClick={() => handleRespond("REJECT")}
                                    disabled={isResponding}
                                >
                                    <X className="size-3 mr-1" /> Decline
                                </Button>
                            </div>
                        )}
                        {isRequester && (
                            <p className="text-[9px] text-muted-foreground italic">Waiting for opponent...</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

const ChampionsLeagueBracketContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlClId = searchParams.get("championsLeagueId");

    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const userTimezone = user?.profile?.timezone || getBrowserTimezone();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !user });
    const { data: clList = [] } = useGetChampionsLeaguesQuery(undefined, {
        skip: !user,
        pollingInterval: 30_000,
    });
    const clListForDisplay = useMemo(() => {
        const base = isAdmin ? clList : clList.filter((c) => c.status !== "DRAFT");
        if (isDummyDataEnabled() && base.length === 0) {
            return [DUMMY_CHAMPIONS_LEAGUE_SUMMARY];
        }
        return base;
    }, [isAdmin, clList]);
    const defaultClId = clListForDisplay.find((c) => c.status === "OPEN" || c.status === "IN_PROGRESS")?.id ?? clListForDisplay[0]?.id ?? null;
    const urlClIdValid = urlClId && clListForDisplay.some((c) => c.id === urlClId) ? urlClId : null;
    const [localSelectedId, setLocalSelectedId] = useState<string | null>(null);
    const selectedClId = urlClIdValid ?? localSelectedId ?? defaultClId ?? null;
    const isUsingDummyCl = isDummyDataEnabled() && selectedClId === DUMMY_CHAMPIONS_LEAGUE_ID;

    const { data: clFromApi, isLoading: clLoading } = useGetChampionsLeagueByIdQuery(selectedClId ?? "", {
        skip: !user || !selectedClId || selectedClId === DUMMY_CHAMPIONS_LEAGUE_ID,
        refetchOnMountOrArgChange: true,
        pollingInterval: 30_000,
    });
    const cl = isUsingDummyCl ? getDummyChampionsLeague(user?.id ?? "dummy-user") : clFromApi;
    const isCorrectCl = Boolean(cl && selectedClId && cl.id === selectedClId);

    useEffect(() => {
        if (!urlClId && defaultClId && clListForDisplay.length > 0) {
            router.replace(`/champions-league/bracket?championsLeagueId=${defaultClId}`, { scroll: false });
        }
    }, [urlClId, defaultClId, clListForDisplay.length, router]);

    const isNewUser = user?.profile?.displayName == null;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) {
            return isDummyDataEnabled() ? DUMMY_RECENT_FORM : [];
        }
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (combinedStats) return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
        return isDummyDataEnabled() ? DUMMY_PERSONAL_STATS : null;
    }, [combinedStats]);

    const matches = cl?.matches;
    const matchesByRound = useMemo(() => {
        if (!matches?.length) return {} as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
        const map: Record<string, ChampionsLeagueMatchDto[]> = {};
        for (const r of ROUND_ORDER) {
            map[r] = [];
        }
        for (const m of matches) {
            if (!map[m.round]) map[m.round] = [];
            map[m.round].push(m);
        }
        for (const r of ROUND_ORDER) {
            (map[r] as ChampionsLeagueMatchDto[]).sort((a, b) => a.matchOrder - b.matchOrder);
        }
        return map as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
    }, [matches]);

    const champion = useMemo(() => {
        const finalMatch = matchesByRound["FINAL"]?.[0];
        if (finalMatch?.status === "COMPLETED" && finalMatch.winnerId && finalMatch.winner) {
            return finalMatch.winner;
        }
        return null;
    }, [matchesByRound]);

    // Bracket visibility: per-league preference; default is hide when champion exists, show when in progress
    const [bracketPreferenceByClId, setBracketPreferenceByClId] = useState<Record<string, boolean>>({});
    const showBracketDefault = !champion;
    const showBracket = selectedClId
        ? (bracketPreferenceByClId[selectedClId] ?? showBracketDefault)
        : true;

    const setShowBracket = (value: boolean) => {
        if (selectedClId) {
            setBracketPreferenceByClId((prev) => ({ ...prev, [selectedClId]: value }));
        }
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-white font-display text-[#101d30]">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/champions-league/bracket"
                />

                {/* Main Content */}
                <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex justify-center px-4 pb-24 pt-6 sm:px-7">
                        <div className="w-full min-w-0 max-w-[1200px]">
                            <div className="mb-6 flex flex-wrap items-start justify-between gap-5">
                                <div className="flex min-w-0 flex-col gap-4">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="inline-flex items-center rounded-full bg-[#e3d8ff] px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                                            Elite Series
                                        </span>
                                        {cl?.status && (
                                            <span
                                                className={cn(
                                                    "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                                                    cl.status === "OPEN" && "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                                    cl.status === "IN_PROGRESS" && "border-transparent bg-[#baf4e8] text-teal-900",
                                                    cl.status === "COMPLETED" && "border-border/50 bg-muted text-muted-foreground",
                                                    cl.status === "DRAFT" && "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                                )}
                                            >
                                                {CL_STATUS_LABEL[cl.status]}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <h1 className="text-3xl font-extrabold normal-case leading-tight tracking-[-.065em] [overflow-wrap:anywhere] sm:text-5xl">
                                            {cl ? cl.name : "Champions League"}<span aria-hidden className="text-primary">.</span>
                                        </h1>
                                        <p className="max-w-2xl text-base font-medium leading-normal text-muted-foreground">
                                            {getClStatusDescription(cl?.status)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex w-full min-w-0 max-w-full flex-col gap-3 md:w-80">
                                    {clListForDisplay.length > 1 && (
                                        <div className="relative w-full">
                                            <select
                                                aria-label="Competition"
                                                className="h-10 w-full appearance-none rounded-xl border border-border/50 bg-card pl-4 pr-10 text-sm font-bold text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                value={selectedClId ?? ""}
                                                onChange={(e) => {
                                                    const id = e.target.value;
                                                    if (id) {
                                                        setLocalSelectedId(id);
                                                        router.push(`/champions-league/bracket?championsLeagueId=${id}`);
                                                    }
                                                }}
                                            >
                                                {clListForDisplay.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name} ({CL_STATUS_LABEL[c.status]})
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 opacity-50" />
                                        </div>
                                    )}

                                    <div className="flex w-full gap-3">
                                        <button className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold hover:bg-slate-100">
                                            <Share2 className="size-4" /> Share
                                        </button>
                                        <Link
                                            href="/rules"
                                            className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-bold hover:bg-slate-100"
                                        >
                                            View Rules
                                        </Link>
                                    </div>
                                 </div>
                            </div>

                            {(clLoading || (selectedClId && cl && !isCorrectCl)) && (
                                <div className="flex justify-center py-16">
                                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                </div>
                            )}

                            {!clLoading && cl && isCorrectCl && (
                                <>
                                    {/* Champion Celebration Banner */}
                                    {champion && (
                                        <div className="mb-6 rounded-[22px] bg-[#101d30] p-6 text-center text-white sm:p-10">
                                            <div className="flex flex-wrap items-center justify-center gap-6">
                                                <Trophy className="size-16 text-[#baf4e8]" />
                                                <div className="min-w-0 space-y-2">
                                                    <p className="text-xs font-bold uppercase tracking-widest text-[#baf4e8]">
                                                        The Champion
                                                    </p>
                                                    <h2 className="text-3xl font-extrabold normal-case tracking-[-.055em] [overflow-wrap:anywhere] sm:text-5xl">
                                                        {champion.profile?.displayName ?? "Champion"}
                                                    </h2>
                                                    <div className="flex items-center justify-center gap-2 mt-4">
                                                        <span className="rounded-full bg-[#baf4e8] px-4 py-1.5 font-bold text-[#101d30]">
                                                            {cl ? `${cl.grandPrizeCoins.toLocaleString()} coins` : "—"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="grid size-16 place-items-center rounded-2xl bg-[#e3d8ff] text-2xl font-extrabold text-[#101d30]">
                                                    {getInitials(champion.profile?.displayName ?? "Champion")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Bracket Toggle (only if champion exists) */}
                                    {champion && (
                                        <div className="flex justify-center mb-8">
                                            <button
                                                onClick={() => setShowBracket(!showBracket)}
                                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-card border border-border/50 hover:bg-muted/50 hover:border-primary/30 transition-all shadow-sm font-bold text-sm group"
                                            >
                                                {showBracket ? (
                                                    <>
                                                        <EyeOff className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                        Hide Bracket
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                        View Tournament Bracket
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}

                                    {/* Bracket: rounds as columns */}
                                    {showBracket && (
                                    <div role="region" aria-label="Tournament bracket" tabIndex={0} className="w-full overflow-x-auto pb-6 pt-2">
                                        <div className="flex justify-center gap-8 min-w-max px-1">
                                            {ROUND_ORDER.map((round) => {
                                                const matches = matchesByRound[round] ?? [];
                                                if (matches.length === 0) return null;
                                                const isFinal = round === "FINAL";
                                                return (
                                                    <div key={round} className="flex flex-col items-center gap-4 relative">
                                                        <div className="flex items-center justify-center mb-4">
                                                            <div className="rounded-full bg-[#e3d8ff] px-4 py-2 text-xs font-bold uppercase tracking-widest">
                                                                {ROUND_LABELS[round]}
                                                            </div>
                                                        </div>
                                                        <div className={cn(
                                                            "flex flex-col justify-center h-full gap-8",
                                                            isFinal && "py-4"
                                                        )}>
                                                            {matches.map((m) => (
                                                                <div key={m.id} className={cn(
                                                                    "relative flex items-center",
                                                                    isFinal ? "rounded-[22px] bg-[#baf4e8]" : ""
                                                                )}>
                                                                    {/* Connector to next round (right side) - skip for Final */}
                                                                    {!isFinal && (
                                                                        <div className="absolute -right-8 top-1/2 w-8 h-px bg-border/50 hidden md:block" />
                                                                    )}
                                                                    
                                                                    {isFinal ? (
                                                                        <div className="rounded-2xl p-3 w-[280px]">
                                                                            <div className="flex items-center justify-center gap-2 mb-3">
                                                                                <Trophy className="size-5 text-teal-900" />
                                                                                <span className="text-[10px] font-black uppercase tracking-widest text-teal-900">Grand Final</span>
                                                                            </div>
                                                                            <MatchCard m={m} currentUserId={user?.id} isFinal={true} timezone={userTimezone} />
                                                                        </div>
                                                                    ) : (
                                                                        <MatchCard m={m} currentUserId={user?.id} timezone={userTimezone} />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    )}
                                </>
                            )}

                            {!clLoading && !cl && selectedClId && (
                                <div className="py-16 text-center text-muted-foreground font-medium">Competition not found.</div>
                            )}

                            {!clLoading && !selectedClId && clListForDisplay.length === 0 && (
                                <div className="py-16 text-center text-muted-foreground font-medium">No Champions League competition yet. Check back later.</div>
                            )}

                            {/* Footer / Status bar - only when showing the selected league */}
                            {isCorrectCl && cl && (
                                <div className="mt-6 rounded-[20px] bg-[#baf4e8] p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-5">
                                        <div className="flex flex-col">
                                            <span className="mb-2 text-[10px] font-bold uppercase tracking-widest">Grand Prize</span>
                                            <span className="text-2xl font-extrabold tracking-tight">
                                                {`${cl.grandPrizeCoins.toLocaleString()} coins`}
                                            </span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="mb-2 text-[10px] font-bold uppercase tracking-widest">Participants</span>
                                            <span className="text-2xl font-extrabold tracking-tight">
                                                {cl.participants?.length ?? cl._count?.participants ?? 0} Elite Players
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        recentForm={recentForm}
                        personalStats={personalStats}
                    />
                )}
            </div>
        </RouteGuard>
    );
};

export default function ChampionsLeagueBracket() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
            <ChampionsLeagueBracketContent />
        </Suspense>
    );
}
