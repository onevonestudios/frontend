"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getToken, ACCESS_TOKEN_KEY } from "@/lib/redux/api/apiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { SupportChatWidget } from "./SupportChatWidget";

/**
 * Renders the floating support chat widget only when the current user is
 * logged in and is a regular user (not admin). Admins use the admin support page.
 * Skips GET /users/me when there is no token to avoid 401s on public pages.
 * Shows the widget as soon as the user has a token; hides only when we know they are admin.
 * Renders null until mounted to avoid hydration mismatch (token is client-only).
 */
export function SupportChatWidgetWrapper() {
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();
    useEffect(() => setMounted(true), []);

    const hasToken = mounted && !!getToken(ACCESS_TOKEN_KEY);
    const { data: user } = useGetMeQuery(undefined, { skip: !hasToken });

    if (!mounted || !hasToken) return null;
    if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") return null;
    /** Full-page support uses the same UI; hide floating widget to avoid duplicate chat + double polling. */
    if (pathname === "/support") return null;

    return <SupportChatWidget />;
}
