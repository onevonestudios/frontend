import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface SubmitResultArg {
    matchId: string;
    player1Score: number;
    player2Score: number;
    screenshot?: File;
}

export type ResolveDisputeArg =
    | {
        disputeId: string;
        status: 'RESOLVED';
        player1Score: number;
        player2Score: number;
        resolutionNotes?: string;
        evidence?: File;
    }
    | {
        disputeId: string;
        status: 'DISMISSED';
        resolutionNotes?: string;
    };

export const matchesApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        submitResult: builder.mutation<unknown, SubmitResultArg>({
            query: (arg) => {
                const formData = new FormData();
                formData.append('matchId', arg.matchId);
                formData.append('player1Score', String(arg.player1Score));
                formData.append('player2Score', String(arg.player2Score));
                if (arg.screenshot) {
                    formData.append('screenshot', arg.screenshot);
                }
                return {
                    url: '/matches/submit-result',
                    method: 'POST',
                    body: formData,
                };
            },
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        confirmResult: builder.mutation<unknown, string>({
            query: (resultId) => ({
                url: `/matches/results/${resultId}/confirm`,
                method: 'PUT',
            }),
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        fileDispute: builder.mutation<unknown, { matchResultId: string; reason: string; evidence?: File }>({
            query: ({ matchResultId, reason, evidence }) => {
                const formData = new FormData();
                formData.append('matchResultId', matchResultId);
                formData.append('reason', reason);
                if (evidence) {
                    formData.append('evidence', evidence);
                }
                return {
                    url: '/matches/disputes',
                    method: 'POST',
                    body: formData,
                };
            },
            invalidatesTags: ['Leagues', 'Matches', 'Stats', 'AdminActionQueue'],
        }),

        getLiveMatches: builder.query<LiveMatchDto[], void>({
            query: () => '/matches/admin/live',
            transformResponse: transformResponse<LiveMatchDto[]>,
            providesTags: ['Matches'],
        }),

        getMyPendingMatchActions: builder.query<MyPendingMatchActionsDto, void>({
            query: () => '/matches/me/pending-actions',
            transformResponse: transformResponse<MyPendingMatchActionsDto>,
            providesTags: ['Matches'],
        }),

        getDisputes: builder.query<DisputeDto[], { status?: string } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.status) searchParams.append('status', params.status);
                const q = searchParams.toString();
                return `/matches/disputes${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<DisputeDto[]>,
            providesTags: ['Matches'],
        }),

        resolveDispute: builder.mutation<unknown, ResolveDisputeArg>({
            query: (arg) => {
                const formData = new FormData();
                formData.append('status', arg.status);

                if (arg.resolutionNotes) {
                    formData.append('resolutionNotes', arg.resolutionNotes);
                }

                if (arg.status === 'RESOLVED') {
                    formData.append('player1Score', String(arg.player1Score));
                    formData.append('player2Score', String(arg.player2Score));
                    if (arg.evidence) {
                        formData.append('evidence', arg.evidence);
                    }
                }

                return {
                    url: `/matches/disputes/${arg.disputeId}/resolve`,
                    method: 'PATCH',
                    body: formData,
                };
            },
            invalidatesTags: ['Leagues', 'Matches', 'Stats', 'AdminActionQueue'],
        }),

        createRescheduleRequest: builder.mutation<
            { data: RescheduleRequestDto },
            { matchId: string; proposedScheduledDate: string }
        >({
            query: ({ matchId, proposedScheduledDate }) => ({
                url: `/matches/${matchId}/reschedule-request`,
                method: 'POST',
                body: { proposedScheduledDate },
            }),
            invalidatesTags: ['Leagues', 'Matches'],
        }),

        respondToRescheduleRequest: builder.mutation<
            { data: { status: string; matchId: string } },
            { requestId: string; action: 'APPROVE' | 'REJECT'; rejectionReason?: string }
        >({
            query: ({ requestId, action, rejectionReason }) => ({
                url: `/matches/reschedule-requests/${requestId}/respond`,
                method: 'PATCH',
                body: { action, rejectionReason },
            }),
            invalidatesTags: ['Leagues', 'Matches'],
        }),

        getRoomForfeitDetail: builder.query<RoomForfeitDetailDto, string>({
            query: (matchId) => `/matches/admin/${matchId}/room-forfeit`,
            transformResponse: transformResponse<RoomForfeitDetailDto>,
        }),

        getAdminMatchTracking: builder.query<AdminMatchTrackingDto, string>({
            query: (matchId) => `/matches/admin/${matchId}/tracking`,
            transformResponse: transformResponse<AdminMatchTrackingDto>,
        }),

        /**
         * Self-report availability for an upcoming match. Idempotent — the
         * backend upserts on `(matchId, userId)` so the player can change
         * their mind ("Available" -> "Running late") any time before kickoff.
         */
        setMatchAvailability: builder.mutation<
            MatchAvailabilityConfirmationDto,
            { matchId: string; status: MatchAvailabilityStatus; note?: string | null }
        >({
            query: ({ matchId, status, note }) => ({
                url: `/matches/${matchId}/availability`,
                method: 'PUT',
                body: { status, note: note ?? null },
            }),
            transformResponse: transformResponse<MatchAvailabilityConfirmationDto>,
            invalidatesTags: ['Matches'],
        }),

        getMatchAvailability: builder.query<MatchAvailabilityPairDto, string>({
            query: (matchId) => `/matches/${matchId}/availability`,
            transformResponse: transformResponse<MatchAvailabilityPairDto>,
            providesTags: ['Matches'],
        }),
    }),
});

export type MatchAvailabilityStatus =
    | 'AVAILABLE'
    | 'RUNNING_LATE'
    | 'TENTATIVE'
    | 'UNAVAILABLE';

export interface MatchAvailabilityConfirmationDto {
    matchId: string;
    userId: string;
    status: MatchAvailabilityStatus;
    note: string | null;
    updatedAt: string;
}

export interface MatchAvailabilityPairDto {
    match: { id: string; scheduledDate: string };
    player1: MatchAvailabilityConfirmationDto | null;
    player2: MatchAvailabilityConfirmationDto | null;
}

export interface RescheduleRequestDto {
    id: string;
    matchId: string;
    requestedById: string;
    proposedScheduledDate: string;
    status: string;
    requestedBy?: { id: string; profile?: { displayName: string | null } | null };
}

export interface PendingSubmitItemDto {
    matchId: string;
    leagueId: string;
    leagueName: string;
    opponentName: string;
    scheduledDate: string;
}

export interface PendingConfirmItemDto {
    matchId: string;
    resultId: string;
    leagueId: string;
    leagueName: string;
    opponentName: string;
    scheduledDate: string;
    score: string;
}

export interface MyPendingMatchActionsDto {
    toSubmit: PendingSubmitItemDto[];
    pendingApproval: PendingSubmitItemDto[];
    toConfirm: PendingConfirmItemDto[];
}

export interface LiveMatchDto {
    id: string;
    leagueId: string;
    leagueName: string;
    player1Name: string;
    player2Name: string;
    scheduledDate: string;
}

export interface DisputeDto {
    id: string;
    matchResultId: string;
    filedBy: string;
    reason: string;
    evidenceUrl: string | null;
    status: string;
    resolutionNotes: string | null;
    resolvedAt: string | null;
    createdAt: string;
    matchResult: {
        id: string;
        status: string;
        submittedBy?: string | null;
        submittedAt?: string | null;
        confirmedBy?: string | null;
        confirmedAt?: string | null;
        screenshotUrl: string | null;
        match: {
            id: string;
            league: { id: string; name: string };
            player1: { id: string; profile: { displayName: string | null } | null };
            player2: { id: string; profile: { displayName: string | null } | null };
            /** Present when this fixture used a match room (stream/proof pipeline). */
            matchRoom?: { id: string } | null;
        };
        player1Score: number;
        player2Score: number;
        ocrDetectedScore?: string | null;
        ocrDetectedPlayer1?: string | null;
        ocrDetectedPlayer2?: string | null;
        ocrFailureReason?: string | null;
    };
    filer: { id: string; profile: { displayName: string | null } | null };
    resolver?: { id: string; profile: { displayName: string | null } | null };
}

export interface RoomForfeitDetailDto {
    id: string;
    roomCode: string;
    status: string;
    createdAt: string;
    expiresAt: string;
    playerAJoinedAt: string | null;
    playerBJoinedAt: string | null;
    matchStartedAt: string | null;
    forfeitType: 'NONE' | 'OPPONENT_NO_SHOW' | 'MUTUAL_NO_SHOW' | 'MUTUAL_KICKOFF_DEADLINE';
    forfeitResolvedAt: string | null;
    forfeitWinnerId: string | null;
    match: {
        id: string;
        scheduledDate: string;
        status: string;
        leagueId: string;
        seasonId: string;
        player1: { id: string; profile: { displayName: string | null } | null };
        player2: { id: string; profile: { displayName: string | null } | null };
        result: {
            player1Score: number;
            player2Score: number;
            status: string;
            confirmedAt: string | null;
        } | null;
        league: { name: string };
        season: { name: string };
    };
}

export interface AdminMatchTrackingDto {
    matchId: string;
    matchRoomId: string | null;
    fixture: {
        status: string;
        scheduledDate: string;
        leagueId: string;
        leagueName: string;
        seasonName: string;
        player1: { id: string; displayName: string };
        player2: { id: string; displayName: string };
        result: {
            id: string;
            status: string;
            player1Score: number;
            player2Score: number;
            submittedAt: string | null;
            confirmedAt: string | null;
            submittedBy: string | null;
            confirmedBy: string | null;
            screenshotUrl: string | null;
            ocrDetectedScore: string | null;
            ocrFailureReason: string | null;
        } | null;
        pendingDispute: { id: string; status: string; createdAt: string } | null;
        pendingReschedule: {
            id: string;
            proposedScheduledDate: string;
            requestedByName: string;
        } | null;
    };
    room: {
        id: string;
        roomCode: string;
        status: string;
        createdAt: string;
        expiresAt: string | null;
        proofDeadline: string | null;
        playerAJoinedAt: string | null;
        playerBJoinedAt: string | null;
        matchStartedAt: string | null;
        matchEndedAt: string | null;
        livePlayer1Score: number;
        livePlayer2Score: number;
        forfeitType: string;
        forfeitResolvedAt: string | null;
        forfeitWinnerId: string | null;
        forfeitWinnerName: string | null;
    } | null;
    review: {
        decision: string | null;
        reviewedAt: string | null;
        reviewerName: string | null;
        notes: string | null;
    } | null;
    proofs: Array<{
        id: string;
        playerId: string;
        playerName: string;
        proofType: string;
        validationStatus: string;
        isLate: boolean;
        submittedAt: string;
    }>;
    streams: Array<{
        id: string;
        playerId: string;
        platform: string;
        validationStatus: string;
        contentAnalysisStatus: string | null;
        isLiveVerified: boolean;
        vodAvailable: boolean;
    }>;
    risk: {
        action: string;
        normalizedScore: number;
        totalScore: number;
        assessedAt: string;
    } | null;
    vodJob: {
        status: string;
        lastError: string | null;
        updatedAt: string;
    } | null;
}

export const {
    useSubmitResultMutation,
    useConfirmResultMutation,
    useFileDisputeMutation,
    useGetLiveMatchesQuery,
    useGetMyPendingMatchActionsQuery,
    useGetDisputesQuery,
    useResolveDisputeMutation,
    useCreateRescheduleRequestMutation,
    useRespondToRescheduleRequestMutation,
    useLazyGetRoomForfeitDetailQuery,
    useLazyGetAdminMatchTrackingQuery,
    useSetMatchAvailabilityMutation,
    useGetMatchAvailabilityQuery,
} = matchesApiSlice;
