"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { SpectatorPollDto } from "@/lib/redux/features/leagues/leaguesApiSlice";

interface WinPollCardProps {
    player1Name: string;
    player2Name: string;
    p1Avatar: string | null;
    p2Avatar: string | null;
    poll: SpectatorPollDto | undefined;
    disabled: boolean;
    onVote: (choice: "PLAYER1" | "PLAYER2") => void;
    isVoting: boolean;
    /** After the match: show totals only, no voting. */
    readOnly?: boolean;
}

function initials(name: string) {
    return name.slice(0, 2).toUpperCase();
}

export function WinPollCard({
    player1Name,
    player2Name,
    p1Avatar,
    p2Avatar,
    poll,
    disabled,
    onVote,
    isVoting,
    readOnly = false,
}: WinPollCardProps) {
    const voted = !!poll?.myChoice;
    const p1 = poll?.percentPlayer1 ?? 0;
    const p2 = poll?.percentPlayer2 ?? 0;

    const resultsBlock = (
        <div className="relative mt-3 space-y-3">
            <div className="flex items-end justify-between gap-2 text-[11px] font-bold text-white/80">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-primary">{player1Name}</span>
                    <span className="shrink-0 tabular-nums text-base font-black text-primary">{p1}%</span>
                </div>
                <div className="flex min-w-0 items-center gap-1.5 text-right">
                    <span className="shrink-0 tabular-nums text-base font-black text-accent-coral">{p2}%</span>
                    <span className="truncate text-accent-coral">{player2Name}</span>
                </div>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                    className="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-500 ease-out"
                    style={{ width: `${p1}%` }}
                />
                <div
                    className="h-full bg-gradient-to-l from-accent-coral to-accent-purple/90 transition-all duration-500 ease-out"
                    style={{ width: `${p2}%` }}
                />
            </div>
            <p className="text-center text-[9px] font-semibold uppercase tracking-wider text-white/45">
                {poll?.totalVotes ?? 0} vote{(poll?.totalVotes ?? 0) === 1 ? "" : "s"}
                {readOnly ? " · Final totals" : " · Live crowd"}
            </p>
        </div>
    );

    return (
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f19] p-3 shadow-[0_0_40px_-12px_hsl(168_100%_41%/0.25)] sm:p-4">
            <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" aria-hidden />
            <p className="relative text-[9px] font-black uppercase tracking-[0.2em] text-white/50">
                {readOnly ? "Results" : "Who wins?"}
            </p>
            <h3 className="relative mt-0.5 text-xs font-black uppercase tracking-tight text-white">
                {readOnly ? "Crowd prediction" : "Match prediction"}
            </h3>

            {readOnly ? (
                resultsBlock
            ) : !voted ? (
                <div className="relative mt-3 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        disabled={disabled || isVoting}
                        onClick={() => onVote("PLAYER1")}
                        className={cn(
                            "flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 transition-all",
                            "hover:border-primary/50 hover:bg-primary/10",
                            "disabled:pointer-events-none disabled:opacity-40",
                        )}
                    >
                        <Avatar className="size-10 border border-white/10">
                            <AvatarImage src={p1Avatar || ""} alt="" />
                            <AvatarFallback className="bg-primary/20 text-[10px] font-black text-primary">
                                {initials(player1Name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="line-clamp-2 text-center text-[11px] font-bold leading-tight text-white/90">
                            {player1Name}
                        </span>
                        <span className="text-[8px] font-black uppercase tracking-widest text-primary">Pick A</span>
                    </button>
                    <button
                        type="button"
                        disabled={disabled || isVoting}
                        onClick={() => onVote("PLAYER2")}
                        className={cn(
                            "flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 transition-all",
                            "hover:border-accent-purple/50 hover:bg-accent-purple/10",
                            "disabled:pointer-events-none disabled:opacity-40",
                        )}
                    >
                        <Avatar className="size-10 border border-white/10">
                            <AvatarImage src={p2Avatar || ""} alt="" />
                            <AvatarFallback className="bg-accent-purple/20 text-[10px] font-black text-accent-purple">
                                {initials(player2Name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="line-clamp-2 text-center text-[11px] font-bold leading-tight text-white/90">
                            {player2Name}
                        </span>
                        <span className="text-[8px] font-black uppercase tracking-widest text-accent-purple">Pick B</span>
                    </button>
                </div>
            ) : (
                resultsBlock
            )}
        </div>
    );
}
