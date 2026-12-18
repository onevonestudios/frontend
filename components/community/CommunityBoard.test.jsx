import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { EXTERNAL_LINKS } from "@/lib/constants/site";
import { CommunityBoard } from "./CommunityBoard";

it("keeps every channel, tournament, help and donation action available", () => {
  const discord = "https://discord.gg/example";
  const html = render(<CommunityBoard discord={discord} onDonate={() => {}} />);
  const { x, twitch, youtube, tiktok } = EXTERNAL_LINKS;
  for (const href of [discord, x, twitch, youtube, tiktok, "/rules", "/support", "/leagues"]) {
    expect(html).toContain(`href="${href}"`);
  }
  expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(5);
  expect(html).toContain("Donate to the community");
});

it("offers support instead of a dead link when Discord is unconfigured", () => {
  const html = render(<CommunityBoard discord="#" onDonate={() => {}} />);
  expect(html).not.toContain('href="#"');
  expect(html).toContain('href="/support">Request an invite');
});
