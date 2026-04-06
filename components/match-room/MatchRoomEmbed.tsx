"use client";

import { useEffect, useId, useMemo, useRef } from "react";

interface MatchRoomEmbedProps {
  twitchChannel: string | null;
  youtubeVideoId: string | null;
}

type TwitchPlayerInstance = {
  play: () => void;
  pause: () => void;
  addEventListener: (event: string, fn: () => void) => void;
};

type TwitchPlayerConstructor = {
  new (
    id: string,
    options: {
      width: string | number;
      height: string | number;
      channel: string;
      parent: string[];
      autoplay?: boolean;
      muted?: boolean;
    },
  ): TwitchPlayerInstance;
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
export function MatchRoomEmbed({ twitchChannel, youtubeVideoId }: MatchRoomEmbedProps) {
  const rawId = useId();
  const embedId = useMemo(() => rawId.replace(/:/g, ""), [rawId]);
  const containerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  const parentHostname = useMemo(() => {
    if (typeof window === "undefined") return "localhost";
    return window.location.hostname;
  }, []);

  useEffect(() => {
    if (!twitchChannel || !containerRef.current) return;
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

        const player = new Player(innerId, {
          width: "100%",
          height: "100%",
          channel: twitchChannel.replace(/^#/, "").toLowerCase(),
          parent: [parentHostname],
          autoplay: true,
          muted: true,
        });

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
          channel: twitchChannel.replace(/^#/, "").toLowerCase(),
          parent: parentHostname,
          autoplay: "true",
          muted: "true",
        });
        const iframe = document.createElement("iframe");
        iframe.src = `https://player.twitch.tv/?${params.toString()}`;
        iframe.title = "Twitch stream";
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
  }, [twitchChannel, embedId, parentHostname]);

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

  if (twitchChannel) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[300px] bg-black"
      />
    );
  }

  if (youtubeVideoId) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[300px] bg-black"
      />
    );
  }

  return null;
}
