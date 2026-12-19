import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Flag, Trophy } from "lucide-react";
import { LEAGUE_STATUS_LABELS, PLATFORM_LABELS, type League } from "@/types/league";
import { formatInTimezone } from "@/lib/utils/date-time";
import { LEAGUE_SCHEDULE_DATETIME_FMT } from "@/lib/utils/league-fixture";
import s from "./matchday.module.css";

type MatchdayProps = {
  league: League;
  backHref: string;
  tier: string;
  admin: boolean;
  pricing?: { grandPrize: string; entryFee: string } | null;
  fixtures: number;
  children: ReactNode;
};

export function LeagueMatchday({ league, backHref, tier, admin, pricing, fixtures, children }: MatchdayProps) {
  const division = league.division?.name;
  const capacity = league.maxPlayers > 0 ? league.maxPlayers : null;
  return (
    <>
      <header className={s.hero}>
        <div>
          <Link href={backHref}><ArrowLeft size={15} /> Back to leagues</Link>
          <div className={s.labels}>
            <span>{LEAGUE_STATUS_LABELS[league.status] ?? league.status}</span>
            {tier}
            {admin && <strong>Admin view</strong>}
          </div>
          <h1>{league.name}<span>.</span></h1>
          <ul>
            {division && <li>{division} Division</li>}
            {league.gameVersion && <li>{league.gameVersion}</li>}
            <li>{league.platform ? PLATFORM_LABELS[league.platform] : "Cross-platform"}</li>
          </ul>
        </div>
        <div className={s.pennant} aria-hidden>
          <Trophy strokeWidth={1.7} />
          <b>{(division || league.name).slice(0, 2).toUpperCase()}</b>
        </div>
        <div className={s.actions}>{children}</div>
      </header>
      <dl className={s.strip}>
        <div><dt>Grand prize</dt><dd>{pricing?.grandPrize ?? "TBA"}</dd></div>
        <div><dt>Entry fee</dt><dd>{pricing?.entryFee ?? "TBA"}</dd></div>
        <div>
          <dt>Players</dt>
          <dd>{league.currentPlayerCount}{capacity && <small> / {capacity}</small>}</dd>
          {capacity && <progress aria-label="Roster capacity" max={capacity} value={league.currentPlayerCount} />}
        </div>
        <div><dt>Fixtures</dt><dd>{fixtures}</dd></div>
      </dl>
    </>
  );
}

export function LeagueCalendar({ league, timezone }: { league: League; timezone: string }) {
  function date(value: string | null, fallback = "TBA") {
    return value && Number.isFinite(Date.parse(value))
      ? <time dateTime={value}>{formatInTimezone(value, timezone, LEAGUE_SCHEDULE_DATETIME_FMT)}</time>
      : fallback;
  }
  const start = Date.parse(league.seasonStartDate);
  const end = Date.parse(league.seasonEndDate);
  const [now] = useState(Date.now);
  const active = league.status === "IN_PROGRESS" && end > start && now >= start && now < end;
  const days = Math.ceil((end - now) / 86400000);
  return (
    <section className={s.schedule} aria-label="League calendar">
      <article>
        <h2><Flag /> Registration</h2>
        <dl>
          <div><dt>Opens</dt><dd>{date(league.registrationStartDate)}</dd></div>
          <div><dt>Closes</dt><dd>{date(league.registrationEndDate, "When the season starts")}</dd></div>
        </dl>
        <footer>{league.status !== "REGISTRATION_OPEN" ? "Registration closed"
          : league.spotsAvailable <= 0 ? "League full"
          : `${league.spotsAvailable} ${league.spotsAvailable === 1 ? "spot" : "spots"} available`}</footer>
      </article>
      <article>
        <h2><CalendarDays /> Season</h2>
        <dl>
          <div><dt>Starts</dt><dd>{date(league.seasonStartDate)}</dd></div>
          <div><dt>Ends</dt><dd>{date(league.seasonEndDate)}</dd></div>
        </dl>
        <footer>{active ? <>
          {days} {days === 1 ? "day" : "days"} left
          <progress aria-label="Season progress" value={now - start} max={end - start} />
        </> : `Time zone: ${timezone}`}</footer>
      </article>
    </section>
  );
}
