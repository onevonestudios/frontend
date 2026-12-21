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
  /** When set, job analyzes only this player's Twitch/YouTube stream row(s). */
  targetPlayerId?: string | null;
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
  /** Per-sample OCR on the VOD timeline (match-relative seconds from kickoff). */
  scoreTimelineSamples?: Array<{
    matchRelativeSec: number;
    homeScore: number;
    awayScore: number;
  }>;
  finalHomeScore?: number;
  finalAwayScore?: number;
  /** Why this HUD value was selected (timeline vs agent, agreement, fallback). */
  finalHudSelectionReason?: string;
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
  agentReliableForSelection?: boolean;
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
  /** When set, next VOD run uses this kickoff offset (seconds from VOD t=0) instead of scan/API. */
  vodKickoffOffsetOverrideSec?: number | null;
  streamVerified?: boolean;
  contentAnalysisStatus?: string | null;
  contentAnalysisError?: string | null;
  contentAnalysisAt?: string | null;
  contentAnalysisSummary?: StreamContentAnalysisSummaryDto | null;
}

export interface UpdateStreamVodKickoffResponse {
  streamId: string;
  vodKickoffOffsetOverrideSec: number | null;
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
  /** At least one player activated a stream gate or a stream row exists on the room. */
  hasStream?: boolean;
}

/** Query params for GET /admin/match-rooms/search */
export type AdminMatchRoomSearchQuery = {
  q: string;
  page?: number;
  limit?: number;
  hasStream?: boolean;
  matchEnded?: boolean;
  matchStatus?: string;
  roomStatus?: string;
  reviewDecision?: string;
};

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
    createdAt?: string;
    proofDeadline?: string | null;
    forfeitType?: string;
    forfeitResolvedAt?: string | null;
    forfeitWinnerId?: string | null;
    matchStartedAt: string | null;
    matchEndedAt: string | null;
    playerAJoinedAt: string | null;
    playerBJoinedAt: string | null;
    livePlayer1Score: number;
    livePlayer2Score: number;
    player1ConfirmedP1Score?: number | null;
    player1ConfirmedP2Score?: number | null;
    player2ConfirmedP1Score?: number | null;
    player2ConfirmedP2Score?: number | null;
    mobileStreamEvidence?: { streams?: unknown[]; gaps?: unknown[] } | null;
    mobileReview?: {
      player1Score: number | null;
      player2Score: number | null;
      confidence: number | null;
      recommendation: "REVIEW_SCORE" | "MANUAL_REVIEW";
      reasons: string[];
      coverage: "CLEAR" | "OUTSIDE_PLAY" | "UNCERTAIN";
      model: string | null;
    } | null;
    /** Room-level agreement gate — VOD worker skips when AGREED (unless admin forces re-run). */
    scoreAgreementStatus?: string;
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
        submittedBy: string | null;
        confirmedBy: string | null;
        confirmedBySystem: boolean;
        submittedAt?: string | null;
        confirmedAt: string | null;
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
    /** Kickoff broadcast setup: each player’s home/away and jersey colour. */
    player1Side?: "HOME" | "AWAY" | null;
    player2Side?: "HOME" | "AWAY" | null;
    player1KitColor?: string | null;
    player2KitColor?: string | null;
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
      AdminMatchRoomSearchQuery
    >({
      query: (args) => {
        const {
          q,
          page = 1,
          limit = 20,
          hasStream,
          matchEnded,
          matchStatus,
          roomStatus,
          reviewDecision,
        } = args;
        const p = new URLSearchParams();
        p.set("q", q);
        p.set("page", String(page));
        p.set("limit", String(limit));
        if (hasStream) p.set("hasStream", "true");
        if (matchEnded) p.set("matchEnded", "true");
        if (matchStatus) p.set("matchStatus", matchStatus);
        if (roomStatus) p.set("roomStatus", roomStatus);
        if (reviewDecision) p.set("reviewDecision", reviewDecision);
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

    rerunAdminVodAnalysis: builder.mutation<
      AdminVodReanalyzeResponse,
      { matchRoomId: string; targetPlayerId?: string | null }
    >({
      query: ({ matchRoomId, targetPlayerId }) => ({
        url: `/admin/match-reviews/${matchRoomId}/reanalyze-vod`,
        method: "POST",
        body:
          targetPlayerId != null && String(targetPlayerId).trim() !== ""
            ? { targetPlayerId: String(targetPlayerId).trim() }
            : {},
      }),
      transformResponse: transformResponse<AdminVodReanalyzeResponse>,
      invalidatesTags: (_result, _error, { matchRoomId }) => [
        { type: "MatchReviewDetail", id: matchRoomId },
        "Matches",
      ],
    }),

    updateStreamVodKickoffOffset: builder.mutation<
      UpdateStreamVodKickoffResponse,
      { matchRoomId: string; streamId: string; vodKickoffOffsetOverrideSec: number | null }
    >({
      query: ({ matchRoomId, streamId, vodKickoffOffsetOverrideSec }) => ({
        url: `/admin/match-reviews/${matchRoomId}/streams/${streamId}/vod-kickoff-offset`,
        method: "PATCH",
        body: { vodKickoffOffsetOverrideSec },
      }),
      transformResponse: transformResponse<UpdateStreamVodKickoffResponse>,
      invalidatesTags: (_result, _error, { matchRoomId }) => [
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
      invalidatesTags: (_result, _error, { matchRoomId }) => [
        "Matches",
        "AdminActionQueue",
        { type: "MatchReviewDetail" as const, id: matchRoomId },
      ],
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
  useUpdateStreamVodKickoffOffsetMutation,
  useMakeReviewDecisionMutation,
  useReassessMatchRiskMutation,
} = matchReviewApiSlice;
