import { apiSlice } from '../../api/apiSlice';

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        verifyEmail: builder.mutation<void, { email: string; otp: string }>({
            query: (body) => ({
                url: '/auth/verify-email',
                method: 'POST',
                body,
            }),
        }),
        resendVerification: builder.mutation<void, { email: string }>({
            query: (body) => ({
                url: '/auth/resend-verification',
                method: 'POST',
                body,
            }),
        }),
        login: builder.mutation<{ accessToken: string; user: any }, any>({
            query: (credentials) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
        }),
        signup: builder.mutation<{ accessToken: string; user: any }, any>({
            query: (userData) => ({
                url: '/auth/signup',
                method: 'POST',
                body: userData,
            }),
        }),
    }),
});

export const {
    useVerifyEmailMutation,
    useResendVerificationMutation,
    useLoginMutation,
    useSignupMutation,
} = authApiSlice;
