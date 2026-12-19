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

  it("distinguishes paid seasons from on-demand mobile play", () => {
    const [consoleTicket, mobileTicket] = render(<SolutionSlide />).split("</article>");
    expect(consoleTicket).toContain("$10–$100 per paid season");
    expect(mobileTicket).toContain("day pass");
    expect(mobileTicket).toContain("matchmaking");
    expect(mobileTicket).not.toMatch(/season|relegation|promotion/i);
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
