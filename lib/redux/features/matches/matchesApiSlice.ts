import { apiSlice } from '../../api/apiSlice';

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
    }),
});

export const {
    useSubmitResultMutation,
    useConfirmResultMutation,
} = matchesApiSlice;
