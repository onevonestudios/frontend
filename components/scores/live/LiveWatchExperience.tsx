"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Radio, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScoresLiveStreamPanel } from "@/components/scores/ScoresLiveStreamDialog";
import {
    useGetSpectatorChatQuery,
    useGetSpectatorLiveContextQuery,
    useGetSpectatorPollQuery,
    usePostSpectatorChatMutation,
    usePostSpectatorPollVoteMutation,
    usePrepareSpectatorSessionMutation,
    type SpectatorChatMessageDto,
    type SpectatorPollDto,
} from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useSpectatorSocket } from "@/hooks/useSpectatorSocket";
import { cn } from "@/lib/utils";
import { WinPollCard } from "./WinPollCard";
import { SpectatorChat } from "./SpectatorChat";
import { kitSwatchStyle } from "@/components/match-room/kit-color-presets";
import { sideAndKitLine } from "@/components/match-room/match-room-presentation-display";
import { SKILL_TIER_CONFIG, type SkillTier } from "@/types";

function storageKey(matchId: string) {
    return `onevone-spectator-${matchId}`;
}

function sortChatChrono(a: SpectatorChatMessageDto, b: SpectatorChatMessageDto) {
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

interface LiveWatchExperienceProps {
    matchId: string;
    scoresHref?: string;
}

export function LiveWatchExperience(props: LiveWatchExperienceProps) {
    return <MatchBroadcast key={props.matchId} {...props} />;
}

function MatchBroadcast({ matchId, scoresHref = "/scores" }: LiveWatchExperienceProps) {
    const [sessionId, setSpectatorId] = useState<string | null>(null);
    /** Live-only: messages seen via socket / optimistic send before the next poll includes them. */
    const [liveChatExtras, setLiveChatExtras] = useState<SpectatorChatMessageDto[]>([]);
    const [poll, setPoll] = useState<SpectatorPollDto | undefined>(undefined);

    const {
        data: ctx,
        isLoading: ctxLoading,
        isError: ctxError,
        refetch: refetchLiveContext,
    } = useGetSpectatorLiveContextQuery(matchId, {
        pollingInterval: 15_000,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    });

    const isReplay = ctx?.spectatorMode === "replay";
    const interactionsOpen =
        !!ctx && !isReplay && (ctx.interactionsOpen ?? true);
    const spectatorId = interactionsOpen ? sessionId : null;

    /** Prefer server match id from context when present (must match chat rows in DB). */
    const spectatorMatchId = useMemo(
        () => (ctx?.matchId && ctx.matchId.length > 0 ? ctx.matchId : matchId),
        [ctx?.matchId, matchId],
    );

    const [prepareSession] = usePrepareSpectatorSessionMutation();

    useEffect(() => {
        if (!ctx || !interactionsOpen) return;
        const run = async () => {
            try {
                const sid = spectatorMatchId;
                const existing =
                    typeof window !== "undefined" ? localStorage.getItem(storageKey(sid)) : null;
                const res = await prepareSession({
                    matchId: sid,
                    existingSpectatorId: existing,
                }).unwrap();
                localStorage.setItem(storageKey(sid), res.spectatorId);
                setSpectatorId(res.spectatorId);
            } catch {
                setSpectatorId(null);
            }
        };
        void run();
    }, [ctx, spectatorMatchId, prepareSession, interactionsOpen]);

    const {
        data: chatData,
        refetch: refetchChat,
    } = useGetSpectatorChatQuery(
        { matchId: spectatorMatchId, limit: 80 },
        {
            /** List endpoint only needs matchId (same as live context); do not wait on ctx — avoids skip/refetch races after stream ends. */
            skip: !matchId,
            pollingInterval: isReplay ? 60_000 : 20_000,
        },
    );

    const apiMessages = useMemo((): SpectatorChatMessageDto[] => {
        const m = chatData?.messages;
        return Array.isArray(m) ? m : [];
    }, [chatData]);

    const messages = useMemo(() => {
        if (isReplay) {
            return [...apiMessages].sort(sortChatChrono);
        }
        const apiIds = new Set(apiMessages.map((x) => x.id));
        const extras = liveChatExtras.filter((x) => !apiIds.has(x.id));
        return [...apiMessages, ...extras].sort(sortChatChrono);
    }, [isReplay, apiMessages, liveChatExtras]);

    const pollSkip = !spectatorMatchId || (interactionsOpen && !spectatorId);
    const { data: pollRemote, refetch: refetchPoll } = useGetSpectatorPollQuery(
        { matchId: spectatorMatchId, spectatorId },
        { skip: pollSkip, pollingInterval: isReplay ? 60_000 : 20_000 },
    );

    // Only replace socket updates when a new server snapshot arrives.
    const [lastSnapshot, setLastSnapshot] = useState<SpectatorPollDto>();
    if (pollRemote !== lastSnapshot) {
        setLastSnapshot(pollRemote);
        if (pollRemote) setPoll(pollRemote);
    }

    const onChatSocket = useCallback((msg: SpectatorChatMessageDto) => {
        setLiveChatExtras((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    }, []);

    const onPollSocket = useCallback(
        (p: {
            votesPlayer1: number;
            votesPlayer2: number;
            totalVotes: number;
            percentPlayer1: number;
            percentPlayer2: number;
        }) => {
            setPoll((prev) => ({
                votesPlayer1: p.votesPlayer1,
                votesPlayer2: p.votesPlayer2,
                totalVotes: p.totalVotes,
                percentPlayer1: p.percentPlayer1,
                percentPlayer2: p.percentPlayer2,
                myChoice: prev?.myChoice ?? null,
            }));
        },
        [],
    );

    useSpectatorSocket(spectatorMatchId, interactionsOpen ? spectatorId : null, {
        onChat: onChatSocket,
        onPoll: onPollSocket,
    });

    const [postChat, { isLoading: chatPosting }] = usePostSpectatorChatMutation();
    const [postVote, { isLoading: votePosting }] = usePostSpectatorPollVoteMutation();

    const liveStreamPayload = useMemo(() => {
        if (!ctx?.liveStream) return null;
        return {
            type: ctx.liveStream.type,
            twitchChannel: ctx.liveStream.twitchChannel,
            youtubeVideoId: ctx.liveStream.youtubeVideoId,
            youtubeChannelId: ctx.liveStream.youtubeChannelId ?? null,
            twitchVideoId: ctx.liveStream.twitchVideoId ?? null,
        };
    }, [ctx]);

    const sendText = async (text: string) => {
        if (!spectatorId) return;
        try {
            const created = await postChat({
                matchId: spectatorMatchId,
                spectatorId,
                body: { kind: "TEXT", text },
            }).unwrap();
            setLiveChatExtras((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
        } catch {
            await refetchLiveContext();
            await refetchChat();
        }
    };

    const sendEmoji = async (emoji: string) => {
        if (!spectatorId) return;
        try {
            const created = await postChat({
                matchId: spectatorMatchId,
                spectatorId,
                body: { kind: "EMOJI", emoji },
            }).unwrap();
            setLiveChatExtras((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
        } catch {
            await refetchLiveContext();
            await refetchChat();
        }
    };

    const onVote = async (choice: "PLAYER1" | "PLAYER2") => {
        if (!spectatorId) return;
        try {
            const next = await postVote({ matchId: spectatorMatchId, spectatorId, choice }).unwrap();
            setPoll(next);
        } catch {
            await refetchLiveContext();
            await refetchPoll();
        }
    };

    if (ctxLoading) {
        return (
            <main className="min-h-screen bg-white pb-24 pt-8 text-[#101d30]">
                <div className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-500">Loading live watch…</div>
            </main>
        );
    }

    if (ctxError || !ctx || !liveStreamPayload) {
        return (
            <main className="min-h-screen bg-white pb-24 pt-8 text-[#101d30]">
                <div className="mx-auto max-w-lg px-4 text-center">
                    <Video className="mx-auto size-12 text-slate-300" />
                    <h1 className="mt-4 text-3xl font-extrabold normal-case tracking-[-.055em] text-[#101d30]">
                        Stream unavailable
                    </h1>
                    <p className="mt-2 text-xs text-slate-600">
                        There is no live broadcast or replay available for this match yet. If the match just ended, the
                        archive may take a few minutes to appear.
                    </p>
                    <Link
                        href={scoresHref}
                        className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to scores
                    </Link>
                </div>
            </main>
        );
    }

    const liveScores = ctx.liveScores;

    const showStreamPresentation =
        ctx.player1Side != null ||
        ctx.player2Side != null ||
        Boolean(ctx.player1KitColor?.trim()) ||
        Boolean(ctx.player2KitColor?.trim());

    const p1KitSwatch = kitSwatchStyle(ctx.player1KitColor ?? undefined);
    const p2KitSwatch = kitSwatchStyle(ctx.player2KitColor ?? undefined);

    const spectatorTierLabel = (() => {
        const t = ctx.league?.primarySkillTier;
        if (!t) return null;
        const cfg = SKILL_TIER_CONFIG[t as SkillTier];
        if (!cfg) return t.replace(/_/g, " ");
        return cfg.label.replace(/\s*Tier\s*$/i, "").trim();
    })();

    return (
        <main className="min-h-screen bg-white pb-28 text-[#101d30] sm:pb-24">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
                <Link
                    href={scoresHref}
                    className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500 transition-colors hover:text-primary"
                >
                    <ArrowLeft className="size-3.5" />
                    Scores
                </Link>

                <header className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-[22px] bg-[#101d30] p-5 text-white sm:p-8">
                    <div className="min-w-0 flex-1 basis-80 [overflow-wrap:anywhere]">
                        <div className="flex flex-wrap items-center gap-2">
                            {isReplay ? (
                                <Badge className="border-none bg-[#e3d8ff] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#101d30] hover:bg-[#e3d8ff]">
                                    Replay
                                </Badge>
                            ) : (
                                <Badge className="border-none bg-[#baf4e8] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#101d30] hover:bg-[#baf4e8]">
                                    <span className="mr-1.5 inline-flex size-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
                                    Live
                                </Badge>
                            )}
                            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-200">
                                {isReplay ? "Watch archive" : "Watch party"}
                            </span>
                        </div>
                        {ctx.league ? (
                            <p className="mt-4 text-xs font-semibold text-slate-300">
                                {spectatorTierLabel ? (
                                    <>
                                        <span className="text-slate-200">{spectatorTierLabel}</span>
                                        <span className="mx-2 font-normal text-slate-300" aria-hidden>
                                            ·
                                        </span>
                                    </>
                                ) : null}
                                <span>{ctx.league.name}</span>
                            </p>
                        ) : null}
                        <h1 className="mt-2 text-3xl font-extrabold normal-case leading-tight tracking-[-.055em] sm:text-4xl">
                            <span className="text-[#baf4e8]">{ctx.player1.displayName}</span>
                            <span className="mx-2 text-slate-400">vs</span>
                            <span className="text-[#e3d8ff]">{ctx.player2.displayName}</span><span aria-hidden className="text-primary">.</span>
                        </h1>
                        {showStreamPresentation ? (
                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                                <div className="flex items-center gap-2">
                                    {p1KitSwatch ? (
                                        <span
                                            className="size-5 shrink-0 rounded border border-slate-300 shadow-sm ring-1 ring-black/5"
                                            style={p1KitSwatch}
                                            aria-hidden
                                        />
                                    ) : null}
                                    <span className="text-[11px] font-semibold text-slate-200">
                                        {sideAndKitLine(ctx.player1Side, ctx.player1KitColor)}
                                    </span>
                                </div>
                                <span className="hidden text-slate-300 sm:inline" aria-hidden>
                                    ·
                                </span>
                                <div className="flex items-center gap-2">
                                    {p2KitSwatch ? (
                                        <span
                                            className="size-5 shrink-0 rounded border border-slate-300 shadow-sm ring-1 ring-black/5"
                                            style={p2KitSwatch}
                                            aria-hidden
                                        />
                                    ) : null}
                                    <span className="text-[11px] font-semibold text-slate-200">
                                        {sideAndKitLine(ctx.player2Side, ctx.player2KitColor)}
                                    </span>
                                </div>
                            </div>
                        ) : null}
                    </div>
                    {liveScores && (
                        <div className="border-l border-dashed border-white/40 pl-5 sm:pl-8">
                            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                                <Radio className="size-4 text-[#baf4e8]" /> Score
                            </p>
                            <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight sm:text-5xl">
                                {liveScores.player1Score} — {liveScores.player2Score}
                            </p>
                        </div>
                    )}
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:items-start lg:gap-8">
                    <div className="flex min-w-0 flex-col gap-6">
                        <ScoresLiveStreamPanel
                            liveStream={liveStreamPayload}
                            theme="light"
                            showToolbar
                            streamToolbarMode={isReplay ? "replay" : "live"}
                        />
                        <WinPollCard
                            player1Name={ctx.player1.displayName}
                            player2Name={ctx.player2.displayName}
                            p1Avatar={ctx.player1.avatarUrl}
                            p2Avatar={ctx.player2.avatarUrl}
                            poll={poll}
                            disabled={!spectatorId}
                            onVote={onVote}
                            isVoting={votePosting}
                            readOnly={isReplay}
                        />
                    </div>

                    <div className="flex min-h-0 min-w-0 w-full flex-col lg:sticky lg:top-20 lg:h-[min(720px,calc(100vh-6rem))]">
                        <SpectatorChat
                            messages={messages}
                            currentSpectatorId={spectatorId}
                            readOnly={isReplay}
                            disabled={!spectatorId}
                            onSendText={sendText}
                            onSendEmoji={sendEmoji}
                            isSending={chatPosting}
                        />
                    </div>
                </div>

                <p
                    className={cn(
                        "mt-6 text-center text-xs text-slate-600",
                    )}
                >
                    {isReplay
                        ? "Archived chat from the live broadcast. New messages are disabled after the match ends."
                        : "Spectator chat is public. Keep it respectful."}
                </p>
            </div>
        </main>
    );
}
