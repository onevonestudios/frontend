import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { FeedTickets } from "./FeedTickets";

it("keeps match and league tickets in feed order and resolves app links", () => {
    const createdAt = "2026-01-01T00:00:00Z";
    const html = render(<FeedTickets items={[
        { id: "1", type: "PLAYER_MATCH", title: "Final", body: "2–1", createdAt, linkUrl: "https://onevonestudios.com/scores?id=1" },
        { id: "2", type: "LEAGUE_UPDATE", title: "Season", body: "Open", createdAt, linkUrl: "/league/2" },
    ]} />);
    expect(html).toContain('href="/scores?id=1"');
    expect(html).toContain('href="/league/2"');
    expect(html).toMatch(/Player match.*Final.*2–1.*League update.*Season.*Open/);
});

it("distinguishes loading, failure with retry, and no followed activity", () => {
    expect(render(<FeedTickets items={[]} loading />)).toContain('role="status"');
    expect(render(<FeedTickets items={[]} failed />)).toContain("Try again");
    expect(render(<FeedTickets items={[]} />)).toContain("Nothing here yet");
});
