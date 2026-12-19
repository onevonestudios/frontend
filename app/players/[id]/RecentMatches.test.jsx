import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { RecentMatches } from "./RecentMatches";

it("shows form in order and links only known leagues", () => {
    const date = "2026-01-01";
    const html = render(<RecentMatches matchHistory={[
        { id: "a", date, result: "win", score: "2–0", match: { league: { id: "one", name: "Premier" } } },
        { id: "b", date, result: "draw" },
        { id: "c", date, result: "loss" },
    ]} />);
    expect(html).toMatch(/>W<.*>D<.*>L<.*Premier.*2–0/);
    expect(html).toContain('href="/league/one/');
    expect(html.match(/View league/g)).toHaveLength(1);
    expect(html).toContain("Competition");
});

it("shows empty history without inventing form", () => {
    const html = render(<RecentMatches matchHistory={[]} />);
    expect(html).toContain("No recent matches yet");
    expect(html).toContain("No recent results yet");
});
