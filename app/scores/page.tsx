"use client";

import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import { ScoresHub } from "@/components/scores/ScoresHub";

export default function ScoresPage() {
    return (
        <>
            <Navbar />
            <Suspense
                fallback={
                    <main className="min-h-screen bg-slate-50 pb-24 text-slate-900">
                        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-medium text-slate-500">
                            Loading scores…
                        </div>
                    </main>
                }
            >
                <ScoresHub basePath="/scores" />
            </Suspense>
        </>
    );
}
