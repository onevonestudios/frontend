"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useGetLeagueByIdQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { getLeagueHubPath } from "@/types";

export default function ScoreLeagueRedirectPage() {
    const params = useParams();
    const router = useRouter();
    const leagueId = params.id as string;
    const { data: league, isLoading, isError } = useGetLeagueByIdQuery(leagueId, {
        skip: !leagueId,
    });

    useEffect(() => {
        if (!leagueId || isLoading || isError || !league) {
            return;
        }

        const path = getLeagueHubPath(leagueId, league);
        const search = typeof window !== "undefined" ? window.location.search : "";
        router.replace(path + search);
    }, [league, leagueId, isError, isLoading, router]);

    if (isError) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center">
                <p className="text-muted-foreground">League not found.</p>
            </div>
        );
    }

    return (
        <div className="flex min-h-[40vh] items-center justify-center">
            <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
        </div>
    );
}
