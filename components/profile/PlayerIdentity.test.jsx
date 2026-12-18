import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { PlayerIdentity } from "./PlayerIdentity";

it("shows the saved player identity, including zero rank points and the avatar editor", () => {
  const user = { id: "p9", profile: { displayName: "Ace", avatarUrl: "/ace.jpg" }, skillTier: "Gold", rankPoints: 0 };
  const html = render(<PlayerIdentity user={user} onEdit={() => {}} />);
  for (const text of ["Ace", "/ace.jpg", "Gold", "<b>0</b>", 'href="/players/p9"', 'aria-label="Edit profile picture"']) {
    expect(html).toContain(text);
  }
});

it("does not expose an email or invent standings for a new player", () => {
  const html = render(<PlayerIdentity user={{ email: "private@example.com" }} onEdit={() => {}} />);
  expect(html).toContain("Player");
  for (const text of ["private@example.com", "Rank points", "Tier", "/players/"]) {
    expect(html).not.toContain(text);
  }
});
