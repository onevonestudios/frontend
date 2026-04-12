import { apiSlice, transformResponse } from '../../api/apiSlice';
import type {
    Division,
    GameVersion,
    GetLeaguesParams,
    League,
    LeagueStatus,
    MyLeagueWithUpcoming,
    PaginatedLeaguesResponse,
    Platform,
    SkillTier,
} from '@/types';

/** Spectator live context: single tier label for display (highest when multiple). */
export type SpectatorLeagueSummaryDto = {
    id: string;
    name: string;
    primarySkillTier: SkillTier | null;
};

export interface SeasonScoresLeagueSummary {
    id: string;
    name: string;
    tiers: SkillTier[];
    gameVersion: GameVersion;
    platform?: Platform | null;
    tierType?: string | null;
    status: LeagueStatus;
    division: Division;
    season?: {
        id: string;
        name: string;
        startDate: string;
        endDate: string;
    } | null;
    seasonTier?: {
        season?: {
            id: string;
            name: string;
        } | null;
    } | null;
}

export interface SeasonScoresMatch {
    id: string;
    scheduledDate: string;
    status: 'SCHEDULED' | 'ROOM_ACTIVE' | 'IN_PROGRESS' | 'PENDING_PROOF' | 'COMPLETED';
    player1Id: string;
    player2Id: string;
    player1: {
        id: string;
        email?: string;
        profile?: { displayName?: string | null; avatarUrl?: string | null } | null;
    };
    player2: {
        id: string;
        email?: string;
        profile?: { displayName?: string | null; avatarUrl?: string | null } | null;
    };
    result: {
        id: string;
        status: 'PENDING' | 'CONFIRMED' | 'DISPUTED' | 'ADMIN_OVERRIDE' | 'FORFEIT';
        player1Score: number;
        player2Score: number;
        submittedBy?: string | null;
        confirmedBy?: string | null;
        confirmedAt?: string | null;
        screenshotUrl?: string | null;
        ocrDetectedScore?: string | null;
    } | null;
    liveScores: {
        player1Score: number;
        player2Score: number;
    } | null;
    /** Public spectator embed when at least one player activated streaming and gate probe is fresh */
    liveStream?: {
        type: "twitch" | "youtube";
        twitchChannel: string | null;
        youtubeVideoId: string | null;
        youtubeChannelId?: string | null;
    } | null;
    /** YouTube live: open on YouTube when we only have channel id (no video id from API yet). */
    publicSpectatorUrl?: string | null;
    /** Post-match: same watch page opens replay when stream was used and match ended. */
    replayWatchAvailable?: boolean;
    /** True while VOD/stream analysis is running or match completed without a result row yet (before CONFIRMED / AUTO). */
    pipelineProcessing?: boolean;
    /** Provisional P1/P2 while pipeline runs: from VOD summary when available, else room-entered live scores. */
    pipelineScorePreview?: {
        player1Score: number;
        player2Score: number;
        source: 'vod' | 'room';
    } | null;
}

export interface SeasonScoresGroup {
    league: SeasonScoresLeagueSummary;
    matches: SeasonScoresMatch[];
    counts: {
        scheduled: number;
        live: number;
        completed: number;
    };
}

export interface SpectatorLiveContextDto {
    matchId: string;
    status: string;
    spectatorMode: 'live' | 'replay';
    interactionsOpen: boolean;
    liveStream: {
        type: 'twitch' | 'youtube';
        twitchChannel: string | null;
        youtubeVideoId: string | null;
        youtubeChannelId?: string | null;
        twitchVideoId?: string | null;
    };
    liveScores: { player1Score: number; player2Score: number } | null;
    player1: { id: string; displayName: string; avatarUrl: string | null };
    player2: { id: string; displayName: string; avatarUrl: string | null };
    player1Side?: 'HOME' | 'AWAY' | null;
    player2Side?: 'HOME' | 'AWAY' | null;
    player1KitColor?: string | null;
    player2KitColor?: string | null;
    league: SpectatorLeagueSummaryDto;
}

export interface SpectatorChatMessageDto {
    id: string;
    kind: 'TEXT' | 'EMOJI';
    text: string | null;
    emoji: string | null;
    displayLabel: string | null;
    spectatorId: string;
    createdAt: string;
}

export interface SpectatorChatListDto {
    messages: SpectatorChatMessageDto[];
    hasMore: boolean;
}

/** Unwrap nested `{ data: { messages } }` and normalize keys. */
function unwrapSpectatorChatListPayload(data: unknown, depth = 0): SpectatorChatListDto {
    if (depth > 4 || data == null) {
        return { messages: [], hasMore: false };
    }
    if (Array.isArray(data)) {
        return { messages: data as SpectatorChatMessageDto[], hasMore: false };
    }
    if (typeof data !== 'object') {
        return { messages: [], hasMore: false };
    }
    const d = data as Record<string, unknown>;
    const raw = d.messages ?? d.Messages;
    if (Array.isArray(raw)) {
        return {
            messages: raw as SpectatorChatMessageDto[],
            hasMore: Boolean(d.hasMore ?? d.HasMore),
        };
    }
    const inner = d.data;
    if (inner != null && typeof inner === 'object') {
        return unwrapSpectatorChatListPayload(inner, depth + 1);
    }
    return { messages: [], hasMore: false };
}

function transformSpectatorChatListResponse(response: {
    status: boolean;
    message: string;
    data: unknown;
}): SpectatorChatListDto {
    if (!response.status || response.data == null) {
        throw new Error(response.message || 'API request failed');
    }
    return unwrapSpectatorChatListPayload(response.data);
}

export interface SpectatorPollDto {
    votesPlayer1: number;
    votesPlayer2: number;
    totalVotes: number;
    percentPlayer1: number;
    percentPlayer2: number;
    myChoice: 'PLAYER1' | 'PLAYER2' | null;
}

export interface ActiveSeasonScoresResponse {
    season: {
        id: string;
        name: string;
        year: number;
        quarter: number;
        startDate: string;
        endDate: string;
    };
    selectedDate: string;
    availableDates: string[];
    groups: SeasonScoresGroup[];
}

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
                if (params?.seasonId) searchParams.append('seasonId', params.seasonId);
                if (params?.allSeasons === true) searchParams.append('allSeasons', 'true');
                if (params?.page) searchParams.append('page', params.page.toString());
                if (params?.limit) searchParams.append('limit', params.limit.toString());
                
                const queryString = searchParams.toString();
                return `/leagues${queryString ? `?${queryString}` : ''}`;
            },
            transformResponse: transformResponse<PaginatedLeaguesResponse>,
            // Merge results for infinite scroll / load more
            serializeQueryArgs: ({ queryArgs }) => {
                const { page, replaceCache, ...rest } = queryArgs || {};
                return { ...rest, replaceCache: !!replaceCache };
            },
            merge: (currentCache, newItems, { arg }) => {
                if (arg?.replaceCache) {
                    return newItems;
                }
                if (!arg?.page || arg.page === 1) {
                    return newItems;
                }
                const mergedById = new Map<string, League>();
                for (const league of currentCache.data) {
                    mergedById.set(league.id, league);
                }
                for (const league of newItems.data) {
                    mergedById.set(league.id, league);
                }
                return {
                    ...newItems,
                    data: Array.from(mergedById.values()),
                };
            },
            forceRefetch: ({ currentArg, previousArg }) => {
                // Force refetch when page changes
                return currentArg?.page !== previousArg?.page;
            },
            providesTags: ['Leagues'],
        }),

        /**
         * Get my leagues with upcoming matches (auth required)
         */
        getMyLeagues: builder.query<MyLeagueWithUpcoming[], void>({
            query: () => '/leagues/me',
            transformResponse: transformResponse<MyLeagueWithUpcoming[]>,
            providesTags: ['Leagues'],
        }),

        /**
         * Get a single league by ID
         */
        getLeagueById: builder.query<League, string>({
            query: (id) => `/leagues/${id}`,
            transformResponse: transformResponse<League>,
            providesTags: (_result, _error, id) => [{ type: 'Leagues' as const, id }],
        }),

        getActiveSeasonScores: builder.query<ActiveSeasonScoresResponse, { date?: string } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.date) {
                    searchParams.append('date', params.date);
                }
                const queryString = searchParams.toString();
                return `/leagues/scores/season${queryString ? `?${queryString}` : ''}`;
            },
            transformResponse: transformResponse<ActiveSeasonScoresResponse>,
            providesTags: ['Leagues', 'Matches'],
        }),

        /**
         * Register the current user for a league. When league has entry fee, may return clientSecret for Stripe.
         */
        registerForLeague: builder.mutation<
            { registration?: unknown; clientSecret?: string; amountCents?: number } | unknown,
            { leagueId: string; payWithWallet?: boolean; promotionalCardInstanceId?: string }
        >({
            query: ({ leagueId, payWithWallet, promotionalCardInstanceId }) => ({
                url: `/leagues/${leagueId}/register`,
                method: 'POST',
                body: {
                    ...(payWithWallet != null ? { payWithWallet } : {}),
                    ...(promotionalCardInstanceId ? { promotionalCardInstanceId } : {}),
                },
            }),
            invalidatesTags: ['Leagues', 'Wallet', 'PromotionalCards', 'AdminActionQueue'],
        }),

        /**
         * Approve a league registration (Admin only)
         */
        approveRegistration: builder.mutation<void, string>({
            query: (registrationId) => ({
                url: `/leagues/registrations/${registrationId}/approve`,
                method: 'PUT',
            }),
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * Reject a league registration (Admin only)
         */
        rejectRegistration: builder.mutation<void, string>({
            query: (registrationId) => ({
                url: `/leagues/registrations/${registrationId}/reject`,
                method: 'PUT',
            }),
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * Leave league (withdraw own registration). Allowed only while league registration is open.
         */
        withdrawRegistration: builder.mutation<void, string>({
            query: (registrationId) => ({
                url: `/leagues/registrations/${registrationId}/withdraw`,
                method: 'PUT',
            }),
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * Confirm payment for a registration from Stripe (Admin only). Use when Stripe shows succeeded but DB was not updated.
         */
        confirmRegistrationPayment: builder.mutation<{ updated: boolean }, string>({
            query: (registrationId) => ({
                url: `/leagues/registrations/${registrationId}/confirm-payment`,
                method: 'POST',
            }),
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * List registrations due refund – paginated. WITHDRAWN or APPROVED in CANCELLED league, paid (>$0) and not refunded (Admin only).
         */
        getRegistrationsDueRefund: builder.query<
            RegistrationsDueRefundPaged,
            { page?: number; limit?: number; search?: string; tier?: string; divisionId?: string } | void
        >({
            query: (arg) => {
                const params: Record<string, string | number> = {
                    page: arg?.page ?? 1,
                    limit: arg?.limit ?? 20,
                };
                if (arg?.search) params.search = arg.search;
                if (arg?.tier) params.tier = arg.tier;
                if (arg?.divisionId) params.divisionId = arg.divisionId;
                return { url: '/leagues/registrations-due-refund', params };
            },
            transformResponse: transformResponse<RegistrationsDueRefundPaged>,
            providesTags: ['Leagues'],
        }),

        /**
         * Issue refund for a withdrawn registration that had successful payment (Admin only).
         */
        refundWithdrawnRegistration: builder.mutation<{ refundedCents: number }, string>({
            query: (registrationId) => ({
                url: `/leagues/registrations/${registrationId}/refund`,
                method: 'POST',
            }),
            transformResponse: transformResponse<{ refundedCents: number }>,
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * Approve all pending registrations for a league (Admin only)
         */
        approveAllRegistrations: builder.mutation<{ approvedCount: number }, string>({
            query: (leagueId) => ({
                url: `/leagues/${leagueId}/registrations/approve-all`,
                method: 'POST',
            }),
            invalidatesTags: ['Leagues', 'AdminActionQueue'],
        }),

        /**
         * Update league (Admin only) – status, season dates, registration dates
         */
        updateLeague: builder.mutation<League, { leagueId: string; body: UpdateLeagueBody }>({
            query: ({ leagueId, body }) => ({
                url: `/leagues/${leagueId}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<League>,
            invalidatesTags: ['Leagues'],
        }),

        /**
         * Bulk update league status (Admin only). Single request for many leagues to avoid rate limits.
         */
        updateLeaguesStatusBulk: builder.mutation<BulkUpdateStatusResult, { leagueIds: string[]; status: string }>({
            query: ({ leagueIds, status }) => ({
                url: '/leagues/bulk-status',
                method: 'PATCH',
                body: { leagueIds, status },
            }),
            transformResponse: transformResponse<BulkUpdateStatusResult>,
            invalidatesTags: ['Leagues'],
        }),

        /**
         * Bulk update league details – season/registration dates and/or status (Admin only).
         */
        updateLeaguesBulk: builder.mutation<
            BulkUpdateStatusResult,
            {
                leagueIds: string[];
                seasonStartDate?: string;
                seasonEndDate?: string;
                registrationStartDate?: string | null;
                registrationEndDate?: string | null;
                status?: string;
            }
        >({
            query: (body) => ({
                url: '/leagues/bulk',
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<BulkUpdateStatusResult>,
            invalidatesTags: ['Leagues'],
        }),

        /**
         * Generate round-robin fixtures for a league (Admin only). Only when status is REGISTRATION_CLOSED.
         */
        generateFixtures: builder.mutation<GenerateFixturesResponse, string>({
            query: (leagueId) => ({
                url: `/leagues/${leagueId}/generate-fixtures`,
                method: 'POST',
            }),
            transformResponse: transformResponse<GenerateFixturesResponse>,
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        /**
         * Regenerate fixtures when league is not in progress and all fixtures are SCHEDULED/CANCELLED/POSTPONED (Admin only).
         */
        regenerateFixtures: builder.mutation<GenerateFixturesResponse, string>({
            query: (leagueId) => ({
                url: `/leagues/${leagueId}/regenerate-fixtures`,
                method: 'POST',
            }),
            transformResponse: transformResponse<GenerateFixturesResponse>,
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        /**
         * Bulk regenerate fixtures for multiple leagues (Admin only).
         */
        bulkRegenerateFixtures: builder.mutation<
            {
                successCount: number;
                failCount: number;
                results: Array<{
                    leagueId: string;
                    success: boolean;
                    matchCount?: number;
                    playerCount?: number;
                    error?: string;
                }>;
            },
            { leagueIds: string[] }
        >({
            query: (body) => ({
                url: '/leagues/bulk-regenerate-fixtures',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{
                successCount: number;
                failCount: number;
                results: Array<{
                    leagueId: string;
                    success: boolean;
                    matchCount?: number;
                    playerCount?: number;
                    error?: string;
                }>;
            }>,
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        getSpectatorLiveContext: builder.query<SpectatorLiveContextDto, string>({
            query: (matchId) => `/leagues/scores/live/${matchId}`,
            transformResponse: transformResponse<SpectatorLiveContextDto>,
        }),

        prepareSpectatorSession: builder.mutation<
            { spectatorId: string },
            { matchId: string; existingSpectatorId?: string | null }
        >({
            query: ({ matchId, existingSpectatorId }) => ({
                url: `/leagues/scores/live/${matchId}/spectator`,
                method: 'POST',
                headers: existingSpectatorId
                    ? { 'X-Spectator-Id': existingSpectatorId }
                    : {},
            }),
            transformResponse: transformResponse<{ spectatorId: string }>,
        }),

        getSpectatorChat: builder.query<
            SpectatorChatListDto,
            { matchId: string; limit?: number; before?: string }
        >({
            query: ({ matchId, limit, before }) => {
                const sp = new URLSearchParams();
                if (limit != null) sp.set('limit', String(limit));
                if (before) sp.set('before', before);
                const q = sp.toString();
                return `/leagues/scores/live/${matchId}/chat${q ? `?${q}` : ''}`;
            },
            transformResponse: transformSpectatorChatListResponse,
            /** Avoid stale empty cache (e.g. from pre-replay API); watch page must show DB history. */
            refetchOnMountOrArgChange: true,
        }),

        getSpectatorPoll: builder.query<
            SpectatorPollDto,
            { matchId: string; spectatorId: string | null }
        >({
            query: ({ matchId, spectatorId }) => ({
                url: `/leagues/scores/live/${matchId}/poll`,
                headers: spectatorId ? { 'X-Spectator-Id': spectatorId } : {},
            }),
            transformResponse: transformResponse<SpectatorPollDto>,
        }),

        postSpectatorChat: builder.mutation<
            SpectatorChatMessageDto,
            {
                matchId: string;
                spectatorId: string;
                body: { kind: 'TEXT' | 'EMOJI'; text?: string; emoji?: string };
            }
        >({
            query: ({ matchId, spectatorId, body }) => ({
                url: `/leagues/scores/live/${matchId}/chat`,
                method: 'POST',
                body,
                headers: { 'X-Spectator-Id': spectatorId },
            }),
            transformResponse: transformResponse<SpectatorChatMessageDto>,
        }),

        postSpectatorPollVote: builder.mutation<
            SpectatorPollDto,
            { matchId: string; spectatorId: string; choice: 'PLAYER1' | 'PLAYER2' }
        >({
            query: ({ matchId, spectatorId, choice }) => ({
                url: `/leagues/scores/live/${matchId}/poll/vote`,
                method: 'POST',
                body: { choice },
                headers: { 'X-Spectator-Id': spectatorId },
            }),
            transformResponse: transformResponse<SpectatorPollDto>,
        }),
    }),
});

export interface GenerateFixturesResponse {
    matchCount: number;
    playerCount: number;
}

export interface UpdateLeagueBody {
    status?: string;
    seasonStartDate?: string;
    seasonEndDate?: string;
    registrationStartDate?: string | null;
    registrationEndDate?: string | null;
}

export interface BulkUpdateStatusResult {
    updatedCount: number;
    leagueIds: string[];
}

export interface RegistrationDueRefundItem {
    id: string;
    userId: string;
    status: string;
    league: { id: string; name: string; status: string; tiers: string[] };
    payment: { id: string; amountCents: number; status: string };
    user: { id: string; email: string | null; profile: { displayName: string | null } | null };
}

export interface RegistrationsDueRefundPaged {
    items: RegistrationDueRefundItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const {
    useGetLeaguesQuery,
    useGetLeagueByIdQuery,
    useGetMyLeaguesQuery,
    useGetActiveSeasonScoresQuery,
    useGetSpectatorLiveContextQuery,
    usePrepareSpectatorSessionMutation,
    useGetSpectatorChatQuery,
    useGetSpectatorPollQuery,
    usePostSpectatorChatMutation,
    usePostSpectatorPollVoteMutation,
    useGetRegistrationsDueRefundQuery,
    useRegisterForLeagueMutation,
    useApproveRegistrationMutation,
    useApproveAllRegistrationsMutation,
    useRejectRegistrationMutation,
    useWithdrawRegistrationMutation,
    useConfirmRegistrationPaymentMutation,
    useRefundWithdrawnRegistrationMutation,
    useUpdateLeagueMutation,
    useUpdateLeaguesStatusBulkMutation,
    useUpdateLeaguesBulkMutation,
    useGenerateFixturesMutation,
    useRegenerateFixturesMutation,
    useBulkRegenerateFixturesMutation,
} = leaguesApiSlice;
