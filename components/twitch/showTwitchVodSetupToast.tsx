"use client";

import Image from "next/image";
import { ExternalLink, Twitch } from "lucide-react";
import { toast } from "sonner";

import { twitchDashboardStreamSettingsUrl } from "@/lib/twitch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** Interactive dialog prompting the user to enable VOD in Twitch Creator stream settings. */
export function showTwitchVodSetupToast(twitchLogin: string): void {
  const vodUrl = twitchDashboardStreamSettingsUrl(twitchLogin);

  toast.custom(
    (id) => {
      const handleClose = () => toast.dismiss(id);

      return (
        <Dialog
          open={true}
          onOpenChange={(open) => {
            if (!open) handleClose();
          }}
        >
          <DialogContent className="max-w-4xl sm:max-w-3xl md:max-w-4xl w-[95vw] bg-card border-border/50 rounded-[2.5rem] p-0 overflow-hidden outline-none shadow-2xl max-h-[90dvh] flex flex-col">
            <div className="relative flex flex-col sm:flex-row flex-1 overflow-y-auto overflow-x-hidden">
              {/* Header Section */}
              <div className="relative p-6 sm:p-10 border-b sm:border-b-0 sm:border-r border-border/50 bg-[#9146FF]/5 shrink-0 sm:w-2/5 flex flex-col justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#9146FF]/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#9146FF]/10 blur-[80px] rounded-full pointer-events-none" />
                
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#9146FF]/10 border border-[#9146FF]/20 text-[#9146FF] text-xs font-bold uppercase tracking-wider w-fit">
                    <Twitch className="size-4" />
                    Twitch Setup
                  </div>
                  <DialogTitle className="text-2xl sm:text-4xl font-black font-heading tracking-tight text-foreground">
                    Enable Twitch VODs
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                    To participate in matches with Twitch, you need to enable VOD storage and publishing in your Twitch settings so we can verify your gameplay.
                  </DialogDescription>
                </div>
              </div>

              {/* Body Section */}
              <div className="p-6 sm:p-10 bg-background/50 relative z-10 space-y-6 sm:space-y-8 sm:w-3/5 flex flex-col justify-between">
                <div className="space-y-4 text-sm">
                  <p className="font-bold text-foreground uppercase tracking-widest text-[10px]">Instructions</p>
                  <ol className="ml-5 list-decimal space-y-3 text-muted-foreground">
                    <li>
                      Click the button below to open your <strong className="text-foreground font-semibold">Twitch Stream Settings</strong>.
                    </li>
                    <li>
                      Scroll down to the <strong>VOD Settings</strong> section.
                    </li>
                    <li>
                      Turn on <strong className="text-foreground font-semibold">Store past broadcasts</strong>.
                    </li>
                    <li>
                      Turn on <strong className="text-foreground font-semibold">Always Publish VODs</strong>.
                    </li>
                  </ol>
                </div>

                <div className="overflow-hidden rounded-2xl border border-border/50 bg-muted/30 shadow-inner">
                  <Image
                    src="/images/twitch-vod.png"
                    alt="Twitch VOD Settings Example"
                    width={800}
                    height={400}
                    className="w-full object-cover"
                    unoptimized
                  />
                </div>
                
                {/* Footer Section */}
                <div className="pt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleClose}
                    className="w-full sm:w-auto rounded-xl font-bold h-12 px-6"
                  >
                    I've done this
                  </Button>
                  <Button
                    type="button"
                    className="w-full gap-2 bg-[#9146FF] text-white hover:bg-[#772ce8] sm:w-auto rounded-xl font-bold h-12 px-8 shadow-lg shadow-[#9146FF]/20 transition-all hover:scale-[1.02]"
                    onClick={() => {
                      const popup = window.open(
                        vodUrl,
                        "_blank",
                        "noopener,noreferrer",
                      );
                      // Some browsers/extensions block popups even on button
                      // clicks inside custom toast dialogs. Fall back to same-tab
                      // navigation so the CTA always works.
                      if (!popup) {
                        window.location.assign(vodUrl);
                      }
                    }}
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    Open Twitch Settings
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      );
    },
    {
      duration: Number.POSITIVE_INFINITY,
      unstyled: true,
      classNames: {
        toast: "!hidden",
      },
    },
  );
}
