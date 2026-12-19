import { Crown } from "lucide-react";
import type { ChampionsLeagueMatchDto } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";

type Props = { match: ChampionsLeagueMatchDto; currentUserId?: string; isFinal?: boolean };

export function BracketScore({ match, currentUserId, isFinal }: Props) {
    const completed = match.status === "COMPLETED";
    const penalties = match.player1PenaltyScore != null && match.player2PenaltyScore != null;
    return (
        <div className="divide-y divide-white/15 bg-[#101d30] text-white">
            {(["player1", "player2"] as const).map((side) => {
                const id = match[`${side}Id`];
                const name = match[side]?.profile?.displayName ?? "TBD";
                const score = match[`${side}Score`];
                const winner = completed && !!id && match.winnerId === id;
                return (
                    <div key={side} className="flex items-center gap-2 px-3 py-3">
                        <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-lg text-[11px] font-extrabold text-[#101d30] ${side === "player1" ? "bg-[#baf4e8]" : "bg-[#e3d8ff]"}`}>
                            {name.slice(0, 2).toUpperCase()}
                        </span>
                        <span className={`truncate text-sm ${winner ? "font-bold text-[#baf4e8]" : "font-medium"}`} title={name}>
                            {name}
                        </span>
                        {id && id === currentUserId && <span className="text-[10px]">(You)</span>}
                        {winner && isFinal && <Crown aria-label="Champion" className="size-4 shrink-0 text-amber-300" />}
                        <strong className="ml-auto whitespace-nowrap text-lg tabular-nums tracking-tight">
                            {score == null ? (completed ? "TBD" : "—") : score}
                            {score != null && penalties && ` (${match[`${side}PenaltyScore`]})`}
                        </strong>
                    </div>
                );
            })}
        </div>
    );
}
