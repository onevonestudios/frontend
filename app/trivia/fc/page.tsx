"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import arena from "@/components/dashboard/arena.module.css";
import { QualificationTable } from "./QualificationTable";
import { TriviaQuestion } from "@/components/trivia/TriviaQuestion";
import { TriviaPlay } from "@/components/trivia/TriviaPlay";
import {
    useGetTriviaKnockoutQuery,
    useGetTriviaLeaderboardQuery,
    useGetTriviaSeasonsQuery,
    useLockTriviaAnswerMutation,
} from "@/lib/redux/features/trivia/triviaApiSlice";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

export default function TriviaFcPage() {
    const { data: seasons = [] } = useGetTriviaSeasonsQuery();
    const fc = seasons.find((s) => s.pack === "FC" && s.status === "OPEN") ?? seasons.find((s) => s.pack === "FC");
    const { data: board = [], isLoading: loadingBoard, isError: boardFailed } = useGetTriviaLeaderboardQuery(fc?.id ?? "", { skip: !fc?.id });
    const { data: knockout } = useGetTriviaKnockoutQuery();
    const [lock, { isLoading: locking }] = useLockTriviaAnswerMutation();
    const [pick, setPick] = useState<number | null>(null);
    const [collapsed, setCollapsed] = useState(false);

    return (
        <RouteGuard>
            <div className={arena.shell}>
                <DashboardSidebar isCollapsed={collapsed} setIsCollapsed={setCollapsed} isNewUser={false} activePath="/trivia/fc" />
                <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
                    <DashboardHeader />
                    <main className={arena.content}>
                        <header className={`${arena.headline} py-8 sm:py-12`}>
                            <p className={arena.label}>FC players only</p>
                            <h1>FC Player Trivia<span>.</span></h1>
                            <p className="max-w-2xl text-sm leading-relaxed text-[#506072]">
                                Points and paid days qualify you for the 16-player 1v1 trivia knockout, not EA Champions League.
                            </p>
                            <p className="mt-3 text-sm font-bold">Match days · 18:00–23:59 WAT</p>
                        </header>
                        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                            <div className="min-w-0 space-y-6">
                                <TriviaPlay pack="FC" />
                                {knockout?.match && (
                                    <section className="overflow-hidden rounded-[20px] border border-[#dfe5ec]" aria-labelledby="ko-heading">
                                        <div className="bg-[#e3d8ff] px-5 py-4 border-b border-dashed border-[#101d30]/30">
                                            <div className="flex items-center justify-between">
                                                <h2 id="ko-heading" className="text-2xl font-extrabold tracking-[-.05em]">
                                                    Knockout Match
                                                </h2>
                                                <div className="px-3 py-1 rounded-full bg-[#101d30] text-white text-xs font-bold">
                                                    LIVE
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-6">
                                            <p className="text-sm font-medium text-[#506072] mb-6">
                                                {knockout.message ?? "Same seven questions as your opponent. Highest score advances."}
                                            </p>
                                            {knockout.question && (
                                                <form
                                                    className="space-y-6"
                                                    onSubmit={async (e) => {
                                                        e.preventDefault();
                                                        if (pick == null || !knockout.match) return;
                                                        try {
                                                            await lock({
                                                                displayIndex: pick,
                                                                knockoutMatchId: knockout.match.id,
                                                            }).unwrap();
                                                            setPick(null);
                                                        } catch (err) {
                                                            toast.error((err as { data?: { message?: string } })?.data?.message || "Could not lock");
                                                        }
                                                    }}
                                                >
                                                    <TriviaQuestion question={knockout.question} name="ko" selected={pick} onSelect={setPick} />
                                                    <Button type="submit" size="lg" className="h-12 w-full rounded-full bg-[#101d30] text-white hover:bg-[#087462]" disabled={pick == null || locking}>
                                                        Lock knockout answer
                                                    </Button>
                                                </form>
                                            )}
                                        </div>
                                    </section>
                                )}

                            </div>
                            {fc && <QualificationTable rows={board} loading={loadingBoard} failed={boardFailed} />}
                        </div>
                    </main>
                </div>
            </div>
        </RouteGuard>
    );
}
