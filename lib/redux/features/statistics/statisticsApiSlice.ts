import { apiSlice } from '../../api/apiSlice';

export interface MatchHistoryEntry {
    id: string;
    userId: string;
    matchId: string;
    opponentId: string;
    result: 'win' | 'draw' | 'loss';
    date: string;
    match?: {
        league?: { id: string; name: string };
        player1?: { profile?: { displayName?: string | null } };
        player2?: { profile?: { displayName?: string | null } };
    };
}

export interface PlayerStatisticsEntry {
    id: string;
    userId: string;
    leagueId: string;
    seasonId: string;
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
    goalDifference?: number;
    winRate?: number;
}

export interface LeagueStandingsEntry {
    position: number;
    player: {
        id: string;
        displayName: string;
        avatarUrl: string | null;
    };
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

export interface LeagueStandingsResponse {
    league: { id: string; name: string; tiers: string[] };
    season: { id: string };
    standings: LeagueStandingsEntry[];
}

export const statisticsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getLeagueStandings: builder.query<LeagueStandingsResponse, { leagueId: string; seasonId?: string }>({
            query: ({ leagueId, seasonId }) => {
                const params = seasonId ? `?seasonId=${seasonId}` : '';
                return `/statistics/leagues/${leagueId}/standings${params}`;
            },
            providesTags: (_result, _error, { leagueId }) => [{ type: 'Stats', id: `standings-${leagueId}` }],
        }),

        getMyMatchHistory: builder.query<MatchHistoryEntry[], { limit?: number } | void>({
            query: (params) => {
                const limit = params?.limit ?? 20;
                return `/statistics/players/me/history?limit=${limit}`;
            },
            providesTags: ['Stats'],
        }),

        getMyStatistics: builder.query<PlayerStatisticsEntry[], { leagueId?: string; seasonId?: string } | void>({
            query: (params) => {
                const sp = new URLSearchParams();
                if (params?.leagueId) sp.append('leagueId', params.leagueId);
                if (params?.seasonId) sp.append('seasonId', params.seasonId);
                const q = sp.toString();
                return `/statistics/players/me${q ? `?${q}` : ''}`;
            },
            providesTags: ['Stats'],
        }),
    }),
});

export const { useGetLeagueStandingsQuery, useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } = statisticsApiSlice;
