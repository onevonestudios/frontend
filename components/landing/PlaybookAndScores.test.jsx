import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import HowItWorks from "@/app/how-it-works/page";
import { currentTopic } from "@/app/how-it-works/GuideIndex";
import { ScoresHeader } from "@/components/scores/ScoresHeader";

describe("How it works", () => {
  it("tracks the current topic below the sticky header from intro to last step", () => {
    expect(currentTopic([320, 600, 920])).toBe(0);
    expect(currentTopic([-180, 110, 440])).toBe(1);
    expect(currentTopic([-620, -310, 90])).toBe(2);
  });

  it("links to six handbook steps without the homepage ball or scenes", () => {
    const html = renderToStaticMarkup(<HowItWorks />);
    expect(html.match(/<section\b/g)).toHaveLength(6);
    expect(html).not.toMatch(/data-ball=|data-scene=|data-panel=/);
    expect(html).toContain("<h1>How it works</h1>");
    expect(html.match(/aria-current="location"/g)).toHaveLength(1);
    expect(html).toContain("<details><summary>See example passes");
    for (const id of ["setup", "promotion", "leagues", "matchday", "passes", "rewards"]) {
      expect(html).toContain(`href="#${id}"`);
      expect(html).toContain(`id="${id}"`);
    }
    expect(html.match(/Official Pass/g)).toHaveLength(2);
    expect(html).toContain('href="/signup"');
  });
});

describe("Public score summary", () => {
  it("counts matches and live fixtures only in the supplied groups", () => {
    const html = renderToStaticMarkup(<ScoresHeader signedIn groups={[
      { matches: [{}, {}], counts: { live: 1 } },
      { matches: [{}], counts: { live: 0 } },
    ]} />);
    expect(html).toContain("<dd>3</dd>");
    expect(html).toContain("<dd>1</dd>");
    expect(html).toContain('href="/feed"');
  });

  it("distinguishes unavailable data from a day with no matches", () => {
    const pending = renderToStaticMarkup(<ScoresHeader signedIn={false} />);
    expect(pending.match(/<dd>—<\/dd>/g)).toHaveLength(2);
    expect(pending).toContain('href="/watch"');
    expect(pending).not.toContain('href="/feed"');
    const empty = renderToStaticMarkup(<ScoresHeader signedIn={false} groups={[]} />);
    expect(empty.match(/<dd>0<\/dd>/g)).toHaveLength(2);
  });
});
