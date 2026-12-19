import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { filterPasses, InventoryHeader } from "./Inventory";

const cards = ["OWNED", "RESERVED", "LISTED", "CONSUMED"].map((status, i) => ({
  status, skillTier: "ELITE", tierType: "LEAGUE", catalog: i === 0 ? { label: "Special" } : null,
}));

it("keeps reservations available, separates listings and excludes transferred passes", () => {
  expect(filterPasses(cards, "AVAILABLE", "")).toEqual(cards.slice(0, 2));
  expect(filterPasses(cards, "LISTED", "elite")).toEqual([cards[2]]);
  expect(filterPasses(cards, "USED", "league")).toEqual([cards[3]]);
  expect(filterPasses(cards, "SOLD", "")).toEqual([]);
});

it("matches pass labels without ignoring the active status", () => {
  expect(filterPasses(cards, "ALL", " SPECIAL ")).toEqual([cards[0]]);
  expect(filterPasses(cards, "LISTED", "special")).toEqual([]);
});

it("exposes the store link, active filter and result count", () => {
  const html = render(<InventoryHeader tab="LISTED" count={1} search="elite" onSearch={() => {}} />);
  expect(html).toContain('href="/store"');
  expect(html).toMatch(/aria-pressed="true"[^>]*>Listed/);
  expect(html).toContain("1 pass");
  expect(html).toContain('value="elite"');
});
