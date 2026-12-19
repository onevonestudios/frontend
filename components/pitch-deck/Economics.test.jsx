import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { BusinessModelSlide } from "./BusinessModelSlide";
import { FinancialsSlide } from "./FinancialsSlide";
import { TheAskSlide } from "./TheAskSlide";

describe("Investor economics slides", () => {
  it("renders each slide as one exportable section without coin pricing", () => {
    for (const Slide of [BusinessModelSlide, FinancialsSlide, TheAskSlide]) {
      const html = render(<Slide />);
      expect(html.match(/<section\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/\bcoins?\b/i);
    }
  });

  it("separates modeled seasonal pricing from live mobile play", () => {
    const html = render(<BusinessModelSlide />);
    expect(html.match(/<li>/g)).toHaveLength(5);
    for (const text of [
      "$10–100 per season", "$5–25 per season equivalent (model only)",
      "day passes and daily/monthly rankings", "not live prices",
      "12% fee", "$15M", "$17.5M", "~3.8x", "not company-wide",
    ]) expect(html).toContain(text);
  });

  it("shows platform projections and the entry-only downside", () => {
    const html = render(<FinancialsSlide />);
    expect(html).toContain("Projected revenue");
    expect(html).toContain("<td>$81M</td><td>$242M</td><td>$323M</td>");
    expect(html).toContain("~30–40% of target");
    expect(html).toContain("Excludes pass-through prizes");
    expect(html).toContain("$250–500M");
  });

  it("preserves the seed range, illustrative budget and contact", () => {
    const html = render(<TheAskSlide />);
    for (const text of [
      "$500k–$1M", "$300k", "$200k", "$150k", "$100k", "18–24 months",
      "$1–2M", "Q3 2026", "mailto:founders@onevonestudios.com",
    ]) expect(html).toContain(text);
  });
});
