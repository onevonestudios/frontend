import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface WalletBalance {
    balanceCoins: number;
    pegKobo?: number;
}

export interface WalletTransaction {
    id: string;
    userId: string;
    amountCoins: number;
    type: string;
    referenceType: string | null;
    referenceId: string | null;
    balanceCoinsAfter: number | null;
    createdAt: string;
    metadata?: { description?: string; leagueName?: string } | null;
}

export interface AdminAdjustWalletResult {
    balanceCoins: number;
}

export interface WalletTransactionsResult {
    items: WalletTransaction[];
    total: number;
}

export interface AdminWalletTransaction extends WalletTransaction {
    user?: {
        id: string;
        email: string | null;
        profile?: { displayName: string | null } | null;
    };
}

export interface AdminSupportDonation {
    id: string;
    userId: string;
    amountCents: number;
    currency: string;
    stripePaymentIntentId: string;
    createdAt: string;
    user: {
        id: string;
        email: string | null;
        profile: { displayName: string | null } | null;
    };
}

export interface AdminSupportDonationsResult {
    items: AdminSupportDonation[];
    total: number;
    totalAmountCents: number;
}

export interface AdminWalletTransactionsResult {
    items: AdminWalletTransaction[];
    total: number;
}

export interface AddFundsResult {
    clientSecret: string;
    paymentIntentId: string;
    amountNaira?: number;
    amountKobo?: number;
    amountCents?: number;
}

export type WithdrawalStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';

export interface WithdrawalRequest {
    id: string;
    userId: string;
    amountCoins: number;
    payoutKobo?: number;
    method: string;
    payoutEmail: string;
    status: WithdrawalStatus;
    transactionId: string | null;
    rejectionReason: string | null;
    processedAt: string | null;
    processedBy: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface WithdrawFundsResult {
    id: string;
    message: string;
}

export interface AdminWithdrawalRequest extends WithdrawalRequest {
    user: {
        id: string;
        email: string | null;
        profile: { displayName: string | null } | null;
    };
}

export interface AdminWithdrawalsResult {
    items: AdminWithdrawalRequest[];
    total: number;
}

export interface AnalyticsOverview {
    totalRevenueCents: number;
    registrationRevenueCents?: number;
    promotionalCardRevenueCents?: number;
    totalRefundedCents: number;
    netRevenueCents: number;
    revenueThisSeasonCents: number;
    promotionalCardRevenueThisSeasonCents?: number;
    refundThisSeasonCents?: number;
    /** Total approved registrations for the current active season */
    totalRegistrationCount: number;
    totalPromotionalCardOrderCount?: number;
    revenueBySource?: Record<string, number>;
}

export interface PaymentWithRegistration {
    id: string;
    amountCents: number;
    currency: string;
    status: string;
    paidAt: string | null;
    createdAt: string;
    paymentMethod?: 'WALLET' | 'CARD';
    tier?: string | null;
    tierType?: string | null;
    leagueRegistration: {
        user: { id: string; profile: { displayName: string | null } | null };
        league: {
            id: string;
            name: string;
            division: { name: string };
            season: { name: string; year: number; quarter: number } | null;
        };
    };
}

export interface AnalyticsPaymentsResult {
    items: PaymentWithRegistration[];
    total: number;
    totalRevenueCents: number;
    succeededCount: number;
}

export interface AnalyticsBreakdownResult {
    byTier: Record<string, { revenueCents: number; count: number }>;
    byTierType: Record<string, { revenueCents: number; count: number }>;
    bySource?: Record<string, { revenueCents: number; count: number }>;
}

export interface ReportingOverviewData {
    totalUsers: number;
    totalLeagues: number;
    leaguesByStatus: Record<string, number>;
    totalRevenueCents: number;
    registrationRevenueCents?: number;
    promotionalCardRevenueCents?: number;
    totalRefundedCents: number;
    netRevenueCents: number;
    paidRegistrationCount: number;
    paidPromotionalCardOrderCount?: number;
    revenueBySource?: Record<string, number>;
    openDisputesCount: number;
    resolvedDisputesCount: number;
    seasonsCount: number;
}

export const walletApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getWallet: builder.query<WalletBalance, void>({
            query: () => '/wallet',
            transformResponse: transformResponse<WalletBalance>,
            providesTags: ['Wallet'],
        }),

        getWalletTransactions: builder.query<
            WalletTransactionsResult,
            { limit?: number; offset?: number }
        >({
            query: ({ limit = 50, offset = 0 }) =>
                `/wallet/transactions?limit=${limit}&offset=${offset}`,
            transformResponse: transformResponse<WalletTransactionsResult>,
            providesTags: ['Wallet'],
        }),

        addFunds: builder.mutation<AddFundsResult, { amountNaira: number; idempotencyKey?: string }>({
            query: ({ amountNaira, idempotencyKey }) => ({
                url: '/wallet/add-funds',
                method: 'POST',
                body: { amountNaira },
                headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
            }),
            transformResponse: transformResponse<AddFundsResult>,
        }),

        supportPlatform: builder.mutation<AddFundsResult, { amountCents: number }>({
            query: (body) => ({
                url: '/payment/support',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<AddFundsResult>,
        }),

        sendWithdrawalOtp: builder.mutation<unknown, { amountCoins: number; method: string; email: string }>({
            query: (body) => ({
                url: '/wallet/withdraw/send-otp',
                method: 'POST',
                body,
            }),
            transformResponse: (x: unknown) => x,
        }),

        confirmWithdrawal: builder.mutation<WithdrawFundsResult, { otp: string }>({
            query: (body) => ({
                url: '/wallet/withdraw/confirm',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<WithdrawFundsResult>,
            invalidatesTags: ['Wallet', 'WithdrawalRequests'],
        }),

        withdrawFunds: builder.mutation<WithdrawFundsResult, { amountCents: number; method: string; email: string }>({
            query: (body) => ({
                url: '/wallet/withdraw',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<WithdrawFundsResult>,
            invalidatesTags: ['Wallet', 'WithdrawalRequests'],
        }),

        getWithdrawalRequests: builder.query<WithdrawalRequest[], void>({
            query: () => '/wallet/withdrawal-requests',
            transformResponse: transformResponse<WithdrawalRequest[]>,
            providesTags: ['WithdrawalRequests'],
        }),

        getAdminWithdrawalRequests: builder.query<
            AdminWithdrawalsResult,
            { status?: string; userId?: string; limit?: number; offset?: number }
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.status) search.set('status', params.status);
                if (params?.userId) search.set('userId', params.userId);
                if (params?.limit != null) search.set('limit', String(params.limit));
                if (params?.offset != null) search.set('offset', String(params.offset));
                const qs = search.toString();
                return `/admin/wallet/withdrawals${qs ? `?${qs}` : ''}`;
            },
            transformResponse: transformResponse<AdminWithdrawalsResult>,
            providesTags: ['AdminWithdrawals'],
        }),

        updateWithdrawalStatus: builder.mutation<
            { success: boolean },
            { id: string; status: 'PROCESSING' | 'COMPLETED' | 'REJECTED'; rejectionReason?: string }
        >({
            query: ({ id, status, rejectionReason }) => ({
                url: `/admin/wallet/withdrawals/${id}`,
                method: 'PATCH',
                body: status === 'REJECTED' ? { status, rejectionReason: rejectionReason?.trim() || null } : { status },
            }),
            transformResponse: transformResponse<{ success: boolean }>,
            invalidatesTags: ['AdminWithdrawals', 'WithdrawalRequests', 'AdminActionQueue'],
        }),

        getAnalyticsOverview: builder.query<AnalyticsOverview, { seasonId?: string } | void>({
            query: (params) => {
                const search = new URLSearchParams();
                if (params && typeof params === 'object' && params.seasonId) {
                    search.set('seasonId', params.seasonId);
                }
                const qs = search.toString();
                return `/admin/analytics/overview${qs ? `?${qs}` : ''}`;
            },
            transformResponse: transformResponse<AnalyticsOverview>,
            providesTags: ['Wallet'],
        }),

        getAnalyticsPayments: builder.query<
            AnalyticsPaymentsResult,
            { seasonId?: string; dateFrom?: string; dateTo?: string; leagueId?: string; tier?: string; type?: string; paymentMethod?: string; limit?: number; offset?: number }
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.seasonId) search.set('seasonId', params.seasonId);
                if (params?.dateFrom) search.set('dateFrom', params.dateFrom);
                if (params?.dateTo) search.set('dateTo', params.dateTo);
                if (params?.leagueId) search.set('leagueId', params.leagueId);
                if (params?.tier) search.set('tier', params.tier);
                if (params?.type) search.set('type', params.type);
                if (params?.paymentMethod) search.set('paymentMethod', params.paymentMethod);
                const limit = params?.limit ?? 20;
                const offset = params?.offset ?? 0;
                search.set('limit', String(limit));
                search.set('offset', String(offset));
                return `/admin/analytics/payments?${search.toString()}`;
            },
            transformResponse: transformResponse<AnalyticsPaymentsResult>,
            providesTags: ['Wallet'],
        }),

        getAnalyticsBreakdown: builder.query<
            AnalyticsBreakdownResult,
            { seasonId?: string; dateFrom?: string; dateTo?: string; leagueId?: string }
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.seasonId) search.set('seasonId', params.seasonId);
                if (params?.dateFrom) search.set('dateFrom', params.dateFrom);
                if (params?.dateTo) search.set('dateTo', params.dateTo);
                if (params?.leagueId) search.set('leagueId', params.leagueId);
                return `/admin/analytics/breakdown?${search.toString()}`;
            },
            transformResponse: transformResponse<AnalyticsBreakdownResult>,
            providesTags: ['Wallet'],
        }),

        getReportingOverview: builder.query<ReportingOverviewData, { seasonId?: string } | void>({
            query: (params) => {
                const search = new URLSearchParams();
                if (params && typeof params === 'object' && params.seasonId) {
                    search.set('seasonId', params.seasonId);
                }
                const qs = search.toString();
                return `/admin/reporting/overview${qs ? `?${qs}` : ''}`;
            },
            transformResponse: transformResponse<ReportingOverviewData>,
            providesTags: ['Wallet'],
        }),

        getAdminWalletTransactions: builder.query<
            AdminWalletTransactionsResult,
            { userId?: string; type?: string; dateFrom?: string; dateTo?: string; limit?: number; offset?: number }
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.userId) search.set('userId', params.userId);
                if (params?.type) search.set('type', params.type);
                if (params?.dateFrom) search.set('dateFrom', params.dateFrom);
                if (params?.dateTo) search.set('dateTo', params.dateTo);
                if (params?.limit != null) search.set('limit', String(params.limit));
                if (params?.offset != null) search.set('offset', String(params.offset));
                const qs = search.toString();
                return `/admin/wallet/transactions${qs ? `?${qs}` : ''}`;
            },
            transformResponse: transformResponse<AdminWalletTransactionsResult>,
            providesTags: ['Wallet'],
        }),

        getAdminSupportDonations: builder.query<
            AdminSupportDonationsResult,
            { userId?: string; dateFrom?: string; dateTo?: string; limit?: number; offset?: number }
        >({
            query: (params) => {
                const search = new URLSearchParams();
                if (params?.userId) search.set('userId', params.userId);
                if (params?.dateFrom) search.set('dateFrom', params.dateFrom);
                if (params?.dateTo) search.set('dateTo', params.dateTo);
                if (params?.limit != null) search.set('limit', String(params.limit));
                if (params?.offset != null) search.set('offset', String(params.offset));
                const qs = search.toString();
                return `/admin/wallet/donations${qs ? `?${qs}` : ''}`;
            },
            transformResponse: transformResponse<AdminSupportDonationsResult>,
            providesTags: ['Wallet'],
        }),

        adminAdjustWallet: builder.mutation<
            AdminAdjustWalletResult,
            { userId: string; amountCoins: number; description: string }
        >({
            query: (body) => ({
                url: '/admin/wallet/adjust',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<AdminAdjustWalletResult>,
            invalidatesTags: ['Wallet'],
        }),
    }),
});

export const {
    useGetWalletQuery,
    useGetWalletTransactionsQuery,
    useGetWithdrawalRequestsQuery,
    useGetAdminWalletTransactionsQuery,
    useGetAdminWithdrawalRequestsQuery,
    useGetAdminSupportDonationsQuery,
    useAddFundsMutation,
    useSendWithdrawalOtpMutation,
    useConfirmWithdrawalMutation,
    useWithdrawFundsMutation,
    useUpdateWithdrawalStatusMutation,
    useSupportPlatformMutation,
    useGetAnalyticsOverviewQuery,
    useGetAnalyticsPaymentsQuery,
    useGetAnalyticsBreakdownQuery,
    useGetReportingOverviewQuery,
    useAdminAdjustWalletMutation,
} = walletApiSlice;
