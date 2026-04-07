"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useSocket } from "@/lib/socket/SocketProvider";
import {
  useStartMatchMutation,
  useEndMatchMutation,
  useSubmitRoomStreamMutation,
  useGetRoomByCodeQuery,
  useGetStreamGateQuery,
  useRefreshStreamReplaysMutation,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { ProofSubmission } from "./ProofSubmission";
import { MatchRoomStreamPrep } from "./MatchRoomStreamPrep";
import { MatchRoomSidebar } from "./MatchRoomSidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  StopCircle,
  Loader2,
  CheckCircle2,
  Shield,
  Timer,
  FileText,
  ArrowRight,
  AlertTriangle,
  Video,
  ExternalLink,
} from "lucide-react";

interface MatchRoomActiveProps {
  roomCode: string;
  userId: string;
}

type Phase = "ready" | "in_progress" | "submit_scores" | "proof_submission" | "grace_expired" | "verified";

function streamReplayPendingLabel(platform: string | undefined): string {
  switch (platform) {
    case "YOUTUBE":
      return "Pending — YouTube may still be finalizing the archive";
    case "TWITCH":
      return "Pending — Twitch may still be processing the VOD";
    default:
      return "Pending — replay link not available yet";
  }
}

function parseStartMatchError(err: unknown): string {
  const e = err as {
    data?: { message?: string | { message?: string }; statusCode?: number };
  };
  const m = e?.data?.message;
  if (typeof m === "string") return m;
  if (m && typeof m === "object" && "message" in m && typeof m.message === "string") {
    return m.message;
  }
  return "Failed to start match";
}

export function MatchRoomActive({ roomCode, userId }: MatchRoomActiveProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [p1Score, setP1Score] = useState("");
  const [p2Score, setP2Score] = useState("");
  const [matchElapsed, setMatchElapsed] = useState("0:00");
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const [streamUrlDraft, setStreamUrlDraft] = useState("");

  const { socket, connected } = useSocket();
  const { data: room, refetch } = useGetRoomByCodeQuery(roomCode, {
    pollingInterval: phase === "proof_submission" ? 3000 : 10000,
  });

  const needsReplayPoll = useMemo(
    () =>
      !!room?.matchEndedAt &&
      ((["TWITCH", "YOUTUBE"].includes(room.player1StreamPlatform ?? "") &&
        !room.player1ReplayUrl) ||
        (["TWITCH", "YOUTUBE"].includes(room.player2StreamPlatform ?? "") &&
          !room.player2ReplayUrl)),
    [
      room?.matchEndedAt,
      room?.player1StreamPlatform,
      room?.player1ReplayUrl,
      room?.player2StreamPlatform,
      room?.player2ReplayUrl,
    ],
  );

  useEffect(() => {
    if (!needsReplayPoll) return;
    const id = setInterval(() => void refetch(), 8000);
    return () => clearInterval(id);
  }, [needsReplayPoll, refetch]);

  // Poll whenever we have room details; do not require status === ACTIVE (avoids missing
  // polls if the client briefly has a stale WAITING payload after both players join).
  const gateSkip = !roomCode || !room || room.status === "COMPLETED";

  const { data: gate, isLoading: isGateLoading } = useGetStreamGateQuery(roomCode, {
    pollingInterval: 5000,
    skip: gateSkip,
  });

  const [startMatch, { isLoading: isStarting }] = useStartMatchMutation();
  const [endMatch, { isLoading: isEnding }] = useEndMatchMutation();
  const [submitRoomStream, { isLoading: isSubmittingStream }] =
    useSubmitRoomStreamMutation();
  const [refreshStreamReplays, { isLoading: isRefreshingReplays }] =
    useRefreshStreamReplaysMutation();

  useEffect(() => {
    if (!socket || !roomCode) return;
    socket.emit("room:join", { roomCode });
  }, [socket, roomCode, connected]);

  const isInfoRequested = room?.review?.decision === "INFO_REQUESTED";

  useEffect(() => {
    if (!room) return;
    if (room.status === "COMPLETED") {
      setPhase("verified");
    } else if (isInfoRequested && room.review?.additionalProofDeadline) {
      const deadline = new Date(room.review.additionalProofDeadline).getTime();
      if (Date.now() > deadline) {
        setPhase("grace_expired");
      } else {
        setPhase("proof_submission");
        setProofSubmitted(false);
      }
    } else if (room.matchStartedAt && !room.matchEndedAt) {
      setPhase("in_progress");
    } else if (room.matchEndedAt && room.proofDeadline) {
      const graceEnd = new Date(room.proofDeadline).getTime() + 20 * 60 * 1000;
      if (Date.now() > graceEnd) {
        setPhase("grace_expired");
      } else {
        setPhase("proof_submission");
      }
    }
  }, [room, isInfoRequested]);

  useEffect(() => {
    if (phase !== "in_progress" || !room?.matchStartedAt) return;

    const startTime = new Date(room.matchStartedAt).getTime();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const mins = Math.floor(elapsed / 60000);
      const secs = Math.floor((elapsed % 60000) / 1000);
      setMatchElapsed(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, room?.matchStartedAt]);

  const emitScore = useCallback(
    (newP1: string, newP2: string) => {
      if (!socket) return;
      socket.emit("room:score-update", {
        roomCode,
        player1Score: newP1,
        player2Score: newP2,
      });
    },
    [socket, roomCode],
  );

  const handleP1ScoreChange = useCallback(
    (val: string) => {
      setP1Score(val);
      emitScore(val, p2Score);
    },
    [emitScore, p2Score],
  );

  const handleP2ScoreChange = useCallback(
    (val: string) => {
      setP2Score(val);
      emitScore(p1Score, val);
    },
    [emitScore, p1Score],
  );

  useEffect(() => {
    if (!socket) return;

    const handleMatchStarted = () => setPhase("in_progress");
    const handleMatchEnded = () => setPhase("proof_submission");
    const handleScoreUpdate = (data: { player1Score: string; player2Score: string }) => {
      setP1Score(data.player1Score);
      setP2Score(data.player2Score);
    };

    socket.on("room:match-started", handleMatchStarted);
    socket.on("room:match-ended", handleMatchEnded);
    socket.on("room:score-update", handleScoreUpdate);

    return () => {
      socket.off("room:match-started", handleMatchStarted);
      socket.off("room:match-ended", handleMatchEnded);
      socket.off("room:score-update", handleScoreUpdate);
    };
  }, [socket]);

  const handleStart = useCallback(async () => {
    try {
      await startMatch(roomCode).unwrap();
      setPhase("in_progress");
      toast.success("Match started");
    } catch (err) {
      toast.error(parseStartMatchError(err));
    }
  }, [roomCode, startMatch]);

  const handleEnd = useCallback(async () => {
    const s1 = parseInt(p1Score, 10);
    const s2 = parseInt(p2Score, 10);
    if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
      toast.error("Please enter valid scores");
      return;
    }
    try {
      await endMatch({ roomCode, player1Score: s1, player2Score: s2 }).unwrap();
      setPhase("proof_submission");
      toast.success("Match ended. Submit your proof.");
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Failed to end match"
      );
    }
  }, [roomCode, p1Score, p2Score, endMatch]);

  const handleSubmitStreamUrl = useCallback(async () => {
    const url = streamUrlDraft.trim();
    if (!url) {
      toast.error("Enter a Twitch or YouTube URL");
      return;
    }
    try {
      const result = await submitRoomStream({ roomCode, streamUrl: url }).unwrap();
      setStreamUrlDraft("");
      if (result.isValid) {
        toast.success("Stream link saved and validated.");
      } else {
        toast.message("Stream link saved", {
          description: result.error || "Validation did not pass; you can submit another link.",
        });
      }
      refetch();
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Could not save stream link"
      );
    }
  }, [roomCode, streamUrlDraft, submitRoomStream, refetch]);

  const myLatestStream = room?.streams?.find((s) => s.playerId === userId);

  const player1Name =
    room?.match?.player1?.profile?.displayName || "Player 1";
  const player2Name =
    room?.match?.player2?.profile?.displayName || "Player 2";

  const showStreamReplayCard =
    !!room?.matchEndedAt &&
    (room.player1StreamPlatform === "TWITCH" ||
      room.player1StreamPlatform === "YOUTUBE" ||
      room.player2StreamPlatform === "TWITCH" ||
      room.player2StreamPlatform === "YOUTUBE");

  const handleRefreshReplays = useCallback(async () => {
    try {
      await refreshStreamReplays(roomCode).unwrap();
      toast.success("Replay links refreshed");
    } catch {
      toast.error("Could not refresh replay links");
    }
  }, [roomCode, refreshStreamReplays]);

  const serverMatchComplete =
    room &&
    room.match?.status === "COMPLETED" &&
    room.match.result &&
    room.status !== "COMPLETED";

  if (serverMatchComplete && room) {
    const r = room.match.result!;
    const isForfeit = r.status === "FORFEIT";
    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-4 p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm text-center">
            <div
              className={`size-20 rounded-full flex items-center justify-center mb-2 ${
                isForfeit ? "bg-amber-500/10" : "bg-emerald-500/10"
              }`}
            >
              {isForfeit ? (
                <AlertTriangle className="size-10 text-amber-500" />
              ) : (
                <CheckCircle2 className="size-10 text-emerald-500" />
              )}
            </div>
            <div>
              <h3 className="text-2xl font-black font-heading tracking-tight mb-2">
                {isForfeit ? "Match resolved (forfeit)" : "Match complete"}
              </h3>
              <p className="text-muted-foreground font-medium max-w-sm">
                Final score:{" "}
                <span className="font-black text-foreground">
                  {r.player1Score} – {r.player2Score}
                </span>
                {isForfeit && (
                  <span className="block mt-2 text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Forfeit — non-disputable
                  </span>
                )}
              </p>
            </div>
            {room.match.leagueId && (
              <Link href={`/league/${room.match.leagueId}`}>
                <Button
                  size="lg"
                  className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider shadow-xl gap-2"
                >
                  Go to League Page
                  <ArrowRight className="size-5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
        <div className="xl:col-span-4 flex flex-col gap-6">
          <MatchRoomSidebar room={room} gate={gate} isGateLoading={isGateLoading} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">
      {/* Left Column - Main Content */}
      <div className="xl:col-span-8 flex flex-col gap-6">
        <div className="flex items-center justify-between p-6 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Shield className="size-6 text-primary" />
            </div>
            <div>
              <p className="font-black font-heading tracking-tight text-lg">
                {player1Name} <span className="text-muted-foreground mx-1">vs</span> {player2Name}
              </p>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-1">Room: <span className="font-mono text-foreground">{roomCode}</span></p>
            </div>
          </div>
          <Badge
            variant={
              phase === "verified"
                ? "default"
                : phase === "grace_expired"
                  ? "destructive"
                  : phase === "proof_submission"
                    ? "secondary"
                    : "outline"
            }
            className="px-4 py-1.5 text-xs font-black uppercase tracking-widest"
          >
            {phase === "ready" && "Ready"}
            {phase === "in_progress" && `Live ${matchElapsed}`}
            {phase === "submit_scores" && "Enter Scores"}
            {phase === "proof_submission" && "Submit Proof"}
            {phase === "grace_expired" && "Submit Result"}
            {phase === "verified" && "Verified"}
          </Badge>
        </div>

        {showStreamReplayCard && room && (
          <div className="p-6 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                  <Video className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-black font-heading tracking-tight">Stream replays</p>
                  <p className="text-sm text-muted-foreground font-medium mt-1 max-w-lg">
                    After the match, Twitch turns the broadcast into a VOD (if enabled on the channel).
                    YouTube live streams usually stay on the same watch link as the archive.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 font-bold uppercase tracking-wider"
                onClick={handleRefreshReplays}
                disabled={isRefreshingReplays}
              >
                {isRefreshingReplays ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Refresh links"
                )}
              </Button>
            </div>
            <div className="mt-5 space-y-3 border-t border-border/40 pt-5">
              {(room.player1StreamPlatform === "TWITCH" ||
                room.player1StreamPlatform === "YOUTUBE") && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
                  <span className="font-bold">
                    {player1Name}
                    <span className="text-muted-foreground font-medium ml-2">
                      ({room.player1StreamPlatform === "TWITCH" ? "Twitch" : "YouTube"})
                    </span>
                  </span>
                  {room.player1ReplayUrl ? (
                    <a
                      href={room.player1ReplayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
                    >
                      Watch replay
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground font-medium">
                      {streamReplayPendingLabel(room.player1StreamPlatform)}
                    </span>
                  )}
                </div>
              )}
              {(room.player2StreamPlatform === "TWITCH" ||
                room.player2StreamPlatform === "YOUTUBE") && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
                  <span className="font-bold">
                    {player2Name}
                    <span className="text-muted-foreground font-medium ml-2">
                      ({room.player2StreamPlatform === "TWITCH" ? "Twitch" : "YouTube"})
                    </span>
                  </span>
                  {room.player2ReplayUrl ? (
                    <a
                      href={room.player2ReplayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
                    >
                      Watch replay
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground font-medium">
                      {streamReplayPendingLabel(room.player2StreamPlatform)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {phase === "ready" && room && (
          <MatchRoomStreamPrep
            roomCode={roomCode}
            room={room}
            userId={userId}
            onStartMatch={handleStart}
            isStarting={isStarting}
            gate={gate}
            isGateLoading={isGateLoading}
          />
        )}

        {phase === "in_progress" && (
          <div className="flex flex-col gap-8 p-8 lg:p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-primary to-emerald-500 animate-pulse" />
            
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-background border border-border/50 shadow-inner">
                <Timer className="size-6 text-primary animate-pulse" />
                <span className="text-4xl font-mono font-black tracking-widest">{matchElapsed}</span>
              </div>
              <p className="text-center font-bold text-muted-foreground uppercase tracking-widest text-xs mt-2">
                Match in progress
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 max-w-md mx-auto w-full">
              <div className="space-y-3 text-center">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{player1Name}</label>
                <Input
                  type="number"
                  min={0}
                  value={p1Score}
                  onChange={(e) => handleP1ScoreChange(e.target.value)}
                  placeholder="0"
                  className="h-20 text-center text-4xl font-black font-heading rounded-2xl bg-background border-border/50 focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-3 text-center">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{player2Name}</label>
                <Input
                  type="number"
                  min={0}
                  value={p2Score}
                  onChange={(e) => handleP2ScoreChange(e.target.value)}
                  placeholder="0"
                  className="h-20 text-center text-4xl font-black font-heading rounded-2xl bg-background border-border/50 focus-visible:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex justify-center mt-4">
              <Button
                onClick={handleEnd}
                disabled={isEnding || !p1Score || !p2Score}
                variant="destructive"
                size="lg"
                className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider shadow-xl shadow-rose-500/20 w-full max-w-md"
              >
                {isEnding ? (
                  <Loader2 className="size-5 animate-spin mr-2" />
                ) : (
                  <StopCircle className="size-5 mr-2" />
                )}
                End Match & Submit Scores
              </Button>
            </div>
          </div>
        )}

        {phase === "proof_submission" && room && !proofSubmitted && (
          <>
            {isInfoRequested && room.review?.notes && (
              <div className="flex items-start gap-3 p-5 rounded-[2rem] border border-amber-500/30 bg-amber-500/5 backdrop-blur-xl shadow-sm">
                <AlertTriangle className="size-5 mt-0.5 shrink-0 text-amber-500" />
                <div>
                  <p className="text-sm font-bold text-amber-600 dark:text-amber-400">Admin requested additional proof</p>
                  <p className="text-sm text-muted-foreground mt-1">{room.review.notes}</p>
                </div>
              </div>
            )}
            {isInfoRequested && !room.review?.notes && (
              <div className="flex items-start gap-3 p-5 rounded-[2rem] border border-amber-500/30 bg-amber-500/5 backdrop-blur-xl shadow-sm">
                <AlertTriangle className="size-5 mt-0.5 shrink-0 text-amber-500" />
                <div>
                  <p className="text-sm font-bold text-amber-600 dark:text-amber-400">Admin requested additional proof</p>
                  <p className="text-sm text-muted-foreground mt-1">Please upload additional evidence for your match. You have 24 hours.</p>
                </div>
              </div>
            )}
            <ProofSubmission
              matchRoomId={room.id}
              userId={userId}
              proofDeadline={isInfoRequested && room.review?.additionalProofDeadline
                ? room.review.additionalProofDeadline
                : room.proofDeadline}
              hardDeadline={!!isInfoRequested}
              myReplayUrl={
                room.match.player1Id === userId
                  ? room.player1ReplayUrl
                  : room.player2ReplayUrl
              }
              proofs={room.proofs}
              isInfoRequested={isInfoRequested}
              onSubmitted={() => {
                setProofSubmitted(true);
                refetch();
              }}
              onGraceExpired={() => setPhase("grace_expired")}
            />
          </>
        )}

        {proofSubmitted && (
          <div className="flex flex-col items-center gap-4 p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm text-center">
            <div className="size-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
              <CheckCircle2 className="size-10 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black font-heading tracking-tight mb-2">Proof Submitted</h3>
              <p className="text-muted-foreground font-medium max-w-sm">
                Your proof is being verified. You'll be notified of the result shortly.
              </p>
            </div>
          </div>
        )}

        {phase === "grace_expired" && room && (
          <div className="flex flex-col items-center gap-6 p-10 rounded-[2rem] border border-amber-500/30 bg-amber-500/5 backdrop-blur-xl shadow-sm text-center">
            <div className="size-20 rounded-full bg-amber-500/10 flex items-center justify-center mb-2">
              <FileText className="size-10 text-amber-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black font-heading tracking-tight mb-2">Proof Window Closed</h3>
              <p className="text-muted-foreground font-medium max-w-sm">
                The proof submission grace period has ended. You can still submit your match result manually on the league page — one player submits the score and the other confirms or disputes.
              </p>
            </div>
            {room.match?.leagueId && (
              <Link href={`/league/${room.match.leagueId}`}>
                <Button
                  size="lg"
                  className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider shadow-xl shadow-amber-500/20 bg-amber-600 hover:bg-amber-500 gap-2"
                >
                  Go to League Page
                  <ArrowRight className="size-5" />
                </Button>
              </Link>
            )}
          </div>
        )}

        {phase === "verified" && (
          <div className="flex flex-col items-center gap-4 p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm text-center">
            <div className="size-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
              <CheckCircle2 className="size-10 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black font-heading tracking-tight mb-2">Match Verified</h3>
              <p className="text-muted-foreground font-medium max-w-sm">
                This match has been verified successfully and standings have been updated.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Sidebar */}
      <div className="xl:col-span-4 flex flex-col gap-6">
        {room && (
          <MatchRoomSidebar
            room={room}
            gate={gate}
            isGateLoading={isGateLoading}
          />
        )}
      </div>
    </div>
  );
}
