"use client";

import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import { ScoresHub } from "@/components/scores/ScoresHub";

export default function ScoresPage() {
    return (
        <Suspense
            fallback={
                <>
                    <Navbar />
                    <main className="min-h-screen bg-[#07111f] pb-24 text-white">
                        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-medium text-white/60">
                            Loading scores…
                        </div>
                    </main>
                </>
            }
        >
            <Navbar />
            <ScoresHub basePath="/scores" />
        </Suspense>
    );
}
