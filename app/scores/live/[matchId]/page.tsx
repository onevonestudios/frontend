"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { LiveWatchExperience } from "@/components/scores/live/LiveWatchExperience";

function safeReturnTo(raw: string | null): string {
    if (!raw || !raw.startsWith("/")) return "/scores";
    if (raw.startsWith("//")) return "/scores";
    return raw;
}

function SpectatorLiveWatchInner() {
    const params = useParams();
    const searchParams = useSearchParams();
    const matchId = typeof params.matchId === "string" ? params.matchId : "";
    const scoresHref = safeReturnTo(searchParams.get("returnTo"));

    if (!matchId) {
        return (
            <main className="min-h-screen bg-slate-50 pt-24 text-slate-900">
                <p className="text-center text-sm text-slate-500">Invalid match.</p>
            </main>
        );
    }

    return <LiveWatchExperience matchId={matchId} scoresHref={scoresHref} />;
}

export default function SpectatorLiveWatchPage() {
    return (
        <>
            <Navbar />
            <Suspense
                fallback={
                    <main className="min-h-screen bg-slate-50 pb-24 pt-16 text-slate-900">
                        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-slate-500">
                            Loading…
                        </div>
                    </main>
                }
            >
                <SpectatorLiveWatchInner />
            </Suspense>
        </>
    );
}
