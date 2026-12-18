import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import type { ChampionsLeagueDto } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";
import MatchBall from "./MatchBall";
import s from "./story.module.css";
import c from "./champions.module.css";

function ChampionshipCup() {
  return (
    <svg viewBox="0 0 400 390" className={c.trophy} aria-hidden="true">
      <defs>
        <linearGradient id="cup-metal">
          <stop stopColor="#496174" />
          <stop offset=".14" stopColor="#c4d5df" />
          <stop offset=".28" stopColor="#fff" />
          <stop offset=".46" stopColor="#a0b2be" />
          <stop offset=".6" stopColor="#495969" />
          <stop offset=".79" stopColor="#e5f6ff" />
          <stop offset="1" stopColor="#607689" />
        </linearGradient>
        <linearGradient id="cup-shade" x2="0" y2="1">
          <stop stopColor="#142435" stopOpacity=".45" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#00564d" stopOpacity=".54" />
        </linearGradient>
        <path id="bowl" d="M88 67Q200 84 312 67C301 182 270 222 219 246Q205 286 277 309H123Q195 286 181 246C130 222 99 182 88 67Z" />
      </defs>
      <ellipse cx="200" cy="370" rx="131" ry="9" fill="currentColor" opacity=".13" />
      <g fill="none" stroke="url(#cup-metal)" strokeWidth="17">
        <path d="M112 116C1 -42 -30 175 158 207" />
        <path d="M288 116C399 -42 430 175 242 207" />
      </g>
      <ellipse cx="200" cy="67" rx="112" ry="13" fill="currentColor" />
      <use href="#bowl" fill="url(#cup-metal)" />
      <use href="#bowl" fill="url(#cup-shade)" />
      <path d="M85 69Q200 86 315 69M177 247H223" stroke="var(--mint)" strokeWidth="9" fill="none" />
      <path d="M200 111l12 25 28 4-20 20 5 28-25-13-25 13 5-28-20-20 28-4Z" fill="white" />
      <path d="M118 308H282L300 362H100Z" fill="currentColor" />
      <path d="M102 356H298" stroke="var(--mint)" strokeWidth="5" />
      <text x="200" y="340" textAnchor="middle" fill="white" fontWeight="800" fontSize="21">oneVone</text>
    </svg>
  );
}

type League = Pick<ChampionsLeagueDto, "id" | "grandPrizeCoins" | "startDate" | "endDate">;

export default function ChampionsStory({ league }: { league?: League }) {
  const pool = league?.grandPrizeCoins ?? 15000;
  const bracket = league ? `/champions-league/bracket?championsLeagueId=${league.id}` : "/champions-league/bracket";
  return (
    <>
      <section data-scene="" className={`${s.scene} ${c.hero}`}>
        <h1>Champions <span className="text-gradient-primary">League</span></h1>
        <div className={c.center}>
          <ChampionshipCup />
          <div data-ball="" className={c.ball}><MatchBall /></div>
        </div>
        <div className={c.intro}>
          <p className={s.label}>Elite knockout</p>
          <p>16 players. Four rounds. One champion.</p>
          <Link className={s.cta} href={league ? bracket : "#qualification"}>
            {league ? "View bracket" : "How to qualify"} <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className={c.stats}>
          <p className={s.label}>{league ? "Prize pool" : "Sample prize pool"}</p>
          <strong>{pool.toLocaleString("en-US")}</strong> coins
          <p>Sponsor-backed · Free entry</p>
          {league?.startDate && league.endDate && (
            <p className="inline-flex items-center gap-2">
              <CalendarDays size={16} />
              {new Date(league.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              {" – "}
              {new Date(league.endDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
            </p>
          )}
        </div>
      </section>
      <section data-scene="" id="qualification" className={`${s.scene} ${s.chapter} ${c.qualify}`}>
        <div className={c.ticket}>
          <PromotionalCardVIP skillTier="CHAMPIONS" tierType="LEAGUE" valueCoins={pool}
            currency="USD" status="INVITE ONLY" label="Champions League Qualification Pass" />
          <div data-ball="" className={c.seal} />
        </div>
        <div className={s.copy}>
          <p className={s.label}>01 / Qualification</p>
          <h2>Earn your <span className="text-gradient-primary">pass.</span></h2>
          <p>Finish in the top four of an Elite division to earn a Champions League pass. Surrender it to enter, or trade it with another Elite player.</p>
          <div className="flex flex-wrap gap-x-6">
            <Link className={s.link} href="/leagues">Find a league <ArrowUpRight size={18} /></Link>
            <Link className={s.link} href="/store">Browse passes <ArrowUpRight size={18} /></Link>
          </div>
        </div>
      </section>
      <section data-scene="" className={`${s.scene} ${s.chapter}`}>
        <div className={c.payout} aria-hidden="true">
          <div className={c.ring}>70<span>%</span></div>
          <div data-ball="" className={c.orbit} />
        </div>
        <div className={s.copy}>
          <p className={s.label}>02 / The final</p>
          <h2>Win it all.</h2>
          <p>Win four knockout matches to lift the trophy. The champion takes 70% of the prize pool
            {league ? ` — ${Math.round(pool * .7).toLocaleString("en-US")} coins.` : "."}</p>
          <Link className={s.link} href={bracket}>Explore the bracket <ArrowUpRight size={18} /></Link>
        </div>
      </section>
    </>
  );
}
