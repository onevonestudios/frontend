import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import s from "./dashboardScores.module.css";

type Group = { matches: readonly unknown[]; counts: { live: number; completed: number } };

export function DashboardScoreboard({ groups, signedIn }: { groups?: readonly Group[]; signedIn: boolean }) {
  return (
    <header className={s.heading}>
      <div>
        <p>Match centre</p>
        <h1>Scores &amp; fixtures<span>.</span></h1>
        {signedIn && <Link href="/feed">Personalized feed <ArrowUpRight size={17} /></Link>}
      </div>
      <dl aria-label="Selected fixtures" aria-live="polite">
        <div><dt>Matches</dt><dd>{groups?.reduce((n, g) => n + g.matches.length, 0) ?? "—"}</dd></div>
        <div><dt>Live now</dt><dd>{groups?.reduce((n, g) => n + g.counts.live, 0) ?? "—"}</dd></div>
        <div><dt>Finished</dt><dd>{groups?.reduce((n, g) => n + g.counts.completed, 0) ?? "—"}</dd></div>
      </dl>
    </header>
  );
}
