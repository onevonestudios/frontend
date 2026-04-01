import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface AntiCheatMetrics {
  overview: {
    totalMatchRooms: number;
    totalProofsSubmitted: number;
    totalRiskAssessments: number;
    totalReviews: number;
  };
  riskDistribution: {
    autoApproved: number;
    softFlagged: number;
    hardFlagged: number;
    blocked: number;
  };
  reviewOutcomes: {
    pending: number;
    approved: number;
    rejected: number;
    escalated: number;
    infoRequested: number;
  };
  rates: {
    autoApproveRate: number;
    falsePositiveRate: number;
    fraudDetectionRate: number;
    averageRiskScore: number;
  };
  proofTypeAdoption: {
    screenshot: number;
    video: number;
    stream: number;
  };
}

/** Active risk threshold config for admin editor (matches backend getActiveConfigForAdmin). */
export interface RiskThresholdAdminConfig {
  id: string | null;
  version: number;
  isActive: boolean;
  autoApproveMax: number;
  softFlagMax: number;
  hardFlagMax: number;
  factorWeights: Record<string, number>;
  autoConfirmDelayMs: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpdateRiskThresholdRequest {
  autoApproveMax: number;
  softFlagMax: number;
  hardFlagMax: number;
  autoConfirmDelayMs: number;
  factorWeights: Record<string, number>;
}

export interface FraudPatterns {
  collusion: {
    player1Id: string;
    player2Id: string;
    player1Name: string;
    player2Name: string;
    matchCount: number;
    timeframeHours: number;
    alternatingWins: boolean;
    suspicionScore: number;
  }[];
  winTrading: {
    player1Id: string;
    player2Id: string;
    player1Name: string;
    player2Name: string;
    player1Wins: number;
    player2Wins: number;
    totalMatches: number;
    alternatingPattern: boolean;
  }[];
}

export const antiCheatApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAntiCheatMetrics: builder.query<AntiCheatMetrics, { days?: number }>({
      query: (params) => {
        const q = params.days ? `?days=${params.days}` : "";
        return `/admin/anti-cheat/metrics${q}`;
      },
      transformResponse: transformResponse<AntiCheatMetrics>,
      providesTags: ["Matches"],
    }),

    getFraudPatterns: builder.query<FraudPatterns, void>({
      query: () => "/admin/anti-cheat/fraud-patterns",
      transformResponse: transformResponse<FraudPatterns>,
      providesTags: ["Matches"],
    }),

    getRiskThresholdActive: builder.query<RiskThresholdAdminConfig, void>({
      query: () => "/admin/anti-cheat/threshold/active",
      transformResponse: transformResponse<RiskThresholdAdminConfig>,
      providesTags: ["Matches"],
    }),

    updateRiskThreshold: builder.mutation<
      RiskThresholdAdminConfig,
      UpdateRiskThresholdRequest
    >({
      query: (body) => ({
        url: "/admin/anti-cheat/threshold",
        method: "PUT",
        body,
      }),
      transformResponse: transformResponse<RiskThresholdAdminConfig>,
      invalidatesTags: ["Matches"],
    }),
  }),
});

export const {
  useGetAntiCheatMetricsQuery,
  useGetFraudPatternsQuery,
  useGetRiskThresholdActiveQuery,
  useUpdateRiskThresholdMutation,
} = antiCheatApiSlice;
