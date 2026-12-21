import { expect, it, mock } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { MobilePipeline, MobileReports, mobileApprovalScore } from "./MobileReview";

const room = {
  match: {
    player1: { id: "1", profile: { displayName: "edidiong" } },
    player2: { id: "2", profile: { displayName: "chidi" } },
    result: { status: "DISPUTED", player1Score: 0, player2Score: 0 },
  },
  livePlayer1Score: 0, livePlayer2Score: 0,
  player1ConfirmedP1Score: 2, player1ConfirmedP2Score: 0,
  player2ConfirmedP1Score: 0, player2ConfirmedP2Score: 2,
  mobileStreamEvidence: { streams: [{}, {}], gaps: [] },
  mobileReview: {
    recommendation: "REVIEW_SCORE", confidence: 0.95, player1Score: 2, player2Score: 0,
    coverage: "OUTSIDE_PLAY", reasons: ["COVERAGE_GAP", "REPORT_CONFLICT"], model: "test",
  },
};

it("keeps disputed reports and the advisory in fixture order without selecting a score", () => {
  const select = mock();
  const html = render(<><MobileReports room={room} /><MobilePipeline room={room} onUseScore={select} /></>);
  expect(html).toMatch(/edidiong reported<\/span><strong[^>]*>2–0/);
  expect(html).toMatch(/chidi reported<\/span><strong[^>]*>0–2/);
  for (const text of ["Player reports disagree", "Winner: edidiong", "95%", "Review score", "REPORT_CONFLICT", "Use detected score"]) {
    expect(html).toContain(text);
  }
  expect(html).not.toContain("0–0");
  expect(html).toContain("The VOD supports edidiong’s report.");
  expect(html).toContain("Gaps outside observed gameplay");
  expect(html).toContain("Review score 2–0 and approve if the replay confirms it.");
  expect(select).not.toHaveBeenCalled();
});

it("keeps flagged manual scores visible without offering selection", () => {
  const manual = { ...room.mobileReview, recommendation: "MANUAL_REVIEW", confidence: 0, coverage: "UNCERTAIN" };
  const html = render(<MobilePipeline room={{ ...room, mobileReview: manual }} onUseScore={mock()} />);
  expect(html).toContain("Manual review");
  expect(html).toContain("Confidence: 0%");
  expect(html).toContain("UNCERTAIN");
  expect(html).toContain("2–0");
  expect(html).not.toContain("Use detected score");
});

it("distinguishes pending analysis, missing evidence and incomplete reports from zeros", () => {
  const missing = { ...room, mobileReview: null, mobileStreamEvidence: null, player2ConfirmedP1Score: null };
  const html = render(<><MobileReports room={missing} /><MobilePipeline room={missing} onUseScore={mock()} /></>);
  expect(html).toContain("Not reported");
  expect(html).toContain("No mobile stream evidence");
  expect(html).toContain("No VOD advisory available");
  expect(html).not.toMatch(/0–0|HUD|Use detected score/);
  const pending = { ...room, vodAnalysisJobs: [{ status: "PENDING" }] };
  const running = render(<MobilePipeline room={pending} onUseScore={mock()} />);
  expect(running).toContain("VOD analysis pending");
  expect(running).not.toContain("Use detected score");
});

it("requires explicit whole scores, including for a goalless draw", () => {
  for (const invalid of ["", " ", "-1", "0.1", "1e3", "31", "9007199254740992"]) {
    expect(mobileApprovalScore(invalid, "0")).toBeNull();
    expect(mobileApprovalScore("2", invalid)).toBeNull();
  }
  expect(mobileApprovalScore("0", "0").label).toBe("0–0");
  expect(mobileApprovalScore("2", "0").label).toBe("2–0");
});
