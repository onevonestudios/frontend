"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Trophy, Calendar, ChevronRight, Loader2, AlertCircle, User, Clock, ChevronDown, ChevronUp, Radio
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { LEAGUE_STATUS_LABELS } from "@/types/league";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { format } from "date-fns";

const INITIAL_MATCHES = 2;

const MyLeaguesPage = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myLeagues, isLoading: isLeaguesLoading, error: leaguesError, refetch } = useGetMyLeaguesQuery(undefined, {
        pollingInterval: 30_000, // Refetch every 30s so live matches that finish (→ COMPLETED) drop off "Live now"
    });

    const isNewUser = !user?.profile?.bio;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [expandedLeagues, setExpandedLeagues] = useState<Set<string>>(new Set());

    const toggleLeagueMatches = (leagueId: string) => {
        setExpandedLeagues((prev) => {
            const next = new Set(prev);
            if (next.has(leagueId)) {
                next.delete(leagueId);
            } else {
                next.add(leagueId);
            }
            return next;
        });
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/my-leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex flex-col min-h-screen">
                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col gap-2 mb-12">
                                    <h2 className="text-4xl font-black font-heading tracking-tight">My Leagues</h2>
                                    <p className="text-muted-foreground font-medium text-lg">
                                        Your leagues and upcoming matches
                                    </p>
                                </div>

                                {leaguesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load your leagues</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Something went wrong. Please try again.
                                        </p>
                                        <button
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isLeaguesLoading && (
                                    <div className="flex items-center justify-center py-16">
                                        <Loader2 className="size-12 animate-spin text-primary" />
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && (!myLeagues || myLeagues.length === 0) && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues yet</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Join up to two leagues to see your schedule and next matches here.
                                        </p>
                                        <Link
                                            href="/leagues"
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90"
                                        >
                                            Discover Leagues
                                        </Link>
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && myLeagues && myLeagues.length > 0 && (
                                    <div className="space-y-8">
                                        {myLeagues.map(({ league, registrationStatus, liveMatches = [], upcomingMatches }) => (
                                            <div
                                                key={league.id}
                                                className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-md"
                                            >
                                                <div className="p-6 md:p-8 border-b border-border/30 flex flex-wrap items-center justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                                            <Trophy className="size-7 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-bold tracking-tight">
                                                                {league.name}
                                                            </h3>
                                                            <p className="text-sm text-muted-foreground">
                                                                {league.division.name} · {league.gameVersion}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                                                <span className={cn(
                                                                    "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                                    registrationStatus === "APPROVED"
                                                                        ? "bg-primary/10 text-primary"
                                                                        : "bg-muted text-muted-foreground"
                                                                )}>
                                                                    {registrationStatus}
                                                                </span>
                                                                {league.status && (
                                                                    <span className={cn(
                                                                        "inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                                                                        league.status === "IN_PROGRESS"
                                                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                            : "bg-muted text-muted-foreground"
                                                                    )}>
                                                                        {LEAGUE_STATUS_LABELS[league.status as keyof typeof LEAGUE_STATUS_LABELS] ?? league.status}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Link
                                                        href={`/league/${league.id}`}
                                                        className="flex items-center gap-2 text-primary font-bold text-sm hover:underline"
                                                    >
                                                        View league
                                                        <ChevronRight className="size-4" />
                                                    </Link>
                                                </div>

                                                <div className="p-6 md:p-8 space-y-6">
                                                    {liveMatches.length > 0 && (
                                                        <>
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-2">
                                                                <span className="inline-block size-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                                                                <Radio className="size-4" />
                                                                Live now
                                                            </h4>
                                                            <ul className="space-y-3">
                                                                {liveMatches.map((match) => (
                                                                    <li
                                                                        key={match.id}
                                                                        className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <Clock className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                                            <span className="text-sm font-medium">
                                                                                {format(new Date(match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2">
                                                                            <User className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                                            <span className="text-sm font-bold">
                                                                                vs {match.opponent?.profile?.displayName ?? "Opponent TBD"}
                                                                            </span>
                                                                        </div>
                                                                        <Link
                                                                            href={`/league/${league.id}`}
                                                                            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                                                                        >
                                                                            Go to match
                                                                        </Link>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </>
                                                    )}

                                                    {upcomingMatches.length > 0 ? (
                                                        <>
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                                                                <Calendar className="size-4" />
                                                                Next matches
                                                            </h4>
                                                            {(() => {
                                                                const isExpanded = expandedLeagues.has(league.id);
                                                                const visibleMatches = isExpanded
                                                                    ? upcomingMatches
                                                                    : upcomingMatches.slice(0, INITIAL_MATCHES);
                                                                const hasMore = upcomingMatches.length > INITIAL_MATCHES;
                                                                return (
                                                                    <>
                                                                        <ul className="space-y-3">
                                                                            {visibleMatches.map((match) => (
                                                                                <li
                                                                                    key={match.id}
                                                                                    className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-muted/50 border border-border/30"
                                                                                >
                                                                                    <div className="flex items-center gap-3">
                                                                                        <Clock className="size-4 text-muted-foreground" />
                                                                                        <span className="text-sm font-medium">
                                                                                            {format(new Date(match.scheduledDate), "EEE, MMM d, yyyy · HH:mm")}
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="flex items-center gap-2">
                                                                                        <User className="size-4 text-muted-foreground" />
                                                                                        <span className="text-sm font-bold">
                                                                                            vs {match.opponent?.profile?.displayName ?? "Opponent TBD"}
                                                                                        </span>
                                                                                    </div>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                        {hasMore && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => toggleLeagueMatches(league.id)}
                                                                                className="mt-4 flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                                                                            >
                                                                                {isExpanded ? (
                                                                                    <>
                                                                                        <ChevronUp className="size-4" />
                                                                                        Show less
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <ChevronDown className="size-4" />
                                                                                        Show more ({upcomingMatches.length - INITIAL_MATCHES} more)
                                                                                    </>
                                                                                )}
                                                                            </button>
                                                                        )}
                                                                    </>
                                                                );
                                                            })()}
                                                        </>
                                                    ) : liveMatches.length === 0 && (
                                                        <p className="text-sm text-muted-foreground">
                                                            No upcoming matches scheduled for this league.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
};

export default MyLeaguesPage;
