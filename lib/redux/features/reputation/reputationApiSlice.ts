import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface ReputationDto {
  id: string;
  userId: string;
  reputationScore: number;
  verifiedMatchesCount: number;
  flaggedMatchesCount: number;
  fraudConfirmedCount: number;
  tier: string;
  benefits: string;
  proofReduction: boolean;
  challengeExempt: boolean;
  mandatoryReview: boolean;
  lastUpdatedAt: string;
  history?: ReputationHistoryItem[];
}

export interface ReputationHistoryItem {
  id: string;
  event: string;
  scoreDelta: number;
  scoreBefore: number;
  scoreAfter: number;
  matchId: string | null;
  createdAt: string;
}

export const reputationApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyReputation: builder.query<ReputationDto, void>({
      query: () => "/reputation/me",
      transformResponse: transformResponse<ReputationDto>,
      providesTags: ["Reputation"],
    }),

    getMyReputationHistory: builder.query<ReputationDto, { limit?: number }>({
      query: (params) => {
        const q = params.limit ? `?limit=${params.limit}` : "";
        return `/reputation/me/history${q}`;
      },
      transformResponse: transformResponse<ReputationDto>,
      providesTags: ["Reputation"],
    }),

    getUserReputation: builder.query<
      { reputationScore: number; verifiedMatchesCount: number; tier: string },
      string
    >({
      query: (userId) => `/reputation/${userId}`,
      transformResponse: transformResponse<{
        reputationScore: number;
        verifiedMatchesCount: number;
        tier: string;
      }>,
    }),
  }),
});

export const {
  useGetMyReputationQuery,
  useGetMyReputationHistoryQuery,
  useGetUserReputationQuery,
} = reputationApiSlice;
