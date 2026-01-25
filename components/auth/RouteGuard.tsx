"use client";

import { useEffect } from "react";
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
 */
export function RouteGuard({ 
    children, 
    requireAuth = false, 
    requireGuest = false 
}: RouteGuardProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        // Only run on client side
        if (typeof window === "undefined") return;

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
    }, [requireAuth, requireGuest, isAuthenticated, router, pathname]);

    // Show loading state while checking auth
    // This prevents flash of content before redirect
    if (requireAuth && !isAuthenticated()) {
        return null;
    }

    if (requireGuest && isAuthenticated()) {
        return null;
    }

    return <>{children}</>;
}
