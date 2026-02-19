import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface SubmitResultArg {
    matchId: string;
    player1Score: number;
    player2Score: number;
    screenshot?: File;
}

export const matchesApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        submitResult: builder.mutation<unknown, SubmitResultArg>({
            query: (arg) => {
                const formData = new FormData();
                formData.append('matchId', arg.matchId);
                formData.append('player1Score', String(arg.player1Score));
                formData.append('player2Score', String(arg.player2Score));
                if (arg.screenshot) {
                    formData.append('screenshot', arg.screenshot);
                }
                return {
                    url: '/matches/submit-result',
                    method: 'POST',
                    body: formData,
                };
            },
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        confirmResult: builder.mutation<unknown, string>({
            query: (resultId) => ({
                url: `/matches/results/${resultId}/confirm`,
                method: 'PUT',
            }),
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        fileDispute: builder.mutation<unknown, { matchResultId: string; reason: string; evidence?: File }>({
            query: ({ matchResultId, reason, evidence }) => {
                const formData = new FormData();
                formData.append('matchResultId', matchResultId);
                formData.append('reason', reason);
                if (evidence) {
                    formData.append('evidence', evidence);
                }
                return {
                    url: '/matches/disputes',
                    method: 'POST',
                    body: formData,
                };
            },
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),

        getDisputes: builder.query<DisputeDto[], { status?: string } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.status) searchParams.append('status', params.status);
                const q = searchParams.toString();
                return `/matches/disputes${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<DisputeDto[]>,
            providesTags: ['Matches'],
        }),

        resolveDispute: builder.mutation<unknown, { disputeId: string; status: 'RESOLVED' | 'DISMISSED'; resolutionNotes?: string }>({
            query: ({ disputeId, status, resolutionNotes }) => ({
                url: `/matches/disputes/${disputeId}/resolve`,
                method: 'PATCH',
                body: { status, resolutionNotes },
            }),
            invalidatesTags: ['Leagues', 'Matches', 'Stats'],
        }),
    }),
});

export interface DisputeDto {
    id: string;
    matchResultId: string;
    filedBy: string;
    reason: string;
    evidenceUrl: string | null;
    status: string;
    resolutionNotes: string | null;
    resolvedAt: string | null;
    createdAt: string;
    matchResult: {
        match: {
            id: string;
            league: { id: string; name: string };
            player1: { id: string; profile: { displayName: string | null } | null };
            player2: { id: string; profile: { displayName: string | null } | null };
        };
        player1Score: number;
        player2Score: number;
    };
    filer: { id: string; profile: { displayName: string | null } | null };
    resolver?: { id: string; profile: { displayName: string | null } | null };
}

export const {
    useSubmitResultMutation,
    useConfirmResultMutation,
    useFileDisputeMutation,
    useGetDisputesQuery,
    useResolveDisputeMutation,
} = matchesApiSlice;
