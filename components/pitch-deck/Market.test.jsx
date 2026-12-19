import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { MarketSlide } from "./MarketSlide";
import { TractionSlide } from "./TractionSlide";
import { GoToMarketSlide } from "./GoToMarketSlide";
import { CompetitionSlide } from "./CompetitionSlide";

describe("Market and launch slides", () => {
  it("exports a single section per slide without obsolete mobile formats", () => {
    for (const Slide of [MarketSlide, TractionSlide, GoToMarketSlide, CompetitionSlide]) {
      const html = render(<Slide />);
      expect(html).toMatch(/^<section\b/);
      expect(html.match(/<section\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/coins?|mobile leagues?|mobile seasons?/i);
    }
  });

  it("distinguishes serviceable estimates from global reach and charts each region", () => {
    const html = render(<MarketSlide />);
    for (const label of ["500M+", "~10M", "~7M", "~3M", "Estimated serviceable market", "$5–25", "$10–100"]) {
      expect(html).toContain(label);
    }
    for (const share of [90, 85, 75]) {
      expect(html).toContain(`width:${share}%`);
      expect(html).toContain(`${share}% mobile · ${100 - share}% console`);
    }
  });

  it("presents launch targets and unit economics as projections", () => {
    const html = render(<TractionSlide />);
    for (const label of ["Projected milestones", "100–200", "500–1,000", "10,000", "$700k+ ARR", "illustrative", "Projected economics", "~$26", "~3.8×"]) {
      expect(html).toContain(label);
    }
  });

  it("keeps the acquisition budget and modeled ratios separate from actual results", () => {
    const html = render(<GoToMarketSlide />);
    for (const label of ["$500–$1,000", "Modeled LTV:CAC", "~6.5×", "~3.8×", "~2.6×"]) {
      expect(html).toContain(label);
    }
  });

  it("separates mobile passes from console qualification and discloses unsigned sponsorship", () => {
    for (const html of [render(<TractionSlide />), render(<CompetitionSlide />)]) {
      expect(html).toContain("day passes");
      expect(html).toContain("daily and monthly leaderboards");
    }
    const html = render(<CompetitionSlide />);
    for (const label of ["Top 3", "12% fee per sale", "Top 4", "16-player Champions League", "No player buy-in", "No contracts signed"]) {
      expect(html).toContain(label);
    }
  });
});
