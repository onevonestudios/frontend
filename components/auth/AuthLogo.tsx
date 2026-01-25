"use client";

import Link from "next/link";
import { Logo } from "@/components/brand";

/**
 * Branded logo component used across auth pages
 * Wraps the shared Logo in a link to home
 */
export function AuthLogo() {
    return (
        <Link href="/" className="mb-8">
            <Logo size="md" />
        </Link>
    );
}
