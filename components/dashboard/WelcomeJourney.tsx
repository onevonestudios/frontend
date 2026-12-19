import Link from "next/link";
import { ArrowRight, MessageSquare, Trophy } from "lucide-react";
import { EXTERNAL_LINKS } from "@/lib/constants/site";
import { MatchdayHeading } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";

export function WelcomeJourney() {
  const hasDiscord = EXTERNAL_LINKS.discord !== "#";
  return (
    <div className={s.page}>
      <MatchdayHeading label="Matchday welcome" title="Welcome to the pitch">
        Find a league that fits your level and meet the players you’ll face this season.
      </MatchdayHeading>
      <div className={s.grid}>
        <section className={s.ticket}>
          <div className={s.body}>
            <span className={s.crest}><Trophy /></span>
            <div><p className={s.label}>01 / Competition</p><h2>Explore leagues</h2></div>
          </div>
          <div className={s.stub}>
            <Link href="/leagues" className={s.primary}>Browse leagues <ArrowRight size={16} /></Link>
            <Link href="/getting-started" className="hover:underline">Learn about tiers</Link>
          </div>
        </section>
        <section className={s.ticket}>
          <div className={s.body}>
            <span className={s.crest}><MessageSquare /></span>
            <div><p className={s.label}>02 / Community</p><h2>Meet players</h2></div>
          </div>
          <div className={s.stub}>
            <Link href={hasDiscord ? EXTERNAL_LINKS.discord : "/community"} className={s.primary}>
              {hasDiscord ? "Join Discord" : "Visit community"} <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
      <section className={s.panel}>
        <h2>Active leagues<span>.</span></h2>
        <p className="my-3 text-sm text-slate-600">Check your fixtures or discover your first league.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/my-leagues" className={s.primary}>My leagues</Link>
          <Link href="/leagues" className={s.secondary}>Discover leagues</Link>
        </div>
      </section>
      <nav aria-label="Player shortcuts" className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/profile">Profile</Link>
        <Link href="/champions-league">Champions League</Link>
        <Link href="/champions-league/bracket">Leaderboards</Link>
        <Link href="/store">Store</Link>
      </nav>
    </div>
  );
}
