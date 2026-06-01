import { apiSlice, transformResponse, transformResponseAllowNull } from "../../api/apiSlice";

export type TrustLevel = "NONE" | "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH";

export type RoomStreamPhase =
  | "WAITING_FOR_ACTIVATION"
  | "WAITING_FOR_STREAM"
  | "STREAM_DETECTED"
  | "READY_TO_START"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface StreamGateSnapshotDto {
  verificationCode: string;
  bothActivated: boolean;
  /** At least one player activated Twitch/YouTube — required to start. */
  atLeastOneActivated: boolean;
  atLeastOneLive: boolean;
  streamStable: boolean;
  liveCount: number;
  streamSetupExpired: boolean;
  streamSetupDeadlineAt: string | null;
  trustLevel: TrustLevel;
  confidence: number;
  roomStreamPhase: RoomStreamPhase;
  player1: {
    activated: boolean;
    platform: string | null;
    subject: string | null;
    isLive: boolean;
  };
  player2: {
    activated: boolean;
    platform: string | null;
    subject: string | null;
    isLive: boolean;
  };
  featuredEmbed: {
    type: "twitch" | "youtube" | null;
    twitchChannel: string | null;
    youtubeVideoId: string | null;
    youtubeChannelId: string | null;
  };
  streamTitleTokenValid?: boolean;
  streamTitleContainsRoomOrVerificationToken?: boolean;
}

export interface MatchRoomDto {
  id: string;
  matchId: string;
  roomCode: string;
  verificationCode?: string;
  status: "WAITING" | "ACTIVE" | "EXPIRED" | "COMPLETED";
  expiresAt: string;
  forfeitType?: "NONE" | "OPPONENT_NO_SHOW" | "MUTUAL_NO_SHOW" | "MUTUAL_KICKOFF_DEADLINE";
  forfeitWinnerId?: string | null;
  forfeitResolvedAt?: string | null;
  playerAJoinedAt: string | null;
  playerBJoinedAt: string | null;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
  /** Live scoreboard during the match (persisted on score updates). */
  livePlayer1Score?: number;
  livePlayer2Score?: number;
  proofDeadline: string | null;
  streamSetupDeadlineAt?: string | null;
  player1StreamPlatform?: string | null;
  player1StreamSubject?: string | null;
  player1StreamActivatedAt?: string | null;
  player2StreamPlatform?: string | null;
  player2StreamSubject?: string | null;
  player2StreamActivatedAt?: string | null;
  player1LiveTwitchStreamId?: string | null;
  player2LiveTwitchStreamId?: string | null;
  player1LiveYoutubeVideoId?: string | null;
  player2LiveYoutubeVideoId?: string | null;
  player1ReplayUrl?: string | null;
  player2ReplayUrl?: string | null;
  match: {
    id: string;
    leagueId?: string;
    player1Id: string;
    player2Id: string;
    status: string;
    scheduledDate?: string;
    player1?: { id: string; profile?: { displayName: string | null } | null };
    player2?: { id: string; profile?: { displayName: string | null } | null };
    result?: {
      id: string;
      status: string;
      player1Score: number;
      player2Score: number;
    } | null;
  };
  proofs: MatchProofDto[];
  review?: {
    decision: string;
    additionalProofDeadline: string | null;
    notes: string | null;
  } | null;
  streams?: MatchStreamSummaryDto[];
  teamDetectionConfirmSuggestion?: {
    detectedClubKey: string;
    confidence: number;
  } | null;
  /** Present when backend `MATCH_ROOM_FEEDBACK_ENABLED` is on. */
  matchRoomFeedback?: { eligible: boolean; submitted: boolean } | null;
  /** EA scoreboard: home = left, away = right (per player). */
  player1Side?: "HOME" | "AWAY" | null;
  player2Side?: "HOME" | "AWAY" | null;
  player1KitColor?: string | null;
  player2KitColor?: string | null;
  /** Score confirmation (mutual agreement). */
  player1ConfirmedP1Score?: number | null;
  player1ConfirmedP2Score?: number | null;
  player1ScoreConfirmedAt?: string | null;
  player2ConfirmedP1Score?: number | null;
  player2ConfirmedP2Score?: number | null;
  player2ScoreConfirmedAt?: string | null;
  scoreAgreementStatus?: "PENDING" | "AGREED" | "DISPUTED";
  scoreConfirmationDeadline?: string | null;
}

export interface MatchStreamSummaryDto {
  id: string;
  playerId: string;
  streamUrl: string;
  platform: string;
  validationStatus: "PENDING" | "VALID" | "INVALID";
  validationError: string | null;
  streamVerified?: boolean;
  contentAnalysisStatus?: string;
  createdAt: string;
}

export interface SubmitStreamResponse {
  streamId: string;
  isValid: boolean;
  error?: string;
}

export interface MatchProofDto {
  id: string;
  playerId: string;
  proofType: "SCREENSHOT" | "VIDEO" | "STREAM";
  fileUrl: string | null;
  validationStatus: "PENDING" | "VALID" | "INVALID";
  validationErrors: string[];
  submittedAt: string;
  player?: {
    id: string;
    profile?: { displayName: string | null } | null;
  };
}

export interface JoinRoomResponse {
  alreadyJoined: boolean;
  room: MatchRoomDto;
  bothReady?: boolean;
}

export type ChatSenderRole = "USER" | "ADMIN" | "SUPER_ADMIN";

/** A private match-room chat message (players + admins). Matches backend MatchRoomChatMessagePayload. */
export interface MatchRoomChatMessageDto {
  id: string;
  matchId: string;
  /** Null for messages sent before a match room existed. */
  matchRoomId: string | null;
  /** Message body. Null for image-only messages. */
  text: string | null;
  /** Public URL of the attached image (S3/R2). Null for text-only messages. */
  imageUrl: string | null;
  senderId: string;
  senderName: string;
  senderRole: ChatSenderRole;
  isAdmin: boolean;
  createdAt: string;
  /** ISO timestamp when a non-sender player first opened the chat. Null = still unread. */
  readAt: string | null;
  /** Convenience flag (= `readAt !== null`) for read-receipt UI. */
  isRead: boolean;
}

export interface MatchRoomChatListResponse {
  messages: MatchRoomChatMessageDto[];
  hasMore: boolean;
  /** Messages from non-viewers in this match still unread by the requesting viewer. */
  unreadCount: number;
}

/** Backend response shape for `GET /matches/me/chat-unread-counts`. */
export interface MatchChatUnreadCountsResponse {
  /** Map of `matchId -> unread count`. Entries with zero unread are omitted. */
  counts: Record<string, number>;
}

export type DisconnectResolutionStatus =
  | "PENDING_REPLAY"
  | "PENDING_VOD_ANALYSIS"
  | "RESOLVED_BY_VOD"
  | "RESOLVED_BY_PROOF"
  | "RESOLVED_MANUAL_REVIEW";

export type DisconnectNextAction =
  | "REPLAY_AGREED"
  | "REQUEST_MANUAL_REVIEW"
  | "WAIT_FOR_VOD_ANALYSIS"
  | "SUBMIT_PROOF_SCREENSHOT"
  | "REQUEST_RESCHEDULE";

export interface DisconnectReportResultDto {
  resolution: DisconnectResolutionStatus;
  minutesElapsed: number;
  thresholdMinutes: number;
  policyMessage: string;
  nextActions: DisconnectNextAction[];
}

export interface ProofSubmitResponse {
  proofId: string;
  fileUrl: string;
  /** True when VOD/archive URL was not resolved yet; proof references the linked stream until then. */
  replayPending?: boolean;
  validationStatus: string;
  validationErrors: string[];
}

export const matchRoomApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    joinRoom: builder.mutation<JoinRoomResponse, { roomCode: string }>({
      query: (body) => ({
        url: "/match-rooms/join",
        method: "POST",
        body,
      }),
      transformResponse: transformResponse<JoinRoomResponse>,
      invalidatesTags: ["Matches"],
    }),

    leaveRoom: builder.mutation<{ left: boolean }, string>({
      query: (roomCode) => ({
        url: `/match-rooms/${roomCode}/leave`,
        method: "POST",
      }),
      transformResponse: transformResponse<{ left: boolean }>,
      invalidatesTags: ["Matches"],
    }),

    startMatch: builder.mutation<{ startedAt: string }, string>({
      query: (roomCode) => ({
        url: `/match-rooms/${roomCode}/start`,
        method: "POST",
      }),
      transformResponse: transformResponse<{ startedAt: string }>,
      invalidatesTags: ["Matches"],
    }),

    endMatch: builder.mutation<
      { endedAt: string; proofDeadline: string; scoreConfirmationDeadline: string },
      { roomCode: string; player1Score: number; player2Score: number }
    >({
      query: (body) => ({
        url: "/match-rooms/end",
        method: "POST",
        body,
      }),
      transformResponse: transformResponse<{
        endedAt: string;
        proofDeadline: string;
        scoreConfirmationDeadline: string;
      }>,
      invalidatesTags: ["Matches", "Leagues"],
    }),

    confirmScore: builder.mutation<
      { status: string; player1Score?: number; player2Score?: number; message?: string },
      { roomCode: string; player1Score: number; player2Score: number }
    >({
      query: ({ roomCode, ...body }) => ({
        url: `/match-rooms/${roomCode}/confirm-score`,
        method: "POST",
        body,
      }),
      transformResponse: transformResponse<{
        status: string;
        player1Score?: number;
        player2Score?: number;
        message?: string;
      }>,
      invalidatesTags: ["Matches"],
    }),

    refreshStreamReplays: builder.mutation<MatchRoomDto, string>({
      query: (roomCode) => ({
        url: `/match-rooms/${roomCode}/refresh-replays`,
        method: "POST",
      }),
      transformResponse: transformResponse<MatchRoomDto>,
      invalidatesTags: ["Matches"],
    }),

    issueOverlayToken: builder.mutation<
      { token: string; expiresInSec: number },
      string
    >({
      query: (roomCode) => ({
        url: `/match-rooms/${roomCode}/overlay-token`,
        method: "POST",
      }),
      transformResponse: transformResponse<{ token: string; expiresInSec: number }>,
    }),

    confirmTeamForRoom: builder.mutation<
      { confirmed: boolean },
      { roomCode: string; clubKey: string }
    >({
      query: ({ roomCode, clubKey }) => ({
        url: `/match-rooms/${roomCode}/confirm-team`,
        method: "POST",
        body: { clubKey },
      }),
      transformResponse: transformResponse<{ confirmed: boolean }>,
      invalidatesTags: ["Matches"],
    }),

    setStreamPresentation: builder.mutation<
      { updated: boolean },
      { roomCode: string; side?: "HOME" | "AWAY"; kitColor?: string }
    >({
      query: ({ roomCode, side, kitColor }) => ({
        url: `/match-rooms/${roomCode}/stream-presentation`,
        method: "PATCH",
        body: {
          ...(side !== undefined ? { side } : {}),
          ...(kitColor !== undefined ? { kitColor } : {}),
        },
      }),
      transformResponse: transformResponse<{ updated: boolean }>,
      invalidatesTags: ["Matches"],
    }),

    submitRoomStream: builder.mutation<
      SubmitStreamResponse,
      { roomCode: string; streamUrl: string }
    >({
      query: ({ roomCode, streamUrl }) => ({
        url: `/match-rooms/${roomCode}/stream`,
        method: "POST",
        body: { streamUrl },
      }),
      transformResponse: transformResponse<SubmitStreamResponse>,
      invalidatesTags: ["Matches"],
    }),

    getRoomByCode: builder.query<MatchRoomDto, string>({
      query: (roomCode) => `/match-rooms/${roomCode}`,
      transformResponse: transformResponse<MatchRoomDto>,
      providesTags: ["Matches"],
    }),

    getStreamGate: builder.query<StreamGateSnapshotDto, string>({
      query: (roomCode) => `/match-rooms/${roomCode}/stream-gate`,
      transformResponse: transformResponse<StreamGateSnapshotDto>,
      providesTags: ["Matches"],
    }),

    activateStream: builder.mutation<
      { activated: boolean; platform: string; subject: string },
      { roomCode: string; platform: "TWITCH" | "YOUTUBE" }
    >({
      query: ({ roomCode, platform }) => ({
        url: `/match-rooms/${roomCode}/stream-activation`,
        method: "POST",
        body: { platform },
      }),
      transformResponse: transformResponse<{
        activated: boolean;
        platform: string;
        subject: string;
      }>,
      invalidatesTags: ["Matches"],
    }),

    getRoomByMatchId: builder.query<MatchRoomDto | null, string>({
      query: (matchId) => `/match-rooms/match/${matchId}`,
      transformResponse: transformResponseAllowNull<MatchRoomDto>,
      providesTags: ["Matches"],
    }),

    ensureRoomForMatch: builder.mutation<MatchRoomDto | null, string>({
      query: (matchId) => ({
        url: `/match-rooms/ensure/${matchId}`,
        method: "POST",
      }),
      transformResponse: transformResponseAllowNull<MatchRoomDto>,
      invalidatesTags: ["Matches"],
    }),

    submitProof: builder.mutation<
      ProofSubmitResponse,
      { matchRoomId: string; proofType: string; file: File }
    >({
      query: ({ matchRoomId, proofType, file }) => {
        const formData = new FormData();
        formData.append("proofType", proofType);
        formData.append("file", file);
        return {
          url: `/match-proofs/${matchRoomId}/submit`,
          method: "POST",
          body: formData,
        };
      },
      transformResponse: transformResponse<ProofSubmitResponse>,
      invalidatesTags: ["Matches", "Leagues"],
    }),

    submitReplayAsProof: builder.mutation<ProofSubmitResponse, string>({
      query: (matchRoomId) => ({
        url: `/match-proofs/${matchRoomId}/submit-replay-proof`,
        method: "POST",
      }),
      transformResponse: transformResponse<ProofSubmitResponse>,
      invalidatesTags: ["Matches", "Leagues"],
    }),

    getProofsForRoom: builder.query<MatchProofDto[], string>({
      query: (matchRoomId) => `/match-proofs/${matchRoomId}`,
      transformResponse: transformResponse<MatchProofDto[]>,
      providesTags: ["Matches"],
    }),

    getMatchRoomChat: builder.query<
      MatchRoomChatListResponse,
      { roomCode: string; limit?: number; before?: string }
    >({
      query: ({ roomCode, limit, before }) => {
        const params = new URLSearchParams();
        if (limit != null) params.set("limit", String(limit));
        if (before) params.set("before", before);
        const qs = params.toString();
        return `/match-rooms/${roomCode}/chat${qs ? `?${qs}` : ""}`;
      },
      transformResponse: transformResponse<MatchRoomChatListResponse>,
      providesTags: ["MatchChatUnread"],
    }),

    sendMatchRoomChat: builder.mutation<
      MatchRoomChatMessageDto,
      { roomCode: string; text: string }
    >({
      query: ({ roomCode, text }) => ({
        url: `/match-rooms/${roomCode}/chat`,
        method: "POST",
        body: { text },
      }),
      transformResponse: transformResponse<MatchRoomChatMessageDto>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    /**
     * Send an image attachment in a match-room chat. The file is uploaded
     * multipart to the backend, validated (PNG/JPG, size-capped), and
     * resized via the shared `FileUploadService` pipeline. `caption` is
     * optional and joins the message body text when present.
     */
    sendMatchRoomChatImage: builder.mutation<
      MatchRoomChatMessageDto,
      { roomCode: string; file: File; caption?: string }
    >({
      query: ({ roomCode, file, caption }) => {
        const formData = new FormData();
        formData.append("file", file);
        if (caption && caption.trim()) {
          formData.append("text", caption.trim());
        }
        return {
          url: `/match-rooms/${roomCode}/chat/image`,
          method: "POST",
          body: formData,
        };
      },
      transformResponse: transformResponse<MatchRoomChatMessageDto>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    // Match-id keyed chat (league fixtures list — works before a room exists, and
    // shares the same thread/storage as the room-code endpoints above).
    getMatchChat: builder.query<
      MatchRoomChatListResponse,
      { matchId: string; limit?: number; before?: string }
    >({
      query: ({ matchId, limit, before }) => {
        const params = new URLSearchParams();
        if (limit != null) params.set("limit", String(limit));
        if (before) params.set("before", before);
        const qs = params.toString();
        return `/matches/${matchId}/chat${qs ? `?${qs}` : ""}`;
      },
      transformResponse: transformResponse<MatchRoomChatListResponse>,
      providesTags: ["MatchChatUnread"],
    }),

    sendMatchChat: builder.mutation<
      MatchRoomChatMessageDto,
      { matchId: string; text: string }
    >({
      query: ({ matchId, text }) => ({
        url: `/matches/${matchId}/chat`,
        method: "POST",
        body: { text },
      }),
      transformResponse: transformResponse<MatchRoomChatMessageDto>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    /** Match-id keyed parallel to {@link sendMatchRoomChatImage}; same semantics. */
    sendMatchChatImage: builder.mutation<
      MatchRoomChatMessageDto,
      { matchId: string; file: File; caption?: string }
    >({
      query: ({ matchId, file, caption }) => {
        const formData = new FormData();
        formData.append("file", file);
        if (caption && caption.trim()) {
          formData.append("text", caption.trim());
        }
        return {
          url: `/matches/${matchId}/chat/image`,
          method: "POST",
          body: formData,
        };
      },
      transformResponse: transformResponse<MatchRoomChatMessageDto>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    /**
     * Mark every non-self message in a match's chat thread as read by the
     * current user. Called when the user opens the chat dialog or the in-room
     * chat panel — clears the per-fixture badge and prevents the 2-minute
     * unread-email escalation from firing.
     */
    markMatchChatRead: builder.mutation<{ unreadCount: number }, { matchId: string }>({
      query: ({ matchId }) => ({
        url: `/matches/${matchId}/chat/read`,
        method: "POST",
      }),
      transformResponse: transformResponse<{ unreadCount: number }>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    /** Room-code parallel to {@link markMatchChatRead}; same semantics. */
    markMatchRoomChatRead: builder.mutation<{ unreadCount: number }, { roomCode: string }>({
      query: ({ roomCode }) => ({
        url: `/match-rooms/${roomCode}/chat/read`,
        method: "POST",
      }),
      transformResponse: transformResponse<{ unreadCount: number }>,
      invalidatesTags: ["MatchChatUnread"],
    }),

    /**
     * Per-fixture unread chat counts for the current user, keyed by `matchId`.
     * Polled by the league page so each fixture card can render an unread
     * badge on its Chat trigger without each card making its own request.
     */
    getMyMatchChatUnreadCounts: builder.query<MatchChatUnreadCountsResponse, void>({
      query: () => `/matches/me/chat-unread-counts`,
      transformResponse: transformResponse<MatchChatUnreadCountsResponse>,
      providesTags: ["MatchChatUnread"],
    }),

    /**
     * Nudge the opponent (in-app notification + realtime push). Rate-limited
     * per (sender, room) on the backend — when `sent` is false the caller
     * should disable the button for `retryAfterSeconds` seconds.
     */
    nudgeOpponent: builder.mutation<
      {
        sent: boolean;
        retryAfterSeconds: number;
        reachedVia: "socket" | "dashboard" | "notification_only";
      },
      { roomCode: string }
    >({
      query: ({ roomCode }) => ({
        url: `/match-rooms/${roomCode}/nudge`,
        method: "POST",
      }),
      transformResponse: transformResponse<{
        sent: boolean;
        retryAfterSeconds: number;
        reachedVia: "socket" | "dashboard" | "notification_only";
      }>,
    }),

    /**
     * Report a mid-match disconnect. Backend returns the platform policy
     * decision: before 70 minutes of wall-clock elapsed players are offered
     * replay/reschedule/manual review; at/after 70 minutes the platform
     * commits to a VOD-derived score with manual review fallback.
     */
    reportDisconnect: builder.mutation<DisconnectReportResultDto, { roomCode: string; reason?: string | null }>({
      query: ({ roomCode, reason }) => ({
        url: `/match-rooms/${roomCode}/report-disconnect`,
        method: "POST",
        body: { reason: reason ?? null },
      }),
      transformResponse: transformResponse<DisconnectReportResultDto>,
      invalidatesTags: ["Matches"],
    }),

    submitMatchRoomFeedback: builder.mutation<
      { submitted: boolean; duplicate?: boolean },
      {
        matchRoomId: string;
        overallRating: number;
        wouldRecommend: number;
        whatWorked?: string;
        whatToImprove?: string;
        quickTags?: string[];
      }
    >({
      query: (body) => ({
        url: "/match-room-feedback",
        method: "POST",
        body,
      }),
      transformResponse: transformResponse<{ submitted: boolean; duplicate?: boolean }>,
      invalidatesTags: ["Matches"],
    }),
  }),
});

export const {
  useJoinRoomMutation,
  useLeaveRoomMutation,
  useStartMatchMutation,
  useEndMatchMutation,
  useConfirmScoreMutation,
  useSubmitRoomStreamMutation,
  useRefreshStreamReplaysMutation,
  useGetRoomByCodeQuery,
  useGetStreamGateQuery,
  useActivateStreamMutation,
  useIssueOverlayTokenMutation,
  useConfirmTeamForRoomMutation,
  useSetStreamPresentationMutation,
  useGetRoomByMatchIdQuery,
  useEnsureRoomForMatchMutation,
  useSubmitProofMutation,
  useSubmitReplayAsProofMutation,
  useGetProofsForRoomQuery,
  useGetMatchRoomChatQuery,
  useSendMatchRoomChatMutation,
  useSendMatchRoomChatImageMutation,
  useGetMatchChatQuery,
  useSendMatchChatMutation,
  useSendMatchChatImageMutation,
  useMarkMatchChatReadMutation,
  useMarkMatchRoomChatReadMutation,
  useGetMyMatchChatUnreadCountsQuery,
  useNudgeOpponentMutation,
  useReportDisconnectMutation,
  useSubmitMatchRoomFeedbackMutation,
} = matchRoomApiSlice;
