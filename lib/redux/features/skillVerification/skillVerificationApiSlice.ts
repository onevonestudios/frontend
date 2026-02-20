import { apiSlice } from '../../api/apiSlice';

export interface SkillVerificationItem {
    id: string;
    userId: string;
    gameVersion: string;
    screenshotUrl: string;
    status: string;
    skillTier: string | null;
    adminNotes: string | null;
    reviewedBy: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export const skillVerificationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMyVerifications: builder.query<SkillVerificationItem[], void>({
            query: () => '/skill-verification/me',
            providesTags: ['User'],
        }),

        submitVerification: builder.mutation<
            SkillVerificationItem,
            { gameVersion: 'FC25' | 'FC26'; file: File }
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
            invalidatesTags: ['User'],
        }),
    }),
});

export const {
    useGetMyVerificationsQuery,
    useSubmitVerificationMutation,
} = skillVerificationApiSlice;
