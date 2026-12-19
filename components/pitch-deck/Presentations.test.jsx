import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import CompanyProfile from "@/app/company-profile/page";
import Elevator from "@/app/elevator/page";
import PitchDeck from "@/app/pitch-deck/page";
import Roadmap from "@/app/presentation/page";
import { DeckControls, moveSlide } from "./DeckControls";

describe("Presentation decks", () => {
  it("opens the company and roadmap covers with the correct navigation range", () => {
    for (const [Page, title, count] of [
      [CompanyProfile, "Company profile", 5],
      [Roadmap, "Strategic Planning Q1 2026", 12],
    ]) {
      const html = render(<Page />);
      expect(html).toContain(title);
      expect(html).toContain(`Slide 1 / ${count}`);
      expect(html).toMatch(/aria-label="Previous slide"[^>]* disabled=/);
      expect(html).not.toMatch(/aria-label="Next slide"[^>]* disabled=/);
    }
  });

  it("bounds repeated navigation and disables forward movement on the final slide", () => {
    expect(moveSlide(0, -1, 5)).toBe(0);
    expect(moveSlide(2, 1, 5)).toBe(3);
    expect(moveSlide(4, -1, 5)).toBe(3);
    expect(moveSlide(4, 1, 5)).toBe(4);
    const html = render(<DeckControls current={4} total={5} previous={() => {}} next={() => {}} />);
    expect(html).toMatch(/aria-label="Next slide"[^>]* disabled=/);
  });

  it("keeps the six elevator slides mounted but only the active one interactive", () => {
    const html = render(<Elevator />);
    expect(html.match(/ inert=""/g)).toHaveLength(5);
    expect(html).toContain("Seed Round 2026");
    expect(html).toContain("Dashboard UI");
    expect(html).toContain("Wallet UI");
    expect(html).toContain("6 / 6");
  });

  it("retains all ordered investor slides and excludes each PNG control from export", () => {
    const html = render(<PitchDeck />);
    expect(html.match(/<section\b/g)).toHaveLength(15);
    expect(html.match(/data-export-ignore="true"/g)).toHaveLength(15);
    const labels = [...html.matchAll(/aria-label="Download slide (\d+): ([^"]+)"/g)];
    expect(labels.map(match => Number(match[1]))).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(labels[0][2]).toBe("Cover");
    expect(labels[4][2]).toBe("FC Mobile");
    expect(labels[14][2]).toBe("Closing");
    expect(html).toContain('aria-label="Jump to slide"');
    expect(html).toMatch(/aria-label="Previous slide"[^>]* disabled=/);
    expect(html).toContain("mailto:");
  });

  it("explains FC Mobile prize eligibility without substituting virtual currency for USD", () => {
    const html = render(<PitchDeck />);
    expect(html).toContain("https://mobile.onevonestudios.com/");
    expect(html).toContain("minimum number of pass days");
    expect(html).toContain("Daily prizes");
    expect(html).toContain("Monthly prizes");
    expect(html).toContain("$10–100");
    expect(html).toContain("$5–25");
    expect(html).not.toMatch(/\bcoins?\b/i);
  });
});
