"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Trophy } from "lucide-react";
import Navbar from "@/components/Navbar";
import { LeagueTicket } from "./LeagueTicket";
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

    const timezone = selectedTimezone || getBrowserTimezone();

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
            <main className="min-h-screen bg-white pb-24 text-[#101d30]">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" className="mb-4 px-0 text-slate-600 hover:bg-transparent hover:text-[#101d30]">
                    <Link
                        href={`/scores?date=${selectedDate}${selectedTier ? `&tier=${selectedTier}` : ""}${selectedTimezone ? `&tz=${encodeURIComponent(selectedTimezone)}` : ""}`}
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back to live scores
                    </Link>
                </Button>

                {isLoading ? (
                    <div role="status" className="rounded-2xl bg-slate-50 p-10 text-center text-slate-600">Loading league hub...</div>
                ) : error || !league ? (
                    <div role="alert" className="rounded-2xl bg-rose-50 p-10 text-center text-rose-800">League hub could not be loaded.</div>
                ) : (
                    <>
                        <LeagueTicket
                            name={league.name}
                            division={league.division?.name}
                            tier={tierConfig.label}
                            platform={league.platform ? PLATFORM_LABELS[league.platform] : undefined}
                            season={latestSeason?.name ?? league.seasonTier?.season?.name ?? "Season"}
                        />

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
                                onChange={(tz) => updateSearch({ tz })}
                            />
                        </div>

                        <Tabs value={selectedTab} onValueChange={(tab) => updateSearch({ tab })} className="mt-6">
                            <TabsList className="grid h-auto w-full grid-cols-3 rounded-full bg-slate-100 p-1">
                                {["Standings", "Fixtures", "Results"].map((label) => (
                                    <TabsTrigger
                                        key={label}
                                        value={label.toLowerCase()}
                                        className="rounded-full px-1 py-3 text-xs font-bold data-[state=active]:bg-[#101d30] data-[state=active]:text-white sm:text-sm"
                                    >
                                        {label}
                                    </TabsTrigger>
                                ))}
                            </TabsList>

                            <TabsContent value="standings">
                                <section className="min-w-0 pt-5">
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#baf4e8]">
                                            <Trophy className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-extrabold normal-case tracking-[-.055em]">Standings<span aria-hidden className="text-primary">.</span></h2>
                                            <p className="text-sm text-slate-600">Top 3 are highlighted for promotion, bottom 3 for relegation.</p>
                                        </div>
                                    </div>
                                    <StandingsTable standings={standingsData?.standings ?? []} theme={theme} />
                                </section>
                            </TabsContent>

                            <TabsContent value="fixtures">
                                <section className="min-w-0 pt-5">
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#baf4e8]">
                                            <CalendarDays className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-extrabold normal-case tracking-[-.055em]">Fixtures<span aria-hidden className="text-primary">.</span></h2>
                                            <p className="text-sm text-slate-600">Scheduled and live matches for the selected day.</p>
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
                                        )) : <p className="text-sm text-slate-600">No fixtures on this date.</p>}
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="results">
                                <section className="min-w-0 pt-5">
                                    <div className="mb-5 flex items-center gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#baf4e8]">
                                            <CalendarDays className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-extrabold normal-case tracking-[-.055em]">Results<span aria-hidden className="text-primary">.</span></h2>
                                            <p className="text-sm text-slate-600">Completed matches and final scores for the selected day.</p>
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
                                        )) : <p className="text-sm text-slate-600">No results on this date.</p>}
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
