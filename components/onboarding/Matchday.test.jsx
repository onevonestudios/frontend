import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { WelcomeJourney } from "@/components/dashboard/WelcomeJourney";
import { EXTERNAL_LINKS } from "@/lib/constants/site";
import { SetupStep, StreamPass } from "./Matchday";

it("marks only the current step and keeps the correct number complete", () => {
  ["Profile", "Streaming", "Connection", "Ready"].forEach((name, index) => {
    const html = render(
      <SetupStep step={index + 1} title="Player setup" description="Setup" actions={<button>Continue</button>}>
        Player details
      </SetupStep>
    );
    expect(html).toContain(`Step ${index + 1} of 4`);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toMatch(new RegExp(`aria-current="step"[^>]*>${name}</li>`));
    expect(html.match(/data-complete="true"/g) ?? []).toHaveLength(index);
    expect(html).toContain("<button>Continue</button>");
  });
});

it("only offers connection on unlinked streaming passes", () => {
  const unlinked = render(<StreamPass name="Twitch" linked={false} connect={() => {}} />);
  expect(unlinked).toContain('aria-label="Connect Twitch"');
  const linked = render(<StreamPass name="YouTube" linked connect={() => {}} />);
  expect(linked).toContain("Linked");
  expect(linked).not.toContain("<button");
});

it("retains welcome destinations and avoids a dead community link", () => {
  const html = render(<WelcomeJourney />);
  for (const href of ["/dashboard", "/profile", "/getting-started", "/leagues", "/my-leagues", "/champions-league", "/champions-league/bracket", "/store"]) {
    expect(html).toContain(`href="${href}"`);
  }
  expect(html).not.toContain('href="#"');
  expect(html).toContain(EXTERNAL_LINKS.discord === "#" ? "Visit community" : "Join Discord");
});
