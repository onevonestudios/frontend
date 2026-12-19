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
            <div className="flex items-end justify-between gap-2 text-[11px] font-bold text-slate-700">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-teal-800">{player1Name}</span>
                    <span className="shrink-0 tabular-nums text-base font-black text-teal-800">{p1}%</span>
                </div>
                <div className="flex min-w-0 items-center gap-1.5 text-right">
                    <span className="shrink-0 tabular-nums text-base font-black text-violet-800">{p2}%</span>
                    <span className="truncate text-violet-800">{player2Name}</span>
                </div>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                    className="h-full bg-teal-500 transition-all duration-500 ease-out"
                    style={{ width: `${p1}%` }}
                />
                <div
                    className="h-full bg-violet-400 transition-all duration-500 ease-out"
                    style={{ width: `${p2}%` }}
                />
            </div>
            <p className="text-center text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                {poll?.totalVotes ?? 0} vote{(poll?.totalVotes ?? 0) === 1 ? "" : "s"}
                {readOnly ? " · Final totals" : " · Live crowd"}
            </p>
        </div>
    );

    return (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <p className="relative text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                {readOnly ? "Results" : "Who wins?"}
            </p>
            <h3 className="relative mt-0.5 text-2xl font-extrabold normal-case tracking-[-.055em] text-[#101d30]">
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
                            "flex flex-col items-center gap-1.5 rounded-xl min-w-0 px-2 py-5 transition-colors [overflow-wrap:anywhere]",
                            "bg-[#baf4e8] hover:bg-teal-200",
                            "disabled:pointer-events-none disabled:opacity-40",
                        )}
                    >
                        <Avatar className="size-10 border border-slate-200">
                            <AvatarImage src={p1Avatar || ""} alt="" />
                            <AvatarFallback className="bg-primary/15 text-[10px] font-black text-teal-800">
                                {initials(player1Name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="line-clamp-2 text-center text-sm font-bold leading-tight text-slate-800">
                            {player1Name}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-teal-800">Pick A</span>
                    </button>
                    <button
                        type="button"
                        disabled={disabled || isVoting}
                        onClick={() => onVote("PLAYER2")}
                        className={cn(
                            "flex flex-col items-center gap-1.5 rounded-xl min-w-0 px-2 py-5 transition-colors [overflow-wrap:anywhere]",
                            "bg-[#e3d8ff] hover:bg-violet-200",
                            "disabled:pointer-events-none disabled:opacity-40",
                        )}
                    >
                        <Avatar className="size-10 border border-slate-200">
                            <AvatarImage src={p2Avatar || ""} alt="" />
                            <AvatarFallback className="bg-accent-purple/15 text-[10px] font-black text-violet-800">
                                {initials(player2Name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="line-clamp-2 text-center text-sm font-bold leading-tight text-slate-800">
                            {player2Name}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-violet-800">Pick B</span>
                    </button>
                </div>
            ) : (
                resultsBlock
            )}
        </div>
    );
}
