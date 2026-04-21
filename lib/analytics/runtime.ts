/**
 * Product analytics (PostHog, GA4, Hotjar) and the consent banner only run in production.
 * - `next dev` → off
 * - Vercel Preview (`VERCEL_ENV=preview`) → off even though `NODE_ENV` is production at build time
 *
 * Emergency override: set `NEXT_PUBLIC_ANALYTICS_ENABLED=false` to disable on production,
 * or `true` to enable locally for testing (use sparingly).
 */
export function isAnalyticsEnabled(): boolean {
  const override = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
  if (typeof override === "string") {
    const v = override.toLowerCase().trim();
    if (v === "false" || v === "0") return false;
    if (v === "true" || v === "1") return true;
  }
  if (process.env.NODE_ENV === "production") return true;
  return false;
}
