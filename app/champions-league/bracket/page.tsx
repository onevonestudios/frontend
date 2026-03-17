"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Share2, Trophy, Loader2, Crown, ChevronDown, Eye, EyeOff, CalendarClock, Check, X } from "lucide-react";
import Image from "next/image";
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
import { cn } from "@/lib/utils";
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

function RescheduleModal({ match, timezone }: { match: ChampionsLeagueMatchDto; timezone: string }) {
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
    const p1Name = m.player1?.profile?.displayName ?? "TBD";
    const p2Name = m.player2?.profile?.displayName ?? "TBD";
    const p1Initials = p1Name.slice(0, 2).toUpperCase();
    const p2Initials = p2Name.slice(0, 2).toUpperCase();
    const isComplete = m.status === "COMPLETED";
    const p1Won = isComplete && m.winnerId === m.player1Id;
    const p2Won = isComplete && m.winnerId === m.player2Id;

    const isMe1 = currentUserId && m.player1Id === currentUserId;
    const isMe2 = currentUserId && m.player2Id === currentUserId;
    const isMyMatch = isMe1 || isMe2;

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
            "bg-card border shadow-sm rounded-xl overflow-hidden transition-all hover:shadow-md min-w-[240px]",
            isComplete ? "border-l-4 border-l-primary" : isMyMatch ? "border-l-4 border-l-emerald-500 ring-2 ring-emerald-500/20" : "border-border/50"
        )}>
            <div className={cn(
                "flex items-center justify-between px-4 py-3 border-b border-border/30",
                p1Won ? "bg-primary/5" : isMe1 ? "bg-emerald-500/10" : "opacity-90"
            )}>
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "size-6 rounded-md flex items-center justify-center text-[10px] font-bold",
                        p1Won ? "bg-primary text-primary-foreground" : isMe1 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {p1Initials}
                    </div>
                    <span className={cn(
                        "font-medium text-sm truncate max-w-[120px]",
                        p1Won && "text-primary font-bold",
                        isMe1 && !p1Won && "text-emerald-600 dark:text-emerald-400 font-bold"
                    )}>
                        {p1Name} {isMe1 && <span className="text-[9px] ml-1 opacity-70">(You)</span>}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {isFinal && p1Won && <Crown className="size-3 text-amber-500 fill-amber-500" />}
                    <span className={cn("text-sm font-bold tabular-nums", p1Won ? "text-primary" : "text-muted-foreground")}>
                        {m.player1Score != null
                            ? (m.player1PenaltyScore != null && m.player2PenaltyScore != null
                                ? `${m.player1Score} (${m.player1PenaltyScore})`
                                : String(m.player1Score))
                            : (isComplete ? "TBD" : "—")}
                    </span>
                </div>
            </div>
            <div className={cn(
                "flex items-center justify-between px-4 py-3",
                p2Won ? "bg-primary/5" : isMe2 ? "bg-emerald-500/10" : "opacity-90"
            )}>
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "size-6 rounded-md flex items-center justify-center text-[10px] font-bold",
                        p2Won ? "bg-primary text-primary-foreground" : isMe2 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                    )}>
                        {p2Initials}
                    </div>
                    <span className={cn(
                        "font-medium text-sm truncate max-w-[120px]",
                        p2Won && "text-primary font-bold",
                        isMe2 && !p2Won && "text-emerald-600 dark:text-emerald-400 font-bold"
                    )}>
                        {p2Name} {isMe2 && <span className="text-[9px] ml-1 opacity-70">(You)</span>}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {isFinal && p2Won && <Crown className="size-3 text-amber-500 fill-amber-500" />}
                    <span className={cn("text-sm font-bold tabular-nums", p2Won ? "text-primary" : "text-muted-foreground")}>
                        {m.player2Score != null
                            ? (m.player2PenaltyScore != null && m.player1PenaltyScore != null
                                ? `${m.player2Score} (${m.player2PenaltyScore})`
                                : String(m.player2Score))
                            : (isComplete ? "TBD" : "—")}
                    </span>
                </div>
            </div>
            <div className="px-4 py-2 border-t border-border/30 bg-muted/20 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                        {formatMatchDate(m.scheduledDate ?? null, timezone)}
                    </p>
                    <span
                        className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md",
                            m.status === "COMPLETED" && "bg-primary/20 text-primary",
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
                                <RescheduleModal match={m} timezone={timezone} />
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
    const { data: clList = [] } = useGetChampionsLeaguesQuery(undefined, { pollingInterval: 30_000 });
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
        skip: !selectedClId || selectedClId === DUMMY_CHAMPIONS_LEAGUE_ID,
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

    const matchesByRound = useMemo(() => {
        if (!cl?.matches?.length) return {} as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
        const map: Record<string, ChampionsLeagueMatchDto[]> = {};
        for (const r of ROUND_ORDER) {
            map[r] = [];
        }
        for (const m of cl.matches) {
            if (!map[m.round]) map[m.round] = [];
            map[m.round].push(m);
        }
        for (const r of ROUND_ORDER) {
            (map[r] as ChampionsLeagueMatchDto[]).sort((a, b) => a.matchOrder - b.matchOrder);
        }
        return map as Record<ChampionsLeagueRound, ChampionsLeagueMatchDto[]>;
    }, [cl?.matches]);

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
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/champions-league/bracket"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="max-w-[1200px] w-full px-4">
                            <div className="flex flex-col gap-8 p-4 md:flex-row md:items-start md:justify-between">
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-primary">
                                            Elite Series
                                        </span>
                                        {cl?.status && (
                                            <span
                                                className={cn(
                                                    "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                                                    cl.status === "OPEN" && "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                                    cl.status === "IN_PROGRESS" && "border-primary/30 bg-primary/15 text-primary",
                                                    cl.status === "COMPLETED" && "border-border/50 bg-muted text-muted-foreground",
                                                    cl.status === "DRAFT" && "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                                )}
                                            >
                                                {CL_STATUS_LABEL[cl.status]}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <h1 className="font-heading text-4xl font-black leading-tight tracking-tight md:text-5xl">
                                            {cl ? cl.name : "Champions League"}
                                        </h1>
                                        <p className="max-w-2xl text-base font-medium leading-normal text-muted-foreground">
                                            {getClStatusDescription(cl?.status)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-4 w-full md:w-auto">
                                    {clListForDisplay.length > 1 && (
                                        <div className="relative w-full md:w-auto">
                                            <select
                                                className="h-10 w-full appearance-none rounded-xl border border-border/50 bg-card pl-4 pr-10 text-sm font-bold text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 md:w-[320px]"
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

                                    <div className="flex w-full gap-3 md:w-auto">
                                        <button className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/50 bg-card px-4 text-sm font-bold text-foreground shadow-sm transition-all hover:bg-muted/50 hover:shadow-md md:flex-none md:min-w-[100px]">
                                            <Share2 className="size-4" /> Share
                                        </button>
                                        <Link
                                            href="/rules"
                                            className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl border border-border/50 bg-card px-4 text-sm font-bold text-foreground shadow-sm transition-all hover:bg-muted/50 hover:shadow-md md:flex-none md:min-w-[100px]"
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
                                        <div className="mb-12 relative overflow-hidden rounded-[2rem] border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-8 sm:p-12 text-center shadow-2xl shadow-amber-500/10">
                                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent blur-3xl pointer-events-none" />
                                            <div className="relative z-10 flex flex-col items-center justify-center gap-6">
                                                <div className="relative">
                                                    <div className="absolute -inset-4 bg-amber-500/20 blur-xl rounded-full animate-pulse" />
                                                    <Trophy className="size-24 text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                                                    <Crown className="absolute -top-6 left-1/2 -translate-x-1/2 size-12 text-amber-400 fill-amber-400 rotate-12" />
                                                </div>
                                                
                                                <div className="space-y-2">
                                                    <p className="text-sm font-black uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400">
                                                        The Champion
                                                    </p>
                                                    <h2 className="text-4xl sm:text-6xl font-black font-heading tracking-tight text-foreground">
                                                        {champion.profile?.displayName ?? "Champion"}
                                                    </h2>
                                                    <div className="flex items-center justify-center gap-2 mt-4">
                                                        <span className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-lg font-black tracking-tight shadow-sm">
                                                            {cl ? `$${(cl.grandPrizeCents / 100).toLocaleString()} USD` : "—"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {champion.profile?.avatarUrl && (
                                                    <div className="relative size-24 rounded-2xl overflow-hidden border-4 border-amber-500/30 shadow-xl">
                                                        <Image 
                                                            src={champion.profile.avatarUrl} 
                                                            alt={champion.profile.displayName ?? "Champion"}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                )}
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
                                    <div className="relative w-full overflow-x-auto pb-16 custom-scrollbar pt-8 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <div className="flex justify-center gap-16 min-w-max px-8">
                                            {ROUND_ORDER.map((round) => {
                                                const matches = matchesByRound[round] ?? [];
                                                if (matches.length === 0) return null;
                                                const isFinal = round === "FINAL";
                                                return (
                                                    <div key={round} className="flex flex-col items-center gap-8 relative">
                                                        <div className="flex items-center justify-center mb-4">
                                                            <div className="px-4 py-1.5 rounded-full bg-muted/50 border border-border/50 text-[10px] font-black text-muted-foreground uppercase tracking-[0.15em] shadow-sm">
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
                                                                    isFinal ? "p-1 rounded-[1.5rem] bg-gradient-to-br from-primary/20 via-accent/10 to-primary/20 shadow-xl" : ""
                                                                )}>
                                                                    {/* Connector to next round (right side) - skip for Final */}
                                                                    {!isFinal && (
                                                                        <div className="absolute -right-8 top-1/2 w-8 h-px bg-border/50 hidden md:block" />
                                                                    )}
                                                                    
                                                                    {isFinal ? (
                                                                        <div className="bg-card rounded-2xl p-3 w-[280px]">
                                                                            <div className="flex items-center justify-center gap-2 mb-3">
                                                                                <Trophy className="size-5 text-primary" />
                                                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Grand Final</span>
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
                                <div className="mt-20 border-t border-border/50 py-12 flex flex-wrap gap-12 items-center justify-between px-4">
                                    <div className="flex items-center gap-12">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Grand Prize</span>
                                            <span className="text-3xl font-black text-primary">
                                                {`$${(cl.grandPrizeCents / 100).toLocaleString()} USD`}
                                            </span>
                                        </div>
                                        <div className="h-16 w-px bg-border/50"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Participants</span>
                                            <span className="text-3xl font-black">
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
