import { apiSlice, transformResponse } from '../../api/apiSlice';

export type TriviaPack = 'OPEN' | 'FC';

export interface TriviaSeason {
    id: string;
    name: string;
    pack: TriviaPack;
    dailyEntryCoins: number;
    grandPrizeCoins: number;
    prizeFirstCoins?: number;
    prizeSecondCoins?: number;
    prizeThirdCoins?: number;
    prizes?: [number, number, number];
    qualifierDays: number;
    startDate: string;
    endDate: string;
    status: 'DRAFT' | 'OPEN' | 'COMPLETED';
}

export interface TriviaBilling {
    feeCoins: number;
    feeNaira: number;
    balanceCoins: number;
    dayCounts: boolean;
    qualifiedToday: boolean;
    seasonPoints?: number;
    qualifiedDays?: number;
}

export interface TriviaPhoneStart {
    token: string;
    phone: string;
    play: TriviaToday;
}

export interface TriviaQuestionView {
    index: number;
    stem: string;
    options: string[];
}

export interface TriviaAttemptView {
    id: string;
    currentIndex: number;
    total: number;
    score: number;
    wrongCount: number;
    completed: boolean;
    lastLockedAt: string | null;
}

export interface TriviaToday {
    season: TriviaSeason;
    billing: TriviaBilling;
    unlocked: boolean;
    attempt: TriviaAttemptView | null;
    question: TriviaQuestionView | null;
    lastResult?: { correct: boolean | null; explanation: string | null } | null;
    message?: string;
}

export interface TriviaLeaderboardRow {
    rank: number;
    userId: string;
    displayName: string;
    points: number;
    wrongCount: number;
    qualifiedDays: number;
}

export interface TriviaQuestionAdmin {
    id: string;
    pack: TriviaPack;
    stem: string;
    options: string[];
    correctIndex: number;
    explanation: string | null;
    difficulty: number;
    active: boolean;
}

export interface TriviaAbuseFlag {
    id: string;
    userId: string;
    vasSeasonId: string;
    kind: 'PERFECT_SEASON' | 'SHARED_MSISDN';
    details: Record<string, unknown> | null;
    resolved: boolean;
    createdAt: string;
    user?: { id: string; phone: string | null; email: string | null; firstName: string | null };
    season?: { id: string; name: string; pack: TriviaPack };
}

export const triviaApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getTriviaSeasons: builder.query<TriviaSeason[], void>({
            query: () => '/trivia/seasons',
            transformResponse: transformResponse<TriviaSeason[]>,
            providesTags: ['Trivia'],
        }),
        getTriviaToday: builder.query<TriviaToday, TriviaPack>({
            query: (pack) => `/trivia/today?pack=${pack}`,
            transformResponse: transformResponse<TriviaToday>,
            providesTags: ['Trivia'],
        }),
        getTriviaLeaderboard: builder.query<TriviaLeaderboardRow[], string>({
            query: (seasonId) => `/trivia/leaderboard?seasonId=${seasonId}`,
            transformResponse: transformResponse<TriviaLeaderboardRow[]>,
            providesTags: ['Trivia'],
        }),
        unlockTriviaToday: builder.mutation<TriviaToday, TriviaPack>({
            query: (pack) => ({ url: '/trivia/unlock', method: 'POST', body: { pack } }),
            transformResponse: transformResponse<TriviaToday>,
            invalidatesTags: ['Trivia', 'Wallet'],
        }),
        lockTriviaAnswer: builder.mutation<
            TriviaToday,
            { pack?: TriviaPack; displayIndex: number; knockoutMatchId?: string }
        >({
            query: (body) => ({ url: '/trivia/attempts', method: 'POST', body }),
            transformResponse: transformResponse<TriviaToday>,
            invalidatesTags: ['Trivia'],
        }),
        getTriviaKnockout: builder.query<{
            match: { id: string; round: string; windowStart: string; windowEnd: string; status: string } | null;
            unlocked: boolean;
            question: TriviaQuestionView | null;
            attempt: TriviaAttemptView | null;
            message?: string;
        }, void>({
            query: () => '/trivia/knockout',
            transformResponse: transformResponse<{
                match: { id: string; round: string; windowStart: string; windowEnd: string; status: string } | null;
                unlocked: boolean;
                question: TriviaQuestionView | null;
                attempt: TriviaAttemptView | null;
                message?: string;
            }>,
            providesTags: ['Trivia'],
        }),
        getTriviaBracket: builder.query<unknown, string>({
            query: (seasonId) => `/trivia/knockout/bracket?seasonId=${seasonId}`,
            transformResponse: transformResponse<unknown>,
            providesTags: ['Trivia'],
        }),
        getTriviaAdminQuestions: builder.query<TriviaQuestionAdmin[], TriviaPack | undefined>({
            query: (pack) => `/trivia/admin/questions${pack ? `?pack=${pack}` : ''}`,
            transformResponse: transformResponse<TriviaQuestionAdmin[]>,
            providesTags: ['Trivia'],
        }),
        createTriviaQuestion: builder.mutation<TriviaQuestionAdmin, Partial<TriviaQuestionAdmin> & { pack: TriviaPack; stem: string; options: string[]; correctIndex: number }>({
            query: (body) => ({ url: '/trivia/admin/questions', method: 'POST', body }),
            transformResponse: transformResponse<TriviaQuestionAdmin>,
            invalidatesTags: ['Trivia'],
        }),
        scheduleTriviaRound: builder.mutation<unknown, { vasSeasonId: string; day: string; questionIds: string[] }>({
            query: (body) => ({ url: '/trivia/admin/schedule', method: 'POST', body }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['Trivia'],
        }),
        completeTriviaSeason: builder.mutation<unknown, string>({
            query: (id) => ({ url: `/trivia/admin/seasons/${id}/complete`, method: 'POST' }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['Trivia'],
        }),
        seedTriviaKnockout: builder.mutation<unknown, { id: string; fieldSize?: number }>({
            query: ({ id, fieldSize }) => ({
                url: `/trivia/admin/seasons/${id}/knockout`,
                method: 'POST',
                body: { fieldSize: fieldSize ?? 16 },
            }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['Trivia'],
        }),
        getTriviaAbuse: builder.query<TriviaAbuseFlag[], void>({
            query: () => '/trivia/admin/abuse?resolved=false',
            transformResponse: transformResponse<TriviaAbuseFlag[]>,
            providesTags: ['Trivia'],
        }),
        resolveTriviaAbuse: builder.mutation<unknown, string>({
            query: (id) => ({ url: `/trivia/admin/abuse/${id}/resolve`, method: 'POST' }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['Trivia'],
        }),
        createVasTriviaSeason: builder.mutation<TriviaSeason, {
            name: string;
            pack: TriviaPack;
            dailyEntryCoins: number;
            grandPrizeCoins: number;
            prizeFirstCoins?: number;
            prizeSecondCoins?: number;
            prizeThirdCoins?: number;
            qualifierDays?: number;
            startDate: string;
            endDate: string;
        }>({
            query: (body) => ({ url: '/vas/seasons', method: 'POST', body }),
            transformResponse: transformResponse<TriviaSeason>,
            invalidatesTags: ['Trivia'],
        }),
        startTriviaByPhone: builder.mutation<TriviaPhoneStart, { phone: string }>({
            query: (body) => ({ url: '/trivia/play', method: 'POST', body }),
            transformResponse: transformResponse<TriviaPhoneStart>,
        }),
        getTriviaPhoneToday: builder.query<TriviaToday, string>({
            query: (token) => ({
                url: '/trivia/play/today',
                headers: { 'X-Trivia-Play': token },
            }),
            transformResponse: transformResponse<TriviaToday>,
        }),
        answerTriviaByPhone: builder.mutation<TriviaToday, { token: string; displayIndex: number }>({
            query: ({ token, displayIndex }) => ({
                url: '/trivia/play/answer',
                method: 'POST',
                body: { displayIndex },
                headers: { 'X-Trivia-Play': token },
            }),
            transformResponse: transformResponse<TriviaToday>,
        }),
        unlockTriviaByPhone: builder.mutation<TriviaToday, string>({
            query: (token) => ({
                url: '/trivia/play/unlock',
                method: 'POST',
                headers: { 'X-Trivia-Play': token },
            }),
            transformResponse: transformResponse<TriviaToday>,
        }),
        stopVasTrivia: builder.mutation<unknown, { vasSeasonId: string }>({
            query: (body) => ({ url: '/vas/subscribe/stop', method: 'POST', body }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['Trivia'],
        }),
    }),
});

export const {
    useGetTriviaSeasonsQuery,
    useGetTriviaTodayQuery,
    useGetTriviaLeaderboardQuery,
    useUnlockTriviaTodayMutation,
    useLockTriviaAnswerMutation,
    useGetTriviaKnockoutQuery,
    useGetTriviaBracketQuery,
    useGetTriviaAdminQuestionsQuery,
    useCreateTriviaQuestionMutation,
    useScheduleTriviaRoundMutation,
    useCompleteTriviaSeasonMutation,
    useSeedTriviaKnockoutMutation,
    useGetTriviaAbuseQuery,
    useResolveTriviaAbuseMutation,
    useCreateVasTriviaSeasonMutation,
    useStopVasTriviaMutation,
    useStartTriviaByPhoneMutation,
    useGetTriviaPhoneTodayQuery,
    useAnswerTriviaByPhoneMutation,
    useUnlockTriviaByPhoneMutation,
} = triviaApiSlice;
