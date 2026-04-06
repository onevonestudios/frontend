"use client";

import { ExternalLink, Twitch } from "lucide-react";
import { toast } from "sonner";

import { twitchDashboardStreamSettingsUrl } from "@/lib/twitch";

/** Rich toast prompting the user to enable VOD in Twitch Creator stream settings. */
export function showTwitchVodSetupToast(twitchLogin: string): void {
  const vodUrl = twitchDashboardStreamSettingsUrl(twitchLogin);

  toast.custom(
    (id) => (
      <div
        role="status"
        className="flex w-full flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 text-card-foreground shadow-xl ring-1 ring-black/5 dark:ring-white/10"
      >
        <div className="flex gap-3">
          <div
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#9146FF]/12 text-[#9146FF] dark:bg-[#9146FF]/20"
            aria-hidden
          >
            <Twitch className="size-5" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1 space-y-1 pt-0.5">
            <p className="text-sm font-bold leading-tight tracking-tight">
              Save your broadcasts
            </p>
            <p className="text-xs font-medium leading-relaxed text-muted-foreground">
              In Twitch{" "}
              <span className="text-foreground/90">Stream settings</span>, turn
              on storing past broadcasts so your streams become VODs.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#9146FF] text-sm font-bold text-white shadow-md transition hover:bg-[#772ce8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9146FF] active:scale-[0.99]"
          onClick={() => {
            window.open(vodUrl, "_blank", "noopener,noreferrer");
            toast.dismiss(id);
          }}
        >
          <ExternalLink className="size-4 opacity-95" aria-hidden />
          Open Twitch stream settings
        </button>
      </div>
    ),
    {
      duration: 60_000,
      unstyled: true,
      classNames: {
        toast:
          "!w-[min(100vw-2rem,22rem)] !max-w-none !border-0 !bg-transparent !p-0 !shadow-none",
        content: "!m-0 !w-full !flex-none !gap-0 !p-0",
        title: "!m-0 !w-full !p-0 !text-left !font-normal !leading-none",
      },
    },
  );
}
