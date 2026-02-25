import { apiSlice, transformResponse } from '../../api/apiSlice';

export type ChampionsLeagueStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
export type ChampionsLeagueRound = 'ROUND_OF_16' | 'QUARTER_FINAL' | 'SEMI_FINAL' | 'FINAL';
export type ChampionsLeagueMatchStatus = 'SCHEDULED' | 'IN_PLAY' | 'COMPLETED';

export interface ChampionsLeagueParticipantDto {
    id: string;
    championsLeagueId: string;
    userId: string;
    sourceLeagueId: string;
    divisionName: string;
    positionInDivision: number;
    seed: number;
    user?: {
        id: string;
        profile?: { displayName: string | null; avatarUrl: string | null };
    };
}

export interface ChampionsLeagueMatchDto {
    id: string;
    championsLeagueId: string;
    round: ChampionsLeagueRound;
    matchOrder: number;
    player1Id: string | null;
    player2Id: string | null;
    winnerId: string | null;
    player1Score: number | null;
    player2Score: number | null;
    player1PenaltyScore?: number | null;
    player2PenaltyScore?: number | null;
    scheduledDate: string | null;
    status: ChampionsLeagueMatchStatus;
    nextMatchId: string | null;
    nextSlot: 'PLAYER1' | 'PLAYER2' | null;
    player1?: { id: string; profile?: { displayName: string | null; avatarUrl: string | null } } | null;
    player2?: { id: string; profile?: { displayName: string | null; avatarUrl: string | null } } | null;
    winner?: { id: string; profile?: { displayName: string | null } } | null;
}

export interface ChampionsLeagueDto {
    id: string;
    name: string;
    sourceSeasonId: string;
    gameVersion: string;
    grandPrizeCents: number;
    startDate?: string | null;
    endDate?: string | null;
    status: ChampionsLeagueStatus;
    createdAt: string;
    updatedAt: string;
    sourceSeason?: { id: string; name: string };
    participants?: ChampionsLeagueParticipantDto[];
    matches?: ChampionsLeagueMatchDto[];
    _count?: { participants: number; matches: number };
}

export interface EligibilityParticipant {
    userId: string;
    sourceLeagueId: string;
    divisionName: string;
    positionInDivision: number;
    seed: number;
    displayName?: string;
}

export interface EligibilityResponse {
    seasonId: string;
    gameVersion: string;
    participants: EligibilityParticipant[];
}

export interface CommenceChampionsLeagueBody {
    sourceSeasonId: string;
    gameVersion?: string;
    grandPrizeCents: number;
    name?: string;
    startDate?: string;
    endDate?: string;
}

export interface UpdateChampionsLeagueBody {
    name?: string;
    grandPrizeCents?: number;
    status?: ChampionsLeagueStatus;
    startDate?: string | null;
    endDate?: string | null;
}

export interface UpdateMatchScheduledBody {
    scheduledDate?: string | null;
}

export interface SubmitMatchResultBody {
    player1Score: number;
    player2Score: number;
    winnerId: string;
    player1PenaltyScore?: number;
    player2PenaltyScore?: number;
}

export const championsLeagueApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getChampionsLeagueEligibility: builder.query<
            EligibilityResponse,
            { seasonId: string; gameVersion?: string }
        >({
            query: ({ seasonId, gameVersion }) => {
                const params = new URLSearchParams({ seasonId });
                if (gameVersion) params.append('gameVersion', gameVersion);
                return `/champions-league/eligibility?${params.toString()}`;
            },
            transformResponse: transformResponse<EligibilityResponse>,
        }),

        getChampionsLeagues: builder.query<
            ChampionsLeagueDto[],
            { status?: ChampionsLeagueStatus; sourceSeasonId?: string } | void
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.status) search.append('status', params.status);
                if (params?.sourceSeasonId) search.append('sourceSeasonId', params.sourceSeasonId);
                const q = search.toString();
                return `/champions-league${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<ChampionsLeagueDto[]>,
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({ type: 'ChampionsLeague' as const, id })),
                          { type: 'ChampionsLeague', id: 'LIST' },
                      ]
                    : [{ type: 'ChampionsLeague', id: 'LIST' }],
        }),

        getChampionsLeagueById: builder.query<ChampionsLeagueDto, string>({
            query: (id) => `/champions-league/${id}`,
            transformResponse: transformResponse<ChampionsLeagueDto>,
            providesTags: (_result, _err, id) => [{ type: 'ChampionsLeague', id }],
        }),

        commenceChampionsLeague: builder.mutation<ChampionsLeagueDto, CommenceChampionsLeagueBody>({
            query: (body) => ({
                url: '/champions-league',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<ChampionsLeagueDto>,
            invalidatesTags: [{ type: 'ChampionsLeague', id: 'LIST' }],
        }),

        updateChampionsLeague: builder.mutation<
            ChampionsLeagueDto,
            { id: string; body: UpdateChampionsLeagueBody }
        >({
            query: ({ id, body }) => ({
                url: `/champions-league/${id}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<ChampionsLeagueDto>,
            invalidatesTags: (_result, _err, { id }) => [{ type: 'ChampionsLeague', id }],
        }),

        updateChampionsLeagueMatchScheduled: builder.mutation<
            ChampionsLeagueDto,
            { championsLeagueId: string; matchId: string; body: UpdateMatchScheduledBody }
        >({
            query: ({ championsLeagueId, matchId, body }) => ({
                url: `/champions-league/${championsLeagueId}/matches/${matchId}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<ChampionsLeagueDto>,
            invalidatesTags: (_result, _err, { championsLeagueId }) => [
                { type: 'ChampionsLeague', id: championsLeagueId },
            ],
        }),

        submitChampionsLeagueMatchResult: builder.mutation<
            ChampionsLeagueDto,
            { championsLeagueId: string; matchId: string; body: SubmitMatchResultBody }
        >({
            query: ({ championsLeagueId, matchId, body }) => ({
                url: `/champions-league/${championsLeagueId}/matches/${matchId}/result`,
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<ChampionsLeagueDto>,
            invalidatesTags: (_result, _err, { championsLeagueId }) => [
                { type: 'ChampionsLeague', id: championsLeagueId },
            ],
        }),

        deleteChampionsLeague: builder.mutation<{ id: string; deleted: boolean }, string>({
            query: (id) => ({
                url: `/champions-league/${id}`,
                method: 'DELETE',
            }),
            transformResponse: transformResponse<{ id: string; deleted: boolean }>,
            invalidatesTags: (_result, _err, id) => [
                { type: 'ChampionsLeague', id },
                { type: 'ChampionsLeague', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetChampionsLeagueEligibilityQuery,
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueByIdQuery,
    useCommenceChampionsLeagueMutation,
    useUpdateChampionsLeagueMutation,
    useUpdateChampionsLeagueMatchScheduledMutation,
    useSubmitChampionsLeagueMatchResultMutation,
    useDeleteChampionsLeagueMutation,
} = championsLeagueApiSlice;
