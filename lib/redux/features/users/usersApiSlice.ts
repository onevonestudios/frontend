import { apiSlice, transformResponse } from '../../api/apiSlice';

// Enums (matching backend Prisma enums)
export type Platform = 'PC' | 'PS5' | 'XBOX';
export type GameVersion = 'FC25' | 'FC26';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';

// Response types
export interface GamingPlatformLink {
    id: string;
    platform: Platform;
    platformId: string;
    gameVersion: GameVersion;
    verified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UserProfile {
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
    preferredGameVersion: GameVersion | null;
}

export interface OAuthAccount {
    id: string;
    provider: 'TWITCH' | 'DISCORD' | 'EA' | 'PSN' | 'STEAM';
    username: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    email: string | null;
    createdAt: string;
}

export interface GetMeResponse {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
    dob: string | null;
    gender: Gender | null;
    emailVerified: boolean;
    role: string;
    profile: UserProfile | null;
    gamingPlatformLinks: GamingPlatformLink[];
    oauthAccounts: OAuthAccount[];
    skillTier: string | null;
}

// Request types
export interface UpdateProfileRequest {
    firstName?: string;
    lastName?: string;
    phone?: string;
    dob?: string;
    gender?: Gender;
    displayName?: string;
    bio?: string;
    avatarUrl?: string;
    preferredGameVersion?: GameVersion | null;
}

export interface LinkPlatformRequest {
    platform: Platform;
    platformId: string;
    gameVersion: GameVersion;
}

export const usersApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query<GetMeResponse, void>({
            query: () => '/users/me',
            transformResponse: transformResponse<GetMeResponse>,
            providesTags: ['User'],
        }),

        updateProfile: builder.mutation<GetMeResponse, UpdateProfileRequest>({
            query: (body) => ({
                url: '/users/me/profile',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: ['User'],
        }),

        linkPlatform: builder.mutation<GamingPlatformLink, LinkPlatformRequest>({
            query: (body) => ({
                url: '/users/me/platforms',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<GamingPlatformLink>,
            invalidatesTags: ['User'],
        }),

        unlinkPlatform: builder.mutation<void, string>({
            query: (linkId) => ({
                url: `/users/me/platforms/${linkId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['User'],
        }),
    }),
});

export const {
    useGetMeQuery,
    useUpdateProfileMutation,
    useLinkPlatformMutation,
    useUnlinkPlatformMutation,
} = usersApiSlice;
