/**
 * Dummy data for /league/[id]/[slug] page when real data is unavailable.
 * Gated by isDummyDataEnabled() - never used in production.
 * Targets league: 2026 Q2 Premier FC26 (cmmpgw8fg000xna01oxywff19)
 */

import type { LeagueStandingsEntry } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

export const DUMMY_LEAGUE_DETAILS_ID = "cmmpgw8fg000xna01oxywff19";

const baseDate = new Date();
const in1Day = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);
const in3Days = new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000);
const in5Days = new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000);
const in7Days = new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000);
const past1 = new Date(baseDate.getTime() - 2 * 24 * 60 * 60 * 1000);
const past2 = new Date(baseDate.getTime() - 4 * 24 * 60 * 60 * 1000);

const DUMMY_PLAYERS = [
    { id: "dp1", name: "ShadowStriker" },
    { id: "dp2", name: "CyberDemon_X" },
    { id: "dp3", name: "ApexPredator" },
    { id: "dp4", name: "NeonBlade" },
    { id: "dp5", name: "VortexMaster" },
    { id: "dp6", name: "CyberKnight" },
];

/** Dummy fixtures for 2026 Q2 Premier FC26 */
export function getDummyLeagueMatches(userId?: string): any[] {
    const p1 = DUMMY_PLAYERS[0];
    const p2 = DUMMY_PLAYERS[1];
    const p3 = DUMMY_PLAYERS[2];
    const p4 = DUMMY_PLAYERS[3];
    const me = userId ?? "current-user";
    const meName = "You";

    return [
        {
            id: "dm1",
            player1Id: p1.id,
            player2Id: p2.id,
            scheduledDate: past2.toISOString(),
            status: "COMPLETED",
            player1: { id: p1.id, profile: { displayName: p1.name }, email: null },
            player2: { id: p2.id, profile: { displayName: p2.name }, email: null },
            result: { id: "dr1", status: "CONFIRMED", player1Score: 3, player2Score: 1 },
        },
        {
            id: "dm2",
            player1Id: p3.id,
            player2Id: p4.id,
            scheduledDate: past1.toISOString(),
            status: "COMPLETED",
            player1: { id: p3.id, profile: { displayName: p3.name }, email: null },
            player2: { id: p4.id, profile: { displayName: p4.name }, email: null },
            result: { id: "dr2", status: "CONFIRMED", player1Score: 2, player2Score: 2 },
        },
        {
            id: "dm3",
            player1Id: me,
            player2Id: p1.id,
            scheduledDate: in1Day.toISOString(),
            status: "SCHEDULED",
            player1: { id: me, profile: { displayName: meName }, email: null },
            player2: { id: p1.id, profile: { displayName: p1.name }, email: null },
            result: null,
        },
        {
            id: "dm4",
            player1Id: p2.id,
            player2Id: p3.id,
            scheduledDate: in3Days.toISOString(),
            status: "SCHEDULED",
            player1: { id: p2.id, profile: { displayName: p2.name }, email: null },
            player2: { id: p3.id, profile: { displayName: p3.name }, email: null },
            result: null,
        },
        {
            id: "dm5",
            player1Id: p4.id,
            player2Id: me,
            scheduledDate: in5Days.toISOString(),
            status: "SCHEDULED",
            player1: { id: p4.id, profile: { displayName: p4.name }, email: null },
            player2: { id: me, profile: { displayName: meName }, email: null },
            result: null,
        },
        {
            id: "dm6",
            player1Id: DUMMY_PLAYERS[4].id,
            player2Id: DUMMY_PLAYERS[5].id,
            scheduledDate: in7Days.toISOString(),
            status: "SCHEDULED",
            player1: { id: DUMMY_PLAYERS[4].id, profile: { displayName: DUMMY_PLAYERS[4].name }, email: null },
            player2: { id: DUMMY_PLAYERS[5].id, profile: { displayName: DUMMY_PLAYERS[5].name }, email: null },
            result: null,
        },
    ];
}

/** Full dummy standings for 2026 Q2 Premier FC26 (20-row table for league details page) */
export function getDummyLeagueStandings(userId?: string): LeagueStandingsEntry[] {
    const placeholder = userId ?? "current-user";
    return [
        { position: 1, player: { id: "dp1", displayName: "ShadowStriker", avatarUrl: null }, matchesPlayed: 12, wins: 10, draws: 1, losses: 1, goalsFor: 28, goalsAgainst: 8, goalDifference: 20, points: 31, isPromotionZone: true, isRelegationZone: false },
        { position: 2, player: { id: "dp2", displayName: "CyberDemon_X", avatarUrl: null }, matchesPlayed: 12, wins: 9, draws: 2, losses: 1, goalsFor: 24, goalsAgainst: 10, goalDifference: 14, points: 29, isPromotionZone: true, isRelegationZone: false },
        { position: 3, player: { id: "dp3", displayName: "ApexPredator", avatarUrl: null }, matchesPlayed: 12, wins: 8, draws: 3, losses: 1, goalsFor: 22, goalsAgainst: 12, goalDifference: 10, points: 27, isPromotionZone: true, isRelegationZone: false },
        { position: 4, player: { id: placeholder, displayName: "You", avatarUrl: null }, matchesPlayed: 12, wins: 7, draws: 2, losses: 3, goalsFor: 18, goalsAgainst: 14, goalDifference: 4, points: 23, isPromotionZone: false, isRelegationZone: false },
        { position: 5, player: { id: "dp4", displayName: "NeonBlade", avatarUrl: null }, matchesPlayed: 12, wins: 6, draws: 4, losses: 2, goalsFor: 20, goalsAgainst: 12, goalDifference: 8, points: 22, isPromotionZone: false, isRelegationZone: false },
        { position: 6, player: { id: "dp5", displayName: "VortexMaster", avatarUrl: null }, matchesPlayed: 12, wins: 6, draws: 3, losses: 3, goalsFor: 19, goalsAgainst: 13, goalDifference: 6, points: 21, isPromotionZone: false, isRelegationZone: false },
        { position: 7, player: { id: "dp6", displayName: "CyberKnight", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 5, losses: 2, goalsFor: 17, goalsAgainst: 12, goalDifference: 5, points: 20, isPromotionZone: false, isRelegationZone: false },
        { position: 8, player: { id: "dp7", displayName: "ThunderStrike", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 4, losses: 3, goalsFor: 16, goalsAgainst: 14, goalDifference: 2, points: 19, isPromotionZone: false, isRelegationZone: false },
        { position: 9, player: { id: "dp8", displayName: "PhantomBlade", avatarUrl: null }, matchesPlayed: 12, wins: 5, draws: 3, losses: 4, goalsFor: 15, goalsAgainst: 15, goalDifference: 0, points: 18, isPromotionZone: false, isRelegationZone: false },
        { position: 10, player: { id: "dp9", displayName: "IronFist", avatarUrl: null }, matchesPlayed: 12, wins: 4, draws: 5, losses: 3, goalsFor: 14, goalsAgainst: 13, goalDifference: 1, points: 17, isPromotionZone: false, isRelegationZone: false },
        { position: 11, player: { id: "dp10", displayName: "NightOwl", avatarUrl: null }, matchesPlayed: 12, wins: 4, draws: 4, losses: 4, goalsFor: 13, goalsAgainst: 14, goalDifference: -1, points: 16, isPromotionZone: false, isRelegationZone: false },
        { position: 12, player: { id: "dp11", displayName: "AlphaWolf", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 6, losses: 3, goalsFor: 12, goalsAgainst: 13, goalDifference: -1, points: 15, isPromotionZone: false, isRelegationZone: false },
        { position: 13, player: { id: "dp12", displayName: "GhostRider", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 5, losses: 4, goalsFor: 11, goalsAgainst: 15, goalDifference: -4, points: 14, isPromotionZone: false, isRelegationZone: false },
        { position: 14, player: { id: "dp13", displayName: "DarkPhoenix", avatarUrl: null }, matchesPlayed: 12, wins: 3, draws: 4, losses: 5, goalsFor: 10, goalsAgainst: 16, goalDifference: -6, points: 13, isPromotionZone: false, isRelegationZone: false },
        { position: 15, player: { id: "dp14", displayName: "SilverBullet", avatarUrl: null }, matchesPlayed: 12, wins: 2, draws: 6, losses: 4, goalsFor: 9, goalsAgainst: 15, goalDifference: -6, points: 12, isPromotionZone: false, isRelegationZone: false },
        { position: 16, player: { id: "dp15", displayName: "CrimsonTide", avatarUrl: null }, matchesPlayed: 12, wins: 2, draws: 4, losses: 6, goalsFor: 8, goalsAgainst: 18, goalDifference: -10, points: 10, isPromotionZone: false, isRelegationZone: false },
        { position: 17, player: { id: "dp16", displayName: "FrostByte", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 5, losses: 6, goalsFor: 7, goalsAgainst: 19, goalDifference: -12, points: 8, isPromotionZone: false, isRelegationZone: false },
        { position: 18, player: { id: "dp17", displayName: "PulseWave", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 4, losses: 7, goalsFor: 6, goalsAgainst: 20, goalDifference: -14, points: 7, isPromotionZone: false, isRelegationZone: false },
        { position: 19, player: { id: "dp18", displayName: "RogueOne", avatarUrl: null }, matchesPlayed: 12, wins: 1, draws: 3, losses: 8, goalsFor: 8, goalsAgainst: 22, goalDifference: -14, points: 6, isPromotionZone: false, isRelegationZone: true },
        { position: 20, player: { id: "dp19", displayName: "ZeroGravity", avatarUrl: null }, matchesPlayed: 12, wins: 0, draws: 2, losses: 10, goalsFor: 4, goalsAgainst: 26, goalDifference: -22, points: 2, isPromotionZone: false, isRelegationZone: true },
    ];
}

/** Dummy roster (registrations) for 2026 Q2 Premier FC26 */
export const DUMMY_LEAGUE_REGISTRATIONS: any[] = [
    { id: "dr1", userId: "dp1", status: "APPROVED", user: { id: "dp1", profile: { displayName: "ShadowStriker", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    { id: "dr2", userId: "dp2", status: "APPROVED", user: { id: "dp2", profile: { displayName: "CyberDemon_X", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    { id: "dr3", userId: "dp3", status: "APPROVED", user: { id: "dp3", profile: { displayName: "ApexPredator", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    { id: "dr4", userId: "dp4", status: "APPROVED", user: { id: "dp4", profile: { displayName: "NeonBlade", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    { id: "dr5", userId: "dp5", status: "APPROVED", user: { id: "dp5", profile: { displayName: "VortexMaster", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    { id: "dr6", userId: "dp6", status: "APPROVED", user: { id: "dp6", profile: { displayName: "CyberKnight", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
];

/** Returns roster with current user injected when logged in */
export function getDummyLeagueRegistrationsWithUser(userId?: string): any[] {
    if (!userId) return DUMMY_LEAGUE_REGISTRATIONS;
    const hasUser = DUMMY_LEAGUE_REGISTRATIONS.some((r) => r.userId === userId);
    if (hasUser) return DUMMY_LEAGUE_REGISTRATIONS;
    return [
        ...DUMMY_LEAGUE_REGISTRATIONS,
        { id: "dr-me", userId, status: "APPROVED", user: { id: userId, profile: { displayName: "You", avatarUrl: null } }, payment: { status: "SUCCEEDED" } },
    ];
}
