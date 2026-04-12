"use client";

import { useEffect, useId, useMemo, useRef } from "react";

interface MatchRoomEmbedProps {
  twitchChannel: string | null;
  /** Twitch VOD numeric id (replay); takes precedence over channel when set. */
  twitchVideoId?: string | null;
  youtubeVideoId: string | null;
  /** UC… channel id: uses YouTube’s live_stream embed when video id is unknown. */
  youtubeChannelId?: string | null;
}

type TwitchPlayerInstance = {
  play: () => void;
  pause: () => void;
  addEventListener: (event: string, fn: () => void) => void;
};

type TwitchPlayerOptions = {
  width: string | number;
  height: string | number;
  parent: string[];
  autoplay?: boolean;
  muted?: boolean;
} & ({ channel: string; video?: never } | { video: string; channel?: never });

type TwitchPlayerConstructor = {
  new (id: string, options: TwitchPlayerOptions): TwitchPlayerInstance;
  READY: string;
};

type YTPlayer = {
  destroy: () => void;
  mute: () => void;
  playVideo: () => void;
};

type YTPlayerConstructor = new (
  elId: string,
  options: {
    videoId: string;
    width?: string | number;
    height?: string | number;
    playerVars?: Record<string, number | string>;
    events?: {
      onReady?: (e: { target: YTPlayer }) => void;
    };
  },
) => YTPlayer;

declare global {
  interface Window {
    Twitch?: { Player: TwitchPlayerConstructor };
    YT?: { Player: YTPlayerConstructor };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadTwitchScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Twitch?.Player) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const src = "https://player.twitch.tv/js/embed/v1.js";
    if (document.querySelector(`script[src="${src}"]`)) {
      const check = () =>
        window.Twitch?.Player ? resolve() : requestAnimationFrame(check);
      check();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Twitch embed script failed"));
    document.body.appendChild(s);
  });
}

let ytApiInjected = false;
const ytReadyCallbacks: Array<() => void> = [];

function queueYouTubeApiReady(cb: () => void) {
  if (typeof window === "undefined") return;
  if (window.YT?.Player) {
    cb();
    return;
  }
  ytReadyCallbacks.push(cb);
  if (ytApiInjected) return;
  ytApiInjected = true;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  const before = document.getElementsByTagName("script")[0];
  before.parentNode?.insertBefore(tag, before);

  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    prev?.();
    const q = [...ytReadyCallbacks];
    ytReadyCallbacks.length = 0;
    for (const fn of q) fn();
  };
}

/**
 * Twitch/YouTube iframes often ignore ?autoplay= under browser policies. The official JS
 * APIs call play() after READY/onReady while muted, which matches what autoplay allows.
 */
export function MatchRoomEmbed({
  twitchChannel,
  twitchVideoId,
  youtubeVideoId,
  youtubeChannelId,
}: MatchRoomEmbedProps) {
  const rawId = useId();
  const embedId = useMemo(() => rawId.replace(/:/g, ""), [rawId]);
  const containerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  /** Twitch requires every embedding hostname in the app’s Twitch Developer Console. Include common variants. */
  const twitchParentDomains = useMemo(() => {
    if (typeof window === "undefined") return ["localhost"];
    const h = window.location.hostname.toLowerCase();
    const parents = new Set<string>([h]);
    if (h === "localhost") {
      parents.add("127.0.0.1");
    }
    if (h !== "localhost" && !h.startsWith("www.") && h.includes(".")) {
      parents.add(`www.${h}`);
    }
    return Array.from(parents);
  }, []);

  const vodId = twitchVideoId?.trim() || null;
  const channel = twitchChannel?.replace(/^#/, "").toLowerCase() || null;

  useEffect(() => {
    if ((!vodId && !channel) || !containerRef.current) return;
    const container = containerRef.current;
    let cancelled = false;

    (async () => {
      try {
        await loadTwitchScript();
        if (cancelled || !container.isConnected) return;
        const Player = window.Twitch?.Player;
        if (!Player) return;

        container.innerHTML = "";
        const inner = document.createElement("div");
        const innerId = `twitch-${embedId}`;
        inner.id = innerId;
        inner.className = "w-full h-full min-h-[300px]";
        container.appendChild(inner);

        const base = {
          width: "100%",
          height: "100%",
          parent: twitchParentDomains,
          autoplay: true,
          muted: true,
        };

        const player = vodId
          ? new Player(innerId, { ...base, video: vodId })
          : new Player(innerId, { ...base, channel: channel! });

        player.addEventListener(Player.READY, () => {
          try {
            player.play();
          } catch {
            /* no-op */
          }
        });
        try {
          player.play();
        } catch {
          /* no-op */
        }
      } catch {
        if (cancelled || !container.isConnected) return;
        container.innerHTML = "";
        const params = new URLSearchParams({
          autoplay: "true",
          muted: "true",
        });
        for (const p of twitchParentDomains) {
          params.append("parent", p);
        }
        if (vodId) {
          params.set("video", vodId);
        } else if (channel) {
          params.set("channel", channel);
        }
        const iframe = document.createElement("iframe");
        iframe.src = `https://player.twitch.tv/?${params.toString()}`;
        iframe.title = vodId ? "Twitch replay" : "Twitch stream";
        iframe.className = "w-full h-full min-h-[300px]";
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        container.appendChild(iframe);
      }
    })();

    return () => {
      cancelled = true;
      container.innerHTML = "";
    };
  }, [channel, vodId, embedId, twitchParentDomains]);

  useEffect(() => {
    if (!youtubeVideoId || !containerRef.current) return;
    const container = containerRef.current;
    let cancelled = false;

    queueYouTubeApiReady(() => {
      if (cancelled || !container.isConnected || !window.YT?.Player) return;
      container.innerHTML = "";
      const innerId = `yt-${embedId}`;
      const inner = document.createElement("div");
      inner.id = innerId;
      inner.className = "w-full h-full min-h-[300px]";
      container.appendChild(inner);

      const playerVars: Record<string, number | string> = {
        autoplay: 1,
        mute: 1,
        playsinline: 1,
        rel: 0,
        modestbranding: 1,
      };
      if (typeof window !== "undefined") {
        playerVars.origin = window.location.origin;
      }

      const player = new window.YT.Player(innerId, {
        videoId: youtubeVideoId,
        width: "100%",
        height: "100%",
        playerVars,
        events: {
          onReady: (e: { target: YTPlayer }) => {
            try {
              e.target.mute();
              e.target.playVideo();
            } catch {
              /* no-op */
            }
          },
        },
      });
      ytPlayerRef.current = player;
    });

    return () => {
      cancelled = true;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        /* no-op */
      }
      ytPlayerRef.current = null;
      container.innerHTML = "";
    };
  }, [youtubeVideoId, embedId]);

  useEffect(() => {
    if (youtubeVideoId || !youtubeChannelId?.trim() || !containerRef.current) {
      return;
    }
    const container = containerRef.current;
    container.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(
      youtubeChannelId.trim(),
    )}`;
    iframe.title = "YouTube Live";
    iframe.className = "w-full h-full min-h-[300px]";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    container.appendChild(iframe);
    return () => {
      container.innerHTML = "";
    };
  }, [youtubeVideoId, youtubeChannelId]);

  if (youtubeVideoId) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[300px] bg-black"
      />
    );
  }

  if (youtubeChannelId?.trim()) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[300px] bg-black"
      />
    );
  }

  if (vodId || channel) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[300px] bg-black"
      />
    );
  }

  return null;
}
