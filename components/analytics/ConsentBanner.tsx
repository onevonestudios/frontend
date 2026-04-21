"use client";

import { useEffect, useState } from "react";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsentValue,
} from "@/lib/analytics/consent";
import { posthog, syncPosthogConsentOptOut } from "@/lib/analytics/posthog";
import { Cookie, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * First-visit banner: accept or reject analytics (GA4, Hotjar, PostHog, Sentry user context on identify).
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(getAnalyticsConsent() === null);
    } catch {
      setVisible(true);
    }
  }, []);

  function apply(value: AnalyticsConsentValue) {
    setAnalyticsConsent(value);
    syncPosthogConsentOptOut();
    if (value === "none") {
      try {
        posthog.reset();
      } catch {
        /* ignore */
      }
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:bottom-6 md:left-6 md:right-auto md:max-w-[420px]"
    >
      <div className="bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl shadow-primary/10 rounded-3xl p-6 animate-in slide-in-from-bottom-10 fade-in duration-500 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full pointer-events-none" />
        
        <div className="flex items-start gap-4 relative z-10">
          <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0 ring-1 ring-primary/20 shadow-inner">
            <Cookie className="size-6" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-bold font-heading text-lg tracking-tight text-foreground">
              We value your privacy
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed font-medium">
              We use cookies to analyze traffic, improve your experience, and fix errors. You can accept analytics or continue with essential cookies only.
            </p>
          </div>
        </div>
        
        <div className="mt-6 flex flex-col sm:flex-row gap-3 relative z-10">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-1/2 h-11 rounded-xl font-bold tracking-wide border-border/50 hover:bg-muted/50 transition-colors"
            onClick={() => apply("none")}
          >
            Essential Only
          </Button>
          <Button
            type="button"
            className="w-full sm:w-1/2 h-11 rounded-xl font-bold tracking-wide bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            onClick={() => apply("all")}
          >
            <ShieldCheck className="size-4 mr-2" />
            Accept All
          </Button>
        </div>
      </div>
    </div>
  );
}
