import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface SupportMessage {
    id: string;
    body: string;
    createdAt: string;
    senderId: string;
    isFromStaff: boolean;
    senderDisplayName: string | null;
    readAt: string | null;
    isRead: boolean;
}

export interface SupportConversation {
    id: string;
    userId: string;
    status: 'OPEN' | 'CLOSED';
    createdAt: string;
    updatedAt: string;
    userDisplayName?: string | null;
    /** Messages awaiting the viewer's attention (staff replies for users, user messages for staff). */
    unreadCount: number;
    messages: SupportMessage[];
}

export interface SupportConversationListItem {
    id: string;
    userId: string;
    status: 'OPEN' | 'CLOSED';
    createdAt: string;
    updatedAt: string;
    userDisplayName: string;
    lastMessagePreview: string | null;
    lastMessageAt: string | null;
    /** Number of messages from the user that staff have not read yet. */
    unreadCount: number;
}

export interface SupportConversationsListResult {
    items: SupportConversationListItem[];
    total: number;
    page: number;
    limit: number;
}

export const supportApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMySupportConversation: builder.query<SupportConversation | null, void>({
            query: () => '/support/conversation',
            transformResponse: (response: { status: boolean; message: string; data: SupportConversation | null }) => {
                if (response.status) return response.data ?? null;
                throw new Error(response.message || 'API request failed');
            },
            providesTags: ['Support'],
        }),

        sendSupportMessage: builder.mutation<SupportConversation, { body: string }>({
            query: (body) => ({
                url: '/support/conversation/messages',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<SupportConversation>,
            invalidatesTags: ['Support', 'AdminActionQueue'],
        }),

        markMySupportConversationRead: builder.mutation<SupportConversation | null, void>({
            query: () => ({
                url: '/support/conversation/read',
                method: 'POST',
            }),
            transformResponse: (response: { status: boolean; message: string; data: SupportConversation | null }) => {
                if (response.status) return response.data ?? null;
                throw new Error(response.message || 'API request failed');
            },
            invalidatesTags: ['Support'],
        }),

        getSupportConversations: builder.query<
            SupportConversationsListResult,
            { page?: number; limit?: number; status?: 'OPEN' | 'CLOSED' } | void
        >({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.page) searchParams.append('page', params.page.toString());
                if (params?.limit) searchParams.append('limit', params.limit.toString());
                if (params?.status) searchParams.append('status', params.status);
                const q = searchParams.toString();
                return `/support/conversations${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<SupportConversationsListResult>,
            providesTags: ['Support'],
        }),

        getSupportConversationById: builder.query<SupportConversation, string>({
            query: (id) => `/support/conversations/${id}`,
            transformResponse: transformResponse<SupportConversation>,
            providesTags: (_result, _err, id) => [{ type: 'Support', id }],
        }),

        replySupportConversation: builder.mutation<
            SupportConversation,
            { conversationId: string; body: string }
        >({
            query: ({ conversationId, body }) => ({
                url: `/support/conversations/${conversationId}/messages`,
                method: 'POST',
                body: { body },
            }),
            transformResponse: transformResponse<SupportConversation>,
            invalidatesTags: (_result, _error, arg) => [
                'Support',
                'AdminActionQueue',
                { type: 'Support' as const, id: arg.conversationId },
            ],
            async onQueryStarted({ conversationId }, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(
                        supportApiSlice.util.updateQueryData(
                            'getSupportConversationById',
                            conversationId,
                            () => data
                        )
                    );
                } catch {
                    // Refetch will happen via invalidation on error
                }
            },
        }),

        markSupportConversationRead: builder.mutation<SupportConversation, string>({
            query: (conversationId) => ({
                url: `/support/conversations/${conversationId}/read`,
                method: 'POST',
            }),
            transformResponse: transformResponse<SupportConversation>,
            invalidatesTags: (_result, _error, conversationId) => [
                'Support',
                'AdminActionQueue',
                { type: 'Support' as const, id: conversationId },
            ],
            async onQueryStarted(conversationId, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(
                        supportApiSlice.util.updateQueryData(
                            'getSupportConversationById',
                            conversationId,
                            () => data
                        )
                    );
                } catch {
                    // Refetch will happen via invalidation on error
                }
            },
        }),
    }),
});

export const {
    useGetMySupportConversationQuery,
    useSendSupportMessageMutation,
    useMarkMySupportConversationReadMutation,
    useGetSupportConversationsQuery,
    useGetSupportConversationByIdQuery,
    useReplySupportConversationMutation,
    useMarkSupportConversationReadMutation,
} = supportApiSlice;
