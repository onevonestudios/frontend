import { hasAnalyticsConsent } from "./consent";
import { posthog } from "./posthog";
import { sendGa4Event } from "./ga4";
import { isAnalyticsEnabled } from "./runtime";

export type TrackDestination = "posthog" | "ga";

/**
 * Product / marketing events. Requires consent === "all" and initialized clients.
 */
export function trackEvent(
  name: string,
  properties?: Record<string, unknown>,
  destinations: TrackDestination[] = ["posthog", "ga"],
): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled() || !hasAnalyticsConsent()) return;

  if (destinations.includes("posthog")) {
    try {
      posthog.capture(name, properties);
    } catch {
      /* ignore */
    }
  }
  if (destinations.includes("ga")) {
    try {
      sendGa4Event(name, properties);
    } catch {
      /* ignore */
    }
  }
}
