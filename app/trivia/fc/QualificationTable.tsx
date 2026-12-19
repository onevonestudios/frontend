import type { TriviaLeaderboardRow } from "@/lib/redux/features/trivia/triviaApiSlice";

export function QualificationTable({ rows, loading, failed }: {
    rows: TriviaLeaderboardRow[];
    loading?: boolean;
    failed?: boolean;
}) {
    return (
        <section aria-labelledby="fc-qual" className="min-w-0">
            <h2 id="fc-qual" className="mb-4 text-3xl font-extrabold tracking-[-.065em]">
                Qualification Table<span className="text-primary">.</span>
            </h2>
            <div className="overflow-hidden rounded-[20px] border border-[#dfe5ec]">
                <table className="w-full text-right text-sm tabular-nums">
                    <thead className="bg-[#e3d8ff] text-[10px] uppercase tracking-widest">
                        <tr>
                            <th className="p-4 text-left">Player</th>
                            <th>Days</th>
                            <th className="p-4">Pts</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!rows.length && (
                            <tr><td colSpan={3} className="p-6 text-center text-[#506072]">
                                {loading ? "Loading standings…" : failed ? <span role="alert">Could not load standings.</span> : "No qualified players yet."}
                            </td></tr>
                        )}
                        {rows.map((row) => (
                            <tr key={row.userId} className="border-t border-[#edf0f4]">
                                <th scope="row" className="p-3 text-left">
                                    <span className="flex items-center gap-2 [overflow-wrap:anywhere]">
                                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#baf4e8] text-xs">{row.rank}</span>
                                        {row.displayName}
                                    </span>
                                </th>
                                <td>{row.qualifiedDays}</td>
                                <td className="px-4 text-base font-extrabold">{row.points}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
