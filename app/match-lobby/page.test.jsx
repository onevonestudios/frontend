import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import MatchLobby from "./page";

it("keeps navigation, both team tickets and pre-match checks available", () => {
    const html = render(<MatchLobby />);
    for (const label of ['href="/leagues"', 'href="/leaderboards"', "Real Madrid CF", "Paris SG", "Streaming Checklist", "League Regulations", "Lobby Chat"]) {
        expect(html).toContain(label);
    }
    expect(html).toContain("Awaiting Nightmare_FC");
    expect(html).toMatch(/<button disabled=""[^>]*>.*?Start Match/);
});
