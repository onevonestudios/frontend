import ReactGA from "react-ga4";
import { hasAnalyticsConsent } from "./consent";
import { isAnalyticsEnabled } from "./runtime";

let gaInitialized = false;

export function initGa4(): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return;
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (!id || gaInitialized) return;
  if (!hasAnalyticsConsent()) return;
  ReactGA.initialize(id);
  gaInitialized = true;
}

export function sendGa4PageView(pathWithSearch: string): void {
  if (!isAnalyticsEnabled() || !gaInitialized || !hasAnalyticsConsent()) return;
  ReactGA.send({ hitType: "pageview", page: pathWithSearch });
}

export function sendGa4Event(name: string, params?: Record<string, unknown>): void {
  if (!isAnalyticsEnabled() || !gaInitialized || !hasAnalyticsConsent()) return;
  ReactGA.event(name, params as Record<string, unknown> | undefined);
}
