"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthReady } from "@/lib/auth/AuthReadyContext";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

interface RouteGuardProps {
    children: React.ReactNode;
    requireAuth?: boolean;
    requireGuest?: boolean;
    /** If true, only ADMIN / SUPER_ADMIN roles can access this route */
    requireAdmin?: boolean;
    /** When requireAdmin is true: user must have at least one of these permissions, else redirect to /admin/dashboard */
    requiredPermissions?: string[];
}

function hasAnyPermission(permissions: string[] | undefined, required: string[]): boolean {
    if (!required.length) return true;
    if (!permissions?.length) return false;
    return required.some((p) => permissions.includes(p));
}

/**
 * Reads the `?redirect=` param from the current URL, returning it only when it is
 * a safe same-origin relative path (blocks `//evil.com` and absolute URLs). Used
 * so signing in from a guarded deep link (e.g. a reschedule email) returns the
 * user to the page they originally requested instead of the default dashboard.
 */
function getSafeRedirectTarget(): string | null {
    if (typeof window === "undefined") return null;
    const raw = new URLSearchParams(window.location.search).get("redirect");
    if (!raw) return null;
    if (!raw.startsWith("/") || raw.startsWith("//")) return null;
    return raw;
}

/**
 * Client-side route guard component
 * - requireAuth: Redirects to signin if not authenticated
 * - requireGuest: Redirects to /dashboard (users) or /admin/dashboard (admins) if authenticated
 * - requireAdmin: Redirects non-admin users back to /dashboard
 * - requiredPermissions: When requireAdmin, user must have at least one listed permission or redirect to /admin/dashboard
 *
 * This component uses a 'mounted' state and auth bootstrap (HttpOnly refresh cookie → memory access token)
 * so redirects run only after session restoration.
 * This prevents hydration mismatches where the server renders one view and the
 * client immediately tries to render another.
 */
export function RouteGuard({
    children,
    requireAuth = false,
    requireGuest = false,
    requireAdmin = false,
    requiredPermissions = [],
}: RouteGuardProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();
    const authReady = useAuthReady();
    const [mounted, setMounted] = useState(false);

    // Only fetch user when mounted and authenticated (to determine role and permissions)
    const authenticated = mounted ? isAuthenticated() : false;
    const { data: user, isLoading: isUserLoading } = useGetMeQuery(undefined, {
        skip: !mounted || !authenticated,
    });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const permissions = user?.permissions ?? [];
    const hasRequiredPermission = hasAnyPermission(permissions, requiredPermissions);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        // Only run redirect logic after component has mounted (client-side)
        if (!mounted || !authReady) return;

        const auth = isAuthenticated();

        // If route requires authentication and user is not authenticated
        if (requireAuth && !auth) {
            const base = pathname?.startsWith("/admin") ? "/admin/signin" : "/signin";
            // Preserve query + hash (e.g. a reschedule email's ?tab=matches&matchId=...)
            // so the deep link survives the sign-in redirect and the target page can
            // act on it (auto-open the reschedule review, scroll to the fixture, etc.).
            const search = typeof window !== "undefined" ? window.location.search + window.location.hash : "";
            const target = `${pathname ?? ""}${search}`;
            const signInUrl = `${base}?redirect=${encodeURIComponent(target)}`;
            router.push(signInUrl);
            return;
        }

        // OAuth-only users: prompt to set password so they can sign in after unlinking (optional: skip for this session)
        if (requireAuth && auth && !isUserLoading && user?.requiresPasswordSetup === true && pathname !== "/auth/set-password") {
            if (typeof window !== "undefined" && sessionStorage.getItem("password-setup-skipped") === "1") {
                // User chose "Skip for now" this session; allow access
            } else {
                router.push(`/auth/set-password?redirect=${encodeURIComponent(pathname)}`);
                return;
            }
        }

        // Account pending deletion: must visit dedicated page to cancel or log out
        if (requireAuth && auth && !isUserLoading && user?.pendingDeletion === true && pathname !== "/account-pending-deletion") {
            router.push("/account-pending-deletion");
            return;
        }

        // If route requires guest (auth pages) and user is authenticated:
        // honor an explicit ?redirect= target (e.g. a deep link the user was sent
        // to sign in for), otherwise fall back to the role's default dashboard.
        if (requireGuest && auth) {
            const redirectTarget = getSafeRedirectTarget();
            if (redirectTarget) {
                router.push(redirectTarget);
                return;
            }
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
                return;
            }
            // Admin but this route requires specific permissions
            if (requiredPermissions.length > 0 && !hasRequiredPermission) {
                router.push("/admin/dashboard");
            }
            return;
        }
    }, [mounted, authReady, requireAuth, requireGuest, requireAdmin, requiredPermissions, hasRequiredPermission, isAuthenticated, router, pathname, isAdmin, isUserLoading, user?.requiresPasswordSetup, user?.pendingDeletion]);

    // During SSR and until hydration is complete on the client,
    // we render the children to match the server-rendered HTML.
    if (!mounted) {
        return <>{children}</>;
    }

    const needsAuthResolution = requireAuth || requireGuest || requireAdmin;
    if (!authReady && needsAuthResolution) {
        return null;
    }

    const auth = isAuthenticated();

    // After mounting, we can safely return null for routes that
    // are about to be redirected, preventing flickering of content.
    if (requireAuth && !auth) {
        return null;
    }

    if (requireAuth && auth && !isUserLoading && user?.requiresPasswordSetup === true && pathname !== "/auth/set-password") {
        if (typeof window !== "undefined" && sessionStorage.getItem("password-setup-skipped") === "1") {
            // Allow render
        } else {
            return null;
        }
    }

    if (requireAuth && auth && !isUserLoading && user?.pendingDeletion === true && pathname !== "/account-pending-deletion") {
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

    // Admin but missing required permission(s) for this route
    if (requireAdmin && auth && isAdmin && requiredPermissions.length > 0 && !hasRequiredPermission) {
        return null;
    }

    return <>{children}</>;
}
