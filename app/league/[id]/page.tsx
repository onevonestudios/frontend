"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGetLeagueByIdQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { getLeaguePath } from "@/types/league";
import { Loader2 } from "lucide-react";

/**
 * Redirects /league/[id] to the SEO slugged URL /league/[id]/[slug].
 * Keeps query params (e.g. ?payment=success).
 */
export default function LeagueIdRedirectPage() {
    const params = useParams();
    const router = useRouter();
    const leagueId = params.id as string;
    const { data: league, isLoading, isError } = useGetLeagueByIdQuery(leagueId, { skip: !leagueId });

    useEffect(() => {
        if (!leagueId || isLoading || isError || !league) return;
        const path = getLeaguePath(leagueId, league);
        const search = typeof window !== "undefined" ? window.location.search : "";
        router.replace(path + search);
    }, [leagueId, league, isLoading, isError, router]);

    if (isError) {
        return (
            <div className="min-h-[40vh] flex items-center justify-center">
                <p className="text-muted-foreground">League not found.</p>
            </div>
        );
    }

    return (
        <div className="min-h-[40vh] flex items-center justify-center">
            <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
        </div>
    );
}
