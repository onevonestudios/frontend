import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import PilotPage from "@/app/pilot/page";
import WaitlistPage from "@/app/waitlist/page";

it("offers pilot applications and explains eligibility and prize limitations", () => {
  const html = render(<PilotPage />);
  for (const value of ["Apply now", "Apply for pilot", "Open application", "no cash prizes", "How do rewards work?", "Xbox Series X/S"]) {
    expect(html).toContain(value);
  }
  expect(html).not.toContain("Join waitlist");
});

it("offers a required email field for early access instead of the pilot application", () => {
  const html = render(<WaitlistPage />);
  expect(html).toContain('for="email"');
  expect(html).toMatch(/<input[^>]*type="email"[^>]*required/);
  expect(html).toContain("Join waitlist");
  expect(html).not.toContain("Apply for pilot");
});
