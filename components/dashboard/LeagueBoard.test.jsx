import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { DUMMY_STANDINGS } from "@/lib/dummy/dashboard";
import { LeaguePasses, StandingsTable } from "./LeagueBoard";

const league = { id: "one", name: "Premier", division: { name: "Elite" }, season: { name: "2026 Q2" }, gameVersion: "FC26" };
const match = { opponent: { profile: { displayName: "Alex" } }, scheduledDate: "2026-12-18T18:00:00Z" };

it("links the ticket to the league and prioritizes live opponents", () => {
  const html = render(<LeaguePasses entries={[{ league, liveMatches: [match], upcomingMatches: [{}] }]} />);
  expect(html).toContain('href="/league/one/2026-q2-elite-fc26"');
  expect(html).toContain("Live now");
  expect(html).toContain("vs Alex");
  expect(html).not.toContain("Next up");
});

it("uses the next kickoff when live proof was already submitted", () => {
  const submitted = { status: "PENDING_PROOF", matchRoom: { userProofSubmitted: true } };
  const html = render(<LeaguePasses entries={[{ league, liveMatches: [submitted], upcomingMatches: [match] }]} />);
  expect(html).not.toContain("Live now");
  expect(html).toContain("Next up");
  expect(html).toContain("2026-12-18T18:00:00.000Z");
});

it("distinguishes loading, failure and empty memberships", () => {
  expect(render(<LeaguePasses entries={[]} loading />)).toContain("Loading leagues");
  expect(render(<LeaguePasses entries={[]} failed />)).toContain('role="alert"');
  expect(render(<LeaguePasses entries={[]} />)).toContain("Your first league awaits");
  expect(render(<StandingsTable rows={[]} />)).toContain("No standings yet");
});

it("keeps the viewer by ID despite another player named You, and marks skipped ranks", () => {
  const html = render(<StandingsTable leagueName="Premier" rows={DUMMY_STANDINGS} viewer={{ id: "p8" }} />);
  expect(html).toContain("StormBringer");
  expect(html).toContain('data-mine="true"');
  expect(html).toContain("4 positions omitted");
  expect(html).toContain("10 positions omitted");
  expect(html).toContain("Promotion");
  expect(html).toContain("Relegation");
  expect(html).toContain("<td>12</td><td>+2</td><td>19</td>");
});
