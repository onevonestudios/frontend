import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface RankThreshold {
    id: string;
    tier: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ELITE';
    minPoints: number;
    maxPoints: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateRankThresholdsRequest {
    thresholds: Array<{
        tier: RankThreshold['tier'];
        minPoints: number;
        maxPoints: number | null;
    }>;
}

export const rankingApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getRankThresholds: builder.query<RankThreshold[], void>({
            query: () => '/ranking/thresholds',
            transformResponse: transformResponse<RankThreshold[]>,
            providesTags: ['Ranking'],
        }),

        updateRankThresholds: builder.mutation<RankThreshold[], UpdateRankThresholdsRequest>({
            query: (body) => ({
                url: '/ranking/thresholds',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<RankThreshold[]>,
            invalidatesTags: ['Ranking', 'User'],
        }),
    }),
});

export const {
    useGetRankThresholdsQuery,
    useUpdateRankThresholdsMutation,
} = rankingApiSlice;
