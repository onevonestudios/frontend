import { apiSlice, transformResponse } from '../../api/apiSlice';
import type { User, AuthResponse } from '@/types';

// Request types
interface LoginRequest {
    email: string;
    password: string;
}

interface SignupRequest {
    email: string;
    password: string;
    displayName: string;
}

interface VerifyEmailRequest {
    email: string;
    otp: string;
}

interface ResendVerificationRequest {
    email: string;
}

interface ForgotPasswordRequest {
    email: string;
}

interface ResetPasswordRequest {
    token: string;
    password: string;
}

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        verifyEmail: builder.mutation<void, VerifyEmailRequest>({
            query: (body) => ({
                url: '/auth/verify-email',
                method: 'POST',
                body,
            }),
            transformResponse: () => {
                // Void mutation - no data to return
                return undefined;
            },
        }),
        resendVerification: builder.mutation<void, ResendVerificationRequest>({
            query: (body) => ({
                url: '/auth/resend-verification',
                method: 'POST',
                body,
            }),
            transformResponse: () => {
                // Void mutation - no data to return
                return undefined;
            },
        }),
        login: builder.mutation<AuthResponse, LoginRequest>({
            query: (credentials) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
            transformResponse: transformResponse<AuthResponse>,
        }),
        signup: builder.mutation<{ user: User }, SignupRequest>({
            query: (userData) => ({
                url: '/auth/register',
                method: 'POST',
                body: userData,
            }),
            transformResponse: transformResponse<{ user: User }>,
        }),
        forgotPassword: builder.mutation<void, ForgotPasswordRequest>({
            query: (body) => ({
                url: '/auth/forgot-password',
                method: 'POST',
                body,
            }),
            transformResponse: () => {
                // Void mutation - no data to return
                return undefined;
            },
        }),
        resetPassword: builder.mutation<void, ResetPasswordRequest>({
            query: (body) => ({
                url: '/auth/reset-password',
                method: 'POST',
                body,
            }),
            transformResponse: () => {
                // Void mutation - no data to return
                return undefined;
            },
        }),
    }),
});

export const {
    useVerifyEmailMutation,
    useResendVerificationMutation,
    useLoginMutation,
    useSignupMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
} = authApiSlice;
