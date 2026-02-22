import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface Notification {
    id: string;
    userId: string;
    type: string;
    title: string;
    body: string | null;
    readAt: string | null;
    linkUrl: string | null;
    metadata: Record<string, unknown> | null;
    createdAt: string;
}

export const notificationsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getNotifications: builder.query<
            Notification[],
            { limit?: number; unreadOnly?: boolean } | void
        >({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.limit) searchParams.append('limit', params.limit.toString());
                if (params?.unreadOnly) searchParams.append('unreadOnly', 'true');
                const q = searchParams.toString();
                return `/notifications${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<Notification[]>,
            providesTags: ['Notifications'],
        }),

        getUnreadCount: builder.query<number, void>({
            query: () => '/notifications/unread-count',
            transformResponse: transformResponse<number>,
            providesTags: ['Notifications'],
        }),

        markNotificationRead: builder.mutation<unknown, string>({
            query: (id) => ({
                url: `/notifications/${id}/read`,
                method: 'PATCH',
            }),
            invalidatesTags: ['Notifications'],
        }),

        markAllNotificationsRead: builder.mutation<unknown, void>({
            query: () => ({
                url: '/notifications/read-all',
                method: 'PATCH',
            }),
            invalidatesTags: ['Notifications'],
        }),
    }),
});

export const {
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkNotificationReadMutation,
    useMarkAllNotificationsReadMutation,
} = notificationsApiSlice;
