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
    targetDescription?: string;
    user?: { id: string; profile?: { displayName?: string } };
    fromLeague?: {
        id: string;
        name: string;
        seasonTier?: { tier?: string } | null;
        division?: { name?: string } | null;
    };
    toLeague?: { id: string; name: string };
    season?: { id: string; name: string };
}

export interface PromotionHistoryFilters {
    userId?: string;
    seasonId?: string;
    /** Top-level competitive season (e.g. 2026 Q1); filters history for all leagues in that season */
    topLevelSeasonId?: string;
    type?: string;
    leagueId?: string;
    dateFrom?: string;
    dateTo?: string;
    playerSearch?: string;
    page?: number;
    limit?: number;
}

export interface PaginatedPromotionHistory {
    items: PromotionHistoryEntry[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface MyEligibilityResponse {
    seasonId: string;
    seasonName: string;
    restricted: boolean;
    skillTier?: string;
    allowedTierTypes?: string[];
    label: string;
    summary: string;
    eligibleDivisionLabels?: string[];
}

export const promotionRelegationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        processSeasonEnd: builder.mutation<ProcessSeasonEndResult, string>({
            query: (leagueSeasonId) => ({
                url: `/promotion-relegation/seasons/${leagueSeasonId}/process`,
                method: 'POST',
            }),
            transformResponse: transformResponse<ProcessSeasonEndResult>,
            invalidatesTags: ['Leagues', 'Stats', 'User', 'PromotionalCards'],
        }),

        processSeasonEndBulk: builder.mutation<BulkProcessSeasonEndResult, string[]>({
            query: (seasonIds) => ({
                url: '/promotion-relegation/seasons/bulk-process',
                method: 'POST',
                body: { seasonIds },
            }),
            transformResponse: transformResponse<BulkProcessSeasonEndResult>,
            invalidatesTags: ['Leagues', 'Stats', 'User', 'PromotionalCards'],
        }),

        getPromotionHistory: builder.query<PaginatedPromotionHistory, PromotionHistoryFilters | void>({
            query: (params) => {
                const sp = new URLSearchParams();
                if (params?.userId) sp.append('userId', params.userId);
                if (params?.seasonId) sp.append('seasonId', params.seasonId);
                if (params?.topLevelSeasonId) sp.append('topLevelSeasonId', params.topLevelSeasonId);
                if (params?.type) sp.append('type', params.type);
                if (params?.leagueId) sp.append('leagueId', params.leagueId);
                if (params?.dateFrom) sp.append('dateFrom', params.dateFrom);
                if (params?.dateTo) sp.append('dateTo', params.dateTo);
                if (params?.playerSearch) sp.append('playerSearch', params.playerSearch);
                if (params?.page != null) sp.append('page', String(params.page));
                if (params?.limit != null) sp.append('limit', String(params.limit));
                const q = sp.toString();
                return `/promotion-relegation/history/all${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<PaginatedPromotionHistory>,
        }),

        getMyEligibility: builder.query<MyEligibilityResponse | null, string | void>({
            query: (forSeasonId) =>
                forSeasonId
                    ? `/promotion-relegation/eligibility?forSeasonId=${encodeURIComponent(forSeasonId)}`
                    : '/promotion-relegation/eligibility',
            transformResponse: (response: { status?: boolean; data?: MyEligibilityResponse | null; message?: string }) => {
                if (response.status === false) {
                    throw new Error(response.message || 'API request failed');
                }
                return response.data ?? null;
            },
        }),
    }),
});

export const {
    useProcessSeasonEndMutation,
    useProcessSeasonEndBulkMutation,
    useGetPromotionHistoryQuery,
    useGetMyEligibilityQuery,
} = promotionRelegationApiSlice;
