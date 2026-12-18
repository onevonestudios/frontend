"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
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
    const { data: board = [] } = useGetTriviaLeaderboardQuery(fc?.id ?? "", { skip: !fc?.id });
    const { data: knockout } = useGetTriviaKnockoutQuery();
    const [lock] = useLockTriviaAnswerMutation();
    const [pick, setPick] = useState<number | null>(null);
    const [collapsed, setCollapsed] = useState(false);

    return (
        <RouteGuard>
            <div className="min-h-screen bg-[#F8F9FC] dark:bg-background">
                <DashboardSidebar isCollapsed={collapsed} setIsCollapsed={setCollapsed} isNewUser={false} activePath="/trivia/fc" />
                <div className="lg:pl-64">
                    <DashboardHeader />
                    <main className="p-4 sm:p-8 max-w-4xl mx-auto space-y-12">
                        <header className="text-center space-y-4 mb-10">
                            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-2">
                                <span className="text-xs font-bold uppercase tracking-widest text-primary">FC Players Only</span>
                            </div>
                            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-foreground">FC Player Trivia</h1>
                            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                                Harder questions. Points and paid days qualify you for a 16-player 1v1 trivia knockout — not EA Champions League.
                                <span className="block mt-2 font-medium text-foreground">Window on match days: 18:00–23:59 WAT.</span>
                            </p>
                        </header>

                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-[3rem] -z-10" />
                            <div className="py-8">
                                <TriviaPlay pack="FC" />
                            </div>
                        </div>

                        {knockout?.match && (
                            <section className="mx-auto w-full max-w-xl rounded-3xl border border-primary/20 bg-card shadow-xl overflow-hidden" aria-labelledby="ko-heading">
                                <div className="bg-primary/5 px-6 py-4 border-b border-primary/10">
                                    <div className="flex items-center justify-between">
                                        <h2 id="ko-heading" className="text-lg font-bold text-primary uppercase tracking-wider">
                                            Knockout Match
                                        </h2>
                                        <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold animate-pulse">
                                            LIVE
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <p className="text-sm font-medium text-muted-foreground mb-6">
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
                                            <fieldset>
                                                <legend className="font-heading text-2xl mb-4">{knockout.question.stem}</legend>
                                                <div className="grid gap-3">
                                                    {knockout.question.options.map((opt, i) => (
                                                        <label
                                                            key={i}
                                                            className={`group flex min-h-14 items-center gap-4 rounded-2xl border p-2 pr-4 transition-all duration-200 cursor-pointer ${
                                                                pick === i
                                                                    ? "border-primary bg-primary/10 shadow-md shadow-primary/5 scale-[1.02]"
                                                                    : "border-border bg-background hover:border-primary/30 hover:bg-accent"
                                                            }`}
                                                        >
                                                            <input type="radio" name="ko" checked={pick === i} onChange={() => setPick(i)} className="sr-only" />
                                                            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-bold transition-colors ${
                                                                pick === i
                                                                    ? "bg-primary text-primary-foreground"
                                                                    : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                                                            }`}>
                                                                {["A", "B", "C", "D"][i]}
                                                            </span>
                                                            <span className={`text-base font-medium ${pick === i ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                                                                {opt}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </fieldset>
                                            <Button type="submit" size="lg" className="w-full h-14 rounded-2xl text-lg shadow-lg shadow-primary/20" disabled={pick == null}>
                                                Lock knockout answer
                                            </Button>
                                        </form>
                                    )}
                                </div>
                            </section>
                        )}

                        {fc && (
                            <section aria-labelledby="fc-qual" className="mx-auto w-full max-w-xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <h2 id="fc-qual" className="font-heading text-2xl text-foreground">
                                        Qualification Table
                                    </h2>
                                    <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                                </div>
                                <div className="rounded-3xl border border-border bg-card shadow-sm overflow-hidden">
                                    <div className="bg-muted/30 px-6 py-3 border-b border-border flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        <span>Player</span>
                                        <span>Stats</span>
                                    </div>
                                    <ol className="divide-y divide-border">
                                        {board.length === 0 ? (
                                            <li className="p-8 text-center text-muted-foreground text-sm">No qualified players yet.</li>
                                        ) : board.map((row) => (
                                            <li key={row.userId} className="flex min-h-14 items-center justify-between px-6 py-3 transition-colors hover:bg-accent/50">
                                                <span className="font-bold flex items-center gap-3">
                                                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-xs text-primary border border-primary/20">{row.rank}</span>
                                                    {row.displayName}
                                                </span>
                                                <span className="font-medium text-muted-foreground text-right text-sm">
                                                    <span className="text-foreground font-bold text-base">{row.points}</span> pts
                                                    <span className="hidden sm:inline"> · {row.qualifiedDays} days</span>
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </section>
                        )}
                    </main>
                </div>
            </div>
        </RouteGuard>
    );
}
