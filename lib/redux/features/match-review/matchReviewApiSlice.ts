import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface VodAnalysisJobDto {
  id: string;
  matchRoomId: string;
  status: string;
  attempts: number;
  lastError: string | null;
  lockedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TeamDetectionResultDto {
  userId: string;
  detectedClubKey: string;
  confidence: number;
  createdAt: string;
}

/** High-signal keys from stream VOD analysis JSON (full blob in contentAnalysisSummary). */
export interface StreamContentAnalysisSummaryDto {
  verificationCodeFound?: boolean;
  vodScoreMatchesLive?: boolean;
  vodScoreMatchMode?: string;
  dualStreamAligned?: boolean;
  dualStreamDivergent?: boolean;
  dualStreamDetails?: string;
  monotonicityOk?: boolean;
  timelineSampleCount?: number;
  finalHomeScore?: number;
  finalAwayScore?: number;
  resolvedPlayer1Score?: number;
  resolvedPlayer2Score?: number;
  roomLiveP1?: number;
  roomLiveP2?: number;
  agentFinalHomeScore?: number;
  agentFinalAwayScore?: number;
  agentConfidence?: number;
  agentSource?: string;
  agentSamplesAttempted?: number;
  agentSamplesSucceeded?: number;
  [key: string]: unknown;
}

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
  streamVerified?: boolean;
  contentAnalysisStatus?: string | null;
  contentAnalysisError?: string | null;
  contentAnalysisSummary?: StreamContentAnalysisSummaryDto | null;
}

export interface ReviewProofDto {
  id: string;
  playerId: string;
  proofType: string;
  fileUrl: string | null;
  validationStatus: string;
  validationErrors: string[];
  isLate: boolean;
  submittedAt: string;
  metadata?: Record<string, unknown> | null;
  player?: {
    id: string;
    profile: { displayName: string | null } | null;
  };
}

export interface RiskFactorDto {
  type: string;
  points: number;
  details: string;
  isTrust?: boolean;
  triggeredAt?: string;
}

export interface RiskReassessResponse {
  totalScore: number;
  normalizedScore: number;
  action: string;
  factors: RiskFactorDto[];
}

export interface AdminMatchReplayLinksDto {
  player1ReplayUrl: string | null;
  player2ReplayUrl: string | null;
  broadcastReplayUrl: string | null;
  /** Step-by-step log from Twitch sync + URL resolution (admin refresh only). */
  steps?: string[];
}

export interface AdminVodReanalyzeResponse {
  enqueued: boolean;
  message: string;
}

/** Search row from GET /admin/match-rooms/search */
export interface AdminMatchSearchItem {
  matchRoomId: string;
  roomCode: string;
  verificationCode: string;
  matchId: string;
  scheduledDate: string;
  matchStatus: string;
  roomStatus: string;
  player1DisplayName: string | null;
  player2DisplayName: string | null;
  reviewDecision: string | null;
  leagueName: string | null;
}

export interface AdminMatchSearchResponse {
  items: AdminMatchSearchItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ReviewQueueItem {
  id: string | null;
  matchRoomId: string;
  decision: "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED" | "INFO_REQUESTED" | null;
  reviewerId: string | null;
  notes: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt?: string;
  autoApproveAt?: string | null;
  additionalProofDeadline?: string | null;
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
    proofs: ReviewProofDto[];
    riskAssessment: {
      totalScore: number;
      normalizedScore: number;
      factors: RiskFactorDto[] | Record<string, unknown>[];
      action: string;
      assessedAt?: string;
    } | null;
    streams: MatchStreamReviewDto[];
    vodAnalysisJobs?: VodAnalysisJobDto[];
    teamDetectionResults?: TeamDetectionResultDto[];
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

    getMatchReviewPipelineConfig: builder.query<{ vodAnalysisEnabled: boolean }, void>({
      query: () => "/admin/match-reviews/pipeline-config",
      transformResponse: transformResponse<{ vodAnalysisEnabled: boolean }>,
    }),

    getReviewDetail: builder.query<ReviewQueueItem, string>({
      query: (matchRoomId) => `/admin/match-reviews/${matchRoomId}`,
      transformResponse: transformResponse<ReviewQueueItem>,
      providesTags: (_result, _error, matchRoomId) => [
        { type: "MatchReviewDetail" as const, id: matchRoomId },
        "Matches",
      ],
    }),

    searchAdminMatchRooms: builder.query<
      AdminMatchSearchResponse,
      { q: string; page?: number; limit?: number }
    >({
      query: ({ q, page = 1, limit = 20 }) => {
        const p = new URLSearchParams({ q });
        p.set("page", String(page));
        p.set("limit", String(limit));
        return `/admin/match-rooms/search?${p.toString()}`;
      },
      transformResponse: transformResponse<AdminMatchSearchResponse>,
    }),

    /** Pipeline + review wrapper; `id` / `decision` null when no review row exists. */
    getAdminMatchRoomPipeline: builder.query<ReviewQueueItem, string>({
      query: (matchRoomId) => `/admin/match-rooms/${matchRoomId}/pipeline`,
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

    rerunAdminVodAnalysis: builder.mutation<AdminVodReanalyzeResponse, string>({
      query: (matchRoomId) => ({
        url: `/admin/match-reviews/${matchRoomId}/reanalyze-vod`,
        method: "POST",
      }),
      transformResponse: transformResponse<AdminVodReanalyzeResponse>,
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

    reassessMatchRisk: builder.mutation<RiskReassessResponse, string>({
      query: (matchRoomId) => ({
        url: `/admin/match-reviews/${matchRoomId}/reassess-risk`,
        method: "POST",
      }),
      transformResponse: transformResponse<RiskReassessResponse>,
      invalidatesTags: (_result, _error, matchRoomId) => [
        { type: "MatchReviewDetail", id: matchRoomId },
        "Matches",
      ],
    }),
  }),
});

export const {
  useGetReviewQueueQuery,
  useGetPendingReviewCountQuery,
  useGetMatchReviewPipelineConfigQuery,
  useGetReviewDetailQuery,
  useSearchAdminMatchRoomsQuery,
  useGetAdminMatchRoomPipelineQuery,
  useRefreshAdminReplayLinksMutation,
  useRerunAdminVodAnalysisMutation,
  useMakeReviewDecisionMutation,
  useReassessMatchRiskMutation,
} = matchReviewApiSlice;
