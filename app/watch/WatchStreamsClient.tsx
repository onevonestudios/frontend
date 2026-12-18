"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { ExternalLink, Radio, Loader2, Calendar, History, PlayCircle } from "lucide-react";
import PublicPage from "@/components/landing/PublicPage";
import s from "@/components/landing/publicPage.module.css";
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
    useEffect(() => { onLoadMoreRef.current = onLoadMore; }, [onLoadMore]);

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
                        className="text-xs font-bold uppercase tracking-widest text-teal-700 hover:underline"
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
        refetch: refetchVod,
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
        <PublicPage page="watch" intro="Watch league matches live on Twitch and YouTube, or catch up with a replay.">
            <section className="mb-16" aria-labelledby="live-heading">
                <div className="flex items-center justify-between gap-3 mb-6">
                    <h2 id="live-heading" className={s.heading}>
                        <Radio className="inline mr-2 text-rose-500" /> Live now
                    </h2>
                    <Button variant="outline" className="rounded-full" onClick={() => refetchLive()} disabled={liveFetching}>
                        {liveFetching && <Loader2 className="animate-spin" />} Refresh
                    </Button>
                </div>
                {liveLoading ? (
                    <div className={s.empty} role="status">Checking live channels…</div>
                ) : liveError ? (
                    <div className={s.empty} role="alert">
                        <h3>Could not load live matches</h3>
                        <Button variant="outline" className="rounded-full" onClick={() => refetchLive()}>Try again</Button>
                    </div>
                ) : !liveItems.length ? (
                    <div className={s.empty}>
                        <PlayCircle size={38} strokeWidth={1.5} />
                        <h3>No live matches right now</h3>
                        <p>New streams appear here automatically when players go live.</p>
                        <div className="mt-2 flex flex-wrap justify-center gap-3">
                            <Button asChild className="rounded-full text-slate-950"><a href="#replays">View replays</a></Button>
                            <Button asChild variant="outline" className="rounded-full"><Link href="/leagues">Browse leagues</Link></Button>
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

            <section id="replays" className="scroll-mt-28" aria-labelledby="vod-heading">
                <h2 id="vod-heading" className={s.heading} style={{ marginBottom: 24 }}>
                    <History className="inline mr-2 text-purple-600" /> Match replays
                </h2>
                {vodLoading ? (
                    <div className={s.empty} role="status">Loading replays…</div>
                ) : vodError ? (
                    <div className={s.empty} role="alert">
                        <h3>Could not load replays</h3>
                        <Button variant="outline" className="rounded-full" onClick={() => refetchVod()}>Try again</Button>
                    </div>
                ) : !vodItems.length ? (
                    <div className={s.empty}>
                        <h3>No replays yet</h3>
                        <p>Recordings appear here once a completed match has been verified.</p>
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
                                            <p className="text-[10px] font-black uppercase tracking-widest text-teal-700">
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
                                    <Button asChild variant="default" className="rounded-full text-slate-950 font-bold w-full mt-auto">
                                        <a href={vod.streamUrl} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="size-4 mr-2" />
                                            Watch replay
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
                                    Load more replays ({vodItems.length - visibleVod.length} remaining)
                                </Button>
                            </div>
                        ) : null}
                    </div>
                )}
            </section>
        </PublicPage>
    );
}
