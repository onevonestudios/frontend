"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import {
    getToken,
    setTokens,
    clearTokensAndRedirect,
    API_BASE_URL,
    ACCESS_TOKEN_KEY,
    REFRESH_TOKEN_KEY,
} from "@/lib/redux/api/apiSlice";

const INACTIVITY_MS = 9 * 60 * 1000; // 9 minutes – then show popup
const INACTIVITY_CHECK_MS = 60 * 1000; // check every 1 minute
const PROMPT_RESPONSE_MS = 60 * 1000; // if no response within 1 minute after popup, log out
const PROACTIVE_REFRESH_INTERVAL_MS = 15 * 60 * 1000; // refresh every 50 min (access token ~1h)
const JWT_EXPIRY_BUFFER_MS = 5 * 60 * 1000; // refresh if access token expires in < 5 min

/**
 * Inactivity prompt / auto-logout is paused on routes where users watch streams or scores
 * with little keyboard/mouse activity (match room, public scores, live watch hub).
 */
function isInactivityExemptRoute(pathname: string): boolean {
    if (pathname.startsWith("/dashboard/match-room")) return true;
    if (pathname.startsWith("/scores")) return true;
    if (pathname.startsWith("/dashboard/scores")) return true;
    if (pathname === "/watch" || pathname.startsWith("/watch/")) return true;
    return false;
}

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
 * - Inactivity prompt: after 9 min with no activity, shows "Stay logged in?"; if no response within 1 min (or user clicks Log out), logs out; if user clicks Stay, activity is reset and they stay logged in. Paused on `/dashboard/match-room`, `/scores`, and `/watch` (passive viewing).
 * - Proactive token refresh: refreshes access token before it expires (on interval and when token is close to expiry).
 */
export function useAuthSession() {
    const pathname = usePathname() ?? "";
    const pathnameRef = useRef(pathname);
    pathnameRef.current = pathname;

    const lastActivityRef = useRef<number>(Date.now());
    const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const inactivityIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const promptTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [tokenSetAt, setTokenSetAt] = useState(0);
    const [showInactivityPrompt, setShowInactivityPrompt] = useState(false);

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

    const startInactivityCheck = useCallback(() => {
        if (inactivityIntervalRef.current) return;
        inactivityIntervalRef.current = setInterval(() => {
            if (isInactivityExemptRoute(pathnameRef.current)) {
                lastActivityRef.current = Date.now();
                return;
            }
            if (Date.now() - lastActivityRef.current >= INACTIVITY_MS) {
                if (inactivityIntervalRef.current) {
                    clearInterval(inactivityIntervalRef.current);
                    inactivityIntervalRef.current = null;
                }
                setShowInactivityPrompt(true);
            }
        }, INACTIVITY_CHECK_MS);
    }, []);

    const onStayLoggedIn = useCallback(() => {
        if (promptTimeoutRef.current) {
            clearTimeout(promptTimeoutRef.current);
            promptTimeoutRef.current = null;
        }
        lastActivityRef.current = Date.now();
        setShowInactivityPrompt(false);
        startInactivityCheck();
    }, [startInactivityCheck]);

    const onLogOut = useCallback(() => {
        if (promptTimeoutRef.current) {
            clearTimeout(promptTimeoutRef.current);
            promptTimeoutRef.current = null;
        }
        setShowInactivityPrompt(false);
        clearTokensAndRedirect();
    }, []);

    useEffect(() => {
        if (!showInactivityPrompt) return;
        promptTimeoutRef.current = setTimeout(() => {
            promptTimeoutRef.current = null;
            if (isInactivityExemptRoute(pathnameRef.current)) {
                onStayLoggedIn();
                return;
            }
            onLogOut();
        }, PROMPT_RESPONSE_MS);
        return () => {
            if (promptTimeoutRef.current) {
                clearTimeout(promptTimeoutRef.current);
                promptTimeoutRef.current = null;
            }
        };
    }, [showInactivityPrompt, onLogOut, onStayLoggedIn]);

    useEffect(() => {
        if (!showInactivityPrompt || !isInactivityExemptRoute(pathname)) return;
        onStayLoggedIn();
    }, [pathname, showInactivityPrompt, onStayLoggedIn]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const accessToken = getToken(ACCESS_TOKEN_KEY);
        if (!accessToken) return;

        const activityEvents = ["mousemove", "keydown", "click", "touchstart", "scroll"] as const;
        const onActivity = () => {
            lastActivityRef.current = Date.now();
        };

        activityEvents.forEach((ev) => window.addEventListener(ev, onActivity));

        startInactivityCheck();

        runProactiveRefresh();
        refreshIntervalRef.current = setInterval(runProactiveRefresh, PROACTIVE_REFRESH_INTERVAL_MS);

        const onFocus = () => runProactiveRefresh();
        window.addEventListener("focus", onFocus);

        return () => {
            activityEvents.forEach((ev) => window.removeEventListener(ev, onActivity));
            if (inactivityIntervalRef.current) {
                clearInterval(inactivityIntervalRef.current);
                inactivityIntervalRef.current = null;
            }
            if (refreshIntervalRef.current) {
                clearInterval(refreshIntervalRef.current);
            }
            window.removeEventListener("focus", onFocus);
        };
    }, [runProactiveRefresh, tokenSetAt, startInactivityCheck]);

    return { showInactivityPrompt, onStayLoggedIn, onLogOut };
}
