import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface FcMobileConfig {
    dayPassCoins: number;
    /** Fixed coins per place, 1st first. */
    dailyPrizeCoins: number[];
    monthlyPrizeCoins: number[];
    monthlyMinPassDays: number;
    closeGraceHours: number;
    updatedAt?: string;
}

export type FcMobilePeriodKind = 'DAY' | 'MONTH';
export type FcMobilePeriodStatus = 'OPEN' | 'CLOSED';

export interface FcMobilePayout {
    userId: string;
    place: number;
    coins: number;
}

export interface FcMobilePeriodRow {
    id: string;
    kind: FcMobilePeriodKind;
    periodStart: string;
    status: FcMobilePeriodStatus;
    prizePoolCoins: number;
    closedAt: string | null;
}

export interface FcMobilePeriodSummary {
    id: string;
    kind: FcMobilePeriodKind;
    periodStart: string;
    endsAt: string;
    closeDueAt: string;
    status: FcMobilePeriodStatus;
    prizes: number[];
    /** Planned total while OPEN; paid total once CLOSED. */
    prizePoolCoins: number;
    closedAt: string | null;
    passDaysRequired: number | null;
    qualifiedCount: number;
    pendingDisputes: number;
    /** Planned winners while OPEN; paid winners once CLOSED. */
    payouts: Array<FcMobilePayout & { displayName: string | null; email: string | null }>;
}

export interface FcMobileCloseResult {
    kind: FcMobilePeriodKind;
    periodStart: string;
    alreadyClosed: boolean;
    payouts: FcMobilePayout[];
    prizePoolCoins: number;
}

export interface FcMobileMatchRow {
    matchId: string;
    pairedAt: string;
    player1: { id: string; displayName: string | null };
    player2: { id: string; displayName: string | null };
    matchStatus: string;
    roomCode: string | null;
    roomStatus: string | null;
    awarded: {
        p1: number | null;
        p2: number | null;
        noContest: boolean;
    } | null;
}

export interface FcMobileDayPasses {
    day: string;
    count: number;
    totalCoins: number;
    passes: Array<{
        userId: string;
        displayName: string | null;
        email: string;
        coins: number;
        boughtAt: string;
    }>;
}

const periodParam = (kind: FcMobilePeriodKind) => (kind === 'MONTH' ? 'month' : 'day');

export const fcMobileAdminApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getFcMobileConfig: builder.query<FcMobileConfig, void>({
            query: () => '/fc-mobile/admin/config',
            transformResponse: transformResponse<FcMobileConfig>,
            providesTags: ['FcMobile'],
        }),
        updateFcMobileConfig: builder.mutation<FcMobileConfig, Partial<FcMobileConfig>>({
            query: (body) => ({ url: '/fc-mobile/admin/config', method: 'PATCH', body }),
            transformResponse: transformResponse<FcMobileConfig>,
            invalidatesTags: ['FcMobile'],
        }),
        getFcMobilePeriods: builder.query<FcMobilePeriodRow[], FcMobilePeriodKind>({
            query: (kind) => `/fc-mobile/admin/periods?period=${periodParam(kind)}`,
            transformResponse: transformResponse<FcMobilePeriodRow[]>,
            providesTags: ['FcMobile'],
        }),
        getFcMobilePeriod: builder.query<FcMobilePeriodSummary, string>({
            query: (id) => `/fc-mobile/admin/periods/${encodeURIComponent(id)}`,
            transformResponse: transformResponse<FcMobilePeriodSummary>,
            providesTags: ['FcMobile'],
        }),
        closeFcMobilePeriod: builder.mutation<FcMobileCloseResult, string>({
            query: (id) => ({ url: `/fc-mobile/admin/periods/${encodeURIComponent(id)}/close`, method: 'POST' }),
            transformResponse: transformResponse<FcMobileCloseResult>,
            invalidatesTags: ['FcMobile'],
        }),
        getFcMobileMatches: builder.query<FcMobileMatchRow[], { kind: FcMobilePeriodKind; date: string } | undefined>({
            query: (period) =>
                period
                    ? `/fc-mobile/admin/matches?period=${periodParam(period.kind)}&date=${encodeURIComponent(period.date)}`
                    : '/fc-mobile/admin/matches',
            transformResponse: transformResponse<FcMobileMatchRow[]>,
            providesTags: ['FcMobile'],
        }),
        getFcMobileDayPasses: builder.query<FcMobileDayPasses, string | undefined>({
            query: (day) => (day ? `/fc-mobile/admin/day-passes?day=${encodeURIComponent(day)}` : '/fc-mobile/admin/day-passes'),
            transformResponse: transformResponse<FcMobileDayPasses>,
            providesTags: ['FcMobile'],
        }),
    }),
});

export const {
    useGetFcMobileConfigQuery,
    useUpdateFcMobileConfigMutation,
    useGetFcMobilePeriodsQuery,
    useGetFcMobilePeriodQuery,
    useCloseFcMobilePeriodMutation,
    useGetFcMobileMatchesQuery,
    useGetFcMobileDayPassesQuery,
} = fcMobileAdminApiSlice;
