"use client";

import { useAuthSession } from "@/lib/hooks/useAuthSession";

/**
 * Renders nothing. When any authenticated user (including admins) has an access token, runs useAuthSession to:
 * - Log out after inactivity (mouse, keyboard, touch, scroll).
 * - Proactively refresh the access token before it expires.
 */
export function AuthSessionHandler() {
    useAuthSession();
    return null;
}
