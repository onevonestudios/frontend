"use client";

import { useCallback } from "react";
import { usePathname } from "next/navigation";
import { getMemoryAccessToken, setMemoryAccessToken } from "@/lib/auth/accessTokenMemory";

/**
 * Hook for managing authentication state and access token (memory-only).
 */
export function useAuth() {
    const pathname = usePathname();

    const getAccessToken = useCallback(() => {
        return getMemoryAccessToken();
    }, []);

    const isAuthenticated = useCallback(() => {
        return !!getMemoryAccessToken();
    }, []);

    const setTokens = useCallback((accessToken: string) => {
        setMemoryAccessToken(accessToken);
        window.dispatchEvent(new CustomEvent("auth-token-set"));
    }, []);

    const logout = useCallback(async (redirectTo?: string) => {
        if (typeof window === "undefined") return;
        const accessToken = getMemoryAccessToken();
        if (accessToken) {
            try {
                await fetch("/api/v1/auth/logout", {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                });
            } catch {
                /* proceed with local cleanup */
            }
        }
        setMemoryAccessToken(null);
        sessionStorage.removeItem("password-setup-skipped");

        if (redirectTo) {
            window.location.href = redirectTo;
            return;
        }

        const base = pathname?.startsWith("/admin") ? "/admin/signin" : "/signin";
        const path = pathname ?? "";
        const signInUrl =
            path && path !== base
                ? `${base}?redirect=${encodeURIComponent(path + window.location.search)}`
                : base;
        window.location.href = signInUrl;
    }, [pathname]);

    return {
        getAccessToken,
        getRefreshToken: () => null as string | null,
        isAuthenticated,
        setTokens,
        logout,
    };
}
