import posthog from "posthog-js";
import { hasAnalyticsConsent } from "./consent";
import { isAnalyticsEnabled } from "./runtime";

let posthogReady = false;

export function initPosthogClient(): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  if (!key || posthogReady) return;

  posthog.init(key, {
    api_host: host,
    capture_pageview: false,
    persistence: "localStorage+cookie",
  });
  posthogReady = true;
  syncPosthogConsentOptOut();
}

export function syncPosthogConsentOptOut(): void {
  if (!isAnalyticsEnabled() || !posthogReady || typeof window === "undefined") return;
  if (hasAnalyticsConsent()) {
    posthog.opt_in_capturing();
  } else {
    posthog.opt_out_capturing();
  }
}

export { posthog };
