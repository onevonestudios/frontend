import { Fragment, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Trophy } from "lucide-react";
import { format } from "date-fns";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { getDisplayableLiveMatches } from "@/components/my-leagues/leagueLiveMatches";
import { getLeaguePath, type MyLeagueWithUpcoming } from "@/types/league";
import { useGetLeagueStandingsQuery, type LeagueStandingsEntry } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { condenseStandingsForDashboard, DUMMY_STANDINGS_LEAGUE, getDummyStandingsWithUser, isDummyDataEnabled } from "@/lib/dummy/dashboard";
import s from "./leagueBoard.module.css";

type Memberships = { entries: MyLeagueWithUpcoming[]; loading: boolean; failed: boolean };
type Viewer = { id: string; profile?: { displayName?: string | null; avatarUrl?: string | null } | null };

function leagueHref({ id, season, division, gameVersion }: MyLeagueWithUpcoming["league"]) {
  return getLeaguePath(id, { season, division, gameVersion });
}

export function LeaguePasses({ entries, loading, failed }: Memberships) {
  return (
    <section className={s.section} aria-label="My leagues">
      <div className={s.heading}>
        <h2>My leagues<span>.</span></h2>
        <Link href="/my-leagues">View all <ArrowUpRight size={15} /></Link>
      </div>
      {loading ? <p className={s.message} role="status">Loading leagues…</p>
        : failed ? <p className={s.message} role="alert">Couldn’t load your leagues.</p>
        : !entries.length ? (
          <div className={s.message}>
            <Trophy size={28} aria-hidden />
            <strong>Your first league awaits</strong>
            <p>Join a league to see your fixtures here.</p>
          </div>
        ) : entries.slice(0, 2).map(({ league, liveMatches, upcomingMatches }) => {
          const live = getDisplayableLiveMatches(liveMatches ?? [])[0];
          const fixture = live ?? upcomingMatches?.[0];
          const date = fixture?.scheduledDate ? new Date(fixture.scheduledDate) : null;
          const opponent = fixture?.opponent?.profile?.displayName;
          return (
            <Link key={league.id} href={leagueHref(league)} className={s.pass}>
              <div className={s.body}>
                <div className={s.crest} aria-hidden>{league.division.name.slice(0, 2).toUpperCase()}</div>
                <div>
                  <p>{league.division.name} · {league.gameVersion}</p>
                  <h3>{league.name}</h3>
                  {league.season && <small>{league.season.name}</small>}
                </div>
                <ArrowUpRight size={20} />
              </div>
              <div className={s.stub}>
                <span data-live={!!live}>{live ? "Live now" : fixture ? "Next up" : "No upcoming matches"}</span>
                {fixture && <strong>vs {opponent || "TBD"}</strong>}
                {!live && date && Number.isFinite(date.getTime()) && (
                  <time dateTime={date.toISOString()}>{format(date, "MMM d · h:mm a")}</time>
                )}
              </div>
            </Link>
          );
        })}
      <Link className={s.discover} href="/leagues">Discover leagues <ArrowUpRight size={16} /></Link>
    </section>
  );
}

export function StandingsTable({ rows, viewer, leagueName }: {
  rows: LeagueStandingsEntry[]; viewer?: Viewer; leagueName: string;
}) {
  const visible = condenseStandingsForDashboard(rows, viewer?.id);
  if (!visible.length) return <p className={s.message}>No standings yet</p>;
  return (
    <>
      <table className={s.table} aria-label={`${leagueName} standings`}>
        <thead>
          <tr>
            <th scope="col" aria-label="Position">#</th>
            <th scope="col">Player</th>
            <th scope="col" aria-label="Played">P</th>
            <th scope="col" aria-label="Goal difference">GD</th>
            <th scope="col" aria-label="Points">Pts</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => {
            const mine = row.player.id === viewer?.id;
            const name = (mine && viewer?.profile?.displayName) || row.player.displayName;
            const gap = i > 0 ? row.position - visible[i - 1].position - 1 : 0;
            const zone = row.isPromotionZone ? "Promotion" : row.isRelegationZone ? "Relegation" : undefined;
            return (
              <Fragment key={row.player.id}>
                {gap > 0 && (
                  <tr className={s.gap}><td colSpan={5}><span aria-hidden>···</span>
                    <span className="sr-only">{gap} positions omitted</span></td></tr>
                )}
                <tr data-mine={mine || undefined} data-zone={zone}>
                  <td>{row.position}{zone && <span className="sr-only"> {zone}</span>}</td>
                  <th scope="row">
                    <div className={s.player}>
                      <ProfileAvatar avatarUrl={mine ? viewer?.profile?.avatarUrl ?? row.player.avatarUrl : row.player.avatarUrl}
                        label={name} alt="" className="size-7 shrink-0 rounded-full"
                        fallbackClassName="size-7 rounded-full bg-slate-100 text-[10px] text-slate-700" />
                      <span title={name}>{name}</span>
                      {mine && name !== "You" && <small>You</small>}
                    </div>
                  </th>
                  <td>{row.matchesPlayed}</td>
                  <td>{row.goalDifference > 0 ? "+" : ""}{row.goalDifference}</td>
                  <td>{row.points}</td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <div className={s.legend}>
        {visible.some(row => row.isPromotionZone) && <span data-zone="Promotion">Promotion</span>}
        {visible.some(row => row.isRelegationZone) && <span data-zone="Relegation">Relegation</span>}
      </div>
    </>
  );
}

export function LeagueStandings({ entries, loading, failed, preferredId, viewer }: Memberships & {
  preferredId?: string; viewer?: Viewer;
}) {
  const [selectedId, setSelectedId] = useState("");
  const league = (entries.find(entry => entry.league.id === selectedId)
    ?? entries.find(entry => entry.league.id === preferredId) ?? entries[0])?.league;
  // The membership season ID is not a LeagueSeason ID. Let the API select the current season.
  const { currentData, isFetching, isError, refetch } = useGetLeagueStandingsQuery(
    { leagueId: league?.id ?? "" }, { skip: !league },
  );
  const preview = !league && isDummyDataEnabled();
  const name = league?.name ?? (preview ? DUMMY_STANDINGS_LEAGUE.name : "");
  const rows = currentData?.standings ?? (preview ? getDummyStandingsWithUser(viewer?.id) : []);
  return (
    <section className={s.section} aria-label="Standings">
      <div className={s.heading}>
        <h2>Standings<span>.</span></h2>
        {league && <Link href={`${leagueHref(league)}?tab=standings`}>Full table <ArrowUpRight size={15} /></Link>}
      </div>
      <div className={s.board}>
        {name && <div className={s.selector}>
          <Trophy size={17} aria-hidden />
          {entries.length > 1 ? (
            <>
              <select aria-label="League standings" value={league?.id} onChange={event => setSelectedId(event.target.value)}>
                {entries.map(({ league: item }) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden />
            </>
          ) : <strong>{name}</strong>}
        </div>}
        {loading || (isFetching && !currentData) ? <p role="status" className={s.message}>Loading standings…</p>
          : failed || isError ? <div role="alert" className={s.message}>Couldn’t load standings.
            {league && isError && <button onClick={() => refetch()}>Try again</button>}
          </div>
          : <StandingsTable rows={rows} leagueName={name} viewer={viewer} />}
      </div>
    </section>
  );
}
