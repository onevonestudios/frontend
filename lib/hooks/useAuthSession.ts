"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import {
    getAccessToken,
    clearTokensAndRedirect,
} from "@/lib/redux/api/apiSlice";
import { refreshAccessToken } from "@/lib/auth/refreshManager";

// Session policy: avoid overly aggressive auto-logout while still protecting idle sessions.
// Previous behavior logged users out after ~10 minutes (9m idle + 1m prompt), which was
// too frequent for normal play/browsing flows.
const INACTIVITY_MS = 30 * 60 * 1000;
const INACTIVITY_CHECK_MS = 60 * 1000;
const PROMPT_RESPONSE_MS = 2 * 60 * 1000;
const PROACTIVE_REFRESH_INTERVAL_MS = 15 * 60 * 1000;
const JWT_EXPIRY_BUFFER_MS = 5 * 60 * 1000;

function isInactivityExemptRoute(pathname: string): boolean {
    if (pathname.startsWith("/dashboard/match-room")) return true;
    if (pathname.startsWith("/scores")) return true;
    if (pathname.startsWith("/dashboard/scores")) return true;
    if (pathname === "/watch" || pathname.startsWith("/watch/")) return true;
    return false;
}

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
 * Inactivity prompt / auto-logout; proactive refresh via HttpOnly refresh cookie.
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
        const accessToken = getAccessToken();
        if (!accessToken) return;
        const expMs = getAccessTokenExpiryMs(accessToken);
        if (expMs != null && expMs - Date.now() < JWT_EXPIRY_BUFFER_MS) {
            // Shared single-flight refresh so this proactive refresh never races the
            // session bootstrap / RTK Query re-auth (concurrent /auth/refresh calls
            // trip the backend's refresh-token reuse-detection and log the user out).
            void refreshAccessToken().then((ok) => {
                // Do not force-logout on a proactive refresh miss (temporary network hiccup,
                // server warm-up, etc.). Protected API calls still use RTK re-auth and will
                // perform a real refresh/logout flow when required.
                if (!ok) {
                    // Intentionally no redirect here.
                }
            });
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
        const accessToken = getAccessToken();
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
