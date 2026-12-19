import { describe, expect, it } from "bun:test";
import { BRAND_LOGO_URL } from "./site";
import { readFileSync } from "node:fs";
import manifest from "../../app/manifest";

describe("BRAND_LOGO_URL", () => {
  it("points at the bundled public wordmark, not a remote host", () => {
    expect(BRAND_LOGO_URL).toBe("/onevone-studios-logo.svg");
    expect(BRAND_LOGO_URL.startsWith("/")).toBe(true);
    expect(BRAND_LOGO_URL.includes("://")).toBe(false);
  });

  it("ships Co-op Split wordmarks and uses square artwork for app icons", () => {
    for (const file of [BRAND_LOGO_URL, "/onevone-studios-logo-reverse.svg", "/onevone-icon.svg"]) {
      expect(readFileSync(`public${file}`, "utf8")).toContain("Co-op Split");
    }
    for (const icon of manifest().icons!) {
      expect(icon.src).not.toBe(BRAND_LOGO_URL);
      expect(readFileSync(`public${icon.src}`).length).toBeGreaterThan(0);
    }
    const ico = readFileSync("app/favicon.ico");
    expect(ico.equals(readFileSync("public/favicon.ico"))).toBe(true);
    expect(ico.readUInt16LE(4)).toBe(6);
  });
});