"use client";

import { useEffect, useState } from "react";
import { MatchRoomDto, StreamGateSnapshotDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { MatchRoomEmbed } from "./MatchRoomEmbed";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Video, Info, Clock } from "lucide-react";

interface MatchRoomSidebarProps {
  room: MatchRoomDto;
  gate?: StreamGateSnapshotDto;
  isGateLoading: boolean;
}

export function MatchRoomSidebar({ room, gate, isGateLoading }: MatchRoomSidebarProps) {
  const deadlineMs = room.streamSetupDeadlineAt
    ? new Date(room.streamSetupDeadlineAt).getTime()
    : null;
  const showStreamSetupInInfo =
    !room.matchStartedAt && Boolean(room.streamSetupDeadlineAt);

  const [streamSetupLabel, setStreamSetupLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!deadlineMs || !showStreamSetupInInfo) {
      setStreamSetupLabel(null);
      return;
    }
    const tick = () => {
      if (gate?.streamSetupExpired) {
        setStreamSetupLabel("Expired");
        return;
      }
      const left = deadlineMs - Date.now();
      if (left <= 0) {
        setStreamSetupLabel("Expired");
        return;
      }
      const m = Math.floor(left / 60000);
      const s = Math.floor((left % 60000) / 1000);
      setStreamSetupLabel(`${m}:${s.toString().padStart(2, "0")}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadlineMs, showStreamSetupInInfo, gate?.streamSetupExpired]);

  const showEmbed =
    gate?.atLeastOneLive &&
    (gate.featuredEmbed.twitchChannel ||
      gate.featuredEmbed.youtubeVideoId ||
      gate.featuredEmbed.youtubeChannelId);

  useEffect(() => {
    if (!showEmbed) return;
    const hrefs = [
      "https://player.twitch.tv",
      "https://www.youtube.com",
    ] as const;
    const created: HTMLLinkElement[] = [];
    for (const href of hrefs) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
      created.push(link);
    }
    return () => {
      for (const link of created) {
        link.remove();
      }
    };
  }, [showEmbed]);

  return (
    <div className="flex flex-col gap-6">
      {/* Stream Embed Section */}
      {showEmbed && gate?.featuredEmbed ? (
        <div className="rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="size-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Live Broadcast
              </span>
            </div>
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] uppercase">
              Live
            </Badge>
          </div>
          <div className="aspect-video w-full bg-black">
            <MatchRoomEmbed
              twitchChannel={gate.featuredEmbed.twitchChannel}
              youtubeVideoId={gate.featuredEmbed.youtubeVideoId}
              youtubeChannelId={gate.featuredEmbed.youtubeChannelId}
            />
          </div>
          <div className="flex flex-wrap gap-2 px-4 pt-3 border-t border-border/50 bg-muted/10">
            {gate.featuredEmbed.twitchChannel ? (
              <a
                href={`https://www.twitch.tv/${gate.featuredEmbed.twitchChannel.replace(/^#/, "").toLowerCase()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg bg-[#9146FF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white hover:opacity-90"
              >
                Watch on Twitch
              </a>
            ) : null}
            {gate.featuredEmbed.youtubeVideoId ? (
              <a
                href={`https://www.youtube.com/watch?v=${gate.featuredEmbed.youtubeVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white hover:opacity-90"
              >
                Watch on YouTube
              </a>
            ) : gate.featuredEmbed.youtubeChannelId ? (
              <a
                href={`https://www.youtube.com/channel/${gate.featuredEmbed.youtubeChannelId}/live`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white hover:opacity-90"
              >
                Watch on YouTube
              </a>
            ) : null}
          </div>
          <p className="px-4 py-3 text-[11px] leading-snug text-muted-foreground border-t border-border/50 bg-muted/10">
            If you see <span className="font-semibold text-foreground/80">Error #1000</span> (“video download was cancelled”) inside the player, try{" "}
            <span className="font-semibold text-foreground/80">Watch on Twitch</span> above, or disable ad blockers / Twitch-specific filters for this site — they often break the embedded player even though the stream is live.
          </p>
          <p className="px-4 pb-3 text-[11px] leading-snug text-muted-foreground bg-muted/10">
            Stream delay is controlled by the platform, not this site. For lower latency, the broadcaster can turn on{" "}
            <span className="font-semibold text-foreground/80">low latency</span> in{" "}
            {gate.featuredEmbed.type === "youtube"
              ? "YouTube Live"
              : "Twitch Creator"}{" "}
            settings before going live.
          </p>
        </div>
      ) : (
        <div className="rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[240px]">
          <div className="size-12 rounded-full bg-muted/50 flex items-center justify-center">
            <Video className="size-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            No Active Stream
          </p>
          <p className="text-xs text-muted-foreground max-w-[200px]">
            Streams will appear here once a player goes live.
          </p>
        </div>
      )}

      {/* Match Details Section */}
      <div className="rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Info className="size-5 text-primary" />
          <h3 className="font-black font-heading tracking-tight text-lg">Match Info</h3>
        </div>

        {showStreamSetupInInfo && streamSetupLabel && (
          <div
            className={`rounded-2xl border px-4 py-3 flex items-center gap-3 ${
              streamSetupLabel === "Expired" || gate?.streamSetupExpired
                ? "border-destructive/40 bg-destructive/10"
                : "border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/15"
            }`}
          >
            <Clock
              className={`size-6 shrink-0 ${
                streamSetupLabel === "Expired" || gate?.streamSetupExpired
                  ? "text-destructive"
                  : "text-amber-700 dark:text-amber-400"
              }`}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Stream setup time left
              </p>
              <p
                className={`font-black font-heading tracking-tight tabular-nums leading-none mt-1 ${
                  streamSetupLabel === "Expired" || gate?.streamSetupExpired
                    ? "text-lg text-destructive"
                    : "text-3xl text-foreground"
                }`}
              >
                {streamSetupLabel === "Expired" || gate?.streamSetupExpired
                  ? "Expired"
                  : streamSetupLabel}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">
              Verification Code
            </p>
            <p className="font-mono font-black text-xl tracking-[0.2em] text-primary">
              {gate?.verificationCode ?? room.verificationCode ?? "—"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">
                Format
              </p>
              <p className="text-sm font-medium">1v1</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">
                Platform
              </p>
              <p className="text-sm font-medium">Crossplay</p>
            </div>
          </div>

          {gate && (
            <div className="pt-4 border-t border-border/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Trust Level
                </span>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  <span className="text-sm font-bold">{gate.trustLevel}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
