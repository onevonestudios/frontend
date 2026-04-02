"use client";

import { useMemo } from "react";

interface MatchRoomEmbedProps {
  twitchChannel: string | null;
  youtubeVideoId: string | null;
}

export function MatchRoomEmbed({ twitchChannel, youtubeVideoId }: MatchRoomEmbedProps) {
  const parent = useMemo(() => {
    if (typeof window === "undefined") return "localhost";
    return window.location.hostname;
  }, []);

  if (twitchChannel) {
    const src = `https://player.twitch.tv/?channel=${encodeURIComponent(twitchChannel)}&parent=${encodeURIComponent(parent)}`;
    return (
      <div className="aspect-video w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-border/50 bg-black shadow-inner">
        <iframe
          src={src}
          className="w-full h-full min-h-[200px]"
          allowFullScreen
          title="Twitch stream"
        />
      </div>
    );
  }

  if (youtubeVideoId) {
    const src = `https://www.youtube.com/embed/${encodeURIComponent(youtubeVideoId)}`;
    return (
      <div className="aspect-video w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-border/50 bg-black shadow-inner">
        <iframe
          src={src}
          className="w-full h-full min-h-[200px]"
          allowFullScreen
          title="YouTube live"
        />
      </div>
    );
  }

  return null;
}
