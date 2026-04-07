"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Trophy } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoresTimezonePicker } from "@/components/scores/ScoresTimezonePicker";
import { getScoresTheme } from "@/components/scores/theme";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScoreMatchCard } from "@/components/scores/ScoreMatchCard";
import { ScoresDateSwitcher } from "@/components/scores/ScoresDateSwitcher";
import { StandingsTable } from "@/components/scores/StandingsTable";
import type { SeasonScoresMatch } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetLeagueByIdQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetLeagueStandingsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getBrowserTimezone } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, SKILL_TIER_CONFIG, type League, type SkillTier } from "@/types";

type LeagueDetails = League & {
    matches?: SeasonScoresMatch[];
    leagueSeasons?: Array<{ id: string; name: string; startDate: string; endDate: string }>;
};

function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}

export default function ScoreLeagueHubPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const leagueId = params.id as string;
    const [timezone, setTimezone] = useState("UTC");

    const { data: rawLeague, isLoading, error } = useGetLeagueByIdQuery(leagueId, {
        skip: !leagueId,
        pollingInterval: 60_000,
    });

    const league = rawLeague as LeagueDetails | undefined;
    const latestSeason = league?.leagueSeasons?.[0];
    const { data: standingsData } = useGetLeagueStandingsQuery(
        { leagueId, seasonId: latestSeason?.id },
        { skip: !leagueId || !latestSeason?.id, pollingInterval: 60_000 },
    );

    const matches = useMemo(() => (league?.matches ?? []).slice(), [league?.matches]);
    const availableDates = useMemo(() => {
        const uniqueDates = Array.from(
            new Set(matches.map((match) => new Date(match.scheduledDate).toISOString().slice(0, 10))),
        ).sort();
        return uniqueDates.length ? uniqueDates : [todayIsoDate()];
    }, [matches]);

    const selectedDate = searchParams.get("date") ?? availableDates[0];
    const selectedTab = searchParams.get("tab") ?? "standings";
    const highlightedMatchId = searchParams.get("matchId");
    const selectedTier = searchParams.get("tier");
    const selectedTimezone = searchParams.get("tz");
    const theme = getScoresTheme(searchParams.get("theme"));
    const isLight = theme === "light";

    useEffect(() => {
        setTimezone(selectedTimezone || getBrowserTimezone());
    }, [selectedTimezone]);

    const updateSearch = (updates: Record<string, string | null>) => {
        const next = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            if (value) {
                next.set(key, value);
            } else {
                next.delete(key);
            }
        });
        router.replace(`/scores/league/${leagueId}/${params.slug}?${next.toString()}`);
    };

    const fixtureMatches = matches.filter((match) => {
        const matchDate = new Date(match.scheduledDate).toISOString().slice(0, 10);
        return matchDate === selectedDate && match.status !== "COMPLETED";
    });
    const resultMatches = matches.filter((match) => {
        const matchDate = new Date(match.scheduledDate).toISOString().slice(0, 10);
        return matchDate === selectedDate && match.status === "COMPLETED";
    });

    const primaryTier = (league?.seasonTier?.tier ?? league?.tiers?.[0] ?? "INTERMEDIATE") as SkillTier;
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];

    return (
        <>
            <Navbar />
            <main className={cn(
                "min-h-screen pb-24 lg:pb-0",
                isLight ? "bg-slate-100 text-slate-900" : "bg-[#07111f] text-white",
            )}>
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Button
                    asChild
                    variant="ghost"
                    className={cn(
                        "mb-4 px-0 hover:bg-transparent",
                        isLight
                            ? "text-slate-600 hover:text-slate-900"
                            : "text-white/70 hover:text-white",
                    )}
                >
                    <Link
                        href={`/scores?date=${selectedDate}${selectedTier ? `&tier=${selectedTier}` : ""}${selectedTimezone ? `&tz=${encodeURIComponent(selectedTimezone)}` : ""}`}
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back to live scores
                    </Link>
                </Button>

                {isLoading ? (
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-white/65">Loading league hub...</div>
                ) : error || !league ? (
                    <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-10 text-center text-red-100">League hub could not be loaded.</div>
                ) : (
                    <>
                        <section className={cn(
                            "rounded-[2rem] border p-8 shadow-2xl",
                            isLight
                                ? "border-slate-200 bg-white"
                                : "border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-black",
                        )}>
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                                <div>
                                    <div className="mb-3 flex flex-wrap items-center gap-2">
                                        <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                            {tierConfig.label}
                                        </Badge>
                                        {league.platform && (
                                            <Badge className="border-none bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white/70">
                                                {PLATFORM_LABELS[league.platform]}
                                            </Badge>
                                        )}
                                        <Badge className={cn(
                                            "border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                                            isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70",
                                        )}>
                                            {latestSeason?.name ?? league.seasonTier?.season?.name ?? "Season"}
                                        </Badge>
                                    </div>
                                    <h1 className={cn("text-4xl font-black tracking-tight sm:text-5xl", isLight ? "text-slate-900" : "")}>{league.name}</h1>
                                    <p className={cn("mt-3 text-sm sm:text-base", isLight ? "text-slate-500" : "text-white/60")}>
                                        {league.division?.name} division league hub with live scores, results, and standings.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Badge className="border-none bg-emerald-600/80 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-100">
                                        Live refresh
                                    </Badge>
                                </div>
                            </div>
                        </section>

                        <div className="mt-6">
                            <ScoresDateSwitcher
                                selectedDate={selectedDate}
                                availableDates={availableDates}
                                onDateChange={(date) => updateSearch({ date })}
                                theme={theme}
                            />
                        </div>

                        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:justify-end">
                            <ScoresTimezonePicker
                                value={timezone}
                                theme={theme}
                                onChange={(nextTimezone) => {
                                    setTimezone(nextTimezone);
                                    updateSearch({ tz: nextTimezone });
                                }}
                            />
                        </div>

                        <Tabs value={selectedTab} onValueChange={(tab) => updateSearch({ tab })} className="mt-6">
                            <TabsList className={cn(
                                "grid h-auto w-full grid-cols-3 rounded-2xl p-1",
                                isLight ? "bg-slate-200/70" : "bg-white/[0.04]",
                            )}>
                                <TabsTrigger value="standings" className="rounded-xl py-3 font-bold">Standings</TabsTrigger>
                                <TabsTrigger value="fixtures" className="rounded-xl py-3 font-bold">Fixtures</TabsTrigger>
                                <TabsTrigger value="results" className="rounded-xl py-3 font-bold">Results</TabsTrigger>
                            </TabsList>

                            <TabsContent value="standings">
                                <section className={cn(
                                    "rounded-[2rem] border p-6",
                                    isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                                )}>
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                                            <Trophy className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black">Standings</h2>
                                            <p className={cn("text-sm", isLight ? "text-slate-500" : "text-white/60")}>Top 3 are highlighted for promotion, bottom 3 for relegation.</p>
                                        </div>
                                    </div>
                                    <StandingsTable standings={standingsData?.standings ?? []} theme={theme} />
                                </section>
                            </TabsContent>

                            <TabsContent value="fixtures">
                                <section className={cn(
                                    "rounded-[2rem] border p-6",
                                    isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                                )}>
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                                            <CalendarDays className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black">Fixtures</h2>
                                            <p className={cn("text-sm", isLight ? "text-slate-500" : "text-white/60")}>Scheduled and live matches for the selected day.</p>
                                        </div>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        {fixtureMatches.length ? fixtureMatches.map((match) => (
                                            <ScoreMatchCard
                                                key={match.id}
                                                match={match}
                                                timezone={timezone}
                                                isHighlighted={highlightedMatchId === match.id}
                                                theme={theme}
                                            />
                                        )) : <p className={cn("text-sm", isLight ? "text-slate-500" : "text-white/60")}>No fixtures on this date.</p>}
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="results">
                                <section className={cn(
                                    "rounded-[2rem] border p-6",
                                    isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
                                )}>
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                                            <CalendarDays className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black">Results</h2>
                                            <p className={cn("text-sm", isLight ? "text-slate-500" : "text-white/60")}>Completed matches and final scores for the selected day.</p>
                                        </div>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        {resultMatches.length ? resultMatches.map((match) => (
                                            <ScoreMatchCard
                                                key={match.id}
                                                match={match}
                                                timezone={timezone}
                                                isHighlighted={highlightedMatchId === match.id}
                                                theme={theme}
                                            />
                                        )) : <p className={cn("text-sm", isLight ? "text-slate-500" : "text-white/60")}>No results on this date.</p>}
                                    </div>
                                </section>
                            </TabsContent>
                        </Tabs>
                    </>
                )}
                </div>
            </main>
        </>
    );
}
