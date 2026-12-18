import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { CareerStrip, LeagueRecords, RivalRecord } from "./Performance";

it("calculates goals per game without dividing by zero", () => {
    expect(render(<CareerStrip />)).toContain("0 per game");
    const html = render(<CareerStrip stats={{ matchesPlayed: 3, goalsFor: 5, winRate: 67 }} />);
    expect(html).toContain("1.7 per game");
    expect(html).toContain("67%");
});

it("orders league records newest first and preserves zero points and fallback scoring", () => {
    const records = Array.from({ length: 6 }, (_, id) => ({
        id, leagueId: String(id), matchesPlayed: 4, wins: 2, draws: 1, losses: 1,
        goalsFor: 5, goalsAgainst: 3, points: id === 5 ? 0 : undefined,
        league: { name: `Cup ${id}`, createdAt: `202${id}-01-01`, division: { name: "Elite" } },
    }));
    const html = render(<LeagueRecords records={records} />);
    expect(html.indexOf("Cup 5")).toBeLessThan(html.indexOf("Cup 4"));
    expect(html).not.toContain("Cup 0");
    expect(html).toContain('href="/league/5/elite"');
    expect(html).toContain("<td>+2</td><td>0</td>");
    expect(html).toContain("<td>+2</td><td>7</td>");
    expect(html).toContain("Next page");
});

it("distinguishes unavailable, pending and empty league data", () => {
    expect(render(<LeagueRecords records={[]} failed />)).toContain('role="alert"');
    expect(render(<LeagueRecords records={[]} loading />)).toContain("Loading league stats");
    expect(render(<LeagueRecords records={[]} />)).toContain('href="/leagues"');
});

it("deduplicates rivals, limits scores and clears results when deselected", () => {
    const game = { opponentId: "one", match: { player1: { id: "one", profile: { displayName: "Alex" } } } };
    const matches = Array.from({ length: 6 }, (_, id) => ({ id, score: "2-1", result: "win" }));
    const props = { history: [game, game], record: { wins: 6, draws: 0, losses: 0, matches } };
    const html = render(<RivalRecord {...props} opponent="one" />);
    expect(html.match(/Alex/g)).toHaveLength(1);
    expect(html.match(/W 2-1/g)).toHaveLength(5);
    expect(render(<RivalRecord {...props} opponent="" />)).not.toContain("2-1");
    expect(render(<RivalRecord history={[]} opponent="one" failed />)).toContain('role="alert"');
});
