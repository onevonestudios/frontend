import * as Sentry from "@sentry/nextjs";
import { isAnalyticsEnabled } from "./lib/analytics/runtime";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: dsn || undefined,
  enabled: Boolean(dsn) && isAnalyticsEnabled(),
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.15 : 0,
  environment: process.env.NODE_ENV ?? "development",
});
