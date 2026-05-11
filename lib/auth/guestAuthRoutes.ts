/**
 * Routes where we must not run silent `/auth/refresh` — avoids restoring a session
 * right after logout while the user is on sign-in/up flows.
 */
export function isGuestAuthPath(pathname: string): boolean {
    const p = pathname.split("?")[0] ?? pathname;

    if (p === "/signin" || p === "/signup") return true;
    if (p === "/admin/signin") return true;
    if (p.startsWith("/auth/")) return true;
    if (p === "/reset-password" || p === "/forgot-password") return true;
    if (p === "/verify-email" || p.startsWith("/verify-success")) return true;
    if (p === "/waitlist") return true;

    return false;
}
