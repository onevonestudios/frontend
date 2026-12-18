"use client";

import { useState, useMemo } from "react";
import { Gamepad2, Search, Layers, Trophy, Award, RefreshCw, ChevronDown, Star, Loader2, AlertCircle, LayoutGrid, List } from "lucide-react";
import { LeagueHero, LeagueTicket } from "./LeagueShowcase";
import d from "./discovery.module.css";
import s from "@/components/dashboard/console.module.css";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery, useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetActiveGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { SkillTier } from "@/types";
import { atMaxLeaguesForRegistrationTarget, type MySeasonEligibilityForRegistration } from "@/types/league";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";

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


const ITEMS_PER_PAGE = 6;

const LeagueDiscovery = () => {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const userSkillTier: SkillTier = (user?.skillTier as SkillTier | undefined) ?? "BEGINNER";
    const [selectedTier, setSelectedTier] = useState<SkillTier | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [gameChoice, setSelectedGameVersion] = useState<string | null>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const selectedGameVersion = gameChoice ?? (user?.profile?.preferredGameVersion || 'ALL');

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
    const { data: myEligibility } = useGetMyEligibilityQuery(undefined);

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
                const query = searchQuery.trim().toLowerCase();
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
    }, [leaguesResponse, searchQuery, selectedPlatform]);

    const hasMore = leaguesResponse?.meta.hasMore ?? false;
    const totalLeagues = leaguesResponse?.meta.total ?? 0;
    const hasLocalFilters = Boolean(searchQuery || selectedPlatform);
    const openForRegistrationCount = useMemo(
        () => filteredLeagues.filter((l) => l.status === "REGISTRATION_OPEN").length,
        [filteredLeagues]
    );
    const count = filteredLeagues.length;
    const resultsSummary = hasLocalFilters
        ? `${count} matching ${count === 1 ? "league" : "leagues"}`
        : count < totalLeagues ? `Showing ${count} of ${totalLeagues} leagues`
        : `${totalLeagues} ${totalLeagues === 1 ? "league" : "leagues"}`;

    const clearFilters = () => {
        setSearchQuery("");
        setSelectedPlatform("");
        setSelectedGameVersion("ALL");
        setSelectedTier(null);
        setCurrentPage(1);
    };

    return (
        <RouteGuard requireAuth>
            <div className={s.page}>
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

                    <div className={d.discovery}>
                        <LeagueHero tier={isAdmin || isUserLoading ? undefined : userSkillTier} />
                        <div className={d.toolbar} role="search">
                            <label>
                                <Search size={18} />
                                <input type="search" aria-label="Search leagues" placeholder="Search leagues or divisions"
                                    value={searchQuery} onChange={event => setSearchQuery(event.target.value)} />
                            </label>
                            <label>
                                <select aria-label="Game version" value={selectedGameVersion}
                                    onChange={event => handleGameVersionChange(event.target.value)}>
                                    <option value="ALL">All game versions</option>
                                    {activeGameVersions.map(game => <option key={game.id} value={game.code}>{game.name}</option>)}
                                </select>
                                <ChevronDown size={16} />
                            </label>
                            <label>
                                <select aria-label="Platform" value={selectedPlatform} onChange={event => setSelectedPlatform(event.target.value)}>
                                    <option value="">All platforms</option>
                                    <option value="crossplay">Cross-play</option>
                                    <option value="PS5">PlayStation 5</option>
                                    <option value="XBOX">Xbox Series X|S</option>
                                    <option value="PC">PC only</option>
                                </select>
                                <ChevronDown size={16} />
                            </label>
                        </div>
                        {isAdmin && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {TIER_FILTERS.map(tier => (
                                    <button key={tier.label} onClick={() => handleTierChange(tier.value)}
                                        aria-pressed={selectedTier === tier.value}
                                        className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold",
                                            selectedTier === tier.value ? "bg-primary" : "bg-slate-100")}>
                                        <tier.icon size={16} /> {tier.label}
                                    </button>
                                ))}
                            </div>
                        )}
                        <section aria-label="League results">
                            <div className={d.results}>
                                <p role="status">
                                    {isLeaguesLoading ? "Loading leagues…" : leaguesError ? "League results" : (
                                        <>{resultsSummary} <span> · {openForRegistrationCount} open for registration</span></>
                                    )}
                                </p>
                                <div className={d.toggle}>
                                    <button aria-label="Grid" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")}>
                                        <LayoutGrid size={16} /><span>Grid</span>
                                    </button>
                                    <button aria-label="List" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>
                                        <List size={16} /><span>List</span>
                                    </button>
                                </div>
                            </div>
                            {leaguesError ? (
                                <div className={d.empty} role="alert">
                                    <AlertCircle size={32} />
                                    <h3>Could not load leagues</h3>
                                    <button className={s.primary} onClick={() => refetch()}><RefreshCw size={16} /> Try again</button>
                                </div>
                            ) : isLeaguesLoading ? (
                                <div className={d.grid} aria-hidden="true">
                                    {Array.from({ length: ITEMS_PER_PAGE }, (_, i) => (
                                        <div key={i} className="h-80 rounded-3xl bg-slate-100 motion-safe:animate-pulse" />
                                    ))}
                                </div>
                            ) : count === 0 ? (
                                <div className={d.empty}>
                                    <Trophy size={36} />
                                    <h3>No leagues found</h3>
                                    {hasLocalFilters || selectedTier || selectedGameVersion !== "ALL" ? (
                                        <>
                                            <p>Try a different game version, platform or search.</p>
                                            <button className={s.secondary} onClick={clearFilters}>Clear filters</button>
                                        </>
                                    ) : <p>Check back when the next registration window opens.</p>}
                                </div>
                            ) : (
                                <>
                                    <div className={viewMode === "grid" ? d.grid : d.list}>
                                        {filteredLeagues.map(league => (
                                            <LeagueTicket key={league.id} league={league}
                                                atMaxLeagues={atMaxLeaguesForRegistrationTarget(myLeaguesList, league)}
                                                seasonEligibility={seasonEligibilityForUi} userSkillTier={userSkillTier} />
                                        ))}
                                    </div>
                                    <p className="mt-6 text-sm text-slate-600">You can register for one league per competitive season.</p>
                                </>
                            )}
                            {!isLeaguesLoading && !leaguesError && hasMore && (
                                <div className="mt-8 text-center">
                                    <button className={s.secondary} onClick={handleLoadMore} disabled={isFetching}>
                                        {isFetching && <Loader2 className="animate-spin" size={16} />}
                                        {isFetching ? "Loading…" : "Load more leagues"}
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
};

export default LeagueDiscovery;
