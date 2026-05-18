"use client";

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { API_BASE_URL } from "@/lib/redux/api/apiSlice";
import { getMemoryAccessToken, setMemoryAccessToken } from "@/lib/auth/accessTokenMemory";
import { isGuestAuthPath } from "@/lib/auth/guestAuthRoutes";

const AuthReadyContext = createContext(false);

export function useAuthReady(): boolean {
    return useContext(AuthReadyContext);
}

/**
 * Restores access token from HttpOnly refresh cookie on load — except on guest auth pages,
 * where silent refresh would undo an intentional logout.
 */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const [authReady, setAuthReady] = useState(false);

    useEffect(() => {
        if (isGuestAuthPath(pathname ?? "")) {
            setAuthReady(true);
            return;
        }

        void (async () => {
            try {
                if (!getMemoryAccessToken()) {
                    const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: "{}",
                    });
                    const json = (await res.json()) as {
                        status?: boolean;
                        data?: { accessToken?: string };
                    };
                    if (json?.status && json?.data?.accessToken) {
                        setMemoryAccessToken(json.data.accessToken);
                        window.dispatchEvent(new CustomEvent("auth-token-set"));
                    }
                }
            } catch {
                /* ignore */
            } finally {
                setAuthReady(true);
            }
        })();
    }, [pathname]);

    const value = useMemo(() => authReady, [authReady]);

    return (
        <AuthReadyContext.Provider value={value}>{children}</AuthReadyContext.Provider>
    );
}
