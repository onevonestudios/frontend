/**
 * Single-flight refresh of the JWT access token.
 *
 * Every part of the app that needs to restore/rotate the session (the initial
 * session bootstrap in AuthSessionProvider and RTK Query's 401 re-auth) MUST go
 * through this so concurrent callers share ONE in-flight `/auth/refresh` request.
 *
 * Why this matters: the backend rotates refresh tokens with reuse-detection
 * (see auth.service.ts — a refresh whose `jti` no longer matches the family's
 * `currentJti` revokes the entire family). Two concurrent refreshes carrying the
 * same cookie therefore log the user out. This was reproducible by opening a
 * deep link such as a reschedule email: the hard load bootstraps a refresh while
 * the `/league/[id]` → slug client redirect (and a racing protected query) each
 * fired their own refresh, revoking the just-rotated session.
 */
import { setMemoryAccessToken } from '@/lib/auth/accessTokenMemory';

// Mirror apiSlice.API_BASE_URL without importing it (avoids a circular import):
// relative in the browser (Next.js rewrites proxy to the backend), absolute on the server.
const API_BASE_URL =
    typeof window !== 'undefined'
        ? ''
        : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

let inFlight: Promise<boolean> | null = null;

/**
 * Refreshes the access token, deduping concurrent calls. Resolves `true` when a
 * new access token was obtained and stored in memory, `false` otherwise.
 */
export function refreshAccessToken(): Promise<boolean> {
    if (inFlight) return inFlight;

    inFlight = (async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: '{}',
            });
            if (!res.ok) return false;
            const json = (await res.json()) as {
                status?: boolean;
                data?: { accessToken?: string };
            };
            if (json?.status && json?.data?.accessToken) {
                setMemoryAccessToken(json.data.accessToken);
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('auth-token-set'));
                }
                return true;
            }
            return false;
        } catch {
            return false;
        } finally {
            inFlight = null;
        }
    })();

    return inFlight;
}
