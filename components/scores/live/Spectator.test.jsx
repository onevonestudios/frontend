import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { WinPollCard } from "./WinPollCard";
import { SpectatorChat } from "./SpectatorChat";

const players = { player1Name: "Sam", player2Name: "Jo" };
const poll = { totalVotes: 4, percentPlayer1: 75, percentPlayer2: 25 };

it("offers choices before a vote, then replaces them with results", () => {
    const open = render(<WinPollCard {...players} />);
    expect(open).toContain("Pick A");
    expect(open).toContain("Pick B");
    const voted = render(<WinPollCard {...players} poll={{ ...poll, myChoice: "PLAYER1" }} />);
    expect(voted).toContain("75%");
    expect(voted).not.toContain("<button");
});

it("shows replay totals and archived messages without voting or sending", () => {
    const results = render(<WinPollCard {...players} poll={poll} readOnly />);
    expect(results).toContain("Final totals");
    expect(results).not.toContain("<button");
    const chat = render(<SpectatorChat readOnly messages={[{ id: "1", kind: "TEXT", text: "Great goal!" }]} />);
    expect(chat).toContain("Great goal!");
    expect(chat).not.toContain("<input");
    expect(chat).not.toContain("<button");
});
