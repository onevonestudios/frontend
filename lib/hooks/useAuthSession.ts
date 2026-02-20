"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import {
    getToken,
    setTokens,
    clearTokensAndRedirect,
    API_BASE_URL,
    ACCESS_TOKEN_KEY,
    REFRESH_TOKEN_KEY,
} from "@/lib/redux/api/apiSlice";

const INACTIVITY_MS = 10 * 60 * 1000; // 10 minutes
const INACTIVITY_CHECK_MS = 60 * 1000; // check every 1 minute
const PROACTIVE_REFRESH_INTERVAL_MS = 15 * 60 * 1000; // refresh every 50 min (access token ~1h)
const JWT_EXPIRY_BUFFER_MS = 5 * 60 * 1000; // refresh if access token expires in < 5 min

interface BackendApiResponse<T> {
    status: boolean;
    data: T | null;
}

/**
 * Decode JWT payload and return exp in milliseconds (or null if invalid).
 */
function getAccessTokenExpiryMs(token: string): number | null {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const payload = parts[1];
        const decoded = JSON.parse(
            atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        );
        if (typeof decoded.exp !== "number") return null;
        return decoded.exp * 1000;
    } catch {
        return null;
    }
}

/**
 * Call auth/refresh and update stored tokens. On failure, clears and redirects.
 */
async function refreshAccessToken(): Promise<boolean> {
    const refreshToken = getToken(REFRESH_TOKEN_KEY);
    if (!refreshToken) return false;
    try {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
        });
        const data = (await res.json()) as BackendApiResponse<{
            accessToken: string;
            refreshToken: string;
        }>;
        if (data?.status && data?.data?.accessToken) {
            setTokens(data.data.accessToken, data.data.refreshToken);
            return true;
        }
    } catch {
        // ignore
    }
    clearTokensAndRedirect();
    return false;
}

/**
 * Hook to run when any user is authenticated (including admins). Sets up:
 * - Inactivity logout: after INACTIVITY_MS with no user activity, clears session and redirects to signin.
 * - Proactive token refresh: refreshes access token before it expires (on interval and when token is close to expiry).
 */
export function useAuthSession() {
    const lastActivityRef = useRef<number>(Date.now());
    const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const inactivityIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const [tokenSetAt, setTokenSetAt] = useState(0);

    useEffect(() => {
        const onTokenSet = () => setTokenSetAt(Date.now());
        window.addEventListener("auth-token-set", onTokenSet);
        return () => window.removeEventListener("auth-token-set", onTokenSet);
    }, []);

    const runProactiveRefresh = useCallback(() => {
        const accessToken = getToken(ACCESS_TOKEN_KEY);
        if (!accessToken) return;
        const expMs = getAccessTokenExpiryMs(accessToken);
        if (expMs != null && expMs - Date.now() < JWT_EXPIRY_BUFFER_MS) {
            refreshAccessToken();
        }
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const accessToken = getToken(ACCESS_TOKEN_KEY);
        if (!accessToken) return;

        const activityEvents = ["mousemove", "keydown", "click", "touchstart", "scroll"] as const;
        const onActivity = () => {
            lastActivityRef.current = Date.now();
        };

        activityEvents.forEach((ev) => window.addEventListener(ev, onActivity));

        inactivityIntervalRef.current = setInterval(() => {
            if (Date.now() - lastActivityRef.current >= INACTIVITY_MS) {
                if (inactivityIntervalRef.current) {
                    clearInterval(inactivityIntervalRef.current);
                    inactivityIntervalRef.current = null;
                }
                clearTokensAndRedirect();
            }
        }, INACTIVITY_CHECK_MS);

        runProactiveRefresh();
        refreshIntervalRef.current = setInterval(runProactiveRefresh, PROACTIVE_REFRESH_INTERVAL_MS);

        const onFocus = () => runProactiveRefresh();
        window.addEventListener("focus", onFocus);

        return () => {
            activityEvents.forEach((ev) => window.removeEventListener(ev, onActivity));
            if (inactivityIntervalRef.current) {
                clearInterval(inactivityIntervalRef.current);
            }
            if (refreshIntervalRef.current) {
                clearInterval(refreshIntervalRef.current);
            }
            window.removeEventListener("focus", onFocus);
        };
    }, [runProactiveRefresh, tokenSetAt]);
}
