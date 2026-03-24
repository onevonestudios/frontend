import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface MatchHistoryEntry {
    id: string;
    userId: string;
    matchId: string;
    opponentId: string;
    result: 'win' | 'draw' | 'loss';
    date: string;
    score?: string;
    match?: {
        league?: { id: string; name: string } | null;
        player1?: { profile?: { displayName?: string | null } };
        player2?: { profile?: { displayName?: string | null } };
    };
    championsLeague?: { id: string; name: string };
}

export interface CombinedStatisticsResponse {
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    winRate: number;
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

export interface HeadToHeadResponse {
    totalMatches: number;
    wins: number;
    draws: number;
    losses: number;
    matches: Array<{
        id: string;
        result: string;
        score: string;
        date: string;
        match?: { league?: { name: string } };
    }>;
}

export interface PublicH2HPlayerSummary {
    formGuide: Array<'W' | 'D' | 'L'>;
    winRate: number;
    highestWinMargin: number;
    totalGoals: number;
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
}

export interface PublicH2HRecentVersusOther {
    id: string;
    date: string;
    score: string;
    opponentDisplayName: string;
    leagueName: string | null;
    championsLeagueName: string | null;
}

export interface PublicH2HMutualMeeting {
    id: string;
    date: string;
    player1Goals: number;
    player2Goals: number;
    leagueName: string | null;
    championsLeagueName: string | null;
}

export interface PublicHeadToHeadFullResponse {
    player1: {
        id: string;
        displayName: string;
        summary: PublicH2HPlayerSummary;
        recentVersusOthers: PublicH2HRecentVersusOther[];
    };
    player2: {
        id: string;
        displayName: string;
        summary: PublicH2HPlayerSummary;
        recentVersusOthers: PublicH2HRecentVersusOther[];
    };
    mutualMeetings: PublicH2HMutualMeeting[];
}

export interface CareerTotalsResponse {
    championsLeaguesPlayed: number;
    championsLeaguesWon: number;
    leaguesPlayed: number;
    leaguesWon: number;
}

export const statisticsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getLeagueStandings: builder.query<LeagueStandingsResponse, { leagueId: string; seasonId?: string }>({
            query: ({ leagueId, seasonId }) => {
                const params = seasonId ? `?seasonId=${seasonId}` : '';
                return `/statistics/leagues/${leagueId}/standings${params}`;
            },
            transformResponse: (
                response:
                    | LeagueStandingsResponse
                    | { status?: boolean; data?: LeagueStandingsResponse | null },
            ) => {
                if (response && typeof response === "object" && "standings" in response) {
                    return response as LeagueStandingsResponse;
                }

                const wrapped = response as {
                    status?: boolean;
                    message?: string;
                    data?: LeagueStandingsResponse | null;
                };
                return transformResponse<LeagueStandingsResponse>({
                    status: Boolean(wrapped.status),
                    message: wrapped.message ?? '',
                    data: wrapped.data ?? null,
                });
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

        getPlayerMatchHistory: builder.query<MatchHistoryEntry[], { userId: string; limit?: number }>({
            query: ({ userId, limit = 20 }) => `/statistics/players/${userId}/history?limit=${limit}`,
            providesTags: (_result, _error, { userId }) => [{ type: 'Stats', id: `history-${userId}` }],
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

        getPlayerStatistics: builder.query<PlayerStatisticsEntry[], { userId: string; leagueId?: string; seasonId?: string }>({
            query: ({ userId, leagueId, seasonId }) => {
                const sp = new URLSearchParams();
                if (leagueId) sp.append('leagueId', leagueId);
                if (seasonId) sp.append('seasonId', seasonId);
                const q = sp.toString();
                return `/statistics/players/${userId}${q ? `?${q}` : ''}`;
            },
            providesTags: (_result, _error, { userId }) => [{ type: 'Stats', id: `player-${userId}` }],
        }),

        getHeadToHead: builder.query<HeadToHeadResponse, string>({
            query: (opponentId) => `/statistics/head-to-head/${opponentId}`,
            transformResponse: (response: { status?: boolean; data?: HeadToHeadResponse } | HeadToHeadResponse) => {
                if (response && typeof response === 'object' && 'totalMatches' in response) {
                    return response as HeadToHeadResponse;
                }
                return (response as { data: HeadToHeadResponse }).data;
            },
            providesTags: (_result, _error, opponentId) => [{ type: 'Stats', id: `h2h-${opponentId}` }],
        }),

        getPublicHeadToHead: builder.query<HeadToHeadResponse, { player1Id: string; player2Id: string }>({
            query: ({ player1Id, player2Id }) =>
                `/statistics/head-to-head/public/${player1Id}/${player2Id}`,
            transformResponse: (response: { status?: boolean; data?: HeadToHeadResponse } | HeadToHeadResponse) => {
                if (response && typeof response === 'object' && 'totalMatches' in response) {
                    return response as HeadToHeadResponse;
                }
                return (response as { data: HeadToHeadResponse }).data;
            },
            providesTags: (_result, _error, { player1Id, player2Id }) => [
                { type: 'Stats', id: `public-h2h-${player1Id}-${player2Id}` },
            ],
        }),

        getPublicHeadToHeadFull: builder.query<
            PublicHeadToHeadFullResponse,
            { player1Id: string; player2Id: string }
        >({
            query: ({ player1Id, player2Id }) =>
                `/statistics/head-to-head/public/${player1Id}/${player2Id}/full`,
            transformResponse: (
                response:
                    | PublicHeadToHeadFullResponse
                    | { status?: boolean; data?: PublicHeadToHeadFullResponse },
            ) => {
                if (response && typeof response === 'object' && 'player1' in response && 'player2' in response) {
                    return response as PublicHeadToHeadFullResponse;
                }
                return (response as { data: PublicHeadToHeadFullResponse }).data;
            },
            providesTags: (_result, _error, { player1Id, player2Id }) => [
                { type: 'Stats', id: `public-h2h-full-${player1Id}-${player2Id}` },
            ],
        }),

        getMyCombinedStatistics: builder.query<CombinedStatisticsResponse, void>({
            query: () => '/statistics/players/me/combined',
            transformResponse: (response: CombinedStatisticsResponse | { status?: boolean; data?: CombinedStatisticsResponse }) => {
                if (response && typeof response === 'object' && 'matchesPlayed' in response) {
                    return response as CombinedStatisticsResponse;
                }
                return (response as { data: CombinedStatisticsResponse }).data!;
            },
            providesTags: ['Stats'],
        }),

        getPlayerCombinedStatistics: builder.query<CombinedStatisticsResponse, string>({
            query: (userId) => `/statistics/players/${userId}/combined`,
            transformResponse: (response: CombinedStatisticsResponse | { status?: boolean; data?: CombinedStatisticsResponse }) => {
                if (response && typeof response === 'object' && 'matchesPlayed' in response) {
                    return response as CombinedStatisticsResponse;
                }
                return (response as { data: CombinedStatisticsResponse }).data!;
            },
            providesTags: (_result, _error, userId) => [{ type: 'Stats', id: `player-combined-${userId}` }],
        }),

        getMyCareerTotals: builder.query<CareerTotalsResponse, void>({
            query: () => '/statistics/players/me/career',
            transformResponse: (response: CareerTotalsResponse | { status?: boolean; data?: CareerTotalsResponse }) => {
                if (response && typeof response === 'object' && 'championsLeaguesPlayed' in response) {
                    return response as CareerTotalsResponse;
                }
                return (response as { data: CareerTotalsResponse }).data!;
            },
            providesTags: ['Stats'],
        }),

        recalculateSeasonStatistics: builder.mutation<{ seasonId: string }, string>({
            query: (seasonId) => ({
                url: `/statistics/admin/seasons/${seasonId}/recalculate`,
                method: 'POST',
            }),
            transformResponse: (response: { status?: boolean; message?: string; data?: { seasonId: string } | null } | { seasonId: string }): { seasonId: string } => {
                if (response && typeof response === 'object' && 'seasonId' in response && typeof (response as { seasonId: string }).seasonId === 'string') {
                    return { seasonId: (response as { seasonId: string }).seasonId };
                }
                return transformResponse<{ seasonId: string }>(response as { status: boolean; message: string; data: { seasonId: string } | null });
            },
            invalidatesTags: ['Stats'],
        }),

        recalculateLeagueStatistics: builder.mutation<{ leagueId: string }, string>({
            query: (leagueId) => ({
                url: `/statistics/admin/leagues/${leagueId}/recalculate`,
                method: 'POST',
            }),
            transformResponse: (response: { status?: boolean; message?: string; data?: { leagueId: string } | null } | { leagueId: string }): { leagueId: string } => {
                if (response && typeof response === 'object' && 'leagueId' in response && typeof (response as { leagueId: string }).leagueId === 'string') {
                    return { leagueId: (response as { leagueId: string }).leagueId };
                }
                return transformResponse<{ leagueId: string }>(response as { status: boolean; message: string; data: { leagueId: string } | null });
            },
            invalidatesTags: (_result, _error, leagueId) => [
                'Stats',
                { type: 'Stats' as const, id: `standings-${leagueId}` },
            ],
        }),

        recalculateMatchStatistics: builder.mutation<{ matchId: string }, string>({
            query: (matchId) => ({
                url: `/statistics/admin/matches/${matchId}/recalculate`,
                method: 'POST',
            }),
            transformResponse: (response: { status?: boolean; message?: string; data?: { matchId: string } | null } | { matchId: string }): { matchId: string } => {
                if (response && typeof response === 'object' && 'matchId' in response && typeof (response as { matchId: string }).matchId === 'string') {
                    return { matchId: (response as { matchId: string }).matchId };
                }
                return transformResponse<{ matchId: string }>(response as { status: boolean; message: string; data: { matchId: string } | null });
            },
            invalidatesTags: ['Stats'],
        }),
    }),
});

export const {
    useGetLeagueStandingsQuery,
    useGetMyMatchHistoryQuery,
    useGetPlayerMatchHistoryQuery,
    useGetMyStatisticsQuery,
    useGetPlayerStatisticsQuery,
    useGetMyCombinedStatisticsQuery,
    useGetPlayerCombinedStatisticsQuery,
    useGetHeadToHeadQuery,
    useGetPublicHeadToHeadQuery,
    useGetPublicHeadToHeadFullQuery,
    useGetMyCareerTotalsQuery,
    useRecalculateSeasonStatisticsMutation,
    useRecalculateLeagueStatisticsMutation,
    useRecalculateMatchStatisticsMutation,
} = statisticsApiSlice;
