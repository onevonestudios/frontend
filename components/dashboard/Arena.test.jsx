import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Trophy } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ArenaWelcome, FormStrip, MatchTicket } from "./Arena";

const fixture = { opponent: "Alex", league: "Premier", href: "/league/one", kickoff: "Jul 1, 6:00 PM" };
const submit = { leagueId: "two", count: 2 };
const confirm = { leagueId: "three", count: 1 };

describe("Dashboard match ticket", () => {
  it("keeps the welcome personal and puts the next fixture in the main headline", () => {
    const html = render(<MatchTicket greeting="Good evening, Sam" fixture={fixture} />);
    expect(html).toContain("Good evening, Sam");
    expect(html).toContain("<h1>You vs Alex");
    expect(html).toContain('aria-label="Matchday"');
  });

  it("puts live play ahead of pending results", () => {
    const html = render(<MatchTicket fixture={{ ...fixture, live: true, href: "/dashboard/match-room?matchId=7" }}
      submit={submit} confirm={confirm} />);
    expect(html).toContain('href="/dashboard/match-room?matchId=7"');
    expect(html).not.toContain("Submit results");
  });

  it("prioritizes reporting, then confirmation, without showing unrelated opponent actions", () => {
    const report = render(<MatchTicket fixture={fixture} submit={submit} confirm={confirm}>Follow Alex</MatchTicket>);
    expect(report).toContain('href="/league/two?tab=matches"');
    expect(report).not.toContain("Follow Alex");
    const review = render(<MatchTicket fixture={fixture} confirm={confirm} />);
    expect(review).toContain('href="/league/three?tab=matches"');
    expect(review).toContain("Confirm results");
  });

  it("shows the opponent, local kickoff and link for scheduled fixtures", () => {
    const html = render(<MatchTicket fixture={fixture}>Countdown</MatchTicket>);
    for (const text of ["You vs Alex", fixture.kickoff, fixture.href, "Countdown"]) expect(html).toContain(text);
  });

  it("does not invite players to browse leagues before loading finishes", () => {
    expect(render(<MatchTicket loading />)).not.toContain("Browse leagues");
    expect(render(<MatchTicket />)).toContain('href="/leagues"');
  });
});

describe("Dashboard performance strip", () => {
  it("shows the five latest results and links to full stats", () => {
    const html = render(<FormStrip stats={{ matchesPlayed: 10, winRate: 60 }} results={["W", "D", "L", "W", "W", "L"]} />);
    expect(html.match(/data-result=/g)).toHaveLength(5);
    expect(html).toContain('href="/stats"');
    expect(html).toContain("60%");
  });

  it("distinguishes unavailable stats from a real zero win rate", () => {
    const empty = render(<FormStrip stats={null} results={[]} />);
    expect(empty).toContain("No recent matches");
    expect(empty).not.toContain("0%");
    expect(render(<FormStrip stats={{ matchesPlayed: 1, winRate: 0 }} results={["L"]} />)).toContain("0%");
  });
});

describe("Arena welcome", () => {
  function welcome(done) {
    const steps = ["skill", "game", "community", "leagues"].map(id => ({
      id, title: id, icon: Trophy, href: `/${id}`, action: `Start ${id}`, isCompleted: done.includes(id),
    }));
    return render(<Dialog open><ArenaWelcome steps={steps} /></Dialog>);
  }

  it("makes only the first incomplete task actionable and keeps completed tasks reviewable", () => {
    const html = welcome(["game", "leagues"]);
    expect(html).toContain("Welcome to the Arena");
    expect(html).toContain("2 of 4 completed");
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toContain("Start skill");
    expect(html).toContain('aria-label="Review game"');
    expect(html).not.toContain('href="/community"');
  });

  it("advances to league selection after the first three steps", () => {
    const html = welcome(["skill", "game", "community"]);
    expect(html).toContain("Start leagues");
    expect(html).not.toContain("Locked");
  });
});
