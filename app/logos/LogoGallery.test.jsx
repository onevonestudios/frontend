import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Artwork, concepts, variations } from "./Artwork";
import { LogoGallery } from "./LogoGallery";

it("offers four choices without selecting or replacing a logo by default", () => {
  const html = render(<LogoGallery />);
  expect(variations).toHaveLength(4);
  for (const { name } of variations) expect(html).toContain(`Choose ${name}`);
  expect(html).toContain("Compare with the originals");
  expect(html.match(/aria-label="Choose /g)).toHaveLength(4);
  expect(html.match(/aria-label="Download /g)).toHaveLength(4);
  expect(html).toContain("Console");
  expect(html).toContain("Mobile");
  expect(html).not.toContain("Your pick:");
});

it("renders distinct, font-independent marks in both formats", () => {
  for (const icon of [true, false]) {
    const marks = concepts.map(concept => {
      const svg = render(<Artwork concept={concept} icon={icon} />);
      expect(svg).toContain(icon ? 'viewBox="0 0 128 128"' : 'viewBox="0 0 404 120"');
      expect(svg).not.toMatch(/<text|<image|undefined/);
      return svg.match(/<path [^>]*\bd="([^"]+)"/)[1];
    });
    expect(new Set(marks).size).toBe(8);
  }
});
