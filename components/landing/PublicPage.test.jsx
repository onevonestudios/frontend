import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { publicStreamsApiSlice as streams } from "@/lib/redux/features/streams/publicStreamsApiSlice";
import Watch from "@/app/watch/WatchStreamsClient";
import { Rulebook } from "@/app/rules/Rulebook";
import Privacy from "@/app/privacy/page";
import Terms from "@/app/terms/page";
import Contact from "@/app/contact/page";
import NotFound from "@/app/not-found";

describe("Public console pages", () => {
  it("offers a way home from a missing page", () => {
    const html = render(<NotFound />);
    expect(html).toContain("404");
    expect(html).toContain("Page not found");
    expect(html).toContain(">Back to home</a>");
  });

  it("links every numbered policy entry to its section and preserves update dates", () => {
    for (const [Page, count, date] of [[Privacy, 10, "January 19, 2026"], [Terms, 7, "January 18, 2024"]]) {
      const html = render(<Page />);
      expect(html).toContain(date);
      const anchors = [...html.matchAll(/<section id="([^"]+)"/g)];
      expect(anchors).toHaveLength(count);
      for (const [, id] of anchors) expect(html).toContain(`href="#${id}"`);
    }
  });

  it("filters complete rule topics by text, including empty and unmatched searches", () => {
    const rules = query => render(<Rulebook query={query} onChange={() => {}} />);
    expect(rules("  ").match(/<section /g)).toHaveLength(5);
    const result = rules(" 4500KBPS ");
    expect(result).toContain('href="#streaming"');
    expect(result).toContain("14 days");
    expect(result).not.toContain("Penalty ladder");
    expect(rules("unmatched")).toContain("Clear search");
  });

  it("retains the contact payload fields and matching partnership address", () => {
    const html = render(<Contact />);
    for (const name of ["name", "email", "subject", "message"]) {
      expect(html).toContain(`name="${name}"`);
      expect(html).toContain(`for="${name}"`);
    }
    expect(html.match(/partnerships@onevonestudios.com/g)).toHaveLength(2);
    expect(html).toContain('href="/support"');
  });

  it("lets viewers reach replays when no matches are live", () => {
    const store = configureStore({
      reducer: { [streams.reducerPath]: streams.reducer },
      middleware: defaults => defaults().concat(streams.middleware),
    });
    store.dispatch(streams.util.upsertQueryEntries([
      { endpointName: "getPublicLiveStreams", arg: undefined, value: [] },
      { endpointName: "getPublicVodStreams", arg: 120, value: [] },
    ]));
    const html = render(<Provider store={store}><Watch /></Provider>);
    expect(html).toContain('href="#replays"');
    expect(html).toContain('id="replays"');
    expect(html).toContain("No replays yet");
    store.dispatch(streams.util.resetApiState());
  });
});
