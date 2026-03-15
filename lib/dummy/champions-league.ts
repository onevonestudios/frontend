/**
 * Dummy data for /champions-league/bracket page when real data is unavailable.
 * Gated by isDummyDataEnabled() - never used in production.
 */

import type {
    ChampionsLeagueDto,
    ChampionsLeagueMatchDto,
    ChampionsLeagueRound,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

export const DUMMY_CHAMPIONS_LEAGUE_ID = "dummy-champions-league-id";

const baseDate = new Date();
const in2Days = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
const in3Days = new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000);
const in5Days = new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000);

/** Dummy Champions League for dropdown/list (minimal fields for display) */
export const DUMMY_CHAMPIONS_LEAGUE_SUMMARY: ChampionsLeagueDto = {
    id: DUMMY_CHAMPIONS_LEAGUE_ID,
    name: "Elite Series 2026 Q2",
    status: "IN_PROGRESS",
    grandPrizeCents: 50000,
    gameVersion: "FC26",
    sourceSeasonId: "dummy-season-id",
    createdAt: baseDate.toISOString(),
    updatedAt: baseDate.toISOString(),
    sourceSeason: { id: "dummy-season-id", name: "2026 Q2" },
    _count: { participants: 16, matches: 15 },
};

/** Dummy bracket matches - Round of 16 through Final (user is in R16 and advances) */
function buildDummyMatches(currentUserId: string): ChampionsLeagueMatchDto[] {
    const players = [
        { id: "p1", name: "ShadowStriker" },
        { id: "p2", name: "CyberDemon_X" },
        { id: "p3", name: "ApexPredator" },
        { id: "p4", name: "NeonBlade" },
        { id: "p5", name: "VortexMaster" },
        { id: "p6", name: "CyberKnight" },
        { id: "p7", name: "EliteGamer" },
        { id: currentUserId, name: "You" },
    ];

    const R16: ChampionsLeagueMatchDto[] = [
        {
            id: "cl-r16-1",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "ROUND_OF_16",
            matchOrder: 1,
            player1Id: players[0].id,
            player2Id: players[1].id,
            winnerId: players[0].id,
            player1Score: 3,
            player2Score: 1,
            scheduledDate: baseDate.toISOString(),
            status: "COMPLETED",
            nextMatchId: "cl-qf-1",
            nextSlot: "PLAYER1",
            player1: { id: players[0].id, profile: { displayName: players[0].name, avatarUrl: null } },
            player2: { id: players[1].id, profile: { displayName: players[1].name, avatarUrl: null } },
            winner: { id: players[0].id, profile: { displayName: players[0].name, avatarUrl: null } },
        },
        {
            id: "cl-r16-2",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "ROUND_OF_16",
            matchOrder: 2,
            player1Id: players[2].id,
            player2Id: players[3].id,
            winnerId: players[2].id,
            player1Score: 2,
            player2Score: 0,
            scheduledDate: baseDate.toISOString(),
            status: "COMPLETED",
            nextMatchId: "cl-qf-1",
            nextSlot: "PLAYER2",
            player1: { id: players[2].id, profile: { displayName: players[2].name, avatarUrl: null } },
            player2: { id: players[3].id, profile: { displayName: players[3].name, avatarUrl: null } },
            winner: { id: players[2].id, profile: { displayName: players[2].name, avatarUrl: null } },
        },
        {
            id: "cl-r16-3",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "ROUND_OF_16",
            matchOrder: 3,
            player1Id: currentUserId,
            player2Id: players[4].id,
            winnerId: currentUserId,
            player1Score: 2,
            player2Score: 1,
            scheduledDate: in2Days.toISOString(),
            status: "SCHEDULED",
            nextMatchId: "cl-qf-2",
            nextSlot: "PLAYER1",
            player1: { id: currentUserId, profile: { displayName: "You", avatarUrl: null } },
            player2: { id: players[4].id, profile: { displayName: players[4].name, avatarUrl: null } },
            winner: null,
        },
        {
            id: "cl-r16-4",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "ROUND_OF_16",
            matchOrder: 4,
            player1Id: players[5].id,
            player2Id: players[6].id,
            winnerId: null,
            player1Score: null,
            player2Score: null,
            scheduledDate: in3Days.toISOString(),
            status: "SCHEDULED",
            nextMatchId: "cl-qf-2",
            nextSlot: "PLAYER2",
            player1: { id: players[5].id, profile: { displayName: players[5].name, avatarUrl: null } },
            player2: { id: players[6].id, profile: { displayName: players[6].name, avatarUrl: null } },
            winner: null,
        },
    ];

    const QF: ChampionsLeagueMatchDto[] = [
        {
            id: "cl-qf-1",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "QUARTER_FINAL",
            matchOrder: 1,
            player1Id: players[0].id,
            player2Id: players[2].id,
            winnerId: players[0].id,
            player1Score: 2,
            player2Score: 1,
            scheduledDate: in5Days.toISOString(),
            status: "COMPLETED",
            nextMatchId: "cl-sf-1",
            nextSlot: "PLAYER1",
            player1: { id: players[0].id, profile: { displayName: players[0].name, avatarUrl: null } },
            player2: { id: players[2].id, profile: { displayName: players[2].name, avatarUrl: null } },
            winner: { id: players[0].id, profile: { displayName: players[0].name, avatarUrl: null } },
        },
        {
            id: "cl-qf-2",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "QUARTER_FINAL",
            matchOrder: 2,
            player1Id: currentUserId,
            player2Id: null,
            winnerId: null,
            player1Score: null,
            player2Score: null,
            scheduledDate: in5Days.toISOString(),
            status: "SCHEDULED",
            nextMatchId: "cl-sf-1",
            nextSlot: "PLAYER2",
            player1: { id: currentUserId, profile: { displayName: "You", avatarUrl: null } },
            player2: null,
            winner: null,
        },
    ];

    const SF: ChampionsLeagueMatchDto[] = [
        {
            id: "cl-sf-1",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "SEMI_FINAL",
            matchOrder: 1,
            player1Id: players[0].id,
            player2Id: null,
            winnerId: null,
            player1Score: null,
            player2Score: null,
            scheduledDate: in5Days.toISOString(),
            status: "SCHEDULED",
            nextMatchId: "cl-final",
            nextSlot: "PLAYER1",
            player1: { id: players[0].id, profile: { displayName: players[0].name, avatarUrl: null } },
            player2: null,
            winner: null,
        },
    ];

    const FINAL: ChampionsLeagueMatchDto[] = [
        {
            id: "cl-final",
            championsLeagueId: DUMMY_CHAMPIONS_LEAGUE_ID,
            round: "FINAL",
            matchOrder: 1,
            player1Id: null,
            player2Id: null,
            winnerId: null,
            player1Score: null,
            player2Score: null,
            scheduledDate: in5Days.toISOString(),
            status: "SCHEDULED",
            nextMatchId: null,
            nextSlot: null,
            player1: null,
            player2: null,
            winner: null,
        },
    ];

    return [...R16, ...QF, ...SF, ...FINAL];
}

/** Full dummy Champions League for bracket display */
export function getDummyChampionsLeague(userId: string): ChampionsLeagueDto {
    return {
        id: DUMMY_CHAMPIONS_LEAGUE_ID,
        name: "Elite Series 2026 Q2",
        sourceSeasonId: "dummy-season-id",
        gameVersion: "FC26",
        grandPrizeCents: 50000,
        startDate: baseDate.toISOString(),
        endDate: in5Days.toISOString(),
        status: "IN_PROGRESS",
        createdAt: baseDate.toISOString(),
        updatedAt: baseDate.toISOString(),
        sourceSeason: { id: "dummy-season-id", name: "2026 Q2" },
        participants: [],
        matches: buildDummyMatches(userId),
        _count: { participants: 16, matches: 15 },
    };
}
