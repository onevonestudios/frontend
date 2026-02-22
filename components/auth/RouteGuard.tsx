"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

interface RouteGuardProps {
    children: React.ReactNode;
    requireAuth?: boolean;
    requireGuest?: boolean;
    /** If true, only ADMIN / SUPER_ADMIN roles can access this route */
    requireAdmin?: boolean;
}

/**
 * Client-side route guard component
 * - requireAuth: Redirects to signin if not authenticated
 * - requireGuest: Redirects to /dashboard (users) or /admin/dashboard (admins) if authenticated
 * - requireAdmin: Redirects non-admin users back to /dashboard
 *
 * This component uses a 'mounted' state to ensure that authentication checks
 * (which rely on client-side storage like localStorage) only occur after hydration.
 * This prevents hydration mismatches where the server renders one view and the
 * client immediately tries to render another.
 */
export function RouteGuard({
    children,
    requireAuth = false,
    requireGuest = false,
    requireAdmin = false,
}: RouteGuardProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();
    const [mounted, setMounted] = useState(false);

    // Only fetch user when mounted and authenticated (to determine role)
    const authenticated = mounted ? isAuthenticated() : false;
    const { data: user, isLoading: isUserLoading } = useGetMeQuery(undefined, {
        skip: !mounted || !authenticated,
    });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        // Only run redirect logic after component has mounted (client-side)
        if (!mounted) return;

        const auth = isAuthenticated();

        // If route requires authentication and user is not authenticated
        if (requireAuth && !auth) {
            const base = pathname?.startsWith("/admin") ? "/admin/signin" : "/signin";
            const signInUrl = `${base}?redirect=${encodeURIComponent(pathname)}`;
            router.push(signInUrl);
            return;
        }

        // If route requires guest (auth pages) and user is authenticated
        // Redirect admins to admin dashboard, regular users to user dashboard
        if (requireGuest && auth) {
            // Wait for user data to decide where to redirect
            if (isUserLoading) return;
            if (isAdmin) {
                router.push("/admin/dashboard");
            } else {
                router.push("/dashboard");
            }
            return;
        }

        // If route requires admin role and user is authenticated but not admin
        if (requireAdmin && auth) {
            if (isUserLoading) return;
            if (!isAdmin) {
                router.push("/dashboard");
            }
            return;
        }
    }, [mounted, requireAuth, requireGuest, requireAdmin, isAuthenticated, router, pathname, isAdmin, isUserLoading]);

    // During SSR and until hydration is complete on the client,
    // we render the children to match the server-rendered HTML.
    // The useEffect will handle any necessary redirects once mounted.
    if (!mounted) {
        return <>{children}</>;
    }

    const auth = isAuthenticated();

    // After mounting, we can safely return null for routes that
    // are about to be redirected, preventing flickering of content.
    if (requireAuth && !auth) {
        return null;
    }

    if (requireGuest && auth) {
        return null;
    }

    // While loading user data for admin check, render nothing to avoid flicker
    if (requireAdmin && auth && isUserLoading) {
        return null;
    }

    if (requireAdmin && auth && !isAdmin) {
        return null;
    }

    return <>{children}</>;
}
