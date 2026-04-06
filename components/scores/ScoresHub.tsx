"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ListOrdered } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeadToHeadDialog } from "@/components/scores/HeadToHeadDialog";
import { ScoresMatchRow } from "@/components/scores/ScoresMatchRow";
import { ScoresDateSwitcher } from "@/components/scores/ScoresDateSwitcher";
import { StandingsDialog } from "@/components/scores/StandingsDialog";
import { getScoresTheme } from "@/components/scores/theme";
import { useGetAchievementBadgesQuery } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import { useAuth } from "@/lib/hooks/useAuth";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetActiveSeasonScoresQuery,
    type SeasonScoresLeagueSummary,
} from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useSocket } from "@/lib/socket/SocketProvider";
import { getErrorMessage } from "@/lib/utils/error";
import { getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, SKILL_TIER_CONFIG, type SkillTier } from "@/types";

function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}

const SCORE_TIERS: SkillTier[] = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"];

export interface ScoresHubProps {
    /** Path used for URL sync (e.g. `/scores` or `/dashboard/scores`). */
    basePath?: string;
}

export function ScoresHub({ basePath = "/scores" }: ScoresHubProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [timezone, setTimezone] = useState("UTC");
    const [headToHeadState, setHeadToHeadState] = useState<{
        player1Id: string;
        player2Id: string;
        player1Name: string;
        player2Name: string;
    } | null>(null);
    const [standingsLeague, setStandingsLeague] = useState<SeasonScoresLeagueSummary | null>(null);
    const urlDate = searchParams.get("date");
    const selectedTier = (searchParams.get("tier") as SkillTier | null) ?? "ELITE";
    const selectedTimezone = searchParams.get("tz");
    const selectedView = searchParams.get("view") ?? "all";
    const theme = getScoresTheme(searchParams.get("theme"));
    const isLight = theme === "light";
    const { isAuthenticated } = useAuth();
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);
    const isAuth = isAuthenticated();
    /** Avoid hydration mismatch: localStorage tokens are invisible on the server. */
    const isAuthReady = mounted && isAuth;
    const { data: user } = useGetMeQuery(undefined, { skip: !isAuthReady });
    const { data: following } = useGetMyFollowingQuery(undefined, { skip: !isAuthReady });

    const { socket, connected } = useSocket();
    const [liveScoresMap, setLiveScoresMap] = useState<
        Record<string, { player1Score: number; player2Score: number }>
    >({});
    const subscribedRef = useRef(false);

    const hasWsConnection = !!(socket && connected);
    const pollingInterval = hasWsConnection ? 60_000 : 15_000;

    const { data, isLoading, error, refetch } = useGetActiveSeasonScoresQuery(
        { date: urlDate || undefined },
        { pollingInterval },
    );

    const handleLiveUpdate = useCallback(
        (payload: { matchId: string; player1Score: number; player2Score: number }) => {
            setLiveScoresMap((prev) => ({
                ...prev,
                [payload.matchId]: {
                    player1Score: payload.player1Score,
                    player2Score: payload.player2Score,
                },
            }));
        },
        [],
    );

    const handleMatchStarted = useCallback(
        (_payload: { matchId: string }) => {
            refetch();
        },
        [refetch],
    );

    const handleMatchEnded = useCallback(
        (payload: { matchId: string }) => {
            setLiveScoresMap((prev) => {
                const next = { ...prev };
                delete next[payload.matchId];
                return next;
            });
            refetch();
        },
        [refetch],
    );

    const handleResultConfirmed = useCallback(
        (_payload: { matchId: string }) => {
            refetch();
        },
        [refetch],
    );

    useEffect(() => {
        if (!socket || !connected) {
            subscribedRef.current = false;
            return;
        }
        if (subscribedRef.current) return;
        subscribedRef.current = true;

        socket.emit("scores:subscribe");

        socket.on("scores:live-update", handleLiveUpdate);
        socket.on("scores:match-started", handleMatchStarted);
        socket.on("scores:match-ended", handleMatchEnded);
        socket.on("scores:result-confirmed", handleResultConfirmed);

        return () => {
            socket.off("scores:live-update", handleLiveUpdate);
            socket.off("scores:match-started", handleMatchStarted);
            socket.off("scores:match-ended", handleMatchEnded);
            socket.off("scores:result-confirmed", handleResultConfirmed);
            subscribedRef.current = false;
        };
    }, [socket, connected, handleLiveUpdate, handleMatchStarted, handleMatchEnded, handleResultConfirmed]);

    const selectedDate = data?.selectedDate ?? urlDate ?? todayIsoDate();
    const errorMessage = getErrorMessage(error, "Scores could not be loaded right now.");
    const hasNoActiveSeason = errorMessage === "No active season found";

    useEffect(() => {
        if (selectedTimezone) {
            setTimezone(selectedTimezone);
        } else if (user?.profile?.timezone) {
            setTimezone(user.profile.timezone);
        } else {
            setTimezone(getBrowserTimezone());
        }
    }, [selectedTimezone, user?.profile?.timezone]);

    const availableDates = useMemo(() => {
        if (!data?.availableDates?.length) {
            return [selectedDate];
        }

        return data.availableDates.includes(selectedDate)
            ? data.availableDates
            : [selectedDate, ...data.availableDates].sort();
    }, [data?.availableDates, selectedDate]);

    const updateSearch = (updates: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            params.set(key, value);
        });
        router.replace(`${basePath}?${params.toString()}`);
    };

    const updateSearchAndResetPage = (updates: Record<string, string>) => {
        updateSearch({
            ...updates,
            page: "1",
        });
    };

    const followingRedirectPath = `${basePath}?view=following`;

    const filteredGroups = useMemo(() => {
        if (!data?.groups?.length) {
            return [];
        }

        return [...data.groups]
            .filter((group) => {
                const tiers = group.league.tiers?.length ? group.league.tiers : [group.league.tiers?.[0] ?? "INTERMEDIATE"];
                if (!tiers.includes(selectedTier)) {
                    return false;
                }

                if (selectedView !== "following") {
                    return true;
                }

                const followedIds = following?.followedPlayerIds ?? [];
                return group.matches.some((match) =>
                    followedIds.includes(match.player1Id) || followedIds.includes(match.player2Id),
                );
            })
            .map((group) => {
                if (selectedView !== "following") {
                    return group;
                }

                const followedIds = following?.followedPlayerIds ?? [];
                const matches = group.matches.filter((match) =>
                    followedIds.includes(match.player1Id) || followedIds.includes(match.player2Id),
                );

                return {
                    ...group,
                    matches,
                    counts: {
                        scheduled: matches.filter((match) => match.status === "SCHEDULED").length,
                        live: matches.filter((match) => match.status === "IN_PROGRESS" || match.status === "ROOM_ACTIVE").length,
                        completed: matches.filter((match) => match.status === "COMPLETED" || match.status === "PENDING_PROOF").length,
                    },
                };
            })
            .filter((group) => group.matches.length > 0)
            .sort((a, b) => {
                const orderA = a.league.division?.order ?? Number.MAX_SAFE_INTEGER;
                const orderB = b.league.division?.order ?? Number.MAX_SAFE_INTEGER;
                if (orderA !== orderB) {
                    return orderA - orderB;
                }
                return a.league.name.localeCompare(b.league.name);
            });
    }, [data?.groups, following?.followedPlayerIds, selectedTier, selectedView]);

    const playerIdsForBadges = useMemo(() => {
        return Array.from(
            new Set(
                filteredGroups.flatMap((group) =>
                    group.matches.flatMap((match) => [match.player1Id, match.player2Id]),
                ),
            ),
        );
    }, [filteredGroups]);

    const { data: badgeSummaries = [] } = useGetAchievementBadgesQuery(playerIdsForBadges, {
        skip: playerIdsForBadges.length === 0,
    });

    const playerBadgesById = useMemo(() => {
        return Object.fromEntries(
            badgeSummaries.map((summary) => [summary.userId, summary.badges]),
        ) as Record<string, typeof badgeSummaries[number]["badges"]>;
    }, [badgeSummaries]);

    return (
        <main
            className={cn(
                "min-h-screen pb-24 lg:pb-12",
                isLight ? "bg-slate-50 text-slate-900" : "bg-[#06080c] text-white",
            )}
        >
            <div
                className={cn(
                    "w-full pt-10 pb-8 px-4 sm:px-8 relative overflow-hidden flex items-end",
                    isLight ? "bg-white border-b border-slate-200" : "bg-[#0b0f19] border-b border-white/5",
                )}
            >
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute -left-32 -bottom-32 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative z-10 max-w-7xl mx-auto w-full">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-none mb-2">
                                Scores & <span className="text-primary">Fixtures</span>
                            </h1>
                            <p className={cn("text-sm sm:text-base font-medium", isLight ? "text-slate-500" : "text-white/50")}>
                                Real-time match updates across all active leagues.
                            </p>
                        </div>
                        {isAuthReady && (
                            <Link
                                href="/feed"
                                className={cn(
                                    "inline-flex h-12 items-center justify-center rounded-2xl border px-6 text-xs font-black uppercase tracking-widest transition-all",
                                    isLight
                                        ? "border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary shadow-sm"
                                        : "border-white/10 bg-white/[0.02] text-white/75 hover:border-primary/50 hover:text-white",
                                )}
                            >
                                Personalized Feed
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {!hasNoActiveSeason && (
                    <div className="flex flex-col gap-6 mb-10 -mt-2">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                            <div
                                className={cn(
                                    "flex items-center gap-1.5 p-1.5 rounded-[1.25rem] border overflow-x-auto no-scrollbar shrink-0 shadow-sm",
                                    isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#121824]",
                                )}
                            >
                                {SCORE_TIERS.map((tier) => {
                                    const tierConfig = SKILL_TIER_CONFIG[tier];
                                    const isActive = selectedTier === tier;

                                    return (
                                        <button
                                            key={tier}
                                            type="button"
                                            onClick={() => updateSearchAndResetPage({ tier })}
                                            className={cn(
                                                "rounded-xl px-5 h-10 text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                                isActive
                                                    ? `${tierConfig.bgColor} ${tierConfig.labelColor} shadow-sm`
                                                    : isLight
                                                      ? "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                      : "text-white/50 hover:bg-white/5 hover:text-white",
                                            )}
                                        >
                                            {tierConfig.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto min-w-0 mt-2 xl:mt-0">
                                <div className="flex items-center w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0 shrink-0">
                                    <Tabs value={selectedView} onValueChange={(view) => updateSearchAndResetPage({ view })}>
                                        <TabsList
                                            className={cn(
                                                "h-12 rounded-[1.25rem] p-1 shadow-sm border",
                                                isLight ? "bg-white border-slate-200" : "bg-[#121824] border-white/10",
                                            )}
                                        >
                                            <TabsTrigger
                                                value="all"
                                                className="px-5 text-[11px] font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                                            >
                                                All Scores
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="following"
                                                className="px-5 text-[11px] font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                                            >
                                                Following
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className={cn("w-px h-8 hidden sm:block", isLight ? "bg-slate-200" : "bg-white/10")} />
                            </div>
                        </div>

                        <ScoresDateSwitcher
                            selectedDate={data?.selectedDate ?? selectedDate}
                            availableDates={availableDates}
                            onDateChange={(date) => updateSearchAndResetPage({ date })}
                            theme={theme}
                        />
                    </div>
                )}

                {isLoading ? (
                    <div
                        className={cn(
                            "mt-8 rounded-3xl border p-10 text-center",
                            isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-white/[0.03] text-white/65",
                        )}
                    >
                        Loading scores...
                    </div>
                ) : error ? (
                    <div
                        className={cn(
                            "mt-8 rounded-[2rem] border p-12 text-center",
                            hasNoActiveSeason
                                ? isLight
                                    ? "border-slate-200 bg-white"
                                    : "border-white/10 bg-white/[0.03]"
                                : "border-red-500/20 bg-red-500/10 text-red-100",
                        )}
                    >
                        <div
                            className={cn(
                                "mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl",
                                hasNoActiveSeason
                                    ? isLight
                                        ? "bg-slate-100"
                                        : "bg-white/5"
                                    : "bg-red-500/10",
                            )}
                        >
                            <CalendarDays
                                className={cn(
                                    "size-7",
                                    hasNoActiveSeason
                                        ? isLight
                                            ? "text-slate-400"
                                            : "text-white/50"
                                        : "text-red-200",
                                )}
                            />
                        </div>
                        <h2
                            className={cn(
                                "text-xl font-black",
                                hasNoActiveSeason
                                    ? isLight
                                        ? "text-slate-900"
                                        : "text-white"
                                    : "text-red-100",
                            )}
                        >
                            {hasNoActiveSeason ? "No active season" : "Scores could not be loaded right now."}
                        </h2>
                        {hasNoActiveSeason && (
                            <p className={cn("mt-2 text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                                Scores will appear here once a season becomes active.
                            </p>
                        )}
                    </div>
                    ) : selectedView === "following" && (!mounted || !isAuth) ? (
                    <div
                        className={cn(
                            "mt-8 rounded-[2rem] border p-12 text-center",
                            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                        )}
                    >
                        <h2 className="text-xl font-black">Sign in to view your following tab</h2>
                        <p className={cn("mt-2 text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                            Follow players and leagues to personalize your scores view.
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            <Link
                                href={`/signin?redirect=${encodeURIComponent(followingRedirectPath)}`}
                                className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-black uppercase tracking-widest text-primary-foreground"
                            >
                                Sign in
                            </Link>
                            <Link
                                href={`/signup?redirect=${encodeURIComponent(followingRedirectPath)}`}
                                className={cn(
                                    "inline-flex h-10 items-center justify-center rounded-xl border px-5 text-sm font-black uppercase tracking-widest",
                                    isLight ? "border-slate-200 text-slate-700" : "border-white/10 text-white/75",
                                )}
                            >
                                Sign up
                            </Link>
                        </div>
                    </div>
                ) : filteredGroups.length ? (
                    <div className="mt-8 space-y-6">
                        {filteredGroups.map((group) => {
                            const tier = group.league.tiers[0] ?? selectedTier;
                            const tierConfig = SKILL_TIER_CONFIG[tier];

                            return (
                                <section
                                    key={group.league.id}
                                    className={cn(
                                        "overflow-hidden rounded-3xl border shadow-sm transition-all duration-300",
                                        isLight ? "border-slate-200 bg-white hover:border-slate-300" : "border-white/5 bg-[#0b0f19] hover:border-white/10",
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "relative border-b px-4 sm:px-6 py-4 sm:py-5 overflow-hidden",
                                            isLight ? "border-slate-200 bg-slate-50/50" : "border-white/5 bg-[#121824]",
                                        )}
                                    >
                                        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />

                                        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-2 sm:mb-2.5">
                                                    <span className="flex items-center justify-center size-6 rounded-md bg-primary/10 text-primary">
                                                        <svg
                                                            className="size-3.5"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="3"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        >
                                                            <path d="M5 12h14" />
                                                        </svg>
                                                    </span>
                                                    <h2
                                                        className={cn(
                                                            "text-lg sm:text-xl font-black tracking-tight truncate",
                                                            isLight ? "text-slate-900" : "text-white",
                                                        )}
                                                    >
                                                        {group.league.name}
                                                    </h2>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                                    <Badge
                                                        className={cn(
                                                            "border-none px-2.5 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-none",
                                                            tierConfig.bgColor,
                                                            tierConfig.labelColor,
                                                        )}
                                                    >
                                                        {tierConfig.label}
                                                    </Badge>
                                                    <Badge
                                                        className={cn(
                                                            "border-none px-2.5 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-none",
                                                            isLight ? "bg-slate-200/50 text-slate-600" : "bg-white/5 text-white/50",
                                                        )}
                                                    >
                                                        {group.league.division.name}
                                                    </Badge>
                                                    {group.league.platform && (
                                                        <Badge
                                                            className={cn(
                                                                "border-none px-2.5 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-none",
                                                                isLight ? "bg-slate-200/50 text-slate-600" : "bg-white/5 text-white/50",
                                                            )}
                                                        >
                                                            {PLATFORM_LABELS[group.league.platform]}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                {group.counts.live > 0 && (
                                                    <Badge className="border-none bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-500 shadow-none flex items-center gap-1.5">
                                                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        {group.counts.live} Live
                                                    </Badge>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className={cn(
                                                        "h-9 gap-2 rounded-xl border px-4 font-black uppercase tracking-widest text-[10px] transition-colors shadow-sm",
                                                        isLight
                                                            ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-primary hover:border-primary/20"
                                                            : "border-white/10 bg-white/[0.02] text-white/70 hover:bg-white/5 hover:text-primary hover:border-primary/20",
                                                    )}
                                                    onClick={() => {
                                                        setStandingsLeague(group.league);
                                                    }}
                                                >
                                                    <ListOrdered className="size-3.5" />
                                                    Standings
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        {group.matches.map((match) => {
                                            return (
                                                <ScoresMatchRow
                                                    key={match.id}
                                                    match={match}
                                                    timezone={timezone}
                                                    theme={theme}
                                                    scoresHubBasePath={basePath}
                                                    liveScoresOverride={liveScoresMap[match.id]}
                                                    playerBadgesById={playerBadgesById}
                                                    onOpenH2H={setHeadToHeadState}
                                                />
                                            );
                                        })}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                ) : (
                    <div
                        className={cn(
                            "mt-8 rounded-[2rem] border p-12 text-center",
                            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                        )}
                    >
                        <div
                            className={cn(
                                "mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl",
                                isLight ? "bg-slate-100" : "bg-white/5",
                            )}
                        >
                            <CalendarDays className={cn("size-7", isLight ? "text-slate-400" : "text-white/50")} />
                        </div>
                        <h2 className="text-xl font-black">No {SKILL_TIER_CONFIG[selectedTier].label} matches on this date</h2>
                        <p className={cn("mt-2 text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                            {selectedView === "following"
                                ? "Follow more players or switch dates to personalize this view."
                                : "Choose another day or switch tiers to browse fixtures and results from the active season."}
                        </p>
                    </div>
                )}
            </div>

            <HeadToHeadDialog
                open={Boolean(headToHeadState)}
                onOpenChange={(open) => {
                    if (!open) {
                        setHeadToHeadState(null);
                    }
                }}
                player1Id={headToHeadState?.player1Id}
                player2Id={headToHeadState?.player2Id}
                player1Name={headToHeadState?.player1Name}
                player2Name={headToHeadState?.player2Name}
                theme={theme}
            />
            <StandingsDialog
                open={Boolean(standingsLeague)}
                onOpenChange={(open) => {
                    if (!open) {
                        setStandingsLeague(null);
                    }
                }}
                league={standingsLeague}
                theme={theme}
            />
        </main>
    );
}
