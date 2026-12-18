/**
 * Dummy data for dashboard UI preview when real data is unavailable.
 * Used for design review and empty-state visualization.
 *
 * Dummy data is only available in development and only when explicitly enabled
 * via NEXT_PUBLIC_DUMMY_DATA_ENABLED=true in .env.local. It is never used in production.
 */

/** Returns true only in development when NEXT_PUBLIC_DUMMY_DATA_ENABLED=true. Always false in production. */
export function isDummyDataEnabled(): boolean {
    if (process.env.NODE_ENV === "production") return false;
    return process.env.NEXT_PUBLIC_DUMMY_DATA_ENABLED === "true";
}

/**
 * Whether /store should show dummy catalog or marketplace rows (dev only).
 * See NEXT_PUBLIC_STORE_FORCE_DUMMY in env.
 */
export function shouldUseStoreDummyData(
    isLoading: boolean,
    isError: boolean,
    rawLength: number
): boolean {
    if (!isDummyDataEnabled()) return false;
    if (process.env.NEXT_PUBLIC_STORE_FORCE_DUMMY === "true") return true;
    if (isError) return true;
    if (isLoading) return false;
    return rawLength === 0;
}

export type NextMatchEntry = {
    match: {
        id: string;
        scheduledDate: string;
        opponent?: {
            profile?: {
                displayName?: string;
            };
        };
    };
    leagueName: string;
    leagueId: string;
    isLive: boolean;
    isChampionsLeague?: boolean;
    championsLeagueId?: string;
};

export type EligibilityEntry = {
    seasonId: string;
    seasonName: string;
    restricted: boolean;
    skillTier?: string;
    allowedTierTypes?: string[];
    label: string;
    summary: string;
};

export type PersonalStats = {
    matchesPlayed: number;
    winRate: number;
};

export type RecentFormResult = "W" | "L" | "D";

/** Dummy upcoming match (2 days from now) */
export const DUMMY_NEXT_MATCH: NextMatchEntry = {
    match: {
        id: "dummy-match-id",
        scheduledDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
        opponent: {
            profile: {
                displayName: "CyberDemon_X",
            },
        },
    },
    leagueName: "Elite Division - Season 4",
    leagueId: "dummy-league-id",
    isLive: false,
    isChampionsLeague: false,
};

/** Dummy eligibility (used by DashboardRightSidebar nextSeasonEligibility) */
export const DUMMY_ELIGIBILITY: EligibilityEntry = {
    seasonId: "dummy-season-id",
    seasonName: "2026 Q2",
    restricted: true,
    skillTier: "ADVANCED",
    allowedTierTypes: ["CONFERENCE"],
    label: "Advanced — Conference only",
    summary: "You may register for Advanced leagues in the Conference division this season.",
};

/** League standings row shape (compatible with statistics API) */
export interface StandingsRow {
    position: number;
    player: { id: string; displayName: string; avatarUrl: string | null };
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    isPromotionZone: boolean;
    isRelegationZone: boolean;
}

/** Placeholder ID for "You" in dummy standings - replace with actual userId when rendering */
export const DUMMY_CURRENT_USER_PLACEHOLDER = "current-user-placeholder";

/** Condenses standings for dashboard: top 3, user row (if not in top/bottom), bottom 2. */
export function condenseStandingsForDashboard<T extends { position: number; player: { id: string; displayName: string } }>(
    standings: T[],
    userId?: string
): T[] {
    if (!standings || standings.length <= 7) return standings;
    const top3 = standings.slice(0, 3);
    const bottom2 = standings.slice(-2);
    const userRow = standings.find((r) => r.player.id === (userId ?? DUMMY_CURRENT_USER_PLACEHOLDER));
    if (!userRow) return [...top3, ...bottom2] as T[];
    const inTop3 = top3.some((r) => r === userRow);
    const inBottom2 = bottom2.some((r) => r === userRow);
    if (inTop3 || inBottom2) return [...top3, ...bottom2] as T[];
    return [...top3, userRow, ...bottom2] as T[];
}

/** Dummy league table (full 20-row for condensing). Row 4 is "You". Used condensed on dashboard. */
export const DUMMY_STANDINGS: StandingsRow[] = [
    { position: 1, player: { id: "p1", displayName: "ShadowStriker", avatarUrl: null }, matchesPlayed: 12, wins: 10, draws: 1, losses: 1, goalsFor: 28, goalsAgainst: 8, goalDifference: 20, points: 31, isPromotionZone: true, isRelegationZone: false },
    { position: 2, player: { id: "p2", displayName: "CyberKnight", avatarUrl: null }, matchesPlayed: 12, wins: 9, draws: 2, losses: 1, goalsFor: 24, goalsAgainst: 10, goalDifference: 14, points: 29, isPromotionZone: true, isRelegationZone: false },
    { position: 3, player: { id: "p3", displayName: "ApexPredator", avatarUrl: null }, matchesPlayed: 12, wins: 8, draws: 3, losses: 1, goalsFor: 22, goalsAgainst: 12, goalDifference: 10, points: 27, isPromotionZone: true, isRelegationZone: false },
    { position: 4, player: { id: DUMMY_CURRENT_USER_PLACEHOLDER, displayName: "You", avatarUrl: null }, matchesPlayed: 12, wins: 7, draws: 2, losses: 3, goalsFor: 18, goalsAgainst: 14, goalDifference: 4, points: 23, isPromotionZone: false, isRelegationZone: false },
    { position: 5, player: { id: "p5", displayName: "NeonBlade", avatarUrl: null }, matchesPlayed: 12, wins: 6, draws: 4, losses: 2, goalsFor: 20, goalsAgainst: 12, goalDifference: 8, points: 22, isPromotionZone: false, isRelegationZone: false },
    { position: 6, player: { id: "p6", displayName: "ThunderStrike", avatarUrl: null }, matchesPlayed: 12, wins: 6, draws: 3, losses: 3, goalsFor: 19, goalsAgainst: 13, goalDifference: 6, points: 21, isPromotionZone: false, isRelegationZone: false },
    { position: 7, player: { id: "p7", displayName: "PhantomBlade", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 5, losses: 2, goalsFor: 17, goalsAgainst: 12, goalDifference: 5, points: 20, isPromotionZone: false, isRelegationZone: false },
    { position: 8, player: { id: "p8", displayName: "StormBringer", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 4, losses: 3, goalsFor: 16, goalsAgainst: 14, goalDifference: 2, points: 19, isPromotionZone: false, isRelegationZone: false },
    { position: 9, player: { id: "p9", displayName: "IronFist", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 3, losses: 4, goalsFor: 15, goalsAgainst: 15, goalDifference: 0, points: 18, isPromotionZone: false, isRelegationZone: false },
    { position: 10, player: { id: "p10", displayName: "NightOwl", avatarUrl: null }, matchesPlayed: 12, wins: 4, draws: 5, losses: 3, goalsFor: 14, goalsAgainst: 13, goalDifference: 1, points: 17, isPromotionZone: false, isRelegationZone: false },
    { position: 11, player: { id: "p11", displayName: "VortexMaster", avatarUrl: null }, matchesPlayed: 12, wins: 4, draws: 4, losses: 4, goalsFor: 13, goalsAgainst: 14, goalDifference: -1, points: 16, isPromotionZone: false, isRelegationZone: false },
    { position: 12, player: { id: "p12", displayName: "AlphaWolf", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 6, losses: 3, goalsFor: 12, goalsAgainst: 13, goalDifference: -1, points: 15, isPromotionZone: false, isRelegationZone: false },
    { position: 13, player: { id: "p13", displayName: "GhostRider", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 5, losses: 4, goalsFor: 11, goalsAgainst: 15, goalDifference: -4, points: 14, isPromotionZone: false, isRelegationZone: false },
    { position: 14, player: { id: "p14", displayName: "DarkPhoenix", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 4, losses: 5, goalsFor: 10, goalsAgainst: 16, goalDifference: -6, points: 13, isPromotionZone: false, isRelegationZone: false },
    { position: 15, player: { id: "p15", displayName: "SilverBullet", avatarUrl: null }, matchesPlayed: 12, wins: 2, draws: 6, losses: 4, goalsFor: 9, goalsAgainst: 15, goalDifference: -6, points: 12, isPromotionZone: false, isRelegationZone: false },
    { position: 16, player: { id: "p16", displayName: "CrimsonTide", avatarUrl: null }, matchesPlayed: 12, wins: 2, draws: 4, losses: 6, goalsFor: 8, goalsAgainst: 18, goalDifference: -10, points: 10, isPromotionZone: false, isRelegationZone: false },
    { position: 17, player: { id: "p17", displayName: "FrostByte", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 5, losses: 6, goalsFor: 7, goalsAgainst: 19, goalDifference: -12, points: 8, isPromotionZone: false, isRelegationZone: false },
    { position: 18, player: { id: "p18", displayName: "PulseWave", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 4, losses: 7, goalsFor: 6, goalsAgainst: 20, goalDifference: -14, points: 7, isPromotionZone: false, isRelegationZone: false },
    { position: 19, player: { id: "p19", displayName: "RogueOne", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 3, losses: 8, goalsFor: 8, goalsAgainst: 22, goalDifference: -14, points: 6, isPromotionZone: false, isRelegationZone: true },
    { position: 20, player: { id: "p20", displayName: "ZeroGravity", avatarUrl: null }, matchesPlayed: 12, wins: 0, draws: 2, losses: 10, goalsFor: 4, goalsAgainst: 26, goalDifference: -22, points: 2, isPromotionZone: false, isRelegationZone: true },
];

export const DUMMY_STANDINGS_LEAGUE = { id: "dummy-league-id", name: "Elite Division - Season 4" };

/** Returns dummy standings with userId applied so "You" row highlights when user is logged in */
export function getDummyStandingsWithUser(userId: string | undefined): StandingsRow[] {
    return DUMMY_STANDINGS.map((row) =>
        row.player.id === DUMMY_CURRENT_USER_PLACEHOLDER
            ? { ...row, player: { ...row.player, id: userId ?? DUMMY_CURRENT_USER_PLACEHOLDER } }
            : row
    );
}

/** Dummy recent form (W=Win, L=Loss, D=Draw) */
export const DUMMY_RECENT_FORM: RecentFormResult[] = ["W", "W", "L", "W", "D"];

/** Dummy personal stats */
export const DUMMY_PERSONAL_STATS: PersonalStats = {
    matchesPlayed: 24,
    winRate: 67,
};
