"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
    Gamepad2, Search, Layers, Trophy, Award, RefreshCw, ChevronDown, Star, Loader2, AlertCircle, Radio, LayoutGrid, List
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetActiveGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { League, SkillTier } from "@/types";
import {
    SKILL_TIER_CONFIG,
    PLATFORM_LABELS,
    canJoinLeague,
    canRegisterWithSeasonEligibility,
    getLeaguePricing,
    getLeaguePath,
    atMaxLeaguesForRegistrationTarget,
    type MySeasonEligibilityForRegistration,
} from "@/types/league";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";

// League cards: unified primary accent (grid + list)
const LEAGUE_CARD_BORDER_L = "border-l-4 border-l-primary";
const LEAGUE_CARD_BG = "bg-gradient-to-br from-primary/10 via-card to-card";
const LEAGUE_CARD_HOVER = "hover:shadow-primary/20 hover:border-primary/50";
const LEAGUE_CARD_ACCENT_TEXT = "text-primary";
const LEAGUE_CARD_HEADER =
    "relative h-32 sm:h-36 md:h-40 flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 via-primary/8 to-card";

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

/** Primary CTA styling for all league tiers */
function getButtonStyle(_tier: SkillTier, _spotsAvailable: number): string {
    return "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20";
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
 * League card component (with tier left-border accent)
 */
function LeagueCard({
    league,
    atMaxLeagues = false,
    featured = false,
    seasonEligibility,
    userSkillTier,
}: {
    league: League;
    atMaxLeagues?: boolean;
    featured?: boolean;
    seasonEligibility?: MySeasonEligibilityForRegistration | null;
    userSkillTier?: SkillTier | null;
}) {
    const primaryTier = league.seasonTier?.tier ?? league.tiers[0] ?? "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const pricing = getLeaguePricing(league);
    const registerStatus = canRegisterWithSeasonEligibility(league, seasonEligibility, userSkillTier ?? undefined);

    const isPopular = league.spotsAvailable <= 2 && league.spotsAvailable > 0;
    const isFree = primaryTier === "BEGINNER";
    const isLive = league.status === "IN_PROGRESS";
    const capacityPercent = (league.currentPlayerCount / league.maxPlayers) * 100;
    const canJoin = registerStatus.allowed && !atMaxLeagues;
    const ctaLabel = league.status === "CANCELLED"
        ? "League cancelled"
        : canJoin
            ? getButtonText(primaryTier, league.spotsAvailable)
            : "View League";

    return (
        <div
            className={cn(
                "border rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 transition-all duration-300 relative group",
                LEAGUE_CARD_BORDER_L,
                LEAGUE_CARD_BG,
                LEAGUE_CARD_HOVER,
                isPopular ? "border-t border-r border-b border-primary/30" : "border-border/50",
                featured && "md:col-span-2",
            )}
        >
            {isPopular && (
                <div className="absolute -top-1 -right-1 overflow-hidden size-24 z-10">
                    <div className="bg-primary text-primary-foreground text-[9px] font-black py-1.5 w-[150%] text-center rotate-45 translate-x-4 translate-y-3 shadow-sm uppercase tracking-widest">
                        Popular
                    </div>
                </div>
            )}

            {/* Header — primary accent for all tiers */}
            <div className={LEAGUE_CARD_HEADER}>
                <div className="absolute top-3 left-3 sm:top-5 sm:left-5">
                    <span className="bg-card/80 backdrop-blur-sm text-[9px] sm:text-[10px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full uppercase tracking-wider border border-primary/20 text-primary">
                        {tierConfig.label}
                    </span>
                </div>
                <div className="absolute top-3 right-3 sm:top-5 sm:right-5 flex items-center gap-1 sm:gap-1.5 max-w-[55%] justify-end flex-wrap">
                    {isLive && (
                        <span className="inline-flex items-center gap-1 bg-primary/15 text-primary text-[9px] px-2.5 py-1 rounded-full uppercase tracking-tighter border border-primary/30">
                            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                            <Radio className="size-3 shrink-0" />
                            LIVE
                        </span>
                    )}
                    {league.gameVersion && (
                        <span className="text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider bg-card/80 backdrop-blur-sm border border-primary/15 text-primary">
                            {league.gameVersion}
                        </span>
                    )}
                </div>
                <h3 className="text-base sm:text-lg font-black leading-tight font-heading px-6 sm:px-8 pt-2 text-center text-foreground line-clamp-2">
                    {league.name}
                </h3>
                {league.platform && (
                    <div className="absolute bottom-3 sm:bottom-4">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] bg-card/60 px-3 py-1 rounded-full border border-primary/15 text-primary">
                            {PLATFORM_LABELS[league.platform]}
                        </span>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6 md:p-8">
                <div className="flex justify-between items-start mb-4 sm:mb-6 gap-3">
                    <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">
                            Grand Prize
                        </p>
                        <p className={cn("text-2xl sm:text-3xl font-black truncate", LEAGUE_CARD_ACCENT_TEXT)}>{pricing.grandPrize}</p>
                    </div>
                    <div className="text-right shrink-0">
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

                <div className="space-y-2 mb-5 sm:mb-8">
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

                <Link href={getLeaguePath(league.id, league)} className="w-full block">
                    <button
                        className={cn(
                            "w-full font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] uppercase tracking-wider text-sm",
                            league.status === "CANCELLED"
                                ? "bg-destructive/10 text-destructive border border-destructive/40"
                                : !canJoin
                                    ? "bg-card text-foreground border border-border hover:bg-accent hover:text-accent-foreground"
                                    : getButtonStyle(primaryTier, league.spotsAvailable)
                        )}
                    >
                        {ctaLabel}
                    </button>
                </Link>
            </div>
        </div>
    );
}

/**
 * Single league row for list view (C)
 */
function LeagueListRow({
    league,
    atMaxLeagues = false,
    seasonEligibility,
    userSkillTier,
}: {
    league: League;
    atMaxLeagues?: boolean;
    seasonEligibility?: MySeasonEligibilityForRegistration | null;
    userSkillTier?: SkillTier | null;
}) {
    const primaryTier = league.seasonTier?.tier ?? league.tiers[0] ?? "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const pricing = getLeaguePricing(league);
    const isFree = primaryTier === "BEGINNER";
    const registerStatus = canRegisterWithSeasonEligibility(league, seasonEligibility, userSkillTier ?? undefined);
    const canJoin = registerStatus.allowed && !atMaxLeagues;
    const ctaLabel = league.status === "CANCELLED"
        ? "Cancelled"
        : canJoin
            ? getButtonText(primaryTier as SkillTier, league.spotsAvailable)
            : "View League";
    return (
        <div
            className={cn(
                "flex flex-col gap-4 p-4 rounded-2xl border transition-all hover:-translate-y-0.5 group sm:flex-row sm:flex-wrap sm:items-center",
                LEAGUE_CARD_BORDER_L,
                LEAGUE_CARD_BG,
                LEAGUE_CARD_HOVER,
                "border-border/50",
            )}
        >
            <div className="min-w-0 flex-1 w-full sm:w-auto">
                <p className="font-bold text-foreground line-clamp-2 sm:truncate">{league.name}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase bg-primary/15 text-primary border border-primary/20">
                        {tierConfig.label}
                    </span>
                    {league.platform && (
                        <span className="text-[10px] text-muted-foreground font-medium">
                            {PLATFORM_LABELS[league.platform]}
                        </span>
                    )}
                    {league.status === "IN_PROGRESS" && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">
                            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                            LIVE
                        </span>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-3 gap-3 w-full sm:flex sm:w-auto sm:items-center sm:gap-6 text-sm">
                <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Prize</p>
                    <p className={cn("font-bold text-base sm:text-lg truncate", LEAGUE_CARD_ACCENT_TEXT)}>{pricing.grandPrize}</p>
                </div>
                <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Entry</p>
                    <p className={cn("font-bold truncate", isFree && "text-primary font-black")}>{pricing.entryFee}</p>
                </div>
                <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Spots</p>
                    <p className="font-bold text-primary">{league.currentPlayerCount}/{league.maxPlayers}</p>
                </div>
            </div>
            <Link href={getLeaguePath(league.id, league)} className="w-full sm:w-auto shrink-0">
                <button
                    className={cn(
                        "w-full sm:w-auto font-bold py-3 sm:py-2.5 px-6 rounded-xl transition-all active:scale-[0.98] uppercase tracking-wider text-xs",
                        league.status === "CANCELLED"
                            ? "bg-destructive/10 text-destructive border border-destructive/40"
                            : !canJoin
                                ? "bg-card text-foreground border border-border hover:bg-accent hover:text-accent-foreground"
                                : getButtonStyle(primaryTier as SkillTier, league.spotsAvailable)
                    )}
                >
                    {ctaLabel}
                </button>
            </Link>
        </div>
    );
}

/**
 * Loading skeleton for league cards
 */
function LeagueCardSkeleton() {
    return (
        <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-md animate-pulse">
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
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const userSkillTier: SkillTier = (user?.skillTier as SkillTier | undefined) ?? "BEGINNER";
    const [selectedTier, setSelectedTier] = useState<SkillTier | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [selectedGameVersion, setSelectedGameVersion] = useState<string | "ALL">("ALL");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const preferredGameVersion = user?.profile?.preferredGameVersion ?? null;

    // Players: API always scoped to their skill tier (leagues.tiers or seasonTier). Admins: optional tier chip filter.
    const queryParams = useMemo(() => {
        const tierFilter = isAdmin
            ? selectedTier
                ? { tier: selectedTier }
                : {}
            : { tier: userSkillTier };
        return {
            ...tierFilter,
            ...(selectedGameVersion !== "ALL" && { gameVersion: selectedGameVersion }),
            page: currentPage,
            limit: ITEMS_PER_PAGE,
        };
    }, [isAdmin, selectedTier, userSkillTier, selectedGameVersion, currentPage]);

    // Fetch leagues with tier filter and pagination
    const { data: leaguesResponse, isLoading: isLeaguesLoading, isFetching, error: leaguesError, refetch } = useGetLeaguesQuery(queryParams, {
        pollingInterval: 30_000,
    });
    const { data: myLeagues } = useGetMyLeaguesQuery(undefined, { pollingInterval: 30_000 });
    const { data: clList = [] } = useGetChampionsLeaguesQuery(undefined, { skip: !user });
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);

    // Default game version dropdown to user preference when set (once)
    useEffect(() => {
        if (preferredGameVersion && selectedGameVersion === "ALL") {
            setSelectedGameVersion(preferredGameVersion);
        }
    }, [preferredGameVersion]); // eslint-disable-line react-hooks/exhaustive-deps -- only set default from preference once

    const isNewUser = !user?.profile?.displayName;
    const myLeaguesList = Array.isArray(myLeagues) ? myLeagues : [];

    const seasonEligibilityForUi = myEligibility
        ? (myEligibility as MySeasonEligibilityForRegistration)
        : null;

    // Reset page when filters change
    const handleTierChange = (tier: SkillTier | null) => {
        setSelectedTier(tier);
        setCurrentPage(1);
    };

    const handleGameVersionChange = (version: string | "ALL") => {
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

        const seenLeagueIds = new Set<string>();

        return leaguesResponse.data.filter((league) => {
            if (seenLeagueIds.has(league.id)) {
                return false;
            }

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

            seenLeagueIds.add(league.id);
            return true;
        });
    }, [leaguesResponse?.data, searchQuery, selectedPlatform]);

    const hasMore = leaguesResponse?.meta.hasMore ?? false;
    const totalLeagues = leaguesResponse?.meta.total ?? 0;
    const hasLocalFilters = Boolean(searchQuery || selectedPlatform);
    const openForRegistrationCount = useMemo(
        () => filteredLeagues.filter((l) => l.status === "REGISTRATION_OPEN").length,
        [filteredLeagues]
    );
    const resultsSummary = hasLocalFilters
        ? `${filteredLeagues.length} matching leagues`
        : filteredLeagues.length < totalLeagues
            ? `Showing ${filteredLeagues.length} of ${totalLeagues} leagues`
            : `${totalLeagues} leagues`;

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
                        <div className="sticky top-14 sm:top-[73px] z-20 bg-background/90 backdrop-blur-xl border-b border-border/30 px-4 py-4 sm:px-6 sm:py-5 md:px-8 md:py-6">
                            <div className="max-w-6xl mx-auto flex flex-col gap-4 sm:gap-6">
                                {/* Search & Dropdowns */}
                                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 sm:gap-4">
                                    <div className="relative flex-1 group w-full min-w-0">
                                        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="Search leagues…"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-card border border-border/50 rounded-xl sm:rounded-2xl h-12 sm:h-14 pl-10 sm:pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 md:flex md:items-center gap-3 sm:gap-4 w-full md:w-auto">
                                        <div className="relative min-w-0 md:w-44">
                                            <select
                                                value={selectedGameVersion}
                                                onChange={(e) => handleGameVersionChange((e.target.value || "ALL") as string | "ALL")}
                                                className="w-full rounded-xl sm:rounded-2xl border border-border/50 bg-card h-12 sm:h-14 px-4 sm:px-5 appearance-none text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all cursor-pointer"
                                            >
                                                <option value="ALL">All game versions</option>
                                                {activeGameVersions.map((gv) => (
                                                    <option key={gv.id} value={gv.code}>{gv.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-muted-foreground pointer-events-none" />
                                        </div>
                                        <div className="relative min-w-0 md:w-52">
                                            <select
                                                value={selectedPlatform}
                                                onChange={(e) => setSelectedPlatform(e.target.value)}
                                                className="w-full rounded-xl sm:rounded-2xl border border-border/50 bg-card h-12 sm:h-14 px-4 sm:px-5 appearance-none text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all cursor-pointer"
                                            >
                                                <option value="">All Platforms</option>
                                                <option value="crossplay">Cross-play</option>
                                                <option value="PS5">PlayStation 5</option>
                                                <option value="XBOX">Xbox Series X|S</option>
                                                <option value="PC">PC Only</option>
                                            </select>
                                            <ChevronDown className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                {/* Tier: players are locked to their skill tier; admins can filter */}
                                {isAdmin ? (
                                    <div className="flex items-center justify-between -mx-1 px-1">
                                        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-1 scrollbar-hide no-scrollbar w-full">
                                            {TIER_FILTERS.map((tier) => (
                                                <button
                                                    key={tier.label}
                                                    type="button"
                                                    onClick={() => handleTierChange(tier.value)}
                                                    className={cn(
                                                        "flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl border transition-all whitespace-nowrap font-bold shrink-0",
                                                        selectedTier === tier.value
                                                            ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20 scale-[1.02]"
                                                            : "bg-card border-border/60 text-foreground/80 hover:border-primary/50 hover:bg-primary/5 hover:text-foreground shadow-sm",
                                                    )}
                                                >
                                                    <tier.icon className="size-4 sm:size-5" />
                                                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">{tier.label}</span>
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
                                ) : (
                                    <div className="flex items-start sm:items-center gap-3 rounded-xl sm:rounded-2xl border border-border/60 bg-muted/30 px-4 sm:px-5 py-3 sm:py-3.5">
                                        <Award className="size-5 text-primary shrink-0 mt-0.5 sm:mt-0" />
                                        <p className="text-sm font-medium text-foreground leading-snug">
                                            <span className="font-black">Your tier:</span>{" "}
                                            {SKILL_TIER_CONFIG[userSkillTier].label.replace(/\s*Tier\s*$/i, "").trim()}
                                            <span className="text-muted-foreground font-normal block sm:inline">
                                                {" "}— only leagues that include this tier are shown.
                                            </span>
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Hero strip (A) */}
                        {/* <div className="relative overflow-hidden bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 border-b border-border/30">
                            <div className="max-w-6xl mx-auto px-8 py-8 md:py-10">
                                <p className="text-center text-lg md:text-xl font-bold text-foreground/90 tracking-tight">
                                    Find your league. Compete. Win.
                                </p>
                            </div>
                        </div> */}

                        {/* Leagues section: title + context strip + view toggle (A, C) */}
                        <section className="p-4 sm:p-6 md:p-8 lg:p-12 xl:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-10">
                                    <div className="flex flex-col gap-4">
                                        <div className="min-w-0">
                                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-heading tracking-tight">League Discovery</h2>
                                            <p className="text-muted-foreground font-medium text-sm sm:text-base md:text-lg mt-1">
                                                Master the fields and claim your share of the prizes
                                            </p>
                                            <p className="text-xs sm:text-sm text-muted-foreground mt-2 sm:mt-3">
                                                {resultsSummary}
                                                {openForRegistrationCount >= 0 && (
                                                    <span> • {openForRegistrationCount} open for registration</span>
                                                )}
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2 shrink-0">
                                            <button
                                                onClick={() => setViewMode("grid")}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl border font-bold text-sm transition-all",
                                                    viewMode === "grid"
                                                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                                        : "bg-card border-border/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                                                )}
                                            >
                                                <LayoutGrid className="size-4" />
                                                Grid
                                            </button>
                                            <button
                                                onClick={() => setViewMode("list")}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl border font-bold text-sm transition-all",
                                                    viewMode === "list"
                                                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                                        : "bg-card border-border/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                                                )}
                                            >
                                                <List className="size-4" />
                                                List
                                            </button>
                                        </div>
                                    </div>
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
                                            className="px-8 py-3.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold flex items-center gap-2 shadow-md uppercase tracking-wider text-sm transition-all"
                                        >
                                            <RefreshCw className="size-5" />
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {/* Loading State */}
                                {isLeaguesLoading && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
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
                                                className="px-6 py-2.5 bg-card border border-border/60 hover:border-primary/50 hover:bg-primary/5 rounded-xl font-bold text-sm transition-all"
                                            >
                                                Clear Filters
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* League Cards (B: featured first in grid) / List view (C) */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && (
                                    <>
                                        <p className="text-sm text-muted-foreground mb-6">
                                            You can have one active league registration per competitive season. Other seasons stay open.
                                        </p>
                                        {viewMode === "list" ? (
                                            <div className="space-y-3">
                                                {filteredLeagues.map((league) => (
                                                    <LeagueListRow
                                                        key={league.id}
                                                        league={league}
                                                        atMaxLeagues={atMaxLeaguesForRegistrationTarget(myLeaguesList, league)}
                                                        seasonEligibility={seasonEligibilityForUi}
                                                        userSkillTier={userSkillTier}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                                                {filteredLeagues.map((league) => (
                                                    <LeagueCard
                                                        key={league.id}
                                                        league={league}
                                                        atMaxLeagues={atMaxLeaguesForRegistrationTarget(myLeaguesList, league)}
                                                        seasonEligibility={seasonEligibilityForUi}
                                                        userSkillTier={userSkillTier}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Load More */}
                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && hasMore && (
                                    <div className="flex justify-center mt-16 mb-12">
                                        <button
                                            onClick={handleLoadMore}
                                            disabled={isFetching}
                                            className={cn(
                                                "px-10 py-3.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold transition-all flex items-center gap-3 shadow-md hover:shadow-lg uppercase tracking-wider text-sm",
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
