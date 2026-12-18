"use client";

import { Suspense } from "react";
import LandingNav from "@/components/landing/LandingNav";
import Footer from "@/components/Footer";
import { ScoresHub } from "@/components/scores/ScoresHub";

export default function ScoresPage() {
    return (
        <>
            <LandingNav />
            <Suspense
                fallback={
                    <main className="min-h-screen bg-white pb-24 text-foreground">
                        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-medium text-slate-500">
                            Loading scores…
                        </div>
                    </main>
                }
            >
                <ScoresHub basePath="/scores" />
            </Suspense>
            <Footer />
        </>
    );
}
