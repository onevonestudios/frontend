import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LeagueMembershipCard } from "./LeagueMembershipCard";
import { MyLeaguesAllSection } from "./MyLeaguesAllSection";

const league = {
    id: "one", name: "Premier Cup", status: "IN_PROGRESS",
    division: { name: "Elite" }, season: { name: "2026 Q2" }, gameVersion: "FC26",
};
const match = { id: "a", scheduledDate: "2026-12-18T18:00:00Z", opponent: { profile: { displayName: "Alex" } } };
const entry = { league, registrationId: "reg", upcomingMatches: [match, { ...match, id: "b", opponent: null }] };
const ticket = (overrides, layout) => render(
    <LeagueMembershipCard entry={{ ...entry, ...overrides }} layout={layout} userTimezone="UTC" />,
);

it("keeps two fixtures in grid, one in list and only offers withdrawal during open registration", () => {
    expect(ticket()).toContain('href="/league/one/2026-q2-elite-fc26"');
    expect(ticket()).toContain("vs TBD");
    expect(ticket({}, "list")).not.toContain("vs TBD");
    expect(ticket()).not.toContain("Leave Premier Cup");
    expect(ticket({ league: { ...league, status: "REGISTRATION_OPEN" } })).toContain("Leave Premier Cup");
});

it("prioritizes review requests even after proof submission and hides resolved proof", () => {
    const proof = { ...match, status: "PENDING_PROOF", matchRoom: { roomCode: "abc", userProofSubmitted: true } };
    expect(ticket({ liveMatches: [proof] })).toContain("Next up");
    const html = ticket({ liveMatches: [{ ...proof, matchRoom: { ...proof.matchRoom, reviewDecision: "INFO_REQUESTED" } }] });
    expect(html).toContain('href="/dashboard/match-room?code=abc"');
    expect(html).toContain("Upload");
    expect(html).not.toContain("Next up");
});

it("prevents expired joins and gates scheduled rooms by kickoff", () => {
    const expired = { ...match, matchRoom: { roomCode: "old", status: "EXPIRED" } };
    expect(ticket({ liveMatches: [expired] })).toContain("Expired");
    expect(ticket({ liveMatches: [expired] })).not.toContain("code=old");
    const scheduled = scheduledDate => ticket({ liveMatches: [{ ...match, status: "SCHEDULED", scheduledDate }] });
    expect(scheduled("2000-01-01")).toContain("matchId=a");
    expect(scheduled("2100-01-01")).not.toContain("matchId=a");
});

it("limits the initial grid to six memberships and includes search and layout controls", () => {
    const leagues = Array.from({ length: 7 }, (_, id) => ({ ...entry, league: { ...league, id: String(id) } }));
    const html = render(<MyLeaguesAllSection leagues={leagues} userTimezone="UTC" />);
    expect(html.match(/<article/g)).toHaveLength(6);
    expect(html).toContain("Load more");
    expect(html).toContain("Search leagues");
    expect(html).toContain('aria-pressed="true"');
});
