"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Search, Layers, Trophy, Award, Gamepad2, Star, Loader2, AlertCircle,
    ChevronDown, RefreshCw, ShieldCheck, Settings2
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { League, SkillTier } from "@/types";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS, LEAGUE_STATUS_LABELS } from "@/types/league";

const TIER_FILTERS: Array<{ icon: typeof Layers; label: string; value: SkillTier | null }> = [
    { icon: Layers, label: "All Leagues", value: null },
    { icon: Trophy, label: "Elite", value: "ELITE" },
    { icon: Award, label: "Advanced", value: "ADVANCED" },
    { icon: Gamepad2, label: "Intermediate", value: "INTERMEDIATE" },
    { icon: Star, label: "Beginner", value: "BEGINNER" },
];

const ITEMS_PER_PAGE = 12;

function AdminLeagueCard({ league }: { league: League }) {
    const primaryTier = league.tiers[0] || "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const capacityPercent = league.maxPlayers > 0 ? (league.currentPlayerCount / league.maxPlayers) * 100 : 0;

    return (
        <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-md hover:shadow-xl transition-all">
            <div className={cn("h-24 flex flex-col items-center justify-center", tierConfig.bgColor)}>
                <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase", tierConfig.labelColor)}>
                    {tierConfig.label}
                </span>
                <p className="text-sm font-bold text-foreground mt-1 truncate px-4 max-w-full">
                    {league.name}
                </p>
            </div>
            <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-muted text-muted-foreground uppercase tracking-wider">
                        {LEAGUE_STATUS_LABELS[league.status as keyof typeof LEAGUE_STATUS_LABELS] ?? league.status}
                    </span>
                    {league.platform && (
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">
                            {PLATFORM_LABELS[league.platform]}
                        </span>
                    )}
                </div>
                <p className="text-xs text-muted-foreground mb-4 flex items-center justify-between gap-2">
                    <span>{league.division?.name} • {league.currentPlayerCount} / {league.maxPlayers} players</span>
                    {league.pendingApprovalCount != null && league.pendingApprovalCount > 0 && (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold shrink-0">{league.pendingApprovalCount} pending</span>
                    )}
                </p>
                <div className="w-full bg-muted h-2 rounded-full overflow-hidden mb-6">
                    <div
                        className={cn("h-full rounded-full", capacityPercent >= 100 ? "bg-destructive" : "bg-primary")}
                        style={{ width: `${Math.min(100, capacityPercent)}%` }}
                    />
                </div>
                <Link
                    href={`/league/${league.id}`}
                    className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:bg-primary/90 transition-all active:scale-[0.98]"
                >
                    <Settings2 className="size-4" />
                    Manage
                </Link>
            </div>
        </div>
    );
}

function LeagueCardSkeleton() {
    return (
        <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-md animate-pulse">
            <div className="h-24 bg-muted" />
            <div className="p-6 space-y-4">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-full bg-muted rounded" />
                <div className="h-2 w-full bg-muted rounded-full" />
                <div className="h-12 w-full bg-muted rounded-2xl" />
            </div>
        </div>
    );
}

export default function AdminLeaguesPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [selectedTier, setSelectedTier] = useState<SkillTier | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const queryParams = useMemo(() => ({
        ...(selectedTier && { tier: selectedTier }),
        page: currentPage,
        limit: ITEMS_PER_PAGE,
    }), [selectedTier, currentPage]);

    const { data: leaguesResponse, isLoading: isLeaguesLoading, isFetching, error: leaguesError, refetch } = useGetLeaguesQuery(queryParams);

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/leagues");
        }
    }, [isUserLoading, user, isAdmin, router]);

    const handleTierChange = (tier: SkillTier | null) => {
        setSelectedTier(tier);
        setCurrentPage(1);
    };

    const filteredLeagues = useMemo(() => {
        if (!leaguesResponse?.data) return [];
        return leaguesResponse.data.filter((league) => {
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                const matchName = league.name.toLowerCase().includes(q);
                const matchDivision = league.division?.name?.toLowerCase().includes(q);
                if (!matchName && !matchDivision) return false;
            }
            if (selectedPlatform && selectedPlatform !== "all") {
                if (selectedPlatform === "crossplay" && league.platform !== null) return false;
                if (selectedPlatform !== "crossplay" && league.platform !== selectedPlatform) return false;
            }
            return true;
        });
    }, [leaguesResponse?.data, searchQuery, selectedPlatform]);

    const hasMore = leaguesResponse?.meta?.hasMore ?? false;
    const totalLeagues = leaguesResponse?.meta?.total ?? 0;
    const isNewUser = !user?.profile?.bio;

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/leagues"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex flex-col min-h-screen">
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-6xl mx-auto flex flex-col gap-6">
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider">
                                        <ShieldCheck className="size-4" />
                                        Admin
                                    </span>
                                </div>
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <div className="relative flex-1 w-full">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                                        <input
                                            type="text"
                                            placeholder="Search by league name or division..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-card border border-border/50 rounded-2xl h-14 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        />
                                    </div>
                                    <div className="relative w-full md:w-52">
                                        <select
                                            value={selectedPlatform}
                                            onChange={(e) => setSelectedPlatform(e.target.value)}
                                            className="w-full rounded-2xl border border-border/50 bg-card h-14 px-5 appearance-none text-sm font-bold focus:ring-2 focus:ring-primary/20 cursor-pointer"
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
                                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                                    {TIER_FILTERS.map((tier) => (
                                        <button
                                            key={tier.label}
                                            onClick={() => handleTierChange(tier.value)}
                                            className={cn(
                                                "flex items-center gap-2 px-5 py-2.5 rounded-2xl border transition-all whitespace-nowrap",
                                                selectedTier === tier.value
                                                    ? "bg-primary text-primary-foreground border-primary"
                                                    : "bg-card border-border/50 text-muted-foreground hover:border-primary/50"
                                            )}
                                        >
                                            <tier.icon className="size-4" />
                                            <span className="text-sm font-bold uppercase">{tier.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col gap-2 mb-12">
                                    <h2 className="text-4xl font-black font-heading tracking-tight">Manage Leagues</h2>
                                    <p className="text-muted-foreground font-medium text-lg">
                                        View and manage all leagues, registrations, standings, and fixtures.
                                    </p>
                                </div>

                                {leaguesError && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <AlertCircle className="size-16 text-destructive mb-4" />
                                        <h3 className="text-xl font-bold mb-2">Failed to load leagues</h3>
                                        <button
                                            onClick={() => refetch()}
                                            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                        >
                                            <RefreshCw className="size-5" />
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {isLeaguesLoading && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                        {[...Array(6)].map((_, i) => (
                                            <LeagueCardSkeleton key={i} />
                                        ))}
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <Trophy className="size-16 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-xl font-bold mb-2">No leagues found</h3>
                                        <p className="text-muted-foreground mb-6">
                                            {searchQuery || selectedPlatform || selectedTier
                                                ? "Try adjusting filters."
                                                : "No leagues in the database. Run the backend seed from the backend folder: pnpm prisma db seed"}
                                        </p>
                                        <Link
                                            href="/leagues"
                                            className="px-6 py-3 bg-card border border-border/50 rounded-xl font-bold"
                                        >
                                            Discover Leagues
                                        </Link>
                                    </div>
                                )}

                                {!isLeaguesLoading && !leaguesError && filteredLeagues.length > 0 && (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                            {filteredLeagues.map((league) => (
                                                <AdminLeagueCard key={league.id} league={league} />
                                            ))}
                                        </div>
                                        {hasMore && (
                                            <div className="flex justify-center mt-16">
                                                <button
                                                    onClick={() => setCurrentPage((p) => p + 1)}
                                                    disabled={isFetching}
                                                    className={cn(
                                                        "px-10 py-4 bg-card hover:bg-muted font-bold rounded-2xl border border-border/50 flex items-center gap-3",
                                                        isFetching && "opacity-70 cursor-not-allowed"
                                                    )}
                                                >
                                                    {isFetching ? (
                                                        <Loader2 className="size-5 animate-spin" />
                                                    ) : (
                                                        <RefreshCw className="size-5" />
                                                    )}
                                                    Load More
                                                </button>
                                            </div>
                                        )}
                                        {!hasMore && totalLeagues > ITEMS_PER_PAGE && (
                                            <p className="text-center text-muted-foreground text-sm mt-16">
                                                Showing all {totalLeagues} leagues
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
