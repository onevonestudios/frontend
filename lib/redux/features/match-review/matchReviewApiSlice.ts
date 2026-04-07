import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface MatchStreamReviewDto {
  id: string;
  matchRoomId: string;
  playerId: string;
  platform: string;
  streamUrl: string;
  streamId: string | null;
  streamStartedAt: string | null;
  streamEndedAt: string | null;
  isLiveVerified: boolean;
  vodAvailable: boolean;
  validationStatus: string;
  validationError: string | null;
  validatedAt: string | null;
  createdAt: string;
}

export interface AdminMatchReplayLinksDto {
  player1ReplayUrl: string | null;
  player2ReplayUrl: string | null;
  broadcastReplayUrl: string | null;
}

export interface ReviewQueueItem {
  id: string;
  matchRoomId: string;
  decision: "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED" | "INFO_REQUESTED";
  reviewerId: string | null;
  notes: string | null;
  reviewedAt: string | null;
  createdAt: string;
  matchRoom: {
    id: string;
    roomCode: string;
    status: string;
    matchStartedAt: string | null;
    matchEndedAt: string | null;
    playerAJoinedAt: string | null;
    playerBJoinedAt: string | null;
    livePlayer1Score: number;
    livePlayer2Score: number;
    match: {
      id: string;
      player1Id: string;
      player2Id: string;
      status: string;
      scheduledDate: string;
      league?: {
        id: string;
        name: string;
        tierType: string | null;
        tiers: string[];
        gameVersion: string;
      } | null;
      season?: {
        id: string;
        name: string;
      } | null;
      player1: {
        id: string;
        skillTier: string;
        profile: { displayName: string | null } | null;
      };
      player2: {
        id: string;
        skillTier: string;
        profile: { displayName: string | null } | null;
      };
      result?: {
        player1Score: number;
        player2Score: number;
        status: string;
      } | null;
    };
    proofs: {
      id: string;
      playerId: string;
      proofType: string;
      fileUrl: string | null;
      validationStatus: string;
      validationErrors: string[];
      isLate: boolean;
      submittedAt: string;
    }[];
    riskAssessment: {
      totalScore: number;
      normalizedScore: number;
      factors: Record<string, unknown>[];
      action: string;
    } | null;
    streams: MatchStreamReviewDto[];
    player1StreamPlatform?: string | null;
    player1StreamSubject?: string | null;
    player2StreamPlatform?: string | null;
    player2StreamSubject?: string | null;
    player1ReplayUrl?: string | null;
    player2ReplayUrl?: string | null;
    broadcastReplayUrl?: string | null;
  };
  reviewer: {
    id: string;
    profile: { displayName: string | null } | null;
  } | null;
}

export interface ReviewQueueResponse {
  items: ReviewQueueItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const matchReviewApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReviewQueue: builder.query<
      ReviewQueueResponse,
      { page?: number; limit?: number; decision?: string; sortBy?: string }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.page) searchParams.append("page", String(params.page));
        if (params.limit) searchParams.append("limit", String(params.limit));
        if (params.decision) searchParams.append("decision", params.decision);
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        const q = searchParams.toString();
        return `/admin/match-reviews${q ? `?${q}` : ""}`;
      },
      transformResponse: transformResponse<ReviewQueueResponse>,
      providesTags: ["Matches"],
    }),

    getPendingReviewCount: builder.query<{ count: number }, void>({
      query: () => "/admin/match-reviews/pending-count",
      transformResponse: transformResponse<{ count: number }>,
      providesTags: ["Matches"],
    }),

    getReviewDetail: builder.query<ReviewQueueItem, string>({
      query: (matchRoomId) => `/admin/match-reviews/${matchRoomId}`,
      transformResponse: transformResponse<ReviewQueueItem>,
      providesTags: (_result, _error, matchRoomId) => [
        { type: "MatchReviewDetail" as const, id: matchRoomId },
        "Matches",
      ],
    }),

    refreshAdminReplayLinks: builder.mutation<AdminMatchReplayLinksDto, string>({
      query: (matchRoomId) => ({
        url: `/admin/match-reviews/${matchRoomId}/refresh-replay-links`,
        method: "POST",
      }),
      transformResponse: transformResponse<AdminMatchReplayLinksDto>,
      invalidatesTags: (_result, _error, matchRoomId) => [
        { type: "MatchReviewDetail", id: matchRoomId },
        "Matches",
      ],
    }),

    makeReviewDecision: builder.mutation<
      ReviewQueueItem,
      { matchRoomId: string; decision: string; notes?: string; player1Score?: number; player2Score?: number }
    >({
      query: ({ matchRoomId, ...body }) => ({
        url: `/admin/match-reviews/${matchRoomId}/decide`,
        method: "PATCH",
        body,
      }),
      transformResponse: transformResponse<ReviewQueueItem>,
      invalidatesTags: ["Matches", "AdminActionQueue"],
    }),
  }),
});

export const {
  useGetReviewQueueQuery,
  useGetPendingReviewCountQuery,
  useGetReviewDetailQuery,
  useRefreshAdminReplayLinksMutation,
  useMakeReviewDecisionMutation,
} = matchReviewApiSlice;
