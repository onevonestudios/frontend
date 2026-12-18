import { apiSlice, transformResponse } from '../../api/apiSlice';

// Enums (matching backend Prisma enums)
export type Platform = 'PC' | 'PS5' | 'XBOX' | 'ANDROID' | 'IOS';
/** Game version code from API (e.g. FC25, FC26). Managed via admin game versions. */
export type GameVersion = string;
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';

// Response types
export interface GamingPlatformLink {
    id: string;
    platform: Platform;
    platformId: string;
    gameVersion: string;
    verified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UserProfile {
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
    preferredGameVersion: string | null;
    timezone: string | null;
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

/** Permission strings returned by GET /users/me for admin roles (e.g. VIEW_USERS, VIEW_ANALYTICS). */
export type Permission = string;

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
    rankPoints?: number;
    rankPointsCompetitive?: number;
    rankPointsAdjustment?: number;
    /** True when user has no password (e.g. OAuth-only); prompt to set password so they can sign in after unlinking. */
    requiresPasswordSetup?: boolean;
    /** True when account deletion was requested; user can cancel within 7 days. */
    pendingDeletion?: boolean;
    /** ISO date when account will be deleted if not cancelled. */
    deleteAt?: string;
    /** Present for ADMIN/SUPER_ADMIN; empty for USER. Used to show/hide admin nav and actions. */
    permissions?: Permission[];
}

export interface PublicUserProfileResponse {
    id: string;
    profile: UserProfile | null;
    skillTier: string | null;
    rankPoints: number;
    rankPointsCompetitive?: number;
    gamingPlatformLinks: Array<{
        platform: Platform;
        gameVersion: string;
        verified: boolean;
    }>;
    /** Sign-in linked accounts (Twitch, YouTube, PSN, Steam, etc.) — no tokens exposed. */
    linkedOAuthProviders?: Array<{
        provider: string;
        username: string | null;
        displayName: string | null;
    }>;
    followersCount: number;
    followingPlayersCount: number;
    followingLeaguesCount: number;
    achievementsCount: number;
}

// Request types
export interface InviteAdminRequest {
    email: string;
    firstName: string;
    lastName: string;
    role: 'ADMIN' | 'SUPER_ADMIN';
}

export interface UpdateUserRequest {
    firstName?: string;
    lastName?: string;
    role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
}

export interface CompleteSetupRequest {
    token: string;
    password?: string;
}

export interface AvatarPreset {
    id: string;
    url: string;
    label: string;
    category: string;
}

export interface UpdateProfileRequest {
    firstName?: string;
    lastName?: string;
    phone?: string;
    dob?: string;
    gender?: Gender;
    displayName?: string;
    bio?: string;
    /** Allowlisted URLs only; use `null` to clear (initials fallback). */
    avatarUrl?: string | null;
    platformAvatarId?: string;
    preferredGameVersion?: string | null;
    timezone?: string;
}

export interface LinkPlatformRequest {
    platform: Platform;
    platformId: string;
    gameVersion: string;
}

export interface NextSeasonEligibility {
    forSeasonId: string;
    forSeasonName: string;
    skillTier: string;
    allowedTierTypes: string[];
}

export interface AdminUserListItem {
    id: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    role: string;
    profile: UserProfile | null;
    skillTier: string | null;
    rankPoints?: number;
    rankPointsCompetitive?: number;
    rankPointsAdjustment?: number;
    disabledAt: string | null;
    /** When set, user requested account deletion; will be anonymized after 7 days. */
    deleteRequestedAt: string | null;
    /** When set, user was anonymized (deleted). */
    deletedAt: string | null;
    createdAt: string;
    phone: string | null;
    dob: string | null;
    gender: Gender | null;
    nextSeasonEligibility: NextSeasonEligibility | null;
    lastPromotionRelegation: 'PROMOTION' | 'RELEGATION' | null;
}

export interface GetAllUsersResponse {
    data: AdminUserListItem[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

/** Mirrors backend `StreamCheckResult` from `users/me/stream-check`. */
export interface StreamCheckResult {
    twitch: {
        linked: boolean;
        login: string | null;
        displayName: string | null;
        currentlyLive: boolean;
        /** `null` = unknown (no past broadcasts at all to infer from). */
        hasArchivedVods: boolean | null;
        latestVodAt: string | null;
        error: string | null;
    };
    youtube: {
        linked: boolean;
        channelId: string | null;
        displayName: string | null;
        currentlyLive: null;
    };
    checkedAt: string;
}

export const usersApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query<GetMeResponse, void>({
            query: () => '/users/me',
            transformResponse: transformResponse<GetMeResponse>,
            providesTags: ['User'],
        }),

        getPublicUserProfile: builder.query<PublicUserProfileResponse, string>({
            query: (userId) => `/users/${userId}/public`,
            transformResponse: transformResponse<PublicUserProfileResponse>,
            providesTags: (_result, _error, userId) => [{ type: 'User', id: `public-${userId}` }],
        }),

        getAvatarPresets: builder.query<AvatarPreset[], void>({
            query: () => '/users/presets/avatars',
            transformResponse: transformResponse<AvatarPreset[]>,
        }),

        uploadAvatar: builder.mutation<GetMeResponse, File>({
            query: (file) => {
                const body = new FormData();
                body.append('file', file);
                return {
                    url: '/users/me/avatar',
                    method: 'POST',
                    body,
                };
            },
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: (result) =>
                result?.id
                    ? ['User', { type: 'User' as const, id: `public-${result.id}` }]
                    : ['User'],
        }),

        updateProfile: builder.mutation<GetMeResponse, UpdateProfileRequest>({
            query: (body) => ({
                url: '/users/me/profile',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: (result) =>
                result?.id
                    ? ['User', { type: 'User' as const, id: `public-${result.id}` }]
                    : ['User'],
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

        unlinkOAuth: builder.mutation<void, string>({
            query: (provider) => ({
                url: `/users/me/oauth/${encodeURIComponent(provider)}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['User'],
        }),

        setPassword: builder.mutation<void, { password: string }>({
            query: (body) => ({
                url: '/auth/set-password',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),

        requestDeletion: builder.mutation<{ deleteAt: string }, void>({
            query: () => ({
                url: '/users/me/request-deletion',
                method: 'POST',
            }),
            transformResponse: transformResponse<{ deleteAt: string }>,
        }),

        cancelDeletion: builder.mutation<GetMeResponse, void>({
            query: () => ({
                url: '/users/me/cancel-deletion',
                method: 'POST',
            }),
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: ['User'],
        }),

        /**
         * Profile-page "Test my stream" check. Returns a snapshot of Twitch
         * live status + VOD presence (and YouTube linked status) so players
         * can verify their setup outside an active match. `lazy` query — the
         * profile only runs it on demand when the user clicks the button.
         */
        getStreamCheck: builder.query<StreamCheckResult, void>({
            query: () => '/users/me/stream-check',
            transformResponse: transformResponse<StreamCheckResult>,
        }),

        getAllUsers: builder.query<
            GetAllUsersResponse,
            { page?: number; limit?: number; role?: string; skillTier?: string; search?: string; status?: string; registeredInSeasonId?: string }
        >({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.page) searchParams.append('page', params.page.toString());
                if (params?.limit) searchParams.append('limit', params.limit.toString());
                if (params?.role) searchParams.append('role', params.role);
                if (params?.skillTier) searchParams.append('skillTier', params.skillTier);
                if (params?.search) searchParams.append('search', params.search);
                if (params?.status) searchParams.append('status', params.status);
                if (params?.registeredInSeasonId) searchParams.append('registeredInSeasonId', params.registeredInSeasonId);
                const q = searchParams.toString();
                return `/users${q ? `?${q}` : ''}`;
            },
            providesTags: ['User'],
        }),

        setUserSkillTier: builder.mutation<GetMeResponse, { userId: string; skillTier?: string; rankPoints?: number; gameVersion?: string }>({
            query: ({ userId, skillTier, rankPoints, gameVersion }) => ({
                url: `/users/${userId}/skill-tier`,
                method: 'PUT',
                body: gameVersion ? { skillTier, rankPoints, gameVersion } : { skillTier, rankPoints },
            }),
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: ['User'],
        }),

        setBulkUserSkillTier: builder.mutation<{ updatedCount: number }, { userIds: string[]; skillTier: string }>({
            query: (body) => ({
                url: '/users/bulk/skill-tier',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<{ updatedCount: number }>,
            invalidatesTags: ['User'],
        }),

        disableUsers: builder.mutation<{ updatedCount: number }, { userIds: string[] }>({
            query: (body) => ({
                url: '/users/disable',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<{ updatedCount: number }>,
            invalidatesTags: ['User'],
        }),

        enableUsers: builder.mutation<{ updatedCount: number }, { userIds: string[] }>({
            query: (body) => ({
                url: '/users/enable',
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<{ updatedCount: number }>,
            invalidatesTags: ['User'],
        }),

        deleteUsers: builder.mutation<{ deletedCount: number }, { userIds: string[] }>({
            query: (body) => ({
                url: '/users',
                method: 'DELETE',
                body,
            }),
            transformResponse: transformResponse<{ deletedCount: number }>,
            invalidatesTags: ['User'],
        }),

        inviteAdmin: builder.mutation<{ message: string }, InviteAdminRequest>({
            query: (body) => ({
                url: '/users/invite',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{ message: string }>,
            invalidatesTags: ['User'],
        }),

        updateUser: builder.mutation<GetMeResponse, { userId: string; data: UpdateUserRequest }>({
            query: ({ userId, data }) => ({
                url: `/users/${userId}`,
                method: 'PUT',
                body: data,
            }),
            transformResponse: transformResponse<GetMeResponse>,
            invalidatesTags: ['User'],
        }),

        completeSetup: builder.mutation<{ accessToken: string; user: any }, CompleteSetupRequest>({
            query: (body) => ({
                url: '/auth/complete-setup',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{ accessToken: string; user: any }>,
            // No tags to invalidate as this is essentially a login/signup
        }),
    }),
});

export const {
    useGetMeQuery,
    useGetPublicUserProfileQuery,
    useGetAvatarPresetsQuery,
    useUploadAvatarMutation,
    useUpdateProfileMutation,
    useLinkPlatformMutation,
    useUnlinkPlatformMutation,
    useUnlinkOAuthMutation,
    useSetPasswordMutation,
    useRequestDeletionMutation,
    useCancelDeletionMutation,
    useLazyGetStreamCheckQuery,
    useGetAllUsersQuery,
    useSetUserSkillTierMutation,
    useSetBulkUserSkillTierMutation,
    useDisableUsersMutation,
    useEnableUsersMutation,
    useDeleteUsersMutation,
    useInviteAdminMutation,
    useUpdateUserMutation,
    useCompleteSetupMutation,
} = usersApiSlice;
