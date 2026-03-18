/**
 * Dummy data for /stats page when real data is unavailable.
 * Gated by isDummyDataEnabled() - never used in production.
 */

import type {
    PlayerStatisticsEntry,
    CombinedStatisticsResponse,
    CareerTotalsResponse,
    MatchHistoryEntry,
    HeadToHeadResponse,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

const baseDate = new Date("2025-12-01");
const seasonStart = new Date(baseDate.getTime() - 90 * 24 * 60 * 60 * 1000);

/** League-shaped object attached to player stats (backend may expand league on response) */
type LeagueForStats = {
    id: string;
    name: string;
    division?: { name: string };
    seasonTier?: { season?: { name: string } };
    season?: { name: string };
    gameVersion?: string;
    createdAt?: string;
};

type PlayerStatisticsEntryWithLeague = PlayerStatisticsEntry & { league?: LeagueForStats };

/** Dummy per-league statistics (GET /statistics/players/me shape) */
export const DUMMY_MY_STATISTICS: PlayerStatisticsEntryWithLeague[] = [
    {
        id: "stat-1",
        userId: "dummy-user-id",
        leagueId: "dummy-league-1",
        seasonId: "s1",
        matchesPlayed: 12,
        wins: 7,
        draws: 2,
        losses: 3,
        goalsFor: 18,
        goalsAgainst: 14,
        points: 23,
        goalDifference: 4,
        winRate: 58,
        league: {
            id: "dummy-league-1",
            name: "Elite Division - Season 4",
            division: { name: "Elite Division" },
            seasonTier: { season: { name: "2026 Q2" } },
            season: { name: "2026 Q2" },
            gameVersion: "FC26",
            createdAt: seasonStart.toISOString(),
        },
    },
    {
        id: "stat-2",
        userId: "dummy-user-id",
        leagueId: "dummy-league-2",
        seasonId: "s2",
        matchesPlayed: 10,
        wins: 6,
        draws: 2,
        losses: 2,
        goalsFor: 16,
        goalsAgainst: 9,
        points: 20,
        goalDifference: 7,
        winRate: 60,
        league: {
            id: "dummy-league-2",
            name: "Pro League - Season 3",
            division: { name: "Pro Division" },
            seasonTier: { season: { name: "2026 Q1" } },
            season: { name: "2026 Q1" },
            gameVersion: "FC26",
            createdAt: seasonStart.toISOString(),
        },
    },
    {
        id: "stat-3",
        userId: "dummy-user-id",
        leagueId: "dummy-league-3",
        seasonId: "s3",
        matchesPlayed: 8,
        wins: 5,
        draws: 1,
        losses: 2,
        goalsFor: 14,
        goalsAgainst: 8,
        points: 16,
        goalDifference: 6,
        winRate: 62,
        league: {
            id: "dummy-league-3",
            name: "Advanced Tier - Season 2",
            division: { name: "Advanced Division" },
            seasonTier: { season: { name: "2025 Q4" } },
            season: { name: "2025 Q4" },
            gameVersion: "FC25",
            createdAt: seasonStart.toISOString(),
        },
    },
];

/** Dummy combined statistics (GET /statistics/players/me/combined shape) */
export const DUMMY_COMBINED_STATISTICS: CombinedStatisticsResponse = {
    matchesPlayed: 42,
    wins: 24,
    draws: 8,
    losses: 10,
    goalsFor: 62,
    winRate: 57,
};

/** Dummy career totals (GET /statistics/players/me/career shape) */
export const DUMMY_CAREER_TOTALS: CareerTotalsResponse = {
    championsLeaguesPlayed: 3,
    championsLeaguesWon: 1,
    leaguesPlayed: 8,
    leaguesWon: 2,
};

/** Opponent IDs used in match history and head-to-head */
const DUMMY_OPPONENT_IDS = ["opp-cyber", "opp-shadow", "opp-apex", "opp-neon", "opp-storm"] as const;

/** Dummy match history (GET /statistics/players/me/history shape) */
export const DUMMY_MATCH_HISTORY: MatchHistoryEntry[] = [
    { id: "mh-1", userId: "dummy-user-id", matchId: "m1", opponentId: "opp-cyber", result: "win", date: new Date().toISOString(), score: "3-1", match: { league: { id: "l1", name: "Elite Division" }, player1: { profile: { displayName: "You" } }, player2: { profile: { displayName: "CyberDemon_X" } } } },
    { id: "mh-2", userId: "dummy-user-id", matchId: "m2", opponentId: "opp-shadow", result: "loss", date: new Date().toISOString(), score: "1-2", match: { league: { id: "l1", name: "Elite Division" }, player1: { profile: { displayName: "ShadowStriker" } }, player2: { profile: { displayName: "You" } } } },
    { id: "mh-3", userId: "dummy-user-id", matchId: "m3", opponentId: "opp-apex", result: "win", date: new Date().toISOString(), score: "2-0", match: { league: { id: "l1", name: "Elite Division" }, player1: { profile: { displayName: "You" } }, player2: { profile: { displayName: "ApexPredator" } } } },
    { id: "mh-4", userId: "dummy-user-id", matchId: "m4", opponentId: "opp-neon", result: "draw", date: new Date().toISOString(), score: "2-2", match: { league: { id: "l2", name: "Pro League" }, player1: { profile: { displayName: "You" } }, player2: { profile: { displayName: "NeonBlade" } } } },
    { id: "mh-5", userId: "dummy-user-id", matchId: "m5", opponentId: "opp-storm", result: "win", date: new Date().toISOString(), score: "4-2", match: { league: { id: "l2", name: "Pro League" }, player1: { profile: { displayName: "You" } }, player2: { profile: { displayName: "StormBringer" } } } },
];

/** Head-to-head data per opponent */
const DUMMY_HEAD_TO_HEAD: Record<string, HeadToHeadResponse> = {
    "opp-cyber": { totalMatches: 8, wins: 5, draws: 1, losses: 2, matches: [{ id: "c1", result: "win", score: "3-1", date: new Date().toISOString() }, { id: "c2", result: "win", score: "2-0", date: new Date().toISOString() }, { id: "c3", result: "loss", score: "1-2", date: new Date().toISOString() }, { id: "c4", result: "win", score: "4-1", date: new Date().toISOString() }, { id: "c5", result: "draw", score: "1-1", date: new Date().toISOString() }] },
    "opp-shadow": { totalMatches: 6, wins: 2, draws: 1, losses: 3, matches: [{ id: "s1", result: "loss", score: "1-2", date: new Date().toISOString() }, { id: "s2", result: "win", score: "2-1", date: new Date().toISOString() }, { id: "s3", result: "loss", score: "0-1", date: new Date().toISOString() }, { id: "s4", result: "draw", score: "2-2", date: new Date().toISOString() }, { id: "s5", result: "win", score: "3-2", date: new Date().toISOString() }] },
    "opp-apex": { totalMatches: 5, wins: 3, draws: 0, losses: 2, matches: [{ id: "a1", result: "win", score: "2-0", date: new Date().toISOString() }, { id: "a2", result: "loss", score: "1-3", date: new Date().toISOString() }, { id: "a3", result: "win", score: "1-0", date: new Date().toISOString() }, { id: "a4", result: "win", score: "3-1", date: new Date().toISOString() }, { id: "a5", result: "loss", score: "0-2", date: new Date().toISOString() }] },
    "opp-neon": { totalMatches: 4, wins: 1, draws: 2, losses: 1, matches: [{ id: "n1", result: "draw", score: "2-2", date: new Date().toISOString() }, { id: "n2", result: "win", score: "4-2", date: new Date().toISOString() }, { id: "n3", result: "draw", score: "1-1", date: new Date().toISOString() }, { id: "n4", result: "loss", score: "0-1", date: new Date().toISOString() }] },
    "opp-storm": { totalMatches: 7, wins: 4, draws: 1, losses: 2, matches: [{ id: "t1", result: "win", score: "4-2", date: new Date().toISOString() }, { id: "t2", result: "loss", score: "1-2", date: new Date().toISOString() }, { id: "t3", result: "win", score: "3-0", date: new Date().toISOString() }, { id: "t4", result: "draw", score: "1-1", date: new Date().toISOString() }, { id: "t5", result: "win", score: "2-1", date: new Date().toISOString() }] },
};

/** Returns dummy head-to-head for a given opponent ID */
export function getDummyHeadToHead(opponentId: string): HeadToHeadResponse | undefined {
    return DUMMY_HEAD_TO_HEAD[opponentId];
}
