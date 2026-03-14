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
    skillTier: string;
    allowedTierTypes: string[];
    label: string;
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
    skillTier: "ADVANCED",
    allowedTierTypes: ["ADVANCED", "INTERMEDIATE"],
    label: "Advanced Tier",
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

/** Dummy league table (compact view: top 3, you at 4th, bottom 2). Row 4 is "You". */
export const DUMMY_STANDINGS: StandingsRow[] = [
    { position: 1, player: { id: "p1", displayName: "ShadowStriker", avatarUrl: null }, matchesPlayed: 12, wins: 10, draws: 1, losses: 1, goalsFor: 28, goalsAgainst: 8, goalDifference: 20, points: 31, isPromotionZone: true, isRelegationZone: false },
    { position: 2, player: { id: "p2", displayName: "CyberKnight", avatarUrl: null }, matchesPlayed: 12, wins: 9, draws: 2, losses: 1, goalsFor: 24, goalsAgainst: 10, goalDifference: 14, points: 29, isPromotionZone: true, isRelegationZone: false },
    { position: 3, player: { id: "p3", displayName: "ApexPredator", avatarUrl: null }, matchesPlayed: 12, wins: 8, draws: 3, losses: 1, goalsFor: 22, goalsAgainst: 12, goalDifference: 10, points: 27, isPromotionZone: true, isRelegationZone: false },
    { position: 4, player: { id: DUMMY_CURRENT_USER_PLACEHOLDER, displayName: "You", avatarUrl: null }, matchesPlayed: 12, wins: 7, draws: 2, losses: 3, goalsFor: 18, goalsAgainst: 14, goalDifference: 4, points: 23, isPromotionZone: false, isRelegationZone: false },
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
