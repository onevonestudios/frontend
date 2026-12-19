import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MatchHistoryEntry } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getLeaguePath } from "@/types/league";

export function RecentMatches({ matchHistory }: { matchHistory: MatchHistoryEntry[] }) {
    const recentForm = matchHistory.slice(0, 5).map(({ result }) =>
        result === "win" ? "W" : result === "loss" ? "L" : "D",
    );

    return (
        <div className="min-w-0 space-y-6">
            <div className="rounded-[20px] border border-[#dfe5ec] p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-6">
                    <h2 className="text-2xl font-extrabold tracking-[-.055em]">Recent Form<span className="text-primary">.</span></h2>
                </div>
                <div className="flex gap-2">
                    {recentForm.length > 0 ? (
                        recentForm.map((result, index) => (
                            <div
                                key={`${result}-${index}`}
                                className={cn(
                                    "grid h-12 flex-1 place-items-center rounded-xl text-sm font-extrabold",
                                    result === "W" ? "bg-[#baf4e8]" : result === "L" ? "bg-[#ffc5c0]" : "bg-[#e3d8ff]",
                                )}
                            >
                                {result}
                            </div>
                        ))
                    ) : (
                        <p className="text-sm font-medium text-[#506072] w-full text-center py-4">No recent matches yet.</p>
                    )}
                </div>
            </div>

            <div className="rounded-[20px] border border-[#dfe5ec] p-4 sm:p-6">
                <h2 className="mb-6 text-2xl font-extrabold tracking-[-.055em]">Recent Results<span className="text-primary">.</span></h2>
                <div className="space-y-4">
                    {matchHistory.length === 0 ? (
                        <p className="text-sm font-medium text-[#506072] text-center py-8">
                            No recent results yet.
                        </p>
                    ) : (
                        matchHistory.map((entry) => {
                            const league = entry.match?.league;
                            return (
                                <div
                                    key={entry.id}
                                    className="rounded-2xl bg-[#eff8f6] p-4 even:bg-[#f3efff]"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-[#101d30] truncate">
                                                {league?.name || "Competition"}
                                            </p>
                                            <p className="mt-1 text-xs font-medium text-[#506072]">
                                                {new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={cn(
                                                "px-3 py-1 text-[10px] font-black uppercase tracking-widest border-none shrink-0",
                                                entry.result === "win"
                                                    ? "bg-[#baf4e8] text-[#075446]"
                                                    : entry.result === "loss"
                                                    ? "bg-red-100 text-red-800"
                                                    : "bg-muted text-[#506072]",
                                            )}
                                        >
                                            {entry.result}
                                        </Badge>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-lg font-black font-heading text-[#101d30]">
                                            {entry.score || "-"}
                                        </p>
                                        {league?.id && (
                                            <Link
                                                href={getLeaguePath(league.id, {})}
                                                className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#087462] hover:underline"
                                            >
                                                View league
                                                <ExternalLink className="size-3" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
