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

function storageKey(matchId: string) {
    return `onevone-spectator-${matchId}`;
}

interface LiveWatchExperienceProps {
    matchId: string;
    scoresHref?: string;
}

export function LiveWatchExperience({ matchId, scoresHref = "/scores" }: LiveWatchExperienceProps) {
    const [spectatorId, setSpectatorId] = useState<string | null>(null);
    const [messages, setMessages] = useState<SpectatorChatMessageDto[]>([]);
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

    const [prepareSession] = usePrepareSpectatorSessionMutation();

    useEffect(() => {
        if (!ctx) return;
        const run = async () => {
            try {
                const existing =
                    typeof window !== "undefined" ? localStorage.getItem(storageKey(matchId)) : null;
                const res = await prepareSession({
                    matchId,
                    existingSpectatorId: existing,
                }).unwrap();
                localStorage.setItem(storageKey(matchId), res.spectatorId);
                setSpectatorId(res.spectatorId);
            } catch {
                setSpectatorId(null);
            }
        };
        void run();
    }, [ctx, matchId, prepareSession]);

    const {
        data: chatData,
        refetch: refetchChat,
    } = useGetSpectatorChatQuery(
        { matchId, limit: 80 },
        { skip: !ctx, pollingInterval: 20_000 },
    );

    const { data: pollRemote, refetch: refetchPoll } = useGetSpectatorPollQuery(
        { matchId, spectatorId },
        { skip: !ctx || !spectatorId },
    );

    useEffect(() => {
        if (chatData?.messages) {
            setMessages(chatData.messages);
        }
    }, [chatData]);

    useEffect(() => {
        if (pollRemote) {
            setPoll(pollRemote);
        }
    }, [pollRemote]);

    const onChatSocket = useCallback((msg: SpectatorChatMessageDto) => {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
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

    useSpectatorSocket(matchId, ctx ? spectatorId : null, {
        onChat: onChatSocket,
        onPoll: onPollSocket,
    });

    const [postChat, { isLoading: chatPosting }] = usePostSpectatorChatMutation();
    const [postVote, { isLoading: votePosting }] = usePostSpectatorPollVoteMutation();

    const liveStreamPayload = useMemo(() => {
        if (!ctx?.liveStream) return null;
        return ctx.liveStream;
    }, [ctx]);

    const sendText = async (text: string) => {
        if (!spectatorId) return;
        try {
            const created = await postChat({
                matchId,
                spectatorId,
                body: { kind: "TEXT", text },
            }).unwrap();
            setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
        } catch {
            await refetchLiveContext();
            await refetchChat();
        }
    };

    const sendEmoji = async (emoji: string) => {
        if (!spectatorId) return;
        try {
            const created = await postChat({
                matchId,
                spectatorId,
                body: { kind: "EMOJI", emoji },
            }).unwrap();
            setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
        } catch {
            await refetchLiveContext();
            await refetchChat();
        }
    };

    const onVote = async (choice: "PLAYER1" | "PLAYER2") => {
        if (!spectatorId) return;
        try {
            const next = await postVote({ matchId, spectatorId, choice }).unwrap();
            setPoll(next);
        } catch {
            await refetchLiveContext();
            await refetchPoll();
        }
    };

    if (ctxLoading) {
        return (
            <main className="min-h-screen bg-[#07111f] pb-24 pt-8 text-white">
                <div className="mx-auto max-w-6xl px-4 text-center text-xs text-white/60">Loading live watch…</div>
            </main>
        );
    }

    if (ctxError || !ctx || !liveStreamPayload) {
        return (
            <main className="min-h-screen bg-[#07111f] pb-24 pt-8 text-white">
                <div className="mx-auto max-w-lg px-4 text-center">
                    <Video className="mx-auto size-12 text-white/25" />
                    <h1 className="mt-4 text-base font-black uppercase tracking-tight">Stream unavailable</h1>
                    <p className="mt-2 text-xs text-white/55">
                        This match is not live with an active broadcast right now, or the stream window has closed.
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

    return (
        <main className="min-h-screen bg-[#07111f] pb-28 text-white sm:pb-24">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
                <Link
                    href={scoresHref}
                    className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white/50 transition-colors hover:text-primary"
                >
                    <ArrowLeft className="size-3.5" />
                    Scores
                </Link>

                <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge className="border-none bg-emerald-500/15 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-emerald-400">
                                <span className="mr-1.5 inline-flex size-1.5 animate-pulse rounded-full bg-emerald-400" />
                                Live
                            </Badge>
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">
                                Watch party
                            </span>
                        </div>
                        <h1 className="mt-2 text-xl font-black uppercase tracking-tight sm:text-2xl">
                            <span className="text-gradient-primary">{ctx.player1.displayName}</span>
                            <span className="mx-2 text-white/30">vs</span>
                            <span className="text-white">{ctx.player2.displayName}</span>
                        </h1>
                        {liveScores ? (
                            <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-white/70">
                                <Radio className="size-3.5 text-emerald-400" />
                                Score{" "}
                                <span className="tabular-nums text-white">
                                    {liveScores.player1Score} — {liveScores.player2Score}
                                </span>
                            </p>
                        ) : null}
                    </div>
                </header>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:items-start lg:gap-8">
                    <div className="flex min-w-0 flex-col gap-6">
                        <ScoresLiveStreamPanel liveStream={liveStreamPayload} theme="dark" showToolbar />
                        <WinPollCard
                            player1Name={ctx.player1.displayName}
                            player2Name={ctx.player2.displayName}
                            p1Avatar={ctx.player1.avatarUrl}
                            p2Avatar={ctx.player2.avatarUrl}
                            poll={poll}
                            disabled={!spectatorId}
                            onVote={onVote}
                            isVoting={votePosting}
                        />
                    </div>

                    <div className="flex min-h-0 w-full flex-col lg:sticky lg:top-20 lg:h-[min(720px,calc(100vh-6rem))]">
                        <SpectatorChat
                            messages={messages}
                            currentSpectatorId={spectatorId}
                            disabled={!spectatorId}
                            onSendText={sendText}
                            onSendEmoji={sendEmoji}
                            isSending={chatPosting}
                        />
                    </div>
                </div>

                <p
                    className={cn(
                        "mt-6 text-center text-[9px] font-semibold uppercase tracking-wider text-white/35",
                    )}
                >
                    Spectator chat is public. Keep it respectful.
                </p>
            </div>
        </main>
    );
}
