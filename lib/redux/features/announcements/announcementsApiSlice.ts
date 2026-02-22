import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface Announcement {
    id: string;
    title: string;
    body: string;
    scope: 'GLOBAL' | 'LEAGUE';
    leagueId: string | null;
    createdById: string | null;
    pinned: boolean;
    activeUntil: string | null;
    createdAt: string;
    updatedAt: string;
    league?: { id: string; name: string } | null;
    creator?: { id: string; email: string | null; profile?: { displayName: string } | null } | null;
}

export const announcementsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAnnouncementsForDashboard: builder.query<Announcement[], string | void>({
            query: (leagueId) => {
                const q = leagueId ? `?leagueId=${encodeURIComponent(leagueId)}` : '';
                return `/announcements/for-dashboard${q}`;
            },
            transformResponse: transformResponse<Announcement[]>,
            providesTags: ['Announcements'],
        }),

        getAnnouncementsForLeague: builder.query<Announcement[], string>({
            query: (leagueId) => `/announcements/for-league/${leagueId}`,
            transformResponse: transformResponse<Announcement[]>,
            providesTags: (_result, _err, leagueId) => [{ type: 'Announcements', id: `league-${leagueId}` }],
        }),

        getAnnouncementsAdmin: builder.query<
            Announcement[],
            { leagueId?: string; scope?: 'GLOBAL' | 'LEAGUE' } | void
        >({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.leagueId) searchParams.append('leagueId', params.leagueId);
                if (params?.scope) searchParams.append('scope', params.scope);
                const q = searchParams.toString();
                return `/announcements/admin${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<Announcement[]>,
            providesTags: ['Announcements'],
        }),

        createAnnouncement: builder.mutation<
            Announcement,
            {
                title: string;
                body: string;
                scope: 'GLOBAL' | 'LEAGUE';
                leagueId?: string | null;
                pinned?: boolean;
                activeUntil?: string | null;
            }
        >({
            query: (body) => ({
                url: '/announcements',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<Announcement>,
            invalidatesTags: ['Announcements'],
        }),

        updateAnnouncement: builder.mutation<
            Announcement,
            {
                id: string;
                title?: string;
                body?: string;
                scope?: 'GLOBAL' | 'LEAGUE';
                leagueId?: string | null;
                pinned?: boolean;
                activeUntil?: string | null;
            }
        >({
            query: ({ id, ...body }) => ({
                url: `/announcements/${id}`,
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<Announcement>,
            invalidatesTags: ['Announcements'],
        }),

        deleteAnnouncement: builder.mutation<unknown, string>({
            query: (id) => ({
                url: `/announcements/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Announcements'],
        }),

        dismissAnnouncement: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/announcements/${id}/dismiss`,
                method: 'POST',
            }),
            transformResponse: transformResponse<{ success: boolean }>,
            invalidatesTags: ['Announcements'],
        }),
    }),
});

export const {
    useGetAnnouncementsForDashboardQuery,
    useGetAnnouncementsForLeagueQuery,
    useGetAnnouncementsAdminQuery,
    useCreateAnnouncementMutation,
    useUpdateAnnouncementMutation,
    useDeleteAnnouncementMutation,
    useDismissAnnouncementMutation,
} = announcementsApiSlice;
