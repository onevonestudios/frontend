import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { ProblemSlide } from "./ProblemSlide";
import { SolutionSlide } from "./SolutionSlide";
import { HowItWorksSlide } from "./HowItWorksSlide";
import { PyramidSlide } from "./PyramidSlide";

describe("Product slides", () => {
  it("exports one section per slide without internal currency", () => {
    for (const Slide of [ProblemSlide, SolutionSlide, HowItWorksSlide, PyramidSlide]) {
      const html = render(<Slide />);
      expect(html.match(/<section\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/\bcoins?\b/i);
    }
  });

  it("frames an undisputed home win around continuity and earning opportunities", () => {
    const html = render(<ProblemSlide />);
    expect(html).toContain("You won 2–1. What changes tomorrow");
    expect(html).toContain("Premier League, La Liga and the World Cup");
    expect(html).toMatch(/promotion.*relegation.*next season/);
    expect(html).toMatch(/FC Mobile.*daily leaderboard.*cash prizes/);
    expect(html).not.toMatch(/Connection lost|Result disputed/);
    expect(html.match(/<cite>/g)).toHaveLength(3);
  });

  it("distinguishes paid seasons from on-demand mobile play", () => {
    const [consoleTicket, mobileTicket] = render(<SolutionSlide />).split("</article>");
    expect(consoleTicket).toContain("That 2–1 win is worth three points");
    expect(consoleTicket).toMatch(/20-player.*promotion.*next season.*relegation/);
    expect(consoleTicket).toContain("$10–$100 per paid season");
    expect(mobileTicket).toMatch(/daily pool.*Random matchmaking.*daily cash prizes.*monthly leaderboard/);
    expect(mobileTicket).toContain("day pass");
    expect(mobileTicket).toContain("matchmaking");
    expect(mobileTicket).not.toMatch(/season|relegation|promotion/i);
    expect(render(<SolutionSlide />)).toContain("verifies results and resolves disputes before paying cash prizes to qualifying finishers");
  });

  it("keeps mobile streaming optional and counts verified results on both boards", () => {
    const html = render(<HowItWorksSlide />);
    expect(html).toContain("Twitch or YouTube");
    const mobile = [...html.matchAll(/FC Mobile<\/b>(.*?)<\/p>/g)].map(match => match[1]).join(" ");
    expect(mobile).toContain("Streaming is optional");
    expect(mobile).toContain("Verified results count toward daily and monthly leaderboards");
    expect(mobile).not.toMatch(/season|must stream|Twitch|YouTube/i);
  });

  it("limits the four-tier pyramid to console and PC", () => {
    const html = render(<PyramidSlide />);
    expect(html).not.toMatch(/mobile/i);
    expect(html).toContain("320 seats per season");
    for (const price of ["Free", "$10–$40", "$50–$80", "$80–$100"]) {
      expect(html).toContain(price);
    }
  });
});
