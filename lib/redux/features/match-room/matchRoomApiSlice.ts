import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface MatchRoomDto {
  id: string;
  matchId: string;
  roomCode: string;
  status: "WAITING" | "ACTIVE" | "EXPIRED" | "COMPLETED";
  expiresAt: string;
  playerAJoinedAt: string | null;
  playerBJoinedAt: string | null;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
  proofDeadline: string | null;
  match: {
    id: string;
    leagueId?: string;
    player1Id: string;
    player2Id: string;
    status: string;
    player1?: { id: string; profile?: { displayName: string | null } | null };
    player2?: { id: string; profile?: { displayName: string | null } | null };
  };
  proofs: MatchProofDto[];
  review?: {
    decision: string;
    additionalProofDeadline: string | null;
    notes: string | null;
  } | null;
  streams?: MatchStreamSummaryDto[];
}

export interface MatchStreamSummaryDto {
  id: string;
  playerId: string;
  streamUrl: string;
  platform: string;
  validationStatus: "PENDING" | "VALID" | "INVALID";
  validationError: string | null;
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

export interface ProofSubmitResponse {
  proofId: string;
  fileUrl: string;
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
      { endedAt: string; proofDeadline: string },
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
      }>,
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

    getRoomByMatchId: builder.query<MatchRoomDto | null, string>({
      query: (matchId) => `/match-rooms/match/${matchId}`,
      transformResponse: transformResponse<MatchRoomDto | null>,
      providesTags: ["Matches"],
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
      invalidatesTags: ["Matches"],
    }),

    getProofsForRoom: builder.query<MatchProofDto[], string>({
      query: (matchRoomId) => `/match-proofs/${matchRoomId}`,
      transformResponse: transformResponse<MatchProofDto[]>,
      providesTags: ["Matches"],
    }),
  }),
});

export const {
  useJoinRoomMutation,
  useLeaveRoomMutation,
  useStartMatchMutation,
  useEndMatchMutation,
  useSubmitRoomStreamMutation,
  useGetRoomByCodeQuery,
  useGetRoomByMatchIdQuery,
  useSubmitProofMutation,
  useGetProofsForRoomQuery,
} = matchRoomApiSlice;
