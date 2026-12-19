import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import ConsoleStory from "./ConsoleStory";
import Home from "@/app/page";
import { Logo } from "@/components/brand";
import LandingNav from "./LandingNav";
import { NAV_LINKS } from "@/lib/constants/navigation";
import DigitalAssets from "./DigitalAssets";
import { projectBall, sceneProgress } from "./football";

describe("Console landing story", () => {
  it("uses the shared compact wordmark in navigation and footer and the controller when collapsed", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html.match(/<img[^>]*src="\/onevone-studios-logo.svg"/g)).toHaveLength(2);
    expect(html.match(/w-\[124px\][^"]*sm:w-\[136px\]/g)).toHaveLength(2);
    expect(renderToStaticMarkup(<Logo showText={false} />)).toContain('src="/onevone-icon.svg"');
  });

  it("keeps console destinations and guest actions in a single collapsed mobile menu", () => {
    const html = renderToStaticMarkup(<LandingNav />);
    for (const { href } of NAV_LINKS) {
      expect(html.split(`href="${href}"`)).toHaveLength(2);
    }
    expect(html).toContain('aria-controls="landing-links"');
    expect(html).toContain('id="landing-links"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('href="/signin"');
    expect(html).toContain('href="/signup"');
    expect(html).not.toContain('href="/dashboard"');
  });

  it("renders all chapters and navigation without client-side motion", () => {
    const html = renderToStaticMarkup(<ConsoleStory />);
    const scenes = html.split("<section").slice(1);
    expect(scenes).toHaveLength(8);
    for (const scene of scenes) {
      expect(scene.match(/data-ball=/g)).toHaveLength(1);
      expect(scene).toContain("data-scene=");
    }
    for (const route of ["/signup", "/signin", "/how-it-works", "/leagues", "/scores", "/watch", "/champions-league"]) {
      expect(html).toContain(`href="${route}"`);
    }
    expect(html).toContain('id="setup"');
  });

  it("keeps the matchday illustration decorative and the watch link accessible", () => {
    const matchday = renderToStaticMarkup(<ConsoleStory />).split('id="matchday"')[1].split("</section>")[0];
    expect(matchday).toMatch(/aria-hidden="true".*LIVE.*HOME.*2 – 1.*AWAY.*89:42.*data-ball=/s);
    expect(matchday).toContain("Go live.");
    expect(matchday).toContain("05 / Matchday");
    expect(matchday).toContain('href="/watch"');
    expect(matchday).toContain("Watch matches");
  });

  it("keeps the original VIP passes and store link between rewards and signup", () => {
    const html = renderToStaticMarkup(<ConsoleStory />);
    expect(html).toMatch(/id="rewards".*id="digital-assets".*Ready to/s);
    const deck = renderToStaticMarkup(<DigitalAssets />);
    expect(deck).toMatch(/Mint, Trade, and<br\s*\/?><span[^>]*>Surrender Cards<\/span>/);
    expect(deck.match(/Official Pass/g)).toHaveLength(4);
    for (const name of ["Champions League", "Elite Premier", "Advanced Conference", "Intermediate Regional"]) {
      expect(deck).toContain(`${name} Pass`);
    }
    expect(deck).toContain('href="/store"');
  });

  it("shows all four passes at their original responsive sizes without stacking", () => {
    const grid = renderToStaticMarkup(<DigitalAssets />);
    expect(grid).toContain("grid-cols-2");
    expect(grid).toContain("lg:grid-cols-4");
    expect(grid.match(/<li\b/g)).toHaveLength(4);
    expect(grid).toContain('aria-label="Promotional cards"');
    const slots = [...grid.matchAll(/<li\b[^>]*aria-label="([^"]+)"[^>]*>/g)];
    expect(slots.map(match => match[1])).toEqual([
      "Champions League Pass", "Elite Premier Pass", "Advanced Conference Pass", "Intermediate Regional Pass",
    ]);
    for (const [slot] of slots) expect(slot).not.toMatch(/aria-hidden| hidden/);
    expect(grid.match(/min-h-\[300px\]/g)).toHaveLength(4);
    expect(grid.match(/sm:min-h-\[428px\]/g)).toHaveLength(4);
    expect(grid).not.toContain("data-position");
  });

  it("keeps the ball at the endpoints and interpolates unequal scene heights", () => {
    const centers = [100, 500, 1200];
    expect(sceneProgress(centers, -100)).toBe(0);
    expect(sceneProgress(centers, 500)).toBe(1);
    expect(sceneProgress(centers, 850)).toBe(1.5);
    expect(sceneProgress(centers, 1800)).toBe(2);
  });

  it("rotates twelve panels and thirty seams without invalid coordinates at the horizon", () => {
    const front = projectBall(0);
    expect(front).toHaveLength(42);
    expect(front[0]).toMatch(/^M.*Z$/);
    expect(projectBall(Math.PI)[0]).toBe("");
    for (const angle of [0, Math.PI / 2, Math.PI, 2 * Math.PI]) {
      expect(projectBall(angle).join("")).not.toMatch(/NaN|Infinity/);
    }
  });
});
