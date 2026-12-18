import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Listings, StoreHeading, StoreToolbar } from "./Marketplace";

const item = {
  id: "pass", priceCoins: 1250, seller: { id: "owner" },
  cardInstance: { skillTier: "ELITE", tierType: "LEAGUE", verificationCode: "VIP-012" },
};

it("shows the seller’s coin price, league identity and pass details", () => {
  const html = render(<Listings items={[item]} viewerId="player" />);
  for (const value of ["Champions", "1,250", "coins", "VIP-012", "Pass details", "Buy now"]) {
    expect(html).toContain(value);
  }
  expect(html).not.toContain("disabled");
});

it("disables purchases on owned or processing listings", () => {
  const own = render(<Listings items={[item]} viewerId="owner" />);
  expect(own).toContain("Your listing");
  expect(own).toContain("disabled");
  expect(render(<Listings items={[item]} processing="pass" />)).toContain("disabled");
});

it("distinguishes filtered, empty, failed and loading listings", () => {
  expect(render(<Listings items={[]} filtered />)).toContain("Clear all");
  expect(render(<Listings items={[]} />)).toContain("No passes listed");
  expect(render(<Listings items={[]} failed />)).toContain('role="alert"');
  expect(render(<Listings items={[]} loading />)).toContain('role="status"');
});

it("links to the wallet and reports active filters and matching counts", () => {
  const html = render(<StoreHeading balance={0} />);
  expect(html).toContain('href="/wallet"');
  expect(html).toContain("0 coins");
  const toolbar = render(<StoreToolbar count={1} total={4} expanded filters={2} search="" onSearch={() => {}} />);
  expect(toolbar).toContain("1 of 4");
  expect(toolbar).toContain("Filters (2)");
  expect(toolbar).toContain('aria-expanded="true"');
});
