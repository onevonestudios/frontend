import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

// Use relative path in browser so Next.js rewrites proxy to backend (avoids CORS).
// Server-side fetches use full URL when NEXT_PUBLIC_API_URL is set.
export const API_BASE_URL =
  typeof window !== 'undefined'
    ? ''
    : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
export const ACCESS_TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';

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

// Helper to get token from localStorage (client-side only) – exported for session handler
export const getToken = (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
};

// Helper to set tokens – exported for session handler
export const setTokens = (accessToken: string, refreshToken?: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
    // Also set cookies for middleware access
    document.cookie = `accessToken=${accessToken}; path=/; max-age=3600; SameSite=Lax`;
    if (refreshToken) {
        document.cookie = `refreshToken=${refreshToken}; path=/; max-age=604800; SameSite=Lax`;
    }
    window.dispatchEvent(new CustomEvent('auth-token-set'));
};

// Helper to clear tokens and redirect to signin – exported for session handler
// Admins on /admin/* routes go to /admin/signin; others go to /signin
export const clearTokensAndRedirect = (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    document.cookie = 'accessToken=; path=/; max-age=0';
    document.cookie = 'refreshToken=; path=/; max-age=0';
    const pathname = window.location.pathname;
    const isAdminRoute = pathname.startsWith('/admin');
    const base = isAdminRoute ? '/admin/signin' : '/signin';
    const signInUrl = pathname && pathname !== base ? `${base}?redirect=${encodeURIComponent(pathname)}` : base;
    window.location.href = signInUrl;
};

// Base query with authentication header
const baseQuery = fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/api/v1`.replace(/\/+/g, '/') || '/api/v1',
    prepareHeaders: (headers) => {
        const token = getToken(ACCESS_TOKEN_KEY);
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

// Base query with automatic token refresh
const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    // First, try the original request
    let result = await baseQuery(args, api, extraOptions);

    if (result.error?.status === 429 && isGetNotificationsRequest(args)) {
        return { data: emptyNotificationsResponse };
    }

    // Check if we got a 401 Unauthorized error
    if (result.error && result.error.status === 401) {
        const hadAccessToken = !!getToken(ACCESS_TOKEN_KEY);
        // If user had no token, they're just not logged in (e.g. on public pages) - don't redirect
        if (!hadAccessToken) {
            return result;
        }

        const errorData = result.error.data as any;
        const isTokenExpired = errorData?.message?.toLowerCase().includes('expired') ||
            errorData?.message?.toLowerCase().includes('invalid') ||
            errorData?.message?.toLowerCase().includes('unauthorized');

        if (isTokenExpired) {
            // If already refreshing, wait for that to complete
            if (isRefreshing && refreshPromise) {
                const refreshSuccess = await refreshPromise;
                if (refreshSuccess) {
                    // Retry the original request with new token
                    result = await baseQuery(args, api, extraOptions);
                }
                return result;
            }

            // Start refresh process
            isRefreshing = true;
            refreshPromise = (async () => {
                const refreshToken = getToken(REFRESH_TOKEN_KEY);

                if (!refreshToken) {
                    console.log('[Auth] No refresh token available, logging out');
                    clearTokensAndRedirect();
                    return false;
                }

                try {
                    console.log('[Auth] Access token expired, attempting refresh...');

                    // Call refresh endpoint
                    const refreshResult = await baseQuery(
                        {
                            url: '/auth/refresh',
                            method: 'POST',
                            body: { refreshToken },
                        },
                        api,
                        extraOptions
                    );

                    if (refreshResult.data) {
                        const response = refreshResult.data as BackendApiResponse<{
                            accessToken: string;
                            refreshToken: string;
                        }>;

                        if (response.status && response.data) {
                            console.log('[Auth] Token refresh successful');
                            // Store new tokens
                            setTokens(response.data.accessToken, response.data.refreshToken);
                            // Invalidate user-scoped cache so profile and leagues refetch with new token
                            api.dispatch(apiSlice.util.invalidateTags(['User', 'Leagues']));
                            return true;
                        }
                    }

                    // Refresh failed
                    console.log('[Auth] Token refresh failed, logging out');
                    clearTokensAndRedirect();
                    return false;
                } catch (error) {
                    console.error('[Auth] Token refresh error:', error);
                    clearTokensAndRedirect();
                    return false;
                } finally {
                    isRefreshing = false;
                    refreshPromise = null;
                }
            })();

            const refreshSuccess = await refreshPromise;

            if (refreshSuccess) {
                // Retry the original request with the new token
                console.log('[Auth] Retrying original request with new token');
                result = await baseQuery(args, api, extraOptions);
            }
        } else {
            // Other 401 errors (not token-related) - just log out
            console.log('[Auth] Authentication error, logging out');
            clearTokensAndRedirect();
        }
    }

    return result;
};

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['User', 'Leagues', 'Matches', 'MatchReviewDetail', 'Stats', 'Seasons', 'Divisions', 'Wallet', 'WithdrawalRequests', 'AdminWithdrawals', 'Announcements', 'Notifications', 'Audit', 'GameVersions', 'ChampionsLeague', 'SkillVerification', 'Support', 'Ranking', 'Follows', 'Feed', 'Achievements', 'PromotionalCards', 'MarketplaceRates', 'Reputation', 'AdminActionQueue', 'PilotApplications'],
    // Refetch when navigating to a page if data is older than 60s so nav clicks show updated content
    refetchOnMountOrArgChange: 60,
    // Requires setupListeners(store.dispatch) in StoreProvider. Opponents see cross-user updates (e.g. match reschedule) after refocus without relying on notification navigation.
    refetchOnFocus: true,
    refetchOnReconnect: true,
    endpoints: (builder) => ({
        // Base endpoint that can be extended
    }),
});

// Export transformResponse for use in individual endpoints if needed
export { transformResponse };
