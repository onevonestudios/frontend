import { describe, expect, it } from "bun:test";
import { BRAND_LOGO_URL } from "./site";

describe("BRAND_LOGO_URL", () => {
  it("points at the bundled public wordmark, not a remote host", () => {
    expect(BRAND_LOGO_URL).toBe("/onevone-studios-logo.svg");
    expect(BRAND_LOGO_URL.startsWith("/")).toBe(true);
    expect(BRAND_LOGO_URL.includes("://")).toBe(false);
  });
});