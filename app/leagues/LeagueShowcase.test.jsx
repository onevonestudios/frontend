import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LeagueHero, LeagueTicket } from "./LeagueShowcase";
import { RankPass } from "@/components/dashboard/PlayerMenu";

const league = {
  id: "a", name: "Sunday Cup", division: { name: "Academy" }, tiers: ["BEGINNER"],
  status: "REGISTRATION_OPEN", seasonStartDate: "2099-01-01", gameVersion: "FC26",
  platform: null, maxPlayers: 8, currentPlayerCount: 7, spotsAvailable: 1,
};

function ticket(changes = {}, atMaxLeagues = false) {
  return render(<LeagueTicket league={{ ...league, ...changes }} userSkillTier="BEGINNER"
    seasonEligibility={null} atMaxLeagues={atMaxLeagues} />);
}

describe("League discovery", () => {
  it("links to memberships and only shows a tier when supplied", () => {
    const html = render(<LeagueHero tier="BEGINNER" />);
    expect(html).toContain('href="/my-leagues"');
    expect(html).toContain("Beginner Tier");
    expect(render(<LeagueHero />)).not.toContain("Beginner Tier");
  });

  it("uses the actual fee and shows the last place on a cross-play ticket", () => {
    const html = ticket();
    expect(html).toContain("Claim free spot");
    expect(html).toContain("Cross-play");
    expect(html).toContain("1 spot left");
    expect(html).toContain('href="/league/a/academy-fc26"');
    expect(ticket({ entryFeeCoinsAtCreation: 50 })).toContain("Join league");
  });

  it("keeps unavailable leagues viewable without offering registration", () => {
    for (const html of [ticket({}, true), ticket({ status: "CANCELLED" }), ticket({ spotsAvailable: 0, maxPlayers: 0 })]) {
      expect(html).toContain("View league");
      expect(html).not.toMatch(/Claim free spot|Infinity|NaN/);
    }
  });

  it("keeps rank and points accessible in compact mode and links rookies to setup", () => {
    const html = render(<RankPass tier="ELITE" points={2350} collapsed />);
    expect(html).toContain('href="/stats"');
    expect(html).toContain("Elite · 2,350 pts");
    expect(render(<RankPass newPlayer points={0} />)).toContain('href="/getting-started"');
  });
});
