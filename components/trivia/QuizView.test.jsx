import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QuizView } from "./QuizView";

const play = {
  billing: { feeCoins: 10, balanceCoins: 100, dayCounts: false },
  attempt: { total: 5, score: 1, completed: false },
  question: { index: 1, stem: "Which team won?", options: ["Red", "Blue", "Gold", "Green"] },
};

function render(props = {}) {
  return renderToStaticMarkup(
    <QuizView ready board={[]} phone="" setPhone={() => {}} selected={null} {...props} />,
  );
}

describe("Public football trivia", () => {
  it("keeps phone entry, validation, SMS terms and the separate FC link", () => {
    const html = render({ formError: "Enter a phone number" });
    expect(html).toContain('type="tel"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("Enter a phone number");
    expect(html).toContain("STOP");
    expect(html).toContain('href="/trivia/fc"');
    expect(html).toContain("No qualified scores yet.");
  });

  it("does not show the phone form before the saved session loads", () => {
    expect(render({ ready: false })).not.toContain('type="tel"');
  });

  it("shows entry cost, answer choices and explicit confirmation during practice", () => {
    const html = render({ hasSession: true, play, selected: 1, confirming: true });
    expect(html).toContain("Make today count (10 coins)");
    expect(html.match(/type="radio"/g)).toHaveLength(4);
    expect(html).toContain("Tap to lock B");
    expect(html).not.toContain('type="tel"');
  });

  it("shows the result and hides entry and answer actions after paid completion", () => {
    const html = render({ hasSession: true, play: {
      ...play, billing: { ...play.billing, dayCounts: true },
      attempt: { ...play.attempt, completed: true },
      lastResult: { correct: false, explanation: "Red won." },
    } });
    expect(html).toContain("Quiz complete.");
    expect(html).toContain("Red won.");
    expect(html).not.toContain("Make today count");
    expect(html).not.toContain('type="radio"');
  });
});
