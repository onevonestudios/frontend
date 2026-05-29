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
import { getMemoryAccessToken } from "@/lib/auth/accessTokenMemory";
import { isGuestAuthPath } from "@/lib/auth/guestAuthRoutes";
import { refreshAccessToken } from "@/lib/auth/refreshManager";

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

        let cancelled = false;
        void (async () => {
            // Only restore if we don't already have a token. refreshAccessToken()
            // is single-flighted, so a pathname change mid-bootstrap (e.g. the
            // /league/[id] → slug redirect from a reschedule email link) reuses the
            // in-flight request instead of firing a second refresh that would trip
            // the backend's refresh-token reuse-detection and log the user out.
            if (!getMemoryAccessToken()) {
                await refreshAccessToken();
            }
            if (!cancelled) {
                setAuthReady(true);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [pathname]);

    const value = useMemo(() => authReady, [authReady]);

    return (
        <AuthReadyContext.Provider value={value}>{children}</AuthReadyContext.Provider>
    );
}
