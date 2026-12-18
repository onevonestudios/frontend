import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import story from "@/components/landing/story.module.css";
import s from "./publicScores.module.css";

type Group = { matches: readonly unknown[]; counts: { live: number } };

export function ScoresHeader({ groups, signedIn }: { groups?: readonly Group[]; signedIn: boolean }) {
  const total = groups?.reduce((sum, group) => sum + group.matches.length, 0);
  const live = groups?.reduce((sum, group) => sum + group.counts.live, 0);
  return (
    <header className={s.header}>
      <div>
        <p className={story.label}>Match centre</p>
        <h1>Scores <span className="text-gradient-primary">&amp; fixtures.</span></h1>
      </div>
      <div className={s.summary}>
        <dl aria-label="Selected fixtures" aria-live="polite">
          <div><dt>Matches</dt><dd>{total ?? "—"}</dd></div>
          <div><dt>Live now</dt><dd>{live ?? "—"}</dd></div>
        </dl>
        <Link className={story.cta} href={signedIn ? "/feed" : "/watch"}>
          {signedIn ? "Personalized feed" : "Watch live"} <ArrowUpRight size={17} />
        </Link>
      </div>
    </header>
  );
}
