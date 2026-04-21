"use client";

import { useEffect } from "react";
import { hasAnalyticsConsent } from "./consent";
import { isAnalyticsEnabled } from "./runtime";

let hotjarLoaded = false;

type HjFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

/** Hotjar bootstrap (queue + settings + script). Must run before script loads. */
export function loadHotjar(): void {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    !isAnalyticsEnabled() ||
    hotjarLoaded
  ) {
    return;
  }
  const hjidRaw = process.env.NEXT_PUBLIC_HOTJAR_ID;
  const hjsv = process.env.NEXT_PUBLIC_HOTJAR_SNIPPET_VERSION || "6";
  if (!hjidRaw || !hasAnalyticsConsent()) return;

  const hjid = Number(hjidRaw);
  if (!Number.isFinite(hjid)) return;

  const w = window as Window & {
    hj?: HjFn;
    _hjSettings?: { hjid: number; hjsv: number };
  };

  if (!w.hj) {
    const stub: HjFn = (...args: unknown[]) => {
      stub.q = stub.q || [];
      stub.q.push(args);
    };
    w.hj = stub;
  }
  w._hjSettings = { hjid, hjsv: Number(hjsv) };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://static.hotjar.com/c/hotjar-${hjid}.js?sv=${hjsv}`;
  document.head.appendChild(script);
  hotjarLoaded = true;
}

/** Loads Hotjar when consent is granted. */
export function HotjarLoader() {
  useEffect(() => {
    if (!isAnalyticsEnabled()) return;
    function onConsent() {
      if (hasAnalyticsConsent()) loadHotjar();
    }
    onConsent();
    window.addEventListener("analytics-consent-changed", onConsent);
    return () => window.removeEventListener("analytics-consent-changed", onConsent);
  }, []);
  return null;
}
