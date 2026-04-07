"use client";

import { useEffect } from "react";
import { Video } from "lucide-react";
import { MatchRoomEmbed } from "@/components/match-room/MatchRoomEmbed";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { ScoresTheme } from "@/components/scores/theme";
import { cn } from "@/lib/utils";

export interface ScoresLiveStreamPayload {
    type: "twitch" | "youtube";
    twitchChannel: string | null;
    youtubeVideoId: string | null;
    youtubeChannelId?: string | null;
    /** Twitch VOD id for post-live replay embeds. */
    twitchVideoId?: string | null;
}

function useStreamPreconnect(show: boolean) {
    useEffect(() => {
        if (!show) return;
        const hrefs = ["https://player.twitch.tv", "https://www.youtube.com"] as const;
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
    }, [show]);
}

interface ScoresLiveStreamPanelProps {
    liveStream: ScoresLiveStreamPayload;
    theme?: ScoresTheme;
    /** When false, omit the top “Live broadcast” bar (e.g. modal supplies DialogHeader). */
    showToolbar?: boolean;
    /** Replay uses different labels (no “Live” pulse). */
    streamToolbarMode?: "live" | "replay";
    className?: string;
}

export function ScoresLiveStreamPanel({
    liveStream,
    theme = "dark",
    showToolbar = true,
    streamToolbarMode = "live",
    className,
}: ScoresLiveStreamPanelProps) {
    const showEmbed = !!(
        liveStream.twitchChannel ||
        liveStream.youtubeVideoId ||
        liveStream.youtubeChannelId ||
        liveStream.twitchVideoId
    );
    useStreamPreconnect(showEmbed);

    if (!showEmbed) return null;

    const isLight = theme === "light";
    const isReplay = streamToolbarMode === "replay";

    return (
        <div className={cn("w-full space-y-3", className)}>
            {showToolbar ? (
                <div
                    className={cn(
                        "flex items-center justify-between rounded-xl border px-3 py-2",
                        isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.04]",
                    )}
                >
                    <div className="flex items-center gap-2">
                        <Video className={cn("size-4", isLight ? "text-primary" : isReplay ? "text-sky-400" : "text-emerald-400")} />
                        <span
                            className={cn(
                                "text-[9px] font-black uppercase tracking-widest",
                                isLight ? "text-slate-600" : "text-white/70",
                            )}
                        >
                            {isReplay ? "Match replay" : "Live broadcast"}
                        </span>
                    </div>
                    <Badge
                        variant="outline"
                        className={cn(
                            "border text-[8px] font-black uppercase tracking-widest",
                            isLight
                                ? isReplay
                                    ? "border-sky-500/30 bg-sky-500/10 text-sky-800"
                                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                                : isReplay
                                  ? "border-sky-500/25 bg-sky-500/10 text-sky-400"
                                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
                        )}
                    >
                        {isReplay ? "Replay" : "Live"}
                    </Badge>
                </div>
            ) : null}
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <MatchRoomEmbed
                    twitchChannel={liveStream.twitchChannel}
                    twitchVideoId={liveStream.twitchVideoId}
                    youtubeVideoId={liveStream.youtubeVideoId}
                    youtubeChannelId={liveStream.youtubeChannelId}
                />
            </div>
            <div className="flex flex-wrap gap-2">
                {!isReplay && liveStream.twitchChannel ? (
                    <a
                        href={`https://www.twitch.tv/${liveStream.twitchChannel.replace(/^#/, "").toLowerCase()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            "inline-flex items-center rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white hover:opacity-90",
                            "bg-[#9146FF]",
                        )}
                    >
                        Watch on Twitch
                    </a>
                ) : null}
                {liveStream.youtubeVideoId ? (
                    <a
                        href={`https://www.youtube.com/watch?v=${liveStream.youtubeVideoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white hover:opacity-90"
                    >
                        Watch on YouTube
                    </a>
                ) : liveStream.youtubeChannelId ? (
                    <a
                        href={`https://www.youtube.com/channel/${liveStream.youtubeChannelId}/live`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white hover:opacity-90"
                    >
                        Watch on YouTube
                    </a>
                ) : null}
            </div>
            {!isReplay ? (
                <p
                    className={cn(
                        "text-[10px] leading-snug",
                        isLight ? "text-slate-500" : "text-white/55",
                    )}
                >
                    If the player shows <span className={cn("font-semibold", isLight ? "text-slate-700" : "text-white/80")}>Error #1000</span>, use the button above or disable ad blockers for this site — embedded Twitch is often blocked by extensions even when the stream is live.
                </p>
            ) : null}
            <p
                className={cn(
                    "text-[10px] leading-snug",
                    isLight ? "text-slate-500" : "text-white/55",
                )}
            >
                {isReplay
                    ? "This is an archive of the broadcast. Playback is controlled by Twitch or YouTube."
                    : (
                        <>
                            Stream delay is controlled by the platform, not this site. For lower latency, the broadcaster can
                            turn on{" "}
                            <span className={cn("font-semibold", isLight ? "text-slate-700" : "text-white/80")}>
                                low latency
                            </span>{" "}
                            in {liveStream.type === "youtube" ? "YouTube Live" : "Twitch Creator"} settings before going live.
                        </>
                    )}
            </p>
        </div>
    );
}

interface ScoresLiveStreamDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    liveStream: ScoresLiveStreamPayload | null;
    player1Name: string;
    player2Name: string;
    theme?: ScoresTheme;
}

export function ScoresLiveStreamDialog({
    open,
    onOpenChange,
    liveStream,
    player1Name,
    player2Name,
    theme = "dark",
}: ScoresLiveStreamDialogProps) {
    const isLight = theme === "light";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    "w-[98vw] max-w-full sm:max-w-[1200px] md:max-w-[1400px] h-[94vh] p-0 gap-0 overflow-hidden border-0 shadow-2xl bg-transparent",
                )}
            >
                <div
                    className={cn(
                        "flex h-full w-full flex-col overflow-hidden rounded-2xl",
                        isLight ? "bg-white text-slate-900" : "bg-[#06080c] text-white",
                    )}
                >
                    <DialogHeader
                        className={cn(
                            "shrink-0 space-y-1 border-b px-6 py-6 text-left sm:px-6 sm:py-4",
                            isLight ? "border-slate-200 bg-slate-50" : "border-white/5 bg-[#0b0f19]",
                        )}
                    >
                        <DialogTitle
                            className={cn(
                                "flex items-center gap-2 text-lg font-black tracking-tight sm:text-xl",
                                isLight ? "text-slate-900" : "text-white",
                            )}
                        >
                            <Video className="size-5 shrink-0 text-emerald-500" />
                            Live broadcast
                        </DialogTitle>
                        <DialogDescription
                            className={cn("text-sm font-semibold", isLight ? "text-slate-600" : "text-white/65")}
                        >
                            {player1Name} vs {player2Name}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 sm:p-10">
                        {liveStream ? (
                            <ScoresLiveStreamPanel liveStream={liveStream} theme={theme} showToolbar={false} />
                        ) : null}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
