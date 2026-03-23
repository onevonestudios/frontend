"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ListOrdered } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeadToHeadDialog } from "@/components/scores/HeadToHeadDialog";
import { ScoresMatchRow } from "@/components/scores/ScoresMatchRow";
import { ScoresDateSwitcher } from "@/components/scores/ScoresDateSwitcher";
import { StandingsDialog } from "@/components/scores/StandingsDialog";
import { ScoresThemeToggle } from "@/components/scores/ScoresThemeToggle";
import { ScoresTimezonePicker } from "@/components/scores/ScoresTimezonePicker";
import { getScoresTheme } from "@/components/scores/theme";
import { useGetAchievementBadgesQuery } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import { useAuth } from "@/lib/hooks/useAuth";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetActiveSeasonScoresQuery,
    type SeasonScoresLeagueSummary,
} from "@/lib/redux/features/leagues/leaguesApiSlice";
import { getErrorMessage } from "@/lib/utils/error";
import { getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, SKILL_TIER_CONFIG, type SkillTier } from "@/types";

function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}

const SCORE_TIERS: SkillTier[] = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"];

export default function ScoresPage() {
    return (
        <Suspense
            fallback={
                <>
                    <Navbar />
                    <main className="min-h-screen bg-[#07111f] pb-24 text-white">
                        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-medium text-white/60">
                            Loading scores…
                        </div>
                    </main>
                </>
            }
        >
            <ScoresPageContent />
        </Suspense>
    );
}

function ScoresPageContent() {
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
    const isAuth = isAuthenticated();
    const { data: user } = useGetMeQuery(undefined, { skip: !isAuth });
    const { data: following } = useGetMyFollowingQuery(undefined, { skip: !isAuth });
    const { data, isLoading, isFetching, error } = useGetActiveSeasonScoresQuery(
        { date: urlDate || undefined },
        { pollingInterval: 60_000 },
    );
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
        router.replace(`/scores?${params.toString()}`);
    };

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
                        live: matches.filter((match) => match.status === "IN_PROGRESS").length,
                        completed: matches.filter((match) => match.status === "COMPLETED").length,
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
        <>
            <Navbar />
            <main className={cn(
                "min-h-screen pb-24 lg:pb-0",
                isLight ? "bg-slate-100 text-slate-900" : "bg-[#07111f] text-white",
            )}>
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {!hasNoActiveSeason && (
                    <>
                        <div className={cn(
                            "rounded-[2rem] border p-4",
                            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                        )}>
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <Tabs
                                    value={selectedView}
                                    onValueChange={(view) => updateSearch({ view })}
                                >
                                    <TabsList className={cn(
                                        "h-11 rounded-xl p-1",
                                        isLight ? "bg-slate-100" : "bg-white/5",
                                    )}>
                                        <TabsTrigger value="all" className="px-5 text-xs font-black uppercase tracking-widest">
                                            All Scores
                                        </TabsTrigger>
                                        <TabsTrigger value="following" className="px-5 text-xs font-black uppercase tracking-widest">
                                            Following
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>

                                {isAuth && (
                                    <Link
                                        href="/feed"
                                        className={cn(
                                            "inline-flex h-11 items-center justify-center rounded-xl border px-4 text-xs font-black uppercase tracking-widest transition-colors",
                                            isLight
                                                ? "border-slate-200 text-slate-700 hover:bg-slate-50"
                                                : "border-white/10 text-white/75 hover:bg-white/10",
                                        )}
                                    >
                                        Personalized Feed
                                    </Link>
                                )}
                            </div>
                        </div>

                        <ScoresDateSwitcher
                            selectedDate={data?.selectedDate ?? selectedDate}
                            availableDates={availableDates}
                            onDateChange={(date) => updateSearch({ date })}
                            theme={theme}
                        />

                        <div className={cn(
                            "mt-6 rounded-[2rem] border p-4",
                            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                        )}>
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <p className={cn(
                                        "text-[10px] font-black uppercase tracking-[0.3em]",
                                        isLight ? "text-slate-500" : "text-white/45",
                                    )}>Tier filter</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {SCORE_TIERS.map((tier) => {
                                            const tierConfig = SKILL_TIER_CONFIG[tier];
                                            const isActive = selectedTier === tier;

                                            return (
                                                <button
                                                    key={tier}
                                                    type="button"
                                                    onClick={() => updateSearch({ tier })}
                                                    className={cn(
                                                        "rounded-full border px-4 py-2 text-xs font-black uppercase tracking-widest transition-colors",
                                                        isActive
                                                            ? `${tierConfig.bgColor} ${tierConfig.labelColor} border-transparent`
                                                            : isLight
                                                                ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                                : "border-white/10 bg-white/[0.03] text-white/65 hover:bg-white/10 hover:text-white",
                                                    )}
                                                >
                                                    {tierConfig.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                                    <ScoresThemeToggle
                                        value={theme}
                                        onChange={(nextTheme) => updateSearch({ theme: nextTheme })}
                                    />
                                    <ScoresTimezonePicker
                                        value={timezone}
                                        theme={theme}
                                        onChange={(nextTimezone) => {
                                            setTimezone(nextTimezone);
                                            updateSearch({ tz: nextTimezone });
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {isLoading ? (
                    <div className={cn(
                        "mt-8 rounded-3xl border p-10 text-center",
                        isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-white/[0.03] text-white/65",
                    )}>
                        Loading scores...
                    </div>
                ) : error ? (
                    <div className={cn(
                        "mt-8 rounded-[2rem] border p-12 text-center",
                        hasNoActiveSeason
                            ? isLight
                                ? "border-slate-200 bg-white"
                                : "border-white/10 bg-white/[0.03]"
                            : "border-red-500/20 bg-red-500/10 text-red-100",
                    )}>
                        <div className={cn(
                            "mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl",
                            hasNoActiveSeason
                                ? isLight
                                    ? "bg-slate-100"
                                    : "bg-white/5"
                                : "bg-red-500/10",
                        )}>
                            <CalendarDays className={cn(
                                "size-7",
                                hasNoActiveSeason
                                    ? isLight
                                        ? "text-slate-400"
                                        : "text-white/50"
                                    : "text-red-200",
                            )} />
                        </div>
                        <h2 className={cn(
                            "text-xl font-black",
                            hasNoActiveSeason
                                ? isLight
                                    ? "text-slate-900"
                                    : "text-white"
                                : "text-red-100",
                        )}>
                            {hasNoActiveSeason ? "No active season" : "Scores could not be loaded right now."}
                        </h2>
                        {hasNoActiveSeason && (
                            <p className={cn("mt-2 text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                                Scores will appear here once a season becomes active.
                            </p>
                        )}
                    </div>
                ) : selectedView === "following" && !isAuth ? (
                    <div className={cn(
                        "mt-8 rounded-[2rem] border p-12 text-center",
                        isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                    )}>
                        <h2 className="text-xl font-black">Sign in to view your following tab</h2>
                        <p className={cn("mt-2 text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                            Follow players and leagues to personalize your scores view.
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            <Link
                                href={`/signin?redirect=${encodeURIComponent("/scores?view=following")}`}
                                className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-black uppercase tracking-widest text-primary-foreground"
                            >
                                Sign in
                            </Link>
                            <Link
                                href={`/signup?redirect=${encodeURIComponent("/scores?view=following")}`}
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
                                        "overflow-hidden rounded-[2rem] border backdrop-blur-sm",
                                        isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                                    )}
                                >
                                    <div className={cn(
                                        "border-b px-5 py-4",
                                        isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-white/[0.02]",
                                    )}>
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                            <div>
                                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                                    <span className={cn("text-lg font-black", isLight ? "text-primary" : "text-primary/90")}>-</span>
                                                    <h2 className={cn("text-xl font-black tracking-tight", isLight ? "text-slate-900" : "text-primary/90")}>
                                                        {group.league.name}
                                                    </h2>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                                        {tierConfig.label}
                                                    </Badge>
                                                    <Badge className={cn(
                                                        "border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                                        isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                                                    )}>
                                                        {group.league.division.name}
                                                    </Badge>
                                                    {group.league.platform && (
                                                        <Badge className={cn(
                                                            "border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                                            isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                                                        )}>
                                                            {PLATFORM_LABELS[group.league.platform]}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                                                <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                                    {group.counts.live} live
                                                </Badge>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className={cn(
                                                        "h-8 gap-2 rounded-full border px-3",
                                                        isLight
                                                            ? "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                            : "border-white/10 text-white/70 hover:bg-white/10 hover:text-white",
                                                    )}
                                                    onClick={() => {
                                                        setStandingsLeague(group.league);
                                                    }}
                                                >
                                                    <ListOrdered className="size-3.5" />
                                                    Standing
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mx-auto w-full max-w-5xl px-2 py-2 sm:px-4 sm:py-3">
                                        <div>
                                            {group.matches.map((match) => {
                                                return (
                                                    <ScoresMatchRow
                                                        key={match.id}
                                                        match={match}
                                                        timezone={timezone}
                                                        theme={theme}
                                                        playerBadgesById={playerBadgesById}
                                                        onOpenH2H={setHeadToHeadState}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                ) : (
                    <div className={cn(
                        "mt-8 rounded-[2rem] border p-12 text-center",
                        isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                    )}>
                        <div className={cn(
                            "mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl",
                            isLight ? "bg-slate-100" : "bg-white/5",
                        )}>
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
        </>
    );
}
