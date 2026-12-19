import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LeagueCalendar, LeagueMatchday } from "./LeagueMatchday";

const league = {
  name: "2026 Premier A", division: { name: "Conference" }, gameVersion: "FC26",
  status: "REGISTRATION_OPEN", currentPlayerCount: 15, maxPlayers: 16, spotsAvailable: 1,
};

it("keeps the league identity, actions and actual capacity together", () => {
  const html = render(
    <LeagueMatchday league={league} tier="Advanced" backHref="/leagues" fixtures={12}
      pricing={{ grandPrize: "1,200 coins", entryFee: "FREE" }}>
      <button>Join league</button>
    </LeagueMatchday>
  );
  for (const text of ["2026 Premier A", "Conference Division", "Registration Open", "FC26", "Advanced",
    'href="/leagues"', "Join league", "1,200 coins", "FREE", 'max="16"', 'value="15"', "<dd>12</dd>"]) {
    expect(html).toContain(text);
  }
  expect(html).not.toContain("Admin view");
});

it("does not show a fake season progress bar when dates are missing", () => {
  const html = render(<LeagueCalendar league={league} timezone="UTC" />);
  expect(html).toContain("1 spot available");
  expect(html).toContain("When the season starts");
  expect(html).not.toContain("<progress");
  expect(html).not.toContain("Invalid Date");
});

it("separates a full roster from a closed registration window", () => {
  const calendar = changes => render(<LeagueCalendar league={{ ...league, ...changes }} timezone="UTC" />);
  expect(calendar({ spotsAvailable: 0 })).toContain("League full");
  const now = Date.now();
  const active = calendar({ status: "IN_PROGRESS", seasonStartDate: new Date(now - 60000).toISOString(),
    seasonEndDate: new Date(now + 3600000).toISOString() });
  expect(active).toContain("Registration closed");
  expect(active).toContain("1 day left");
  expect(active).toContain('aria-label="Season progress"');
});
