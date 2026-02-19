import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface ProcessSeasonEndResult {
    message: string;
    promotions: number;
    relegations: number;
}

export interface BulkProcessSeasonEndResult {
    processed: number;
    failed: number;
    results: Array<{
        seasonId: string;
        success: boolean;
        message?: string;
        promotions?: number;
        relegations?: number;
        error?: string;
    }>;
}

export interface PromotionHistoryEntry {
    id: string;
    userId: string;
    leagueId: string;
    seasonId: string;
    type: string;
    fromLeagueId: string;
    toLeagueId: string;
    createdAt: string;
    user?: { id: string; profile?: { displayName?: string } };
    fromLeague?: { id: string; name: string };
    toLeague?: { id: string; name: string };
    season?: { id: string; name: string };
}

export const promotionRelegationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        processSeasonEnd: builder.mutation<ProcessSeasonEndResult, string>({
            query: (leagueSeasonId) => ({
                url: `/promotion-relegation/seasons/${leagueSeasonId}/process`,
                method: 'POST',
            }),
            transformResponse: transformResponse<ProcessSeasonEndResult>,
            invalidatesTags: ['Leagues', 'Stats'],
        }),

        processSeasonEndBulk: builder.mutation<BulkProcessSeasonEndResult, string[]>({
            query: (seasonIds) => ({
                url: '/promotion-relegation/seasons/bulk-process',
                method: 'POST',
                body: { seasonIds },
            }),
            transformResponse: transformResponse<BulkProcessSeasonEndResult>,
            invalidatesTags: ['Leagues', 'Stats'],
        }),

        getPromotionHistory: builder.query<PromotionHistoryEntry[], { userId?: string; seasonId?: string } | void>({
            query: (params) => {
                const sp = new URLSearchParams();
                if (params?.userId) sp.append('userId', params.userId);
                if (params?.seasonId) sp.append('seasonId', params.seasonId);
                const q = sp.toString();
                return `/promotion-relegation/history/all${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<PromotionHistoryEntry[]>,
        }),
    }),
});

export const {
    useProcessSeasonEndMutation,
    useProcessSeasonEndBulkMutation,
    useGetPromotionHistoryQuery,
} = promotionRelegationApiSlice;
