import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { ClosingSlide } from "./ClosingSlide";
import { TeamSlide } from "./TeamSlide";

describe("Investor deck finale", () => {
  it("keeps each slide a single exportable section without coin messaging", () => {
    for (const Slide of [TeamSlide, ClosingSlide]) {
      const html = render(<Slide />);
      expect(html.match(/<section\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/\bcoins?\b/i);
    }
  });

  it("distinguishes the founders from advisory targets and future hires", () => {
    const html = render(<TeamSlide />);
    expect(html).toContain("Chidi Nkwocha");
    expect(html).toContain("Christopher Okokon Ntuk");
    expect(html.match(/linkedin\.com\/in\/chidi-nkwocha\//g)).toHaveLength(1);
    expect(html).toContain("$170M");
    expect(html).toContain("Advisory targets");
    expect(html).toContain("Immediate hires · post-funding");
    expect(html.match(/<dt>/g)).toHaveLength(6);
  });

  it("retains both formats, USD targets and working contact destinations", () => {
    const html = render(<ClosingSlide />);
    for (const text of ["console leagues", "FC Mobile", "USD", "$500k–$1M", "$54k", "$250M–$500M"]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('href="mailto:chidi@onevonestudios.com"');
    expect(html).toContain('href="https://onevonestudios.com"');
  });
});
