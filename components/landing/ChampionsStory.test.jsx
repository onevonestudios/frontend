import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import ChampionsStory from "./ChampionsStory";
import Footer from "../Footer";

describe("Champions League story", () => {
  it("labels sample amounts and keeps qualification reachable without a tournament", () => {
    const html = renderToStaticMarkup(<ChampionsStory />);
    expect(html).toContain("Sample prize pool");
    expect(html).toContain('href="#qualification"');
    expect(html).toContain('id="qualification"');
    expect(html).toContain('href="/champions-league/bracket"');
    expect(html).not.toContain("championsLeagueId=");
    expect(html.match(/data-scene=/g)).toHaveLength(3);
    expect(html.match(/data-ball=/g)).toHaveLength(3);
  });

  it("uses the selected tournament for the prize, winner share, dates and bracket", () => {
    const html = renderToStaticMarkup(<ChampionsStory league={{
      id: "winter", grandPrizeCoins: 20000, startDate: "2026-12-07", endDate: "2026-12-21",
    }} />);
    expect(html).toContain("20,000");
    expect(html).toContain("14,000 coins");
    expect(html).toContain("2026");
    expect(html).toContain('href="/champions-league/bracket?championsLeagueId=winter"');
    expect(html).not.toContain("Sample prize pool");
  });

  it("does not replace a zero prize or render incomplete tournament dates", () => {
    const html = renderToStaticMarkup(<ChampionsStory league={{ id: "cup", grandPrizeCoins: 0, endDate: null }} />);
    expect(html).toContain("— 0 coins");
    expect(html).not.toContain("15,000");
    expect(html).not.toContain("Invalid Date");
  });
});

it("keeps competition, legal, support and social destinations in the shared footer", () => {
  const html = renderToStaticMarkup(<Footer />);
  for (const href of ["/champions-league", "/champions-league/bracket", "/leagues", "/rules",
    "/watch", "/terms", "/privacy", "/contact", "/support", "#top"]) {
    expect(html).toContain(`href="${href}"`);
  }
  expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(4);
});
