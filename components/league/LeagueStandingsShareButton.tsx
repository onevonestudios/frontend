"use client";

import { useCallback, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { Download, Loader2, Share2, Trophy } from "lucide-react";
import type { LeagueStandingsEntry } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, getInitials } from "@/lib/utils";
import {
  buildStandingsShareText,
  buildTwitterShareUrl,
  buildWhatsAppShareUrl,
  captureElementToPng,
  dataUrlToFile,
  downloadDataUrl,
  navigatePopup,
  openPopupShell,
  shareFilesNative,
  slugifyFilename,
} from "@/lib/utils/share-image";
import { toast } from "sonner";

interface LeagueStandingsShareButtonProps {
  leagueName: string;
  /** Path + query for the standings tab, e.g. `/league/id/slug?tab=standings`. */
  leaguePath: string;
  standings: LeagueStandingsEntry[];
  /** Highlights the viewer's row in the exported image when set. */
  currentUserId?: string;
  className?: string;
}

function positionBadgeClass(position: number, isCurrentUser: boolean): string {
  if (position === 1) return "bg-amber-500/20 text-amber-400";
  if (position === 2) return "bg-slate-400/20 text-slate-300";
  if (position === 3) return "bg-orange-700/20 text-orange-400";
  if (isCurrentUser) return "bg-primary/25 text-primary-foreground";
  return "bg-white/10 text-slate-300";
}

function StandingsShareCaptureCard({
  leagueName,
  standings,
  currentUserId,
  captureRef,
}: {
  leagueName: string;
  standings: LeagueStandingsEntry[];
  currentUserId?: string;
  captureRef: RefObject<HTMLDivElement | null>;
}) {
  const generatedAt = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      ref={captureRef}
      aria-hidden
      className="pointer-events-none fixed left-[-10000px] top-0 z-[-1] w-[760px] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 text-white shadow-2xl"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-primary/80">
            League Standings
          </p>
          <h2 className="mt-1 truncate text-2xl font-black tracking-tight">{leagueName}</h2>
          <p className="mt-1 text-sm text-slate-400">Updated {generatedAt}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/onevone-studios-logo-reverse.svg"
          alt=""
          width={120}
          height={32}
          className="h-8 w-auto shrink-0 opacity-90"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
              <th className="px-3 py-3 text-center">Pos</th>
              <th className="px-3 py-3">Player</th>
              <th className="px-3 py-3 text-center">P</th>
              <th className="px-3 py-3 text-center">W</th>
              <th className="px-3 py-3 text-center">D</th>
              <th className="px-3 py-3 text-center">L</th>
              <th className="px-3 py-3 text-center">GF</th>
              <th className="px-3 py-3 text-center">GA</th>
              <th className="px-3 py-3 text-center">GD</th>
              <th className="px-3 py-3 text-right pr-4">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row) => {
              const isCurrentUser = row.player.id === currentUserId;
              return (
                <tr
                  key={row.player.id}
                  className={cn(
                    "border-b border-white/5 last:border-b-0",
                    row.isPromotionZone && !isCurrentUser && "bg-emerald-500/10",
                    row.isRelegationZone && !isCurrentUser && "bg-red-500/10",
                    isCurrentUser && "bg-primary/15",
                  )}
                >
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={cn(
                        "inline-flex size-7 items-center justify-center rounded-md text-xs font-black",
                        positionBadgeClass(row.position, isCurrentUser),
                      )}
                    >
                      {row.position}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-black",
                          isCurrentUser
                            ? "bg-primary/30 text-white"
                            : "bg-white/10 text-slate-200",
                        )}
                      >
                        {getInitials(row.player.displayName)}
                      </span>
                      <span
                        className={cn(
                          "truncate font-semibold",
                          isCurrentUser ? "text-primary-foreground" : "text-white",
                        )}
                      >
                        {row.player.displayName}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center font-medium text-slate-300">{row.matchesPlayed}</td>
                  <td className="px-3 py-2.5 text-center font-semibold text-emerald-400">{row.wins}</td>
                  <td className="px-3 py-2.5 text-center font-medium text-slate-300">{row.draws}</td>
                  <td className="px-3 py-2.5 text-center font-semibold text-red-400">{row.losses}</td>
                  <td className="px-3 py-2.5 text-center font-medium text-slate-300">{row.goalsFor}</td>
                  <td className="px-3 py-2.5 text-center font-medium text-slate-300">{row.goalsAgainst}</td>
                  <td className="px-3 py-2.5 text-center font-semibold text-white">
                    {row.goalDifference >= 0 ? `+${row.goalDifference}` : row.goalDifference}
                  </td>
                  <td className="px-3 py-2.5 pr-4 text-right">
                    <span className={cn("text-lg font-black tabular-nums", isCurrentUser ? "text-primary" : "text-white")}>
                      {row.points}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span className="font-semibold uppercase tracking-[0.18em]">oneVoneStudios</span>
        <span>Competitive FC26 leagues</span>
      </div>
    </div>
  );
}

export function LeagueStandingsShareButton({
  leagueName,
  leaguePath,
  standings,
  currentUserId,
  className,
}: LeagueStandingsShareButtonProps) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const leagueUrl =
    typeof window !== "undefined" ? `${window.location.origin}${leaguePath}` : leaguePath;
  const shareText = buildStandingsShareText(leagueName);
  const shareCaption = `${shareText}\n${leagueUrl}`;
  const filename = `${slugifyFilename(leagueName)}-standings.png`;

  const generatePreview = useCallback(async (): Promise<string | null> => {
    if (!captureRef.current) {
      toast.error("Could not prepare standings image");
      return null;
    }
    setIsGenerating(true);
    try {
      const dataUrl = await captureElementToPng(captureRef.current);
      setPreviewUrl(dataUrl);
      return dataUrl;
    } catch {
      toast.error("Failed to generate standings image");
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const openShareDialog = useCallback(async () => {
    setDialogOpen(true);
    setPreviewUrl(null);
    await generatePreview();
  }, [generatePreview]);

  const getShareFile = useCallback(
    async (dataUrl?: string | null): Promise<File | null> => {
      const source = dataUrl ?? previewUrl;
      if (!source) {
        const generated = await generatePreview();
        if (!generated) return null;
        return dataUrlToFile(generated, filename);
      }
      return dataUrlToFile(source, filename);
    },
    [filename, generatePreview, previewUrl],
  );

  const handleNativeShare = useCallback(async () => {
    setIsSharing(true);
    try {
      const file = await getShareFile();
      if (!file) return;
      const shared = await shareFilesNative([file], {
        title: `${leagueName} standings`,
        text: shareCaption,
      });
      if (shared) {
        toast.success("Standings shared");
        return;
      }
      const fallbackUrl = previewUrl ?? (captureRef.current ? await captureElementToPng(captureRef.current) : null);
      if (fallbackUrl) downloadDataUrl(fallbackUrl, filename);
      toast.info("Image downloaded — attach it in your app to share.");
    } catch {
      toast.error("Share cancelled or failed");
    } finally {
      setIsSharing(false);
    }
  }, [filename, getShareFile, leagueName, previewUrl, shareCaption]);

  const handleWhatsAppShare = useCallback(async () => {
    const popup = openPopupShell();
    setIsSharing(true);
    try {
      const file = await getShareFile();
      if (!file) return;
      let shared = false;
      try {
        shared = await shareFilesNative([file], {
          title: `${leagueName} standings`,
          text: shareCaption,
        });
      } catch {
        shared = false;
      }
      if (shared) {
        if (popup) popup.close();
        toast.success("Opening share sheet");
        return;
      }
      const dataUrl = previewUrl ?? (await generatePreview());
      if (dataUrl) downloadDataUrl(dataUrl, filename);
      navigatePopup(popup, buildWhatsAppShareUrl(shareText, leagueUrl));
      toast.info("Image saved. Attach it in WhatsApp to include the table.");
    } catch {
      if (popup) popup.close();
      toast.error("Could not share to WhatsApp");
    } finally {
      setIsSharing(false);
    }
  }, [filename, generatePreview, getShareFile, leagueName, leagueUrl, previewUrl, shareCaption, shareText]);

  const handleTwitterShare = useCallback(async () => {
    const popup = openPopupShell();
    setIsSharing(true);
    try {
      const file = await getShareFile();
      if (!file) return;
      let shared = false;
      try {
        shared = await shareFilesNative([file], {
          title: `${leagueName} standings`,
          text: shareCaption,
        });
      } catch {
        shared = false;
      }
      if (!shared) {
        const dataUrl = previewUrl ?? (await generatePreview());
        if (dataUrl) downloadDataUrl(dataUrl, filename);
        navigatePopup(popup, buildTwitterShareUrl(shareText, leagueUrl));
        toast.info("Image saved. Attach it to your post on X.");
        return;
      }
      if (popup) popup.close();
      toast.success("Opening share sheet");
    } catch {
      if (popup) popup.close();
      toast.error("Could not share to X");
    } finally {
      setIsSharing(false);
    }
  }, [filename, generatePreview, getShareFile, leagueName, leagueUrl, previewUrl, shareCaption, shareText]);

  const handleDownload = useCallback(async () => {
    setIsSharing(true);
    try {
      const dataUrl = previewUrl ?? (await generatePreview());
      if (!dataUrl) return;
      downloadDataUrl(dataUrl, filename);
      toast.success("Standings image downloaded");
    } finally {
      setIsSharing(false);
    }
  }, [filename, generatePreview, previewUrl]);

  if (standings.length === 0) return null;

  return (
    <>
      <StandingsShareCaptureCard
        leagueName={leagueName}
        standings={standings}
        currentUserId={currentUserId}
        captureRef={captureRef}
      />

      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={() => void openShareDialog()}
        disabled={isGenerating}
        className={cn(
          "h-9 rounded-lg text-xs font-bold uppercase tracking-wider w-full sm:w-auto bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-md transition-all",
          className,
        )}
      >
        {isGenerating ? (
          <Loader2 className="mr-2 size-3.5 animate-spin" />
        ) : (
          <Share2 className="mr-2 size-3.5" />
        )}
        Share Standings
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-hidden sm:max-w-md p-0 border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl">
          <DialogHeader className="p-6 pb-4 border-b border-border/50 bg-muted/20">
            <DialogTitle className="flex items-center gap-2.5 text-xl font-black tracking-tight">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Share2 className="size-4" />
              </div>
              Share Standings
            </DialogTitle>
            <DialogDescription className="text-sm font-medium text-muted-foreground pt-1">
              Export the table as an image for WhatsApp, X, or your camera roll.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 pb-2">
            <div className="max-h-[38vh] overflow-auto rounded-xl border border-border/50 bg-muted/30 shadow-inner">
              {isGenerating ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 className="size-6 animate-spin text-primary" />
                  <span className="text-sm font-semibold animate-pulse">Generating high-res image...</span>
                </div>
              ) : previewUrl ? (
                <Image
                  src={previewUrl}
                  alt={`${leagueName} standings table`}
                  width={760}
                  height={900}
                  unoptimized
                  className="h-auto w-full rounded-lg"
                />
              ) : (
                <div className="flex min-h-[240px] items-center justify-center text-sm font-medium text-muted-foreground">
                  Preview unavailable
                </div>
              )}
            </div>
          </div>

          <div className="p-6 pt-4 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="default"
              disabled={isGenerating || isSharing || !previewUrl}
              onClick={() => void handleNativeShare()}
              className="col-span-2 h-12 rounded-xl font-bold tracking-wide shadow-md"
            >
              <Share2 className="mr-2 size-4" />
              Share Image
            </Button>
            
            <Button
              type="button"
              variant="outline"
              disabled={isGenerating || isSharing}
              onClick={() => void handleWhatsAppShare()}
              className="h-12 rounded-xl font-bold tracking-wide border-border/50 hover:bg-[#25D366]/10 hover:text-[#25D366] hover:border-[#25D366]/30 transition-colors"
              aria-label="Share standings on WhatsApp"
            >
              <svg className="mr-2 size-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
              </svg>
              WhatsApp
            </Button>
            
            <Button
              type="button"
              variant="outline"
              disabled={isGenerating || isSharing}
              onClick={() => void handleTwitterShare()}
              className="h-12 rounded-xl font-bold tracking-wide border-border/50 hover:bg-foreground/5 hover:text-foreground hover:border-foreground/20 transition-colors"
              aria-label="Share standings on X"
            >
              <svg className="mr-2 size-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              X / Twitter
            </Button>
            
            <Button
              type="button"
              variant="secondary"
              disabled={isGenerating || isSharing}
              onClick={() => void handleDownload()}
              className="col-span-2 h-12 rounded-xl font-bold tracking-wide bg-muted/50 hover:bg-muted"
            >
              <Download className="mr-2 size-4" />
              Download PNG
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
