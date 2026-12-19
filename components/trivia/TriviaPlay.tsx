"use client";

import { useId, useState } from "react";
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
    type TriviaQuestionView,
} from "@/lib/redux/features/trivia/triviaApiSlice";
import { toast } from "sonner";

import { LABELS, TriviaQuestion } from "./TriviaQuestion";

export function TriviaPlay({ pack }: { pack: TriviaPack }) {
    const liveId = useId();
    const { data, isLoading, error, refetch } = useGetTriviaTodayQuery(pack);
    const [unlock, { isLoading: unlocking }] = useUnlockTriviaTodayMutation();
    const [lock, { isLoading: locking }] = useLockTriviaAnswerMutation();
    const [stopVas] = useStopVasTriviaMutation();
    if (isLoading) {
        return (
            <div className="flex items-center gap-2 text-[#506072]" role="status">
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

    return (
        <div className="w-full space-y-5 text-[#101d30] [overflow-wrap:anywhere]">
            {!data.unlocked ? (
                <div className="overflow-hidden rounded-[20px] bg-[#baf4e8]">
                    <div className="bg-[repeating-linear-gradient(115deg,transparent_0_14px,#ffffff40_14px_24px)] p-5 sm:p-8">
                        <p className="mb-4 text-xs font-bold uppercase tracking-widest">FC Challenge</p>
                        <h2 className="mb-2 text-3xl font-extrabold leading-tight tracking-[-.06em] sm:text-4xl">Ready for today&apos;s match?</h2>
                        <p className="text-sm">
                            {data.billing.dayCounts ? "Today’s score counts toward the season standings." : "Practice mode active."}
                        </p>
                        <dl className="mt-6 grid grid-cols-2 gap-3">
                            {[
                                { label: "Entry fee", coins: data.billing.feeCoins },
                                { label: "Balance", coins: data.billing.balanceCoins },
                            ].map(({ label, coins }) => (
                                <div key={label} className="rounded-2xl bg-white/80 p-4">
                                    <dt className="text-[10px] font-bold uppercase tracking-widest">{label}</dt>
                                    <dd className="mt-1 text-2xl font-extrabold tracking-tight">{coins} <span className="text-sm font-medium">coins</span></dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <div className="border-t border-dashed border-[#101d30]/40 bg-white/40 p-5 sm:px-8">
                        <Button type="button" size="lg" onClick={onUnlock} disabled={unlocking}
                            className="min-h-12 w-full whitespace-normal rounded-full bg-[#101d30] text-base font-bold text-white hover:bg-[#087462]">
                            {unlocking ? (
                                <span className="flex items-center gap-2"><Loader2 className="size-5 animate-spin" /> Unlocking Match…</span>
                            ) : (
                                `Pay ${data.billing.feeCoins} coins to enter`
                            )}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="overflow-hidden rounded-[20px] border border-[#dfe5ec] bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#101d30]/30 bg-[#baf4e8] px-5 py-4">
                        <div className="flex items-center gap-2">
                            <div className="inline-flex size-8 items-center justify-center rounded-full bg-[#101d30] text-white">
                                <span className="text-xs font-bold uppercase tracking-wider">FC</span>
                            </div>
                            <span className="text-sm font-semibold text-[#506072] uppercase tracking-wider">Trivia Match</span>
                        </div>
                        {data.attempt && (
                            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#506072]">Score</span>
                                <span className="text-xl font-extrabold">{data.attempt.score}</span>
                            </div>
                        )}
                    </div>

                    <div className="p-6 sm:p-8">
                        <div aria-live="polite" aria-atomic="true" id={liveId} className="mb-6 empty:hidden">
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
                                <div className="inline-flex items-center justify-center rounded-full bg-[#baf4e8] px-4 py-1.5 mb-6">
                                    <span className="text-sm font-bold uppercase tracking-widest text-[#087462]">Match Complete</span>
                                </div>
                                <div className="relative mb-6">
                                    <div className="absolute inset-0 bg-primary blur-[30px] opacity-10" />
                                    <p className="relative text-7xl font-extrabold leading-none tracking-tighter">
                                        {data.attempt.score}
                                        <span className="text-4xl text-[#506072]">/{data.attempt.total}</span>
                                    </p>
                                </div>
                                <p className="text-base font-medium text-[#506072] mb-8">
                                    That&apos;s a wrap for today&apos;s FC Challenge.<br/>
                                    Come back after midnight WAT for the next match.
                                </p>
                                <Button size="lg" variant="outline" className="h-12 rounded-full w-full bg-white text-[#101d30]" onClick={() => refetch()}>
                                    Refresh standings
                                </Button>
                            </div>
                        ) : data.question && data.attempt ? (
                            <AnswerForm
                                key={`${data.attempt.id}:${data.question.index}`}
                                question={data.question}
                                total={data.attempt.total}
                                locking={locking}
                                onAnswer={(displayIndex) => lock({ pack, displayIndex }).unwrap()}
                            />
                        ) : null}
                    </div>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#f3efff] p-5">
                <p className="text-sm text-[#506072] flex items-start gap-2">
                    <CircleHelp className="size-4 mt-0.5 shrink-0" aria-hidden />
                    <span>
                        Feature phone? Text <strong className="text-[#101d30]">PLAY</strong> to the short code. <strong className="text-[#101d30]">STOP</strong> cancels airtime; coins you already bought stay.{" "}
                        <Link href="/wallet" className="font-semibold text-[#087462] hover:underline underline-offset-4 decoration-primary/50 transition-colors">
                            Manage coins
                        </Link>
                    </span>
                </p>
                {data.season?.id && (
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="shrink-0 rounded-full bg-white text-[#101d30] hover:bg-[#e3d8ff]"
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

function AnswerForm({ question, total, locking, onAnswer }: {
    question: TriviaQuestionView;
    total: number;
    locking: boolean;
    onAnswer: (index: number) => Promise<unknown>;
}) {
    const [selected, setSelected] = useState<number | null>(null);
    const [confirming, setConfirming] = useState(false);

    const onLock = async () => {
        if (selected == null) return;
        try {
            await onAnswer(selected);
            setConfirming(false);
            setSelected(null);
        } catch (err) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Could not lock answer";
            toast.error(msg);
        }
    };

    return (
        <form
            className="space-y-8"
            onSubmit={(e) => {
                e.preventDefault();
                if (selected == null || locking) return;
                if (!confirming) {
                    setConfirming(true);
                    return;
                }
                void onLock();
            }}
        >
            <div>
                <div className="flex items-center justify-between mb-3 text-sm font-bold uppercase tracking-wider text-[#506072]">
                    <span>Question {question.index + 1}</span>
                    <span>{total} Total</span>
                </div>
                <div className="flex gap-1.5" aria-hidden>
                    {Array.from({ length: total }).map((_, i) => (
                        <span
                            key={i}
                            className={`h-2 flex-1 rounded-full transition-colors duration-500 ${
                                i < (question.index)
                                    ? "bg-[#087462]"
                                    : i === question.index
                                        ? "bg-primary"
                                        : "bg-[#e3d8ff]"
                            }`}
                        />
                    ))}
                </div>
            </div>

            <TriviaQuestion
                question={question}
                name="trivia-option"
                selected={selected}
                onSelect={(index) => {
                    setSelected(index);
                    setConfirming(false);
                }}
            />

            <div className="space-y-3">
                <Button
                    type="submit"
                    disabled={selected == null || locking}
                    size="lg"
                    className={cn(
                        "w-full h-12 text-base font-bold rounded-full",
                        confirming
                            ? "bg-[#e3d8ff] hover:bg-[#d6c8ff] text-[#101d30]"
                            : "bg-[#101d30] text-white hover:bg-[#087462]"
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
                    <p className="text-center text-sm font-medium text-[#506072] animate-in fade-in slide-in-from-top-2">
                        Final answer? Tap again to confirm.
                    </p>
                )}
            </div>
        </form>
    );
}
