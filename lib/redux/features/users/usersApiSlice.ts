import { apiSlice, transformResponse } from '../../api/apiSlice';
import type { User, UserProfile } from '@/types';

// Response types
interface GetMeResponse {
    id: string;
    email: string;
    emailVerified: boolean;
    role: string;
    profile: {
        displayName: string;
        avatarUrl: string | null;
        bio: string | null;
    } | null;
}

export const usersApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query<GetMeResponse, void>({
            query: () => '/users/me',
            transformResponse: transformResponse<GetMeResponse>,
        }),
    }),
});

export const { useGetMeQuery } = usersApiSlice;
