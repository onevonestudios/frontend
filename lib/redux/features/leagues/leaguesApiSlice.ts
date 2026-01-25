import { apiSlice, transformResponse } from '../../api/apiSlice';
import type { League, GetLeaguesParams, PaginatedLeaguesResponse } from '@/types';

export const leaguesApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        /**
         * Get all leagues with optional filters and pagination
         */
        getLeagues: builder.query<PaginatedLeaguesResponse, GetLeaguesParams | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.tier) searchParams.append('tier', params.tier);
                if (params?.platform) searchParams.append('platform', params.platform);
                if (params?.gameVersion) searchParams.append('gameVersion', params.gameVersion);
                if (params?.status) searchParams.append('status', params.status);
                if (params?.page) searchParams.append('page', params.page.toString());
                if (params?.limit) searchParams.append('limit', params.limit.toString());
                
                const queryString = searchParams.toString();
                return `/leagues${queryString ? `?${queryString}` : ''}`;
            },
            transformResponse: transformResponse<PaginatedLeaguesResponse>,
            // Merge results for infinite scroll / load more
            serializeQueryArgs: ({ queryArgs }) => {
                // Create a cache key without the page number so we can merge pages
                const { page, ...rest } = queryArgs || {};
                return rest;
            },
            merge: (currentCache, newItems, { arg }) => {
                // If it's page 1 or no page specified, replace the cache
                if (!arg?.page || arg.page === 1) {
                    return newItems;
                }
                // Otherwise, append the new data to existing data
                return {
                    ...newItems,
                    data: [...currentCache.data, ...newItems.data],
                };
            },
            forceRefetch: ({ currentArg, previousArg }) => {
                // Force refetch when page changes
                return currentArg?.page !== previousArg?.page;
            },
        }),

        /**
         * Get a single league by ID
         */
        getLeagueById: builder.query<League, string>({
            query: (id) => `/leagues/${id}`,
            transformResponse: transformResponse<League>,
        }),

        /**
         * Register the current user for a league
         */
        registerForLeague: builder.mutation<void, string>({
            query: (leagueId) => ({
                url: `/leagues/${leagueId}/register`,
                method: 'POST',
            }),
        }),
    }),
});

export const {
    useGetLeaguesQuery,
    useGetLeagueByIdQuery,
    useRegisterForLeagueMutation,
} = leaguesApiSlice;
