"use client";

import { useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

/**
 * Hook for managing authentication state and tokens
 */
export function useAuth() {
    const router = useRouter();
    const pathname = usePathname();

    /**
     * Get the current access token
     */
    const getAccessToken = useCallback(() => {
        if (typeof window === "undefined") return null;
        return localStorage.getItem(ACCESS_TOKEN_KEY);
    }, []);

    /**
     * Get the current refresh token
     */
    const getRefreshToken = useCallback(() => {
        if (typeof window === "undefined") return null;
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    }, []);

    /**
     * Check if user is authenticated (has access token)
     */
    const isAuthenticated = useCallback(() => {
        const token = getAccessToken();

        // Session Healing: If we have a token in localStorage but the cookie is missing 
        // (common after browser restarts or manual cookie clearing), re-sync it
        // so that the Middleware doesn't redirect the user away.
        if (token && typeof document !== "undefined" && !document.cookie.includes("accessToken=")) {
            document.cookie = `accessToken=${token}; path=/; max-age=3600; SameSite=Lax`;
        }

        return !!token;
    }, [getAccessToken]);

    /**
     * Store authentication tokens
     */
    const setTokens = useCallback((accessToken: string, refreshToken?: string) => {
        if (typeof window === "undefined") return;
        localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        if (refreshToken) {
            localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        }
        // Also set cookie for middleware access
        document.cookie = `accessToken=${accessToken}; path=/; max-age=3600; SameSite=Lax`;
        if (refreshToken) {
            document.cookie = `refreshToken=${refreshToken}; path=/; max-age=604800; SameSite=Lax`; // 7 days
        }
    }, []);

    /**
     * Clear authentication tokens and redirect to signin.
     * Admins on /admin/* routes go to /admin/signin; others go to /signin.
     */
    const logout = useCallback((redirectTo?: string) => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        sessionStorage.removeItem("password-setup-skipped");
        document.cookie = "accessToken=; path=/; max-age=0";
        document.cookie = "refreshToken=; path=/; max-age=0";
        const target = redirectTo ?? (pathname?.startsWith("/admin") ? "/admin/signin" : "/signin");
        router.push(target);
    }, [router, pathname]);

    return {
        getAccessToken,
        getRefreshToken,
        isAuthenticated,
        setTokens,
        logout,
    };
}
