"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleHelp, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    useGetTriviaTodayQuery,
    useLockTriviaAnswerMutation,
    useStopVasTriviaMutation,
    useUnlockTriviaTodayMutation,
    type TriviaPack,
} from "@/lib/redux/features/trivia/triviaApiSlice";
import { toast } from "sonner";

const LABELS = ["A", "B", "C", "D"] as const;

export function TriviaPlay({ pack }: { pack: TriviaPack }) {
    const liveId = useId();
    const { data, isLoading, error, refetch } = useGetTriviaTodayQuery(pack);
    const [unlock, { isLoading: unlocking }] = useUnlockTriviaTodayMutation();
    const [lock, { isLoading: locking }] = useLockTriviaAnswerMutation();
    const [stopVas] = useStopVasTriviaMutation();
    const [selected, setSelected] = useState<number | null>(null);
    const [confirming, setConfirming] = useState(false);

    useEffect(() => {
        setSelected(null);
        setConfirming(false);
    }, [data?.question?.index, data?.attempt?.id]);

    if (isLoading) {
        return (
            <div className="flex items-center gap-2 text-muted-foreground" role="status">
                <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
                Loading today’s questions…
            </div>
        );
    }

    if (error || !data) {
        return (
            <p className="text-base text-red-800" role="alert">
                Could not load trivia. Sign in and try again.
            </p>
        );
    }

    const onUnlock = async () => {
        try {
            await unlock(pack).unwrap();
        } catch (err) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Could not unlock today";
            toast.error(msg);
        }
    };

    const onLock = async () => {
        if (selected == null) return;
        try {
            await lock({ pack, displayIndex: selected }).unwrap();
            setConfirming(false);
            setSelected(null);
        } catch (err) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Could not lock answer";
            toast.error(msg);
        }
    };

    return (
        <div className="space-y-6 max-w-xl mx-auto w-full">
            {!data.unlocked ? (
                <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background p-6 shadow-xl sm:p-8">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                        <svg className="size-48" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2z"/></svg>
                    </div>
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 mb-6">
                            <span className="size-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-xs font-bold uppercase tracking-wider text-primary">FC Challenge</span>
                        </div>

                        <h2 className="font-heading text-4xl leading-tight mb-2">Ready for today&apos;s match?</h2>
                        <p className="text-muted-foreground mb-8">
                            {data.billing.dayCounts ? "Today&apos;s score counts toward the season standings." : "Practice mode active."}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Entry Fee</p>
                                <p className="text-2xl font-bold">{data.billing.feeCoins} <span className="text-base font-normal text-muted-foreground">coins</span></p>
                            </div>
                            <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Balance</p>
                                <p className="text-2xl font-bold text-primary">{data.billing.balanceCoins} <span className="text-base font-normal text-muted-foreground">coins</span></p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            size="lg"
                            onClick={onUnlock}
                            disabled={unlocking}
                            className="w-full h-16 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300"
                        >
                            {unlocking ? (
                                <span className="flex items-center gap-2"><Loader2 className="size-5 animate-spin" /> Unlocking Match…</span>
                            ) : (
                                `Pay ${data.billing.feeCoins} coins to enter`
                            )}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
                    <div className="bg-muted/30 px-6 py-4 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <span className="text-xs font-bold uppercase tracking-wider">FC</span>
                            </div>
                            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Trivia Match</span>
                        </div>
                        {data.attempt && (
                            <div className="flex items-center gap-2 rounded-full bg-background px-3 py-1 border border-border shadow-sm">
                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Score</span>
                                <span className="font-heading text-xl text-primary">{data.attempt.score}</span>
                            </div>
                        )}
                    </div>

                    <div className="p-6 sm:p-8">
                        <div aria-live="polite" aria-atomic="true" id={liveId} className="min-h-8 mb-6">
                            {data.lastResult?.correct === true && (
                                <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-100 p-4 dark:bg-emerald-950/30 dark:border-emerald-900/50">
                                    <div className="mt-0.5 rounded-full bg-emerald-100 p-1 dark:bg-emerald-900/50">
                                        <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                                    </div>
                                    <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                                        <span className="font-bold">Correct!</span>
                                        {data.lastResult.explanation ? ` ${data.lastResult.explanation}` : ""}
                                    </p>
                                </div>
                            )}
                            {data.lastResult?.correct === false && (
                                <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 p-4 dark:bg-red-950/30 dark:border-red-900/50">
                                    <div className="mt-0.5 rounded-full bg-red-100 p-1 dark:bg-red-900/50">
                                        <XCircle className="size-5 text-red-600 dark:text-red-400" aria-hidden />
                                    </div>
                                    <p className="text-sm font-medium text-red-800 dark:text-red-200">
                                        <span className="font-bold">Incorrect.</span>
                                        {data.lastResult.explanation ? ` ${data.lastResult.explanation}` : ""}
                                    </p>
                                </div>
                            )}
                        </div>

                        {data.attempt?.completed ? (
                            <div className="py-8 text-center animate-in fade-in zoom-in duration-500">
                                <div className="inline-flex items-center justify-center rounded-full bg-primary/10 px-4 py-1.5 mb-6 border border-primary/20">
                                    <span className="text-sm font-bold uppercase tracking-widest text-primary">Match Complete</span>
                                </div>
                                <div className="relative inline-block mb-6">
                                    <div className="absolute inset-0 bg-primary blur-[30px] opacity-10" />
                                    <p className="relative font-heading text-8xl leading-none drop-shadow-sm">
                                        {data.attempt.score}
                                        <span className="text-4xl text-muted-foreground">/{data.attempt.total}</span>
                                    </p>
                                </div>
                                <p className="text-base font-medium text-muted-foreground mb-8">
                                    That&apos;s a wrap for today&apos;s FC Challenge.<br/>
                                    Come back after midnight WAT for the next match.
                                </p>
                                <Button size="lg" variant="outline" className="h-14 rounded-2xl w-full" onClick={() => refetch()}>
                                    Refresh standings
                                </Button>
                            </div>
                        ) : data.question && data.attempt ? (
                            <form
                                className="space-y-8"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    if (!confirming) {
                                        setConfirming(true);
                                        return;
                                    }
                                    void onLock();
                                }}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                                        <span>Question {data.question.index + 1}</span>
                                        <span>{data.attempt.total} Total</span>
                                    </div>
                                    <div className="flex gap-1.5" aria-hidden>
                                        {Array.from({ length: data.attempt.total }).map((_, i) => (
                                            <span
                                                key={i}
                                                className={`h-2 flex-1 rounded-full transition-colors duration-500 ${
                                                    i < (data.question?.index ?? 0)
                                                        ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                                                        : i === data.question?.index
                                                            ? "bg-primary/40 animate-pulse"
                                                            : "bg-muted"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <fieldset>
                                    <legend className="font-heading text-2xl sm:text-3xl leading-snug mb-6">{data.question.stem}</legend>
                                    <div className="grid gap-3">
                                        {data.question.options.map((opt, i) => (
                                            <label
                                                key={`${data.question?.index}-${i}`}
                                                className={cn(
                                                    "group relative flex min-h-16 items-center gap-4 rounded-2xl border p-2 pr-4 text-left transition-all duration-200 cursor-pointer select-none",
                                                    "focus-within:ring-4 focus-within:ring-primary/20",
                                                    selected === i
                                                        ? "border-primary bg-primary/5 shadow-md shadow-primary/5 scale-[1.02]"
                                                        : "border-border bg-card hover:border-primary/30 hover:bg-accent hover:scale-[1.01]"
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name="trivia-option"
                                                    value={i}
                                                    checked={selected === i}
                                                    onChange={() => {
                                                        setSelected(i);
                                                        setConfirming(false);
                                                    }}
                                                    className="sr-only"
                                                />
                                                <span className={cn(
                                                    "flex size-12 shrink-0 items-center justify-center rounded-xl font-bold text-lg transition-colors",
                                                    selected === i
                                                        ? "bg-primary text-primary-foreground shadow-inner"
                                                        : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                                                )}>
                                                    {LABELS[i]}
                                                </span>
                                                <span className={cn(
                                                    "text-base font-medium transition-colors",
                                                    selected === i ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                                                )}>
                                                    {opt}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                <div className="space-y-3">
                                    <Button
                                        type="submit"
                                        disabled={selected == null || locking}
                                        size="lg"
                                        className={cn(
                                            "w-full h-16 text-lg font-bold rounded-2xl transition-all shadow-lg",
                                            confirming
                                                ? "bg-amber-500 hover:bg-amber-600 text-amber-950 shadow-amber-500/20"
                                                : "shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
                                        )}
                                    >
                                        {locking ? (
                                            <span className="flex items-center gap-2"><Loader2 className="size-5 animate-spin" /> Locking…</span>
                                        ) : confirming ? (
                                            `Tap to lock ${LABELS[selected ?? 0]}`
                                        ) : (
                                            "Lock Answer"
                                        )}
                                    </Button>
                                    {confirming && (
                                        <p className="text-center text-sm font-medium text-amber-600 dark:text-amber-500 animate-in fade-in slide-in-from-top-2">
                                            Final answer? Tap again to confirm.
                                        </p>
                                    )}
                                </div>
                            </form>
                        ) : null}
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground flex items-start gap-2">
                    <CircleHelp className="size-4 mt-0.5 shrink-0" aria-hidden />
                    <span>
                        Feature phone? Text <strong className="text-foreground">PLAY</strong> to the short code. <strong className="text-foreground">STOP</strong> cancels airtime; coins you already bought stay.{" "}
                        <Link href="/wallet" className="font-semibold text-primary hover:underline underline-offset-4 decoration-primary/50 transition-colors">
                            Manage coins
                        </Link>
                    </span>
                </p>
                {data.season?.id && (
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="shrink-0 rounded-xl"
                        onClick={async () => {
                            try {
                                await stopVas({ vasSeasonId: data.season.id }).unwrap();
                                toast.success("Airtime charges stopped. Coins you already bought stay.");
                            } catch (err) {
                                toast.error((err as { data?: { message?: string } })?.data?.message || "Could not stop");
                            }
                        }}
                    >
                        Stop daily airtime
                    </Button>
                )}
            </div>
        </div>
    );
}
