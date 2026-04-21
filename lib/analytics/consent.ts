/** localStorage key for analytics / marketing consent (GA4, Hotjar, PostHog product events). */
export const ANALYTICS_CONSENT_KEY = "onevone_analytics_consent";

export type AnalyticsConsentValue = "all" | "none";

export function getAnalyticsConsent(): AnalyticsConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(ANALYTICS_CONSENT_KEY);
    if (v === "all" || v === "none") return v;
    return null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(value: AnalyticsConsentValue): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    window.dispatchEvent(new CustomEvent("analytics-consent-changed", { detail: value }));
  } catch {
    /* ignore */
  }
}

export function hasAnalyticsConsent(): boolean {
  return getAnalyticsConsent() === "all";
}
