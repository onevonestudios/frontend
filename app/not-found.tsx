"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import PublicPage from "@/components/landing/PublicPage";

const NotFound = () => {
    const pathname = usePathname();

    useEffect(() => {
        console.error("404 Error: User attempted to access non-existent route:", pathname);
    }, [pathname]);

    return (
        <PublicPage page="missing" intro="This link may be outdated, or the page may have moved.">
            <Link href="/" className="inline-flex rounded-full bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-teal-800">
                Back to home
            </Link>
        </PublicPage>
    );
};

export default NotFound;
