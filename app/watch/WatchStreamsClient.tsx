"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { ExternalLink, Radio, Video, Loader2, Calendar, VideoOff, WifiOff, History, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MatchRoomEmbed } from "@/components/match-room/MatchRoomEmbed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    useGetPublicLiveStreamsQuery,
    useGetPublicVodStreamsQuery,
    type PublicLiveStreamItem,
} from "@/lib/redux/features/streams/publicStreamsApiSlice";
import { cn } from "@/lib/utils";

/** Rows × 3 columns before “load more” / infinite scroll. */
const STREAMS_PAGE_SIZE = 6;
const VOD_PAGE_SIZE = 9;
const EMBED_ROOT_MARGIN = "160px";

/** Title case for display (handles stored ALL CAPS); not for league labels. */
function formatPlayerDisplayName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) return name;
    return trimmed
        .split(/\s+/)
        .map((word) =>
            word.length === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
        )
        .join(" ");
}

function useIntersectLoadMore(
    enabled: boolean,
    hasMore: boolean,
    onLoadMore: () => void,
    /** Bumps when the list grows so the observer can fire again for the next page. */
    pageKey: number,
) {
    const sentinelRef = useRef<HTMLDivElement>(null);
    const onLoadMoreRef = useRef(onLoadMore);
    onLoadMoreRef.current = onLoadMore;

    useEffect(() => {
        if (!enabled || !hasMore) return;
        const el = sentinelRef.current;
        if (!el) return;

        let cooldown = false;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting || cooldown) return;
                cooldown = true;
                onLoadMoreRef.current();
                window.setTimeout(() => {
                    cooldown = false;
                }, 500);
            },
            { root: null, rootMargin: "80px", threshold: 0 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [enabled, hasMore, pageKey]);

    return sentinelRef;
}

function LazyStreamEmbed({
    twitchChannel,
    youtubeVideoId,
    youtubeChannelId,
}: {
    twitchChannel: string | null;
    youtubeVideoId: string | null;
    youtubeChannelId: string | null;
}) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const [mountEmbed, setMountEmbed] = useState(false);

    useEffect(() => {
        const el = wrapRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) setMountEmbed(true);
            },
            { rootMargin: EMBED_ROOT_MARGIN, threshold: 0.05 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <div ref={wrapRef} className="aspect-video w-full bg-slate-950">
            {mountEmbed ? (
                <MatchRoomEmbed
                    twitchChannel={twitchChannel}
                    youtubeVideoId={youtubeVideoId}
                    youtubeChannelId={youtubeChannelId}
                />
            ) : (
                <div className="flex h-full min-h-[180px] w-full items-center justify-center bg-gradient-to-b from-slate-900 to-black text-center">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Stream loads when in view</p>
                </div>
            )}
        </div>
    );
}

function phaseLabel(phase: string): string {
    const map: Record<string, string> = {
        WAITING_FOR_ACTIVATION: "Setting up",
        WAITING_FOR_STREAM: "Going live",
        STREAM_DETECTED: "Live detected",
        READY_TO_START: "Ready to kick off",
        IN_PROGRESS: "Match live",
        COMPLETED: "Finished",
    };
    return map[phase] ?? phase.replace(/_/g, " ");
}

function LiveStreamCard({ item }: { item: PublicLiveStreamItem }) {
    const { featuredEmbed } = item;
    const showEmbed =
        featuredEmbed.twitchChannel ||
        featuredEmbed.youtubeVideoId ||
        featuredEmbed.youtubeChannelId;
    const scheduled = new Date(item.scheduledDate);

    return (
        <article
            className={cn(
                "rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm overflow-hidden",
                "hover:shadow-md hover:border-primary/20 transition-all duration-300",
            )}
        >
            {showEmbed ? (
                <LazyStreamEmbed
                    twitchChannel={featuredEmbed.twitchChannel}
                    youtubeVideoId={featuredEmbed.youtubeVideoId}
                    youtubeChannelId={featuredEmbed.youtubeChannelId}
                />
            ) : null}

            <div className="p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-red-600 hover:bg-red-600 text-white gap-1.5 font-bold uppercase text-[10px] tracking-widest">
                        <span className="relative flex size-2">
                            <span className="animate-ping absolute inline-flex size-full rounded-full bg-white opacity-75" />
                            <span className="relative inline-flex rounded-full size-2 bg-white" />
                        </span>
                        Live
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider">
                        {phaseLabel(item.roomStreamPhase)}
                    </Badge>
                </div>

                <div>
                    <Link
                        href={`/scores/league/${item.league.id}/${item.league.slug}`}
                        className="text-xs font-bold uppercase tracking-widest text-primary hover:underline"
                    >
                        {item.league.name}
                        {item.seasonName ? ` · ${item.seasonName}` : ""}
                    </Link>
                    <h3 className="mt-2 text-lg md:text-xl font-black font-heading tracking-tight text-slate-900 normal-case">
                        <Link href={`/players/${item.player1.id}`} className="hover:text-primary transition-colors">
                            {formatPlayerDisplayName(item.player1.displayName)}
                        </Link>
                        <span className="text-slate-400 mx-2">vs</span>
                        <Link href={`/players/${item.player2.id}`} className="hover:text-primary transition-colors">
                            {formatPlayerDisplayName(item.player2.displayName)}
                        </Link>
                    </h3>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground font-medium">
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="size-4 text-primary" />
                        {format(scheduled, "MMM d, yyyy · h:mm a")} ({formatDistanceToNow(scheduled, { addSuffix: true })})
                    </span>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className={cn("text-[10px] font-bold", item.player1Live && "bg-emerald-500/15 text-emerald-700 border-emerald-500/30")}>
                        P1 {item.player1Live ? "● Live" : "○ Off"}
                    </Badge>
                    <Badge variant="secondary" className={cn("text-[10px] font-bold", item.player2Live && "bg-emerald-500/15 text-emerald-700 border-emerald-500/30")}>
                        P2 {item.player2Live ? "● Live" : "○ Off"}
                    </Badge>
                </div>

                {!showEmbed && (
                    <p className="text-sm text-muted-foreground">
                        Stream embed unavailable — check back shortly.
                    </p>
                )}
            </div>
        </article>
    );
}

export default function WatchStreamsClient() {
    const {
        data: liveItems = [],
        isLoading: liveLoading,
        isFetching: liveFetching,
        error: liveError,
        refetch: refetchLive,
    } = useGetPublicLiveStreamsQuery(undefined, {
        pollingInterval: 45_000,
    });

    const {
        data: vodItems = [],
        isLoading: vodLoading,
        error: vodError,
    } = useGetPublicVodStreamsQuery(120);

    const [livePage, setLivePage] = useState(1);
    const [vodPage, setVodPage] = useState(1);

    const liveSliceEnd = livePage * STREAMS_PAGE_SIZE;
    const visibleLive = liveItems.slice(0, liveSliceEnd);
    const liveHasMore = visibleLive.length < liveItems.length;

    const vodSliceEnd = vodPage * VOD_PAGE_SIZE;
    const visibleVod = vodItems.slice(0, vodSliceEnd);
    const vodHasMore = visibleVod.length < vodItems.length;

    const loadMoreLive = useCallback(() => {
        setLivePage((p) => p + 1);
    }, []);
    const loadMoreVod = useCallback(() => {
        setVodPage((p) => p + 1);
    }, []);

    const liveSentinelRef = useIntersectLoadMore(
        !liveLoading && !liveError && liveItems.length > 0,
        liveHasMore,
        loadMoreLive,
        livePage,
    );
    const vodSentinelRef = useIntersectLoadMore(
        !vodLoading && !vodError && vodItems.length > 0,
        vodHasMore,
        loadMoreVod,
        vodPage,
    );

    return (
        <div className="min-h-screen bg-slate-50 selection:bg-primary selection:text-white font-display overflow-x-hidden">
            <Navbar />

            <div className="fixed inset-0 pointer-events-none z-0 opacity-50">
                <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]" />
            </div>

            <main className="relative z-10 pt-24 pb-20 px-6 max-w-[90rem] mx-auto">
                <header className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-widest uppercase mb-6">
                        <Radio className="size-3.5" />
                        Broadcast hub
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black leading-[0.95] tracking-tighter mb-6 uppercase font-heading text-slate-900">
                        Live &amp; <span className="text-primary">On demand</span>
                    </h1>
                    <p className="text-lg text-muted-foreground font-medium leading-relaxed">
                        Watch official league matches as they happen, and catch past broadcasts from competitive 1v1 play.
                    </p>
                </header>

                {/* Live */}
                <section className="mb-20 md:mb-28" aria-labelledby="live-heading">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 md:mb-10">
                        <div>
                            <h2 id="live-heading" className="text-2xl md:text-3xl font-black font-heading tracking-tight text-slate-900 flex items-center gap-3">
                                <Video className="size-8 text-red-600" />
                                Live gameplay
                            </h2>
                            <p className="text-muted-foreground mt-2 font-medium max-w-xl">
                                Streams are checked in real time when players go live on their linked Twitch or YouTube channels.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-xl font-bold shrink-0"
                            onClick={() => refetchLive()}
                            disabled={liveFetching}
                        >
                            {liveFetching ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Refresh
                        </Button>
                    </div>

                    {liveLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-[2rem] border border-dashed border-slate-200 bg-white">
                            <Loader2 className="size-10 text-primary animate-spin" />
                            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Scanning live channels…</p>
                        </div>
                    ) : liveError ? (
                        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-12 text-center relative overflow-hidden">
                            <div className="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 border border-red-100 shadow-sm">
                                <WifiOff className="size-6 text-red-500" />
                            </div>
                            <h3 className="text-lg font-bold text-red-900 mb-2">Connection Error</h3>
                            <p className="text-red-700/80 font-medium max-w-sm mx-auto">
                                Could not load live streams. Please check your connection and try again.
                            </p>
                            <Button onClick={() => refetchLive()} variant="outline" className="mt-6 border-red-200 text-red-700 hover:bg-red-100 hover:text-red-800 rounded-xl font-bold">
                                Try again
                            </Button>
                        </div>
                    ) : liveItems.length === 0 ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 md:p-16 text-center shadow-sm relative overflow-hidden">
                            <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-50" />
                            <div className="relative z-10">
                                <div className="mx-auto w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-sm">
                                    <VideoOff className="size-8 text-slate-400" />
                                </div>
                                <h3 className="text-xl md:text-2xl font-black font-heading text-slate-800 mb-3 tracking-tight">No live league matches right now</h3>
                                <p className="text-muted-foreground max-w-md mx-auto font-medium leading-relaxed">
                                    When players start their scheduled matches and go live on Twitch or YouTube, they will appear here automatically.
                                </p>
                                <Button asChild className="mt-8 rounded-xl font-bold px-8">
                                    <Link href="/leagues">Browse leagues</Link>
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                                {visibleLive.map((item) => (
                                    <LiveStreamCard key={item.matchId} item={item} />
                                ))}
                            </div>
                            {liveHasMore ? (
                                <div className="flex flex-col items-center gap-4">
                                    <div ref={liveSentinelRef} className="h-px w-full max-w-md shrink-0" aria-hidden />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="rounded-xl font-bold"
                                        onClick={loadMoreLive}
                                    >
                                        Load more live ({liveItems.length - visibleLive.length} remaining)
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    )}
                </section>

                {/* VOD */}
                <section aria-labelledby="vod-heading">
                    <div className="mb-8 md:mb-10">
                        <h2 id="vod-heading" className="text-2xl md:text-3xl font-black font-heading tracking-tight text-slate-900 flex items-center gap-3">
                            <Video className="size-8 text-primary" />
                            Video on demand
                        </h2>
                        <p className="text-muted-foreground mt-2 font-medium max-w-xl">
                            Recorded streams from completed match sessions (when available).
                        </p>
                    </div>

                    {vodLoading ? (
                        <div className="flex justify-center py-16">
                            <Loader2 className="size-10 text-primary animate-spin" />
                        </div>
                    ) : vodError ? (
                        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-10 text-center">
                            <div className="mx-auto w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 border border-red-100 shadow-sm">
                                <AlertCircle className="size-5 text-red-500" />
                            </div>
                            <h3 className="text-base font-bold text-red-900 mb-1">Could not load VODs</h3>
                            <p className="text-sm text-red-700/80 font-medium">Please try refreshing the page.</p>
                        </div>
                    ) : vodItems.length === 0 ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm relative overflow-hidden">
                            <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-50" />
                            <div className="relative z-10">
                                <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
                                    <History className="size-6 text-slate-400" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-2">No archived streams yet</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto font-medium">
                                    VODs will appear here after live streams are validated and stored for a fixture.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {visibleVod.map((vod) => (
                                    <li
                                        key={vod.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-primary/25 hover:shadow-md transition-all flex flex-col gap-3"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-primary">
                                                    {vod.league.name}
                                                    {vod.seasonName ? ` · ${vod.seasonName}` : ""}
                                                </p>
                                                <p className="font-bold text-slate-900 mt-1 normal-case">
                                                    {formatPlayerDisplayName(vod.player1.displayName)} vs{" "}
                                                    {formatPlayerDisplayName(vod.player2.displayName)}
                                                </p>
                                                {vod.broadcasterDisplayName ? (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Stream: {vod.broadcasterDisplayName}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <Badge variant="outline" className="shrink-0 text-[10px] font-bold uppercase">
                                                {vod.platform}
                                            </Badge>
                                        </div>
                                        <div className="text-xs text-muted-foreground space-y-1">
                                            {vod.streamEndedAt ? (
                                                <p>Ended {format(new Date(vod.streamEndedAt), "MMM d, yyyy · h:mm a")}</p>
                                            ) : null}
                                        </div>
                                        <Button asChild variant="default" className="rounded-xl font-bold w-full mt-auto">
                                            <a href={vod.streamUrl} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="size-4 mr-2" />
                                                Open VOD
                                            </a>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                            {vodHasMore ? (
                                <div className="flex flex-col items-center gap-4">
                                    <div ref={vodSentinelRef} className="h-px w-full max-w-md shrink-0" aria-hidden />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="rounded-xl font-bold"
                                        onClick={loadMoreVod}
                                    >
                                        Load more VODs ({vodItems.length - visibleVod.length} remaining)
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
}
