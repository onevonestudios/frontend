"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";

interface RouteGuardProps {
    children: React.ReactNode;
    requireAuth?: boolean;
    requireGuest?: boolean;
}

/**
 * Client-side route guard component
 * - requireAuth: Redirects to signin if not authenticated
 * - requireGuest: Redirects to dashboard if authenticated
 * 
 * This component uses a 'mounted' state to ensure that authentication checks
 * (which rely on client-side storage like localStorage) only occur after hydration.
 * This prevents hydration mismatches where the server renders one view and the 
 * client immediately tries to render another.
 */
export function RouteGuard({
    children,
    requireAuth = false,
    requireGuest = false
}: RouteGuardProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        // Only run redirect logic after component has mounted (client-side)
        if (!mounted) return;

        const authenticated = isAuthenticated();

        // If route requires authentication and user is not authenticated
        if (requireAuth && !authenticated) {
            const signInUrl = `/signin?redirect=${encodeURIComponent(pathname)}`;
            router.push(signInUrl);
            return;
        }

        // If route requires guest (auth pages) and user is authenticated
        if (requireGuest && authenticated) {
            router.push("/dashboard");
            return;
        }
    }, [mounted, requireAuth, requireGuest, isAuthenticated, router, pathname]);

    // During SSR and until hydration is complete on the client, 
    // we render the children to match the server-rendered HTML.
    // The useEffect will handle any necessary redirects once mounted.
    if (!mounted) {
        return <>{children}</>;
    }

    // After mounting, we can safely return null for routes that 
    // are about to be redirected, preventing flickering of content.
    if (requireAuth && !isAuthenticated()) {
        return null;
    }

    if (requireGuest && isAuthenticated()) {
        return null;
    }

    return <>{children}</>;
}
