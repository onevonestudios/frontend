"use client";

import { useMemo } from "react";

interface MatchRoomEmbedProps {
  twitchChannel: string | null;
  youtubeVideoId: string | null;
}

const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";

/**
 * Embeds cannot override glass-to-glass latency — that is set by Twitch/YouTube and the
 * broadcaster (e.g. low-latency mode in Creator Dashboard / Live Control Room). We still
 * prioritize loading the iframe so the player shell and first segment start sooner.
 */
export function MatchRoomEmbed({ twitchChannel, youtubeVideoId }: MatchRoomEmbedProps) {
  const parent = useMemo(() => {
    if (typeof window === "undefined") return "localhost";
    return window.location.hostname;
  }, []);

  const iframeProps = {
    className: "w-full h-full min-h-[200px]",
    allow: IFRAME_ALLOW,
    allowFullScreen: true as const,
    loading: "eager" as const,
    referrerPolicy: "strict-origin-when-cross-origin" as const,
    /** Hint to the browser to fetch the embed document sooner (Chromium). */
    fetchPriority: "high" as const,
  };

  if (twitchChannel) {
    const params = new URLSearchParams({
      channel: twitchChannel,
      parent,
      autoplay: "true",
      muted: "true",
    });
    const src = `https://player.twitch.tv/?${params.toString()}`;
    return (
      <div className="aspect-video w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-border/50 bg-black shadow-inner">
        <iframe src={src} title="Twitch stream" {...iframeProps} />
      </div>
    );
  }

  if (youtubeVideoId) {
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      rel: "0",
      modestbranding: "1",
    });
    const src = `https://www.youtube.com/embed/${encodeURIComponent(youtubeVideoId)}?${params.toString()}`;
    return (
      <div className="aspect-video w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-border/50 bg-black shadow-inner">
        <iframe src={src} title="YouTube live" {...iframeProps} />
      </div>
    );
  }

  return null;
}
