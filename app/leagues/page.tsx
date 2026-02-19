"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
    Gamepad2, Search, Layers, Trophy, Award, RefreshCw, ChevronDown, Star, Loader2, AlertCircle, Radio
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { League, SkillTier } from "@/types";
import type { GameVersion } from "@/types/league";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS, canJoinLeague } from "@/types/league";

// Static pricing - can be moved to config or backend later
const TIER_PRICING: Record<SkillTier, { entryFee: string; grandPrize: string }> = {
    ELITE: { entryFee: "$120", grandPrize: "$2,500" },
    ADVANCED: { entryFee: "$60", grandPrize: "$1,200" },
    INTERMEDIATE: { entryFee: "$25", grandPrize: "$500" },
    BEGINNER: { entryFee: "FREE", grandPrize: "$150" },
};

// Tier filter configuration
const TIER_FILTERS: Array<{
    icon: typeof Layers;
    label: string;
    value: SkillTier | null;
}> = [
        { icon: Layers, label: "All Leagues", value: null },
        { icon: Trophy, label: "Elite", value: "ELITE" },
        { icon: Award, label: "Advanced", value: "ADVANCED" },
        { icon: Gamepad2, label: "Intermediate", value: "INTERMEDIATE" },
        { icon: Star, label: "Beginner", value: "BEGINNER" },
    ];

/**
 * Get button styling based on tier
 */
function getButtonStyle(tier: SkillTier, spotsAvailable: number): string {
    if (tier === "BEGINNER") {
        return "bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-100";
    }
    if (tier === "ELITE") {
        return "bg-foreground text-background hover:bg-foreground/90";
    }
    return "bg-muted text-foreground hover:bg-muted/80 border border-border/50";
}

/**
 * Get button text based on tier and availability
 */
function getButtonText(tier: SkillTier, spotsAvailable: number): string {
    if (spotsAvailable <= 0) return "League Full";
    if (tier === "BEGINNER") return "Claim Free Spot";
    return `Join ${tier.charAt(0) + tier.slice(1).toLowerCase()} League`;
}

/**
 * League card component
 */
function LeagueCard({ league, atMaxLeagues = false }: { league: League; atMaxLeagues?: boolean }) {
    // Use the first tier for styling (leagues can have multiple tiers)
    const primaryTier = league.tiers[0] || "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const pricing = TIER_PRICING[primaryTier];
    const joinStatus = canJoinLeague(league);

    const isPopular = league.spotsAvailable <= 2 && league.spotsAvailable > 0;
    const isFree = primaryTier === "BEGINNER";
    const isLive = league.status === "IN_PROGRESS";
    const capacityPercent = (league.currentPlayerCount / league.maxPlayers) * 100;
    const canJoin = joinStatus.allowed && !atMaxLeagues;

    return (
        <div
            className={cn(
                "bg-card border rounded-[2rem] overflow-hidden shadow-md hover:-translate-y-1 hover:shadow-xl transition-all duration-300 relative",
                isPopular ? "border-2 border-primary/30" : "border-border/50"
            )}
        >
            {isPopular && (
                <div className="absolute -top-1 -right-1 overflow-hidden size-24 z-10">
                    <div className="bg-primary text-primary-foreground text-[9px] font-black py-1.5 w-[150%] text-center rotate-45 translate-x-4 translate-y-3 shadow-sm uppercase tracking-widest">
                        Popular
                    </div>
                </div>
            )}

            {/* Header with tier styling */}
            <div className={cn("relative h-40 flex flex-col items-center justify-center", tierConfig.bgColor)}>
                <div className="absolute top-5 left-5">
                    <span className={cn(
                        "bg-card/80 backdrop-blur-sm text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider",
                        tierConfig.labelColor
                    )}>
                        {tierConfig.label}
                    </span>
                </div>
                <div className="absolute top-5 right-5 flex items-center gap-1.5">
                    {isLive && (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-tighter border border-emerald-500/30">
                            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <Radio className="size-3 shrink-0" />
                            LIVE
                        </span>
                    )}
                    {league.gameVersion && (
                        <span className={cn(
                            "text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-card/80 backdrop-blur-sm",
                            tierConfig.labelColor
                        )}>
                            {league.gameVersion}
                        </span>
                    )}
                </div>
                <p className={cn("text-[10px] font-bold uppercase tracking-[0.3em] mb-1", tierConfig.labelColor)}>
                    {league.name}
                </p>
                <h3 className={cn("text-3xl font-black leading-none font-heading", tierConfig.titleColor)}>
                    {primaryTier}
                </h3>
                {league.platform && (
                    <div className="absolute bottom-4">
                        <span className={cn(
                            "text-[10px] font-bold uppercase tracking-[0.2em] bg-card/40 px-3 py-1 rounded-full",
                            tierConfig.labelColor
                        )}>
                            {PLATFORM_LABELS[league.platform]}
                        </span>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">
                            Grand Prize
                        </p>
                        <p className="text-3xl font-black">{pricing.grandPrize}</p>
                    </div>
                    <div className="text-right">
                        <p className={cn(
                            "text-[10px] font-bold uppercase tracking-widest mb-1",
                            isFree ? "text-primary" : "text-muted-foreground"
                        )}>
                            {isFree ? "Special" : "Entry"}
                        </p>
                        <p className={cn("text-xl font-bold", isFree && "text-primary font-black")}>
                            {pricing.entryFee}
                        </p>
                    </div>
                </div>

                <div className="space-y-2 mb-8">
                    <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-muted-foreground uppercase tracking-widest">Capacity</span>
                        <span className="text-primary">
                            {league.currentPlayerCount} / {league.maxPlayers} Players
                        </span>
                    </div>
                    <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                        <div
                            className={cn("h-full rounded-full", isPopular ? "bg-primary" : "bg-primary/60")}
                            style={{ width: `${capacityPercent}%` }}
                        />
                    </div>
                    {league.spotsAvailable === 1 && (
                        <p className="text-center text-[10px] text-accent font-bold uppercase tracking-wider mt-2">
                            Only 1 spot left!
                        </p>
                    )}
                    {league.spotsAvailable > 1 && league.spotsAvailable <= 3 && (
                        <p className="text-center text-[10px] text-accent font-bold uppercase tracking-wider mt-2">
                            Only {league.spotsAvailable} spots left!
                        </p>
                    )}
                </div>

                <Link href={`/league/${league.id}`} className="w-full">
                    <button
                        disabled={!canJoin || league.status === "CANCELLED"}
                        className={cn(
                            "w-full font-bold py-4 rounded-2xl transition-all active:scale-[0.98] uppercase tracking-wider text-sm",
                            league.status === "CANCELLED"
                                ? "bg-destructive/10 text-destructive cursor-not-allowed border border-destructive/30"
                                : !canJoin
                                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                                    : getButtonStyle(primaryTier, league.spotsAvailable)
                        )}
                    >
                        {league.status === "CANCELLED"
                            ? "League cancelled"
                            : atMaxLeagues
                                ? "Max 2 Leagues"
                                : !joinStatus.allowed
                                    ? (joinStatus.reason ?? "Registration Closed")
                                    : getButtonText(primaryTier, league.spotsAvailable)}
                    </button>
                </Link>
            </div>
        </div>
    );
}

/**
 * Loading skeleton for league cards
 */
function LeagueCardSkeleton() {
    return (
        <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-md animate-pulse">
            <div className="h-40 bg-muted" />
            <div className="p-8 space-y-6">
                <div className="flex justify-between">
                    <div className="space-y-2">
                        <div className="h-3 w-20 bg-muted rounded" />
                        <div className="h-8 w-24 bg-muted rounded" />
                    </div>
                    <div className="space-y-2 text-right">
                        <div className="h-3 w-16 bg-muted rounded ml-auto" />
                        <div className="h-6 w-16 bg-muted rounded ml-auto" />
                    </div>
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between">
                        <div className="h-3 w-16 bg-muted rounded" />
                        <div className="h-3 w-24 bg-muted rounded" />
                    </div>
                    <div className="h-2.5 w-full bg-muted rounded-full" />
                </div>
                <div className="h-14 w-full bg-muted rounded-2xl" />
            </div>
        </div>
    );
}

const ITEMS_PER_PAGE = 6;

const LeagueDiscovery = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [selectedTier, setSelectedTier] = useState<SkillTier | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [selectedGameVersion, setSelectedGameVersion] = useState<GameVersion | "ALL">("ALL");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const preferredGameVersion = user?.profile?.preferredGameVersion ?? null;

    // Build query params: gameVersion from dropdown (when not "ALL")
    const queryParams = useMemo(() => ({
        ...(selectedTier && { tier: selectedTier }),
        ...(selectedGameVersion !== "ALL" && { gameVersion: selectedGameVersion }),
        page: currentPage,
        limit: ITEMS_PER_PAGE,
    }), [selectedTier, selectedGameVersion, currentPage]);

    // Fetch leagues with tier filter and pagination
    const { data: leaguesResponse, isLoading: isLeaguesLoading, isFetching, error: leaguesError, refetch } = useGetLeaguesQuery(queryParams, {
        pollingInterval: 30_000,
    });
    const { data: myLeagues } = useGetMyLeaguesQuery(undefined, { pollingInterval: 30_000 });

    // Default game version dropdown to user preference when set (once)
    useEffect(() => {
        if (preferredGameVersion && selectedGameVersion === "ALL") {
            setSelectedGameVersion(preferredGameVersion);
        }
    }, [preferredGameVersion]); // eslint-disable-line react-hooks/exhaustive-deps -- only set default from preference once

    const isNewUser = !user?.profile?.displayName;
    const activeLeagueCount = (myLeagues ?? []).filter(
        (m) => m.league?.status !== "COMPLETED" && m.league?.status !== "CANCELLED"
    ).length;
    const atMaxLeagues = activeLeagueCount >= 2;

    // Reset page when filters change
    const handleTierChange = (tier: SkillTier | null) => {
        setSelectedTier(tier);
        setCurrentPage(1);
    };

    const handleGameVersionChange = (version: GameVersion | "ALL") => {
        setSelectedGameVersion(version);
        setCurrentPage(1);
    };

    // Load more handler
    const handleLoadMore = () => {
        if (leaguesResponse?.meta.hasMore) {
            setCurrentPage(prev => prev + 1);
        }
    };

    // Filter leagues by search query and platform (client-side filtering for these)
    const filteredLeagues = useMemo(() => {
        if (!leaguesResponse?.data) return [];

        return leaguesResponse.data.filter((league) => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesName = league.name.toLowerCase().includes(query);
                const matchesDivision = league.division.name.toLowerCase().includes(query);
                if (!matchesName && !matchesDivision) return false;
            }

            // Platform filter
            if (selectedPlatform && selectedPlatform !== "all") {
                if (selectedPlatform === "crossplay") {
                    // Cross-play = no platform restriction
                    if (league.platform !== null) return false;
                } else if (league.platform !== selectedPlatform) {
                    return false;
                }
            }

            return true;
        });
    }, [leaguesResponse?.data, searchQuery, selectedPlatform]);

    const hasMore = leaguesResponse?.meta.hasMore ?? false;
    const totalLeagues = leaguesResponse?.meta.total ?? 0;

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex flex-col min-h-screen">
                        {/* Filter Bar */}
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-6xl mx-auto flex flex-col gap-6">
                                {/* Search & Dropdowns */}
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <div className="relative flex-1 group w-full">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="Search by league name or division..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-card border border-border/50 rounded-2xl h-14 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                                        />
                                    </div>
                                    <div className="flex items-center gap-4 w-full md:w-auto flex-wrap">
                                        <div className="relative flex-1 md:w-44">
                                            <select
                                                value={selectedGameVersion}
                                                onChange={(e) => handleGameVersionChange((e.target.value || "ALL") as GameVersion | "ALL")}
                                                className="w-full rounded-2xl border border-border/50 bg-card h-14 px-5 appearance-none text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all cursor-pointer"
                                            >
                                                <option value="ALL">All game versions</option>
                                                <option value="FC25">FC 25</option>
                                                <option value="FC26">FC 26</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
                                        </div>
                                        <div className="relative flex-1 md:w-52">
                                            <select
                                                value={selectedPlatform}
                                                onChange={(e) => setSelectedPlatform(e.target.value)}
                                                className="w-full rounded-2xl border border-border/50 bg-card h-14 px-5 appearance-none text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all cursor-pointer"
                                            >
                                                <option value="">All Platforms</option>
                                                <option value="crossplay">Cross-play</option>
                                                <option value="PS5">PlayStation 5</option>
                                                <option value="XBOX">Xbox Series X|S</option>
                                                <option value="PC">PC Only</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                {/* Tier Chips */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                                        {TIER_FILTERS.map((tier) => (
                                            <button
                                                key={tier.label}
                                                onClick={() => handleTierChange(tier.value)}
                                                className={cn(
                                                    "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all whitespace-nowrap",
                                                    selectedTier === tier.value
                                                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-[1.02]"
                                                        : "bg-card border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                                                )}
                                            >
                                                <tier.icon className="size-5" />
                                                <span className="text-sm font-bold uppercase tracking-wider">{tier.label}</span>
                                                {tier.value === null && totalLeagues > 0 && (
                                                    <span className={cn(
                                                        "text-[10px] font-black px-2 py-0.5 rounded-full",
                                                        selectedTier === null ? "bg-white/20" : "bg-primary/10 text-primary"
                                                    )}>
                                                        {totalLeagues}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Leagues Grid */}
                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col gap-2 mb-12">
                                    <h2 className="text-4xl font-black font-heading tracking-tight">League Discovery</h2>
                                    <p className="text-muted-foreground font-medium text-lg">
                                        Master the fields and claim your share of the prizes
                                    </p>
                                </div>

                                {/* Error State */}
                                {leaguesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load leagues</h3>
                                        <p className="text-muted-foreground mb-6">
                                            Something went wrong while fetching leagues. Please try again.
                                        </p>
                                        <button
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            <RefreshCw className="size-5" />
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {/* Loading State */}
                                {isLeaguesLoading && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                                        {[...Array(6)].map((_, i) => (
                                            <LeagueCardSkeleton key={i} />
                                        ))}
                                    </div>
                                )}

                                {/* Empty State */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues found</h3>
                                        <p className="text-muted-foreground mb-6">
                                            {searchQuery || selectedPlatform || selectedTier || selectedGameVersion !== "ALL"
                                                ? "Try adjusting your filters to find more leagues."
                                                : totalLeagues === 0
                                                  ? "There are no leagues available at the moment."
                                                  : "There are no leagues available at the moment. Check back soon!"}
                                        </p>
                                        {(searchQuery || selectedPlatform || selectedTier || selectedGameVersion !== "ALL") && (
                                            <button
                                                onClick={() => {
                                                    setSearchQuery("");
                                                    setSelectedPlatform("");
                                                    setSelectedGameVersion("ALL");
                                                    setSelectedTier(null);
                                                }}
                                                className="px-6 py-3 bg-card border border-border/50 rounded-xl font-bold"
                                            >
                                                Clear Filters
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* League Cards */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && (
                                    <>
                                        {atMaxLeagues && (
                                            <p className="text-sm text-muted-foreground mb-6">
                                                You have reached the maximum of 2 leagues. Leave a league to join another.
                                            </p>
                                        )}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                                            {filteredLeagues.map((league) => (
                                                <LeagueCard key={league.id} league={league} atMaxLeagues={atMaxLeagues} />
                                            ))}
                                        </div>
                                    </>
                                )}

                                {/* Load More */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && hasMore && (
                                    <div className="flex justify-center mt-16 mb-12">
                                        <button
                                            onClick={handleLoadMore}
                                            disabled={isFetching}
                                            className={cn(
                                                "px-10 py-4 bg-card hover:bg-muted text-foreground font-bold rounded-2xl border border-border/50 transition-all flex items-center gap-3 shadow-sm hover:shadow-md uppercase tracking-wider text-xs",
                                                isFetching && "opacity-70 cursor-not-allowed"
                                            )}
                                        >
                                            {isFetching ? (
                                                <>
                                                    <Loader2 className="size-5 animate-spin" />
                                                    Loading...
                                                </>
                                            ) : (
                                                <>
                                                    <RefreshCw className="size-5" />
                                                    Load More Leagues
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* End of results indicator */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && !hasMore && totalLeagues > ITEMS_PER_PAGE && (
                                    <div className="flex justify-center mt-16 mb-12">
                                        <p className="text-muted-foreground text-sm font-medium">
                                            Showing all {totalLeagues} leagues
                                        </p>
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

export default LeagueDiscovery;
