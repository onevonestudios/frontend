import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { getMemoryAccessToken, setMemoryAccessToken } from '@/lib/auth/accessTokenMemory';

// Use relative path in browser so Next.js rewrites proxy to backend (avoids CORS).
// Server-side fetches use full URL when NEXT_PUBLIC_API_URL is set.
export const API_BASE_URL =
    typeof window !== 'undefined'
        ? ''
        : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');

/** @deprecated Use getAccessToken — kept for gradual migration */
export const ACCESS_TOKEN_KEY = 'accessToken';

// Backend API response wrapper
interface BackendApiResponse<T> {
    status: boolean;
    message: string;
    data: T | null;
}

// Transform function to unwrap backend ApiResponse
const transformResponse = <T,>(response: BackendApiResponse<T>): T => {
    if (response.status && response.data !== null) {
        return response.data;
    }
    throw new Error(response.message || 'API request failed');
};

/** Like transformResponse but allows `data: null` on success (e.g. match room not created yet). */
export const transformResponseAllowNull = <T,>(
    response: BackendApiResponse<T | null>
): T | null => {
    if (response.status) {
        return response.data ?? null;
    }
    throw new Error(response.message || 'API request failed');
};

/** Current JWT access token (memory only). */
export function getAccessToken(): string | null {
    return getMemoryAccessToken();
}

/** @deprecated Use getAccessToken */
export const getToken = (_key: string): string | null => getMemoryAccessToken();

/** Store access token in memory; refresh token is HttpOnly (set by server). */
export const setTokens = (accessToken: string): void => {
    setMemoryAccessToken(accessToken);
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth-token-set'));
    }
};

// Helper to clear tokens and redirect to signin – exported for session handler
// Revokes HttpOnly refresh session on the server first so silent refresh cannot re-login on /signin.
// Admins on /admin/* routes go to /admin/signin; others go to /signin
export const clearTokensAndRedirect = (): void => {
    if (typeof window === 'undefined') return;
    const pathname = window.location.pathname;
    const isAdminRoute = pathname.startsWith('/admin');
    const base = isAdminRoute ? '/admin/signin' : '/signin';
    const signInUrl = pathname && pathname !== base ? `${base}?redirect=${encodeURIComponent(pathname)}` : base;

    const accessToken = getMemoryAccessToken();

    void (async () => {
        try {
            if (accessToken) {
                await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
            } else {
                await fetch(`${API_BASE_URL}/api/v1/auth/logout-session`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: '{}',
                });
            }
        } catch {
            /* proceed with redirect */
        } finally {
            setMemoryAccessToken(null);
            window.location.href = signInUrl;
        }
    })();
};

// Base query with authentication header — refresh token uses HttpOnly cookie + credentials
const baseQuery = fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/api/v1`.replace(/\/+/g, '/') || '/api/v1',
    credentials: 'include',
    prepareHeaders: (headers) => {
        const token = getMemoryAccessToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

// Mutex to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

function isGetNotificationsRequest(args: string | FetchArgs): boolean {
    if (typeof args === 'string') {
        return args.startsWith('/notifications') && !args.includes('/unread-count') && !args.includes('/read');
    }
    const url = (args as FetchArgs).url;
    const method = (args as FetchArgs).method ?? 'GET';
    return method === 'GET' && typeof url === 'string' && url.startsWith('/notifications') &&
        !url.includes('/unread-count') && !url.includes('/read');
}

// Backend success wrapper for list – used when skipping 429 on GET notifications
const emptyNotificationsResponse: BackendApiResponse<unknown[]> = { status: true, message: '', data: [] };

// Base query with automatic token refresh (refresh JWT in HttpOnly cookie)
const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result.error?.status === 429 && isGetNotificationsRequest(args)) {
        return { data: emptyNotificationsResponse };
    }

    if (result.error && result.error.status === 401) {
        const hadAccessToken = !!getMemoryAccessToken();

        const errorData = result.error.data as any;
        const isTokenExpired = errorData?.message?.toLowerCase().includes('expired') ||
            errorData?.message?.toLowerCase().includes('invalid') ||
            errorData?.message?.toLowerCase().includes('unauthorized');

        if (isTokenExpired) {
            if (isRefreshing && refreshPromise) {
                const refreshSuccess = await refreshPromise;
                if (refreshSuccess) {
                    result = await baseQuery(args, api, extraOptions);
                }
                return result;
            }

            isRefreshing = true;
            refreshPromise = (async () => {
                try {
                    const refreshResult = await baseQuery(
                        {
                            url: '/auth/refresh',
                            method: 'POST',
                            body: {},
                        },
                        api,
                        extraOptions
                    );

                    if (refreshResult.data) {
                        const wrapped = refreshResult.data as BackendApiResponse<{
                            accessToken: string;
                        }>;

                        if (wrapped.status && wrapped.data?.accessToken) {
                            setTokens(wrapped.data.accessToken);
                            api.dispatch(apiSlice.util.invalidateTags(['User', 'Leagues']));
                            return true;
                        }
                    }

                    if (hadAccessToken) {
                        console.log('[Auth] Token refresh failed, logging out');
                        clearTokensAndRedirect();
                    }
                    return false;
                } catch (error) {
                    console.error('[Auth] Token refresh error:', error);
                    if (hadAccessToken) {
                        clearTokensAndRedirect();
                    }
                    return false;
                } finally {
                    isRefreshing = false;
                    refreshPromise = null;
                }
            })();

            const refreshSuccess = await refreshPromise;

            if (refreshSuccess) {
                result = await baseQuery(args, api, extraOptions);
            }
        } else {
            if (hadAccessToken) {
                console.log('[Auth] Authentication error, logging out');
                clearTokensAndRedirect();
            }
        }
    }

    return result;
};

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['User', 'Leagues', 'Matches', 'MatchReviewDetail', 'Stats', 'Seasons', 'Divisions', 'Wallet', 'WithdrawalRequests', 'AdminWithdrawals', 'Announcements', 'Notifications', 'Audit', 'GameVersions', 'ChampionsLeague', 'SkillVerification', 'Support', 'Ranking', 'Follows', 'Feed', 'Achievements', 'PromotionalCards', 'MarketplaceRates', 'Reputation', 'AdminActionQueue', 'PilotApplications'],
    refetchOnMountOrArgChange: 60,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    endpoints: (builder) => ({
        // Base endpoint that can be extended
    }),
});

export { transformResponse };
