import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { BracketScore } from "./BracketScore";

it("marks the viewer and final winner while showing zero scores and penalties", () => {
    const match = {
        status: "COMPLETED", player1Id: "a", player2Id: "b", winnerId: "b",
        player1Score: 0, player2Score: 0, player1PenaltyScore: 3, player2PenaltyScore: 4,
        player1: { profile: { displayName: "Ava" } }, player2: { profile: { displayName: "Bo" } },
    };
    const html = render(<BracketScore match={match} currentUserId="a" isFinal />);
    expect(html).toContain("Ava");
    expect(html).toContain("(You)");
    expect(html).toContain("0 (3)");
    expect(html).toContain("0 (4)");
    expect(html).toContain('aria-label="Champion"');
});

it("does not award a crown to an unfilled slot or expose a partial shootout", () => {
    const html = render(<BracketScore match={{ status: "SCHEDULED", player1Score: 1, player1PenaltyScore: 5 }} isFinal />);
    expect(html).toContain("TBD");
    expect(html).toContain("—");
    expect(html).not.toContain("(5)");
    expect(html).not.toContain("Champion");
});
