import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LayoutDashboard, Trophy } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { MyLeaguesAllSection } from "@/components/my-leagues/MyLeaguesAllSection";
import { ConsoleHeading } from "./ConsoleHeading";
import { PlayerMenu } from "./PlayerMenu";
import { PlayerLocation, PlayerShortcuts } from "./PlayerBar";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-leagues", label: "My Leagues", icon: Trophy },
];

describe("Player console", () => {
  it("keeps the current page and dashboard link in the top bar", () => {
    const html = render(<PlayerLocation path="/leagues" label="Discover Leagues" />);
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('aria-current="page">Discover Leagues');
    expect(render(<PlayerLocation path="/league/123/academy" />)).toContain("League details");
    expect(render(<PlayerLocation path="/wallet" />)).toContain("Wallet");
  });

  it("links to broadcasts and distinguishes a missing balance from zero", () => {
    const html = render(<PlayerShortcuts balance={1234} />);
    expect(html).toContain('href="/watch"');
    expect(html).toContain('href="/wallet"');
    expect(html).toContain('aria-label="Wallet: 1,234 coins"');
    expect(render(<PlayerShortcuts balance={0} />)).toContain("Wallet: 0 coins");
    expect(render(<PlayerShortcuts />)).not.toContain("0 coins");
  });

  it("keeps account links and one active destination in both menus", () => {
    for (const mobile of [false, true]) {
      const html = render(<Sheet><PlayerMenu items={items} activePath="/wallet" mobile={mobile} /></Sheet>);
      for (const href of ["/dashboard", "/my-leagues", "/profile", "/wallet"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(html.match(/aria-current="page"/g)).toHaveLength(1);
      expect(html).not.toContain("/getting-started");
      expect(html).not.toContain("/champions-league/bracket");
    }
  });

  it("keeps accessible names in compact mode and exposes setup for new players", () => {
    const html = render(<PlayerMenu items={items} newPlayer collapsed activePath="/getting-started" />);
    expect(html).toContain('href="/getting-started"');
    expect(html).toContain('aria-label="My Leagues"');
    expect(html).not.toContain(">My Leagues</a>");
  });

  it("renders distinct headings without dropping page actions", () => {
    const titles = { profile: "My profile", memberships: "My leagues", discovery: "Discover leagues", stats: "My stats", wallet: "My wallet" };
    for (const [page, title] of Object.entries(titles)) {
      const html = render(<ConsoleHeading page={page}><button>Action</button></ConsoleHeading>);
      expect(html).toContain(`<h1>${title}`);
      expect(html).toContain("<button>Action</button>");
    }
  });

  it("shows league discovery only after empty memberships finish loading", () => {
    const view = isLoading => render(<MyLeaguesAllSection leagues={[]} isLoading={isLoading} userTimezone="UTC" />);
    expect(view(true)).not.toContain("No leagues yet");
    expect(view(false)).toContain('href="/leagues"');
    expect(view(false)).not.toContain("<button");
  });
});
