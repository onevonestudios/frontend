import { apiSlice, transformResponse } from '../../api/apiSlice';

export type SeasonPeriodStatus = 'DRAFT' | 'ACTIVE' | 'ENDED';
export type SkillTier = 'ELITE' | 'ADVANCED' | 'INTERMEDIATE' | 'BEGINNER';

export interface SeasonTierDto {
    id: string;
    seasonId: string;
    tier: SkillTier;
    entryFeeCoins: number;
    grandPrizeCoins: number;
    currency: string;
    _count?: { leagues: number };
}

export interface SeasonDto {
    id: string;
    name: string;
    year: number;
    quarter: number;
    startDate: string;
    endDate: string;
    status: SeasonPeriodStatus;
    /** Derived from league statuses: ACTIVE if any league has registration open or in progress; ENDED if all completed/cancelled; else DRAFT */
    effectiveStatus?: SeasonPeriodStatus;
    tiers?: SeasonTierDto[];
    leagueCount?: number;
    _count?: { leagues: number };
}

export interface DivisionDto {
    id: string;
    name: string;
    description: string | null;
    order: number;
    isActive?: boolean;
}

export interface TierFeeInput {
    entryFeeCoins: number;
    grandPrizeCoins?: number;
    currency: string;
}

export interface CreateSeasonBody {
    name: string;
    year: number;
    quarter: number;
    startDate: string;
    endDate: string;
    maxPlayersPerLeague?: number;
    /** Omit to create leagues for every active game version; set to restrict to one. */
    gameVersionCode?: string;
    tierEntryFees?: Partial<Record<SkillTier, TierFeeInput>>;
}

export const seasonsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getSeasons: builder.query<SeasonDto[], { status?: SeasonPeriodStatus; year?: number } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.status) searchParams.append('status', params.status);
                if (params?.year != null) searchParams.append('year', params.year.toString());
                const q = searchParams.toString();
                return `/seasons${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<SeasonDto[]>,
            providesTags: ['Seasons'],
        }),

        getSeasonById: builder.query<SeasonDto, string>({
            query: (id) => `/seasons/${id}`,
            transformResponse: transformResponse<SeasonDto>,
            providesTags: (_result, _err, id) => [{ type: 'Seasons', id }],
        }),

        getSeasonTiers: builder.query<SeasonTierDto[], string>({
            query: (seasonId) => `/seasons/${seasonId}/tiers`,
            transformResponse: transformResponse<SeasonTierDto[]>,
            providesTags: (_result, _err, id) => [{ type: 'Seasons', id: `tiers-${id}` }],
        }),

        getDivisions: builder.query<DivisionDto[], void>({
            query: () => '/seasons/divisions',
            transformResponse: transformResponse<DivisionDto[]>,
            providesTags: ['Divisions'],
        }),

        createSeason: builder.mutation<SeasonDto, CreateSeasonBody>({
            query: (body) => ({
                url: '/seasons',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<SeasonDto>,
            invalidatesTags: ['Seasons', 'Leagues'],
        }),

        updateSeason: builder.mutation<
            SeasonDto,
            { seasonId: string; body: { name?: string; startDate?: string; endDate?: string; status?: SeasonPeriodStatus } }
        >({
            query: ({ seasonId, body }) => ({
                url: `/seasons/${seasonId}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<SeasonDto>,
            invalidatesTags: ['Seasons'],
        }),

        deleteSeason: builder.mutation<{ id: string; name: string }, string>({
            query: (id) => ({
                url: `/seasons/${id}`,
                method: 'DELETE',
            }),
            transformResponse: transformResponse<{ id: string; name: string }>,
            invalidatesTags: ['Seasons', 'Leagues'],
        }),

        updateSeasonTier: builder.mutation<
            SeasonTierDto,
            { seasonId: string; tierId: string; body: { entryFeeCoins?: number; grandPrizeCoins?: number; currency?: string } }
        >({
            query: ({ seasonId, tierId, body }) => ({
                url: `/seasons/${seasonId}/tiers/${tierId}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<SeasonTierDto>,
            invalidatesTags: (_result, _err, { seasonId }) => ['Seasons', 'Leagues', { type: 'Seasons', id: `tiers-${seasonId}` }],
        }),
    }),
});

export const {
    useGetSeasonsQuery,
    useGetSeasonByIdQuery,
    useGetSeasonTiersQuery,
    useGetDivisionsQuery,
    useCreateSeasonMutation,
    useUpdateSeasonMutation,
    useDeleteSeasonMutation,
    useUpdateSeasonTierMutation,
} = seasonsApiSlice;
