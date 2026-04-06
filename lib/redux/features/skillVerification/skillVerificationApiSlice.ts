import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface SkillVerificationItem {
    id: string;
    userId: string;
    gameVersion: string;
    screenshotUrl: string;
    source: string;
    status: string;
    skillTier: string | null;
    adminNotes: string | null;
    reviewedBy: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface PendingVerificationItem extends SkillVerificationItem {
    user?: {
        id: string;
        email?: string | null;
        profile?: { displayName?: string | null } | null;
        gamingPlatformLinks?: unknown[];
    };
}

export interface ReviewVerificationRequest {
    status: 'APPROVED' | 'REJECTED';
    skillTier?: 'ELITE' | 'ADVANCED' | 'INTERMEDIATE' | 'BEGINNER';
    rankPoints?: number;
    adminNotes?: string;
}

export const skillVerificationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMyVerifications: builder.query<SkillVerificationItem[], void>({
            query: () => '/skill-verification/me',
            transformResponse: transformResponse<SkillVerificationItem[]>,
            providesTags: ['User'],
        }),

        submitVerification: builder.mutation<
            SkillVerificationItem,
            { gameVersion: string; file: File }
        >({
            query: ({ gameVersion, file }) => {
                const formData = new FormData();
                formData.append('screenshot', file);
                formData.append('gameVersion', gameVersion);
                return {
                    url: '/skill-verification/submit',
                    method: 'POST',
                    body: formData,
                };
            },
            transformResponse: transformResponse<SkillVerificationItem>,
            invalidatesTags: ['User', 'SkillVerification', 'AdminActionQueue'],
        }),

        getPendingVerifications: builder.query<PendingVerificationItem[], void>({
            query: () => '/skill-verification/pending',
            transformResponse: transformResponse<PendingVerificationItem[]>,
            providesTags: ['SkillVerification'],
        }),

        getProcessedTodayCount: builder.query<{ count: number }, void>({
            query: () => '/skill-verification/processed-today-count',
            transformResponse: transformResponse<{ count: number }>,
            providesTags: ['SkillVerification'],
        }),

        reviewVerification: builder.mutation<SkillVerificationItem, { id: string; body: ReviewVerificationRequest }>({
            query: ({ id, body }) => ({
                url: `/skill-verification/${id}/review`,
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<SkillVerificationItem>,
            invalidatesTags: ['User', 'SkillVerification', 'AdminActionQueue'],
        }),
    }),
});

export const {
    useGetMyVerificationsQuery,
    useSubmitVerificationMutation,
    useGetPendingVerificationsQuery,
    useGetProcessedTodayCountQuery,
    useReviewVerificationMutation,
} = skillVerificationApiSlice;
