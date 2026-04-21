"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
import { getToken, ACCESS_TOKEN_KEY } from "@/lib/redux/api/apiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { hasAnalyticsConsent } from "@/lib/analytics/consent";
import { initGa4, sendGa4PageView } from "@/lib/analytics/ga4";
import { HotjarLoader } from "@/lib/analytics/hotjar";
import { initPosthogClient, posthog, syncPosthogConsentOptOut } from "@/lib/analytics/posthog";
import { isAnalyticsEnabled } from "@/lib/analytics/runtime";
import { ConsentBanner } from "./ConsentBanner";

const analyticsRuntimeEnabled = isAnalyticsEnabled();

function useConsentLive(): boolean {
  const [ok, setOk] = useState(
    () => typeof window !== "undefined" && hasAnalyticsConsent(),
  );
  useEffect(() => {
    setOk(hasAnalyticsConsent());
    const onChange = () => setOk(hasAnalyticsConsent());
    window.addEventListener("analytics-consent-changed", onChange);
    return () => window.removeEventListener("analytics-consent-changed", onChange);
  }, []);
  return ok;
}

function PageViewTracker() {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const consentOk = useConsentLive();
  const search = searchParams?.toString() ?? "";
  const pathWithSearch = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    if (!analyticsRuntimeEnabled) return;
    initPosthogClient();
    if (!consentOk) return;
    initGa4();
    sendGa4PageView(pathWithSearch);
    const url = typeof window !== "undefined" ? window.location.href : pathWithSearch;
    posthog.capture("$pageview", { $current_url: url });
  }, [pathWithSearch, consentOk]);

  return null;
}

function IdentifyUser() {
  const token = typeof window !== "undefined" ? getToken(ACCESS_TOKEN_KEY) : null;
  const { data: me } = useGetMeQuery(undefined, { skip: !token });
  const consentOk = useConsentLive();

  useEffect(() => {
    if (!analyticsRuntimeEnabled) return;
    initPosthogClient();
    if (!me?.id || !consentOk) {
      Sentry.setUser(null);
      return;
    }
    const username =
      me.profile?.displayName ??
      ([me.firstName, me.lastName].filter(Boolean).join(" ") || "player");
    posthog.identify(me.id, {
      username,
      skill_tier: me.skillTier ?? undefined,
      email_verified: me.emailVerified,
    });
    Sentry.setUser({ id: me.id, username });
  }, [me, consentOk]);

  return null;
}

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!analyticsRuntimeEnabled) return;
    setMounted(true);
    initPosthogClient();
    syncPosthogConsentOptOut();
    const onChange = () => {
      syncPosthogConsentOptOut();
      if (hasAnalyticsConsent()) initGa4();
    };
    window.addEventListener("analytics-consent-changed", onChange);
    return () => window.removeEventListener("analytics-consent-changed", onChange);
  }, []);

  return (
    <>
      {children}
      {mounted && analyticsRuntimeEnabled ? <ConsentBanner /> : null}
      {analyticsRuntimeEnabled ? <HotjarLoader /> : null}
      {analyticsRuntimeEnabled ? (
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
      ) : null}
      {analyticsRuntimeEnabled ? <IdentifyUser /> : null}
    </>
  );
}
