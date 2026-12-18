import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { DashboardScoreboard } from "./DashboardScoreboard";
import { ScoresMatchRow } from "./ScoresMatchRow";

it("totals the visible leagues and links to the signed-in feed", () => {
  const groups = [
    { matches: [{}, {}], counts: { live: 1, completed: 1 } },
    { matches: [{}], counts: { live: 0, completed: 1 } },
  ];
  const html = render(<DashboardScoreboard groups={groups} signedIn />);
  expect(html).toContain("Matches</dt><dd>3");
  expect(html).toContain("Live now</dt><dd>1");
  expect(html).toContain("Finished</dt><dd>2");
  expect(html).toContain('href="/feed"');
});

it("distinguishes unavailable counts from an empty selection", () => {
  const unavailable = render(<DashboardScoreboard />);
  expect(unavailable).toContain("<dd>—</dd>");
  expect(unavailable).not.toContain("/feed");
  expect(render(<DashboardScoreboard groups={[]} />)).toContain("<dd>0</dd>");
});

it("keeps live score overrides and dashboard-only return links", () => {
  const match = {
    id: "m1", status: "IN_PROGRESS", scheduledDate: "2026-12-18T18:00:00Z",
    player1Id: "a", player2Id: "b", player1: {}, player2: {}, liveStream: {},
  };
  const props = { match, timezone: "UTC", theme: "light", liveScoresOverride: { player1Score: 4, player2Score: 2 } };
  const html = render(<ScoresMatchRow {...props} scoresHubBasePath="/dashboard/scores" />);
  expect(html).toContain('href="/scores/live/m1?returnTo=%2Fdashboard%2Fscores"');
  expect(html).toContain(">4</span>");
  expect(html).toContain(">2</span>");
  expect(html).toContain("View Head to Head");
  expect(render(<ScoresMatchRow {...props} />)).toContain('href="/scores/live/m1"');
});
