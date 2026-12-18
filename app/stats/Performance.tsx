import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Swords } from "lucide-react";
import type {
    CareerTotalsResponse, CombinedStatisticsResponse, HeadToHeadResponse,
    MatchHistoryEntry, PlayerStatisticsEntry,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getLeaguePath } from "@/types/league";
import styles from "./performance.module.css";

export function CareerStrip({ stats, totals }: {
    stats?: CombinedStatisticsResponse;
    totals?: CareerTotalsResponse;
}) {
    const played = stats?.matchesPlayed ?? 0;
    const goals = stats?.goalsFor ?? 0;
    return (
        <section className={styles.strip} aria-label="Career summary">
            <div>
                <small>Win rate</small>
                <strong>{stats?.winRate ?? 0}%</strong>
                <p>{played} matches</p>
            </div>
            <div>
                <small>Goals scored</small>
                <strong>{goals.toLocaleString()}</strong>
                <p>{played ? (goals / played).toFixed(1) : "0"} per game</p>
            </div>
            <div>
                <small>Leagues</small>
                <strong>{totals?.leaguesWon ?? 0}</strong>
                <p>Won · {totals?.leaguesPlayed ?? 0} played</p>
            </div>
            <div>
                <small>Champions League</small>
                <strong>{totals?.championsLeaguesWon ?? 0}</strong>
                <p>Won · {totals?.championsLeaguesPlayed ?? 0} played</p>
            </div>
        </section>
    );
}

type LeagueRecord = PlayerStatisticsEntry & {
    league?: Parameters<typeof getLeaguePath>[1] & { name?: string; seasonStartDate?: string; createdAt?: string };
};

function startDate({ league }: LeagueRecord) {
    return new Date(league?.seasonStartDate || league?.createdAt || 0).getTime();
}

const pageSize = 5;

export function LeagueRecords({ records, loading, failed }: {
    records: LeagueRecord[];
    loading?: boolean;
    failed?: boolean;
}) {
    const [page, setPage] = useState(1);
    const pages = Math.ceil(records.length / pageSize);
    const current = Math.min(page, pages);
    const offset = (current - 1) * pageSize;
    const rows = [...records].sort((a, b) => startDate(b) - startDate(a)).slice(offset, offset + pageSize);

    return (
        <section>
            <h2 className={styles.title}>League performance<span>.</span></h2>
            <div className={styles.board}>
                {!records.length ? (
                    <div className={styles.empty}>
                        {loading ? "Loading league stats…" : failed ? <p role="alert">Could not load league stats.</p> : (
                            <>
                                <strong>No league stats yet.</strong>
                                <Link href="/leagues">Join a league to start your record ↗</Link>
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        <table className={styles.table} aria-label="League performance">
                            <thead>
                                <tr>
                                    <th>League</th>
                                    <th aria-label="Played">P</th>
                                    <th aria-label="Wins, draws, losses">W-D-L</th>
                                    <th aria-label="Goal difference">GD</th>
                                    <th aria-label="Points">Pts</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(row => {
                                    const name = row.league?.name ?? row.leagueId;
                                    const difference = row.goalsFor - row.goalsAgainst;
                                    return (
                                        <tr key={row.id}>
                                            <th scope="row">
                                                <Link href={getLeaguePath(row.leagueId, row.league ?? {})} aria-label={`Open ${name}`}>
                                                    {name} <ArrowUpRight size={14} />
                                                </Link>
                                            </th>
                                            <td>{row.matchesPlayed}</td>
                                            <td><b>{row.wins}</b>-{row.draws}-<em>{row.losses}</em></td>
                                            <td>{difference >= 0 ? "+" : ""}{difference}</td>
                                            <td>{row.points ?? (row.wins * 3 + row.draws)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {pages > 1 && (
                            <div className={styles.pager}>
                                <span>Showing {offset + 1}–{offset + rows.length} of {records.length}</span>
                                <button disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page">
                                    <ChevronLeft size={16} />
                                </button>
                                <button disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page">
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}

export function RivalRecord({ history, opponent, onSelect, record, loading, failed }: {
    history: MatchHistoryEntry[];
    opponent: string;
    onSelect: (id: string) => void;
    record?: HeadToHeadResponse;
    loading?: boolean;
    failed?: boolean;
}) {
    const rivals = new Map(history.map(({ match, opponentId }) => {
        const first = match?.player1;
        const player = first && "id" in first && first.id === opponentId ? first : match?.player2;
        return [opponentId, player?.profile?.displayName ?? opponentId];
    }));
    return (
        <section>
            <h2 className={styles.title}>Head-to-head<span>.</span></h2>
            <div className={styles.rivals}>
                <label htmlFor="rival">Select opponent</label>
                <select id="rival" value={opponent} onChange={event => onSelect(event.target.value)}>
                    <option value="">Choose a rival…</option>
                    {Array.from(rivals, ([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
                <div aria-live="polite">
                    {!opponent || !record ? (
                        <div className={styles.empty}>
                            <Swords size={30} />
                            {!opponent ? "Choose an opponent to compare results."
                                : loading ? "Loading results…"
                                : failed ? <p role="alert">Could not load your head-to-head record.</p>
                                : "No history with this opponent yet."}
                        </div>
                    ) : (
                        <>
                            <div className={styles.record}>
                                <div><strong>{record.wins}</strong>Wins</div>
                                <div><strong>{record.draws}</strong>Draws</div>
                                <div><strong>{record.losses}</strong>Losses</div>
                            </div>
                            {!!record.matches?.length && (
                                <>
                                    <p>Last 5 encounters</p>
                                    <div className={styles.results}>
                                        {record.matches.slice(0, 5).map(match => (
                                            <span key={match.id} data-result={match.result}>
                                                {match.result === "win" ? "W" : match.result === "loss" ? "L" : "D"} {match.score}
                                            </span>
                                        ))}
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
