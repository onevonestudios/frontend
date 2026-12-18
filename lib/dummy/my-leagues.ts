/**
 * Dummy data for /my-leagues page when real data is unavailable.
 * Gated by isDummyDataEnabled() - never used in production.
 */

import type { MyLeagueWithUpcoming } from "@/types/league";
import type { MyChampionsLeagueDto } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

const baseDate = new Date();
const in2Days = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
const in5Days = new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000);
const in7Days = new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000);

/** Dummy My League entries (GET /leagues/me shape) */
export const DUMMY_MY_LEAGUES: MyLeagueWithUpcoming[] = [
    {
        league: {
            id: "dummy-league-1",
            name: "Elite Division - Season 4",
            gameVersion: "FC26",
            division: {
                id: "div-1",
                name: "Elite Division",
                description: null,
                order: 1,
                createdAt: baseDate.toISOString(),
                updatedAt: baseDate.toISOString(),
            },
            status: "IN_PROGRESS",
            tiers: ["ELITE"],
            season: { id: "s1", name: "2026 Q2", startDate: baseDate.toISOString() },
        },
        registrationId: "reg-1",
        registrationStatus: "APPROVED",
        liveMatches: [],
        upcomingMatches: [
            {
                id: "m1",
                scheduledDate: in2Days.toISOString(),
                status: "SCHEDULED",
                opponent: { id: "opp1", profile: { displayName: "CyberDemon_X" } },
            },
            {
                id: "m2",
                scheduledDate: in7Days.toISOString(),
                status: "SCHEDULED",
                opponent: { id: "opp2", profile: { displayName: "ShadowStriker" } },
            },
        ],
    },
    {
        league: {
            id: "dummy-league-2",
            name: "Pro League - Season 3",
            gameVersion: "FC26",
            division: {
                id: "div-2",
                name: "Pro Division",
                description: null,
                order: 2,
                createdAt: baseDate.toISOString(),
                updatedAt: baseDate.toISOString(),
            },
            status: "REGISTRATION_OPEN",
            tiers: ["BEGINNER"],
            season: { id: "s2", name: "2026 Q1", startDate: baseDate.toISOString() },
        },
        registrationId: "reg-2",
        registrationStatus: "APPROVED",
        liveMatches: [
            {
                id: "m3",
                scheduledDate: baseDate.toISOString(),
                status: "IN_PLAY",
                opponent: { id: "opp3", profile: { displayName: "ApexPredator" } },
            },
        ],
        upcomingMatches: [],
    },
    {
        league: {
            id: "dummy-league-3",
            name: "Advanced Tier - Season 2",
            gameVersion: "FC25",
            division: {
                id: "div-3",
                name: "Advanced Division",
                description: null,
                order: 3,
                createdAt: baseDate.toISOString(),
                updatedAt: baseDate.toISOString(),
            },
            status: "COMPLETED",
            tiers: ["ADVANCED"],
            season: { id: "s3", name: "2025 Q4", startDate: baseDate.toISOString() },
        },
        registrationId: "reg-3",
        registrationStatus: "APPROVED",
        liveMatches: [],
        upcomingMatches: [],
    },
];

/** Dummy My Champions League entries (GET /champions-league/me shape) */
export const DUMMY_MY_CHAMPIONS_LEAGUES: MyChampionsLeagueDto[] = [
    {
        championsLeague: {
            id: "dummy-champions-league-id",
            name: "Elite Series 2026 Q2",
            status: "IN_PROGRESS",
            grandPrizeCoins: 50000,
        },
        matches: [
            {
                id: "cl-m1",
                scheduledDate: in2Days.toISOString(),
                status: "SCHEDULED",
                round: "ROUND_OF_16",
                player1Id: "me",
                player2Id: "opp-cl-1",
                player1: { id: "me", profile: { displayName: "You" } },
                player2: { id: "opp-cl-1", profile: { displayName: "CyberDemon_X" } },
            },
            {
                id: "cl-m2",
                scheduledDate: in5Days.toISOString(),
                status: "SCHEDULED",
                round: "QUARTER_FINAL",
                player1Id: null,
                player2Id: null,
                player1: null,
                player2: null,
            },
        ],
        nextMatch: {
            id: "cl-m1",
            scheduledDate: in2Days.toISOString(),
            status: "SCHEDULED",
            round: "ROUND_OF_16",
            opponent: { id: "opp-cl-1", profile: { displayName: "CyberDemon_X" } },
        },
    },
];
