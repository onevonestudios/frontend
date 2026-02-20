import { apiSlice } from '../../api/apiSlice';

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
    }),
});

export const { useGetLeagueStandingsQuery } = statisticsApiSlice;
