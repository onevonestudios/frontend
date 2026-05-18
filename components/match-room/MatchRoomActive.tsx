"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { useSocket } from "@/lib/socket/SocketProvider";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import {
  useStartMatchMutation,
  useEndMatchMutation,
  useConfirmScoreMutation,
  useSubmitRoomStreamMutation,
  useGetRoomByCodeQuery,
  useGetStreamGateQuery,
  useRefreshStreamReplaysMutation,
  useConfirmTeamForRoomMutation,
  type MatchRoomDto,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { ProofSubmission } from "./ProofSubmission";
import { MatchRoomFeedbackCard } from "./MatchRoomFeedbackCard";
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
  Users,
  Sparkles,
} from "lucide-react";
import { kitSwatchStyle } from "./kit-color-presets";
import { sideAndKitLine } from "./match-room-presentation-display";

interface MatchRoomActiveProps {
  roomCode: string;
  userId: string;
}

type Phase = "ready" | "in_progress" | "submit_scores" | "score_confirmation" | "proof_submission" | "grace_expired" | "processing_vod" | "verified";

/**
 * Payload from `room:score-confirmed` (see MatchRoomService.confirmScoreForRoom).
 * Includes the submitted line score for both players plus each side’s confirmation snapshot.
 */
type RoomScoreConfirmedSocket = {
  roomCode?: string;
  player1Score?: number;
  player2Score?: number;
  player1ScoreConfirmedAt?: string | null;
  player2ScoreConfirmedAt?: string | null;
  player1ConfirmedP1Score?: number | null;
  player1ConfirmedP2Score?: number | null;
  player2ConfirmedP1Score?: number | null;
  player2ConfirmedP2Score?: number | null;
};

function canSubmitEndMatchScores(p1: string, p2: string): boolean {
  const s1 = parseInt(String(p1).trim(), 10);
  const s2 = parseInt(String(p2).trim(), 10);
  return (
    String(p1).trim() !== "" &&
    String(p2).trim() !== "" &&
    !Number.isNaN(s1) &&
    !Number.isNaN(s2) &&
    s1 >= 0 &&
    s2 >= 0
  );
}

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

function parseConfirmTeamError(err: unknown): string {
  const e = err as { data?: { message?: string } };
  if (typeof e?.data?.message === "string") return e.data.message;
  return "Could not save team";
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

function ScoreConfirmationCard({
  room,
  userId,
  player1Name,
  player2Name,
  confirmP1Score,
  confirmP2Score,
  setConfirmP1Score,
  setConfirmP2Score,
  isConfirmingScore,
  onConfirm,
}: {
  room: import("@/lib/redux/features/match-room/matchRoomApiSlice").MatchRoomDto;
  userId: string;
  player1Name: string;
  player2Name: string;
  confirmP1Score: string;
  confirmP2Score: string;
  setConfirmP1Score: (v: string) => void;
  setConfirmP2Score: (v: string) => void;
  isConfirmingScore: boolean;
  onConfirm: () => void;
}) {
  const isPlayer1 = room.match?.player1Id === userId;
  const myConfirmedAt = isPlayer1
    ? room.player1ScoreConfirmedAt
    : room.player2ScoreConfirmedAt;
  const opponentConfirmedAt = isPlayer1
    ? room.player2ScoreConfirmedAt
    : room.player1ScoreConfirmedAt;

  const deadline = room.scoreConfirmationDeadline
    ? new Date(room.scoreConfirmationDeadline)
    : null;

  const [timeLeft, setTimeLeft] = useState("");
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const ms = deadline.getTime() - Date.now();
      if (ms <= 0) {
        setTimeLeft("0:00");
        return;
      }
      const mins = Math.floor(ms / 60000);
      const secs = Math.floor((ms % 60000) / 1000);
      setTimeLeft(`${mins}:${secs.toString().padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  return (
    <div className="flex flex-col gap-6 p-8 lg:p-10 rounded-[2rem] border border-blue-500/30 bg-blue-500/5 backdrop-blur-xl shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-primary to-blue-500" />

      <div className="flex flex-col items-center gap-3">
        <div className="size-16 rounded-full bg-blue-500/10 flex items-center justify-center">
          <Users className="size-8 text-blue-500" />
        </div>
        <h3 className="text-xl font-black font-heading tracking-tight text-center">
          Confirm Final Score
        </h3>
        <p className="text-sm text-muted-foreground font-medium text-center max-w-md">
          Both players must agree on the score. If you both confirm the same result, the match is
          instantly verified — no VOD review needed.
        </p>
        {deadline && timeLeft && (
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Time remaining: <span className="font-mono text-foreground">{timeLeft}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <span
            className={`size-3 rounded-full ${myConfirmedAt ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
          />
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            You {myConfirmedAt ? "confirmed" : "pending"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`size-3 rounded-full ${opponentConfirmedAt ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
          />
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Opponent {opponentConfirmedAt ? "confirmed" : "pending"}
          </span>
        </div>
      </div>

      {!myConfirmedAt && opponentConfirmedAt && (
        <p className="text-sm font-medium text-center text-foreground/90 max-w-md -mt-2">
          Your opponent submitted this result. Confirm the score below or change it if you disagree.
        </p>
      )}

      {!myConfirmedAt ? (
        <>
          <div className="grid grid-cols-2 gap-6 max-w-sm mx-auto w-full">
            <div className="space-y-2 text-center">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {player1Name}
              </label>
              <Input
                type="number"
                min={0}
                value={confirmP1Score}
                onChange={(e) => setConfirmP1Score(e.target.value)}
                placeholder="0"
                className="h-16 text-center text-3xl font-black font-heading rounded-2xl bg-background border-border/50 focus-visible:ring-blue-500/20"
              />
            </div>
            <div className="space-y-2 text-center">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {player2Name}
              </label>
              <Input
                type="number"
                min={0}
                value={confirmP2Score}
                onChange={(e) => setConfirmP2Score(e.target.value)}
                placeholder="0"
                className="h-16 text-center text-3xl font-black font-heading rounded-2xl bg-background border-border/50 focus-visible:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={onConfirm}
              disabled={
                isConfirmingScore ||
                !canSubmitEndMatchScores(confirmP1Score, confirmP2Score)
              }
              size="lg"
              className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider shadow-xl shadow-blue-500/20 w-full max-w-sm"
            >
              {isConfirmingScore ? (
                <Loader2 className="size-5 animate-spin mr-2" />
              ) : (
                <CheckCircle2 className="size-5 mr-2" />
              )}
              Confirm Score
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="size-14 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="size-7 text-emerald-500" />
          </div>
          <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            You confirmed: {confirmP1Score} – {confirmP2Score}
          </p>
          <p className="text-xs text-muted-foreground">Waiting for your opponent to confirm...</p>
          <Loader2 className="size-5 text-muted-foreground animate-spin" />
        </div>
      )}
    </div>
  );
}

export function MatchRoomActive({ roomCode, userId }: MatchRoomActiveProps) {
  const dispatch = useDispatch();
  const [phase, setPhase] = useState<Phase>("ready");
  const [p1Score, setP1Score] = useState("0");
  const [p2Score, setP2Score] = useState("0");
  const lastSyncedMatchStartedAtRef = useRef<string | null>(null);
  const [matchElapsed, setMatchElapsed] = useState("0:00");
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const [matchRoomFeedbackDismissed, setMatchRoomFeedbackDismissed] = useState(false);
  const [streamUrlDraft, setStreamUrlDraft] = useState("");
  const [teamClubKey, setTeamClubKey] = useState("");

  const { socket, connected } = useSocket();
  const { data: room, refetch } = useGetRoomByCodeQuery(roomCode, {
    pollingInterval: phase === "score_confirmation" || phase === "proof_submission" || phase === "processing_vod" ? 3000 : 10000,
  });

  const feedbackDismissKey = room?.id ? `match-room-feedback-dismissed-${room.id}` : "";

  useEffect(() => {
    if (!feedbackDismissKey || typeof window === "undefined") return;
    setMatchRoomFeedbackDismissed(sessionStorage.getItem(feedbackDismissKey) === "1");
  }, [feedbackDismissKey]);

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

  /** Stream replay proof: require a resolved replay URL or a non-invalid Twitch/YouTube stream row. */
  const eligibleForReplayProof = useMemo(() => {
    if (!room || !userId) return false;
    const myReplay =
      room.match.player1Id === userId ? room.player1ReplayUrl : room.player2ReplayUrl;
    if (myReplay?.trim()) return true;
    return (
      room.streams?.some(
        (s) =>
          s.playerId === userId &&
          (s.platform === "TWITCH" || s.platform === "YOUTUBE") &&
          s.validationStatus !== "INVALID",
      ) ?? false
    );
  }, [room, userId]);

  // Poll whenever we have room details; do not require status === ACTIVE (avoids missing
  // polls if the client briefly has a stale WAITING payload after both players join).
  const gateSkip = !roomCode || !room || room.status === "COMPLETED" || phase === "processing_vod";

  const { data: gate, isLoading: isGateLoading } = useGetStreamGateQuery(roomCode, {
    pollingInterval: 5000,
    skip: gateSkip,
  });

  const [startMatch, { isLoading: isStarting }] = useStartMatchMutation();
  const [endMatch, { isLoading: isEnding }] = useEndMatchMutation();
  const [confirmScore, { isLoading: isConfirmingScore }] =
    useConfirmScoreMutation();
  const [submitRoomStream, { isLoading: isSubmittingStream }] =
    useSubmitRoomStreamMutation();
  const [refreshStreamReplays, { isLoading: isRefreshingReplays }] =
    useRefreshStreamReplaysMutation();
  const [confirmTeam, { isLoading: isConfirmingTeam }] =
    useConfirmTeamForRoomMutation();
  const [confirmP1Score, setConfirmP1Score] = useState("");
  const [confirmP2Score, setConfirmP2Score] = useState("");

  useEffect(() => {
    if (!socket || !roomCode) return;
    const code = roomCode.trim().toUpperCase();
    socket.emit("room:join", { roomCode: code });
    return () => {
      socket.emit("room:leave", { roomCode: code });
    };
  }, [socket, roomCode, connected]);

  const isInfoRequested = room?.review?.decision === "INFO_REQUESTED";

  const hasServerRecordedMyProof =
    !!room?.proofs?.length &&
    !isInfoRequested &&
    room.proofs.some((p) => p.playerId === userId);

  const showProofSubmittedSummary =
    phase === "proof_submission" && (proofSubmitted || hasServerRecordedMyProof);

  const showMatchRoomFeedback = useMemo(
    () =>
      Boolean(
        room?.matchRoomFeedback?.eligible &&
          !room.matchRoomFeedback.submitted &&
          !matchRoomFeedbackDismissed &&
          (phase === "proof_submission" ||
            phase === "processing_vod" ||
            phase === "verified"),
      ),
    [room?.matchRoomFeedback, matchRoomFeedbackDismissed, phase],
  );

  const scrollToMatchRoomFeedback = useCallback(() => {
    document.getElementById("match-room-feedback")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, []);

  useEffect(() => {
    const started = room?.matchStartedAt ?? null;
    const ended = !!room?.matchEndedAt;
    if (!started || ended) {
      lastSyncedMatchStartedAtRef.current = null;
      return;
    }
    if (lastSyncedMatchStartedAtRef.current === started) return;
    lastSyncedMatchStartedAtRef.current = started;
    const lp1 = room?.livePlayer1Score;
    const lp2 = room?.livePlayer2Score;
    if (typeof lp1 === "number" && typeof lp2 === "number") {
      setP1Score(String(lp1));
      setP2Score(String(lp2));
    }
  }, [room?.matchStartedAt, room?.matchEndedAt, room?.livePlayer1Score, room?.livePlayer2Score]);

  useEffect(() => {
    if (!room) return;
    if (room.status === "COMPLETED") {
      const rs = room.match?.result?.status;
      const resultConfirmed =
        rs === "CONFIRMED" || rs === "ADMIN_OVERRIDE" || rs === "FORFEIT";
      const hasUnsettledStreams = room.streams?.some(
        (s) =>
          (s.platform === "TWITCH" || s.platform === "YOUTUBE") &&
          (s.contentAnalysisStatus === "PENDING" || s.contentAnalysisStatus === "RUNNING"),
      );
      setPhase(
        hasUnsettledStreams && !resultConfirmed ? "processing_vod" : "verified",
      );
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
      } else if (
        room.scoreAgreementStatus === "PENDING" &&
        room.scoreConfirmationDeadline &&
        new Date(room.scoreConfirmationDeadline).getTime() > Date.now()
      ) {
        setPhase((prev) => {
          if (prev !== "score_confirmation") {
            setConfirmP1Score(String(room.livePlayer1Score ?? 0));
            setConfirmP2Score(String(room.livePlayer2Score ?? 0));
          }
          return "score_confirmation";
        });
      } else if (room.scoreAgreementStatus === "AGREED") {
        setPhase("verified");
      } else {
        setPhase("proof_submission");
      }
    }
  }, [room, isInfoRequested, userId]);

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
    const hint = room?.teamDetectionConfirmSuggestion?.detectedClubKey;
    if (hint) setTeamClubKey(hint);
  }, [room?.teamDetectionConfirmSuggestion?.detectedClubKey]);

  useEffect(() => {
    if (!socket) return;

    const handleMatchStarted = () => setPhase("in_progress");
    const handleMatchEnded = (data: {
      player1Score?: number;
      player2Score?: number;
      scoreConfirmationDeadline?: string;
      proofDeadline?: string;
      endedAt?: string;
      player1ScoreConfirmedAt?: string | null;
      player2ScoreConfirmedAt?: string | null;
      player1ConfirmedP1Score?: number | null;
      player1ConfirmedP2Score?: number | null;
      player2ConfirmedP1Score?: number | null;
      player2ConfirmedP2Score?: number | null;
    }) => {
      // Merge into RTK cache immediately so the room→phase sync effect does not see a stale
      // `!matchEndedAt` payload and clobber this with `in_progress` before refetch completes.
      // (Invalidation from endMatch only runs on the ending player's client.)
      if (roomCode) {
        dispatch(
          apiSlice.util.updateQueryData(
            "getRoomByCode",
            roomCode,
            (draft: MatchRoomDto | undefined) => {
              if (!draft) return;
              if (data.endedAt) draft.matchEndedAt = data.endedAt;
              if (data.proofDeadline != null) draft.proofDeadline = data.proofDeadline;
              if (data.scoreConfirmationDeadline != null) {
                draft.scoreConfirmationDeadline = data.scoreConfirmationDeadline;
              }
              if (data.player1Score != null) draft.livePlayer1Score = data.player1Score;
              if (data.player2Score != null) draft.livePlayer2Score = data.player2Score;
              draft.scoreAgreementStatus = "PENDING";
              draft.match = {
                ...draft.match,
                status: "PENDING_PROOF",
              };
              if (data.player1ScoreConfirmedAt !== undefined) {
                draft.player1ScoreConfirmedAt = data.player1ScoreConfirmedAt ?? null;
              }
              if (data.player2ScoreConfirmedAt !== undefined) {
                draft.player2ScoreConfirmedAt = data.player2ScoreConfirmedAt ?? null;
              }
              if (data.player1ConfirmedP1Score !== undefined) {
                draft.player1ConfirmedP1Score = data.player1ConfirmedP1Score;
              }
              if (data.player1ConfirmedP2Score !== undefined) {
                draft.player1ConfirmedP2Score = data.player1ConfirmedP2Score;
              }
              if (data.player2ConfirmedP1Score !== undefined) {
                draft.player2ConfirmedP1Score = data.player2ConfirmedP1Score;
              }
              if (data.player2ConfirmedP2Score !== undefined) {
                draft.player2ConfirmedP2Score = data.player2ConfirmedP2Score;
              }
            },
          ),
        );
      }
      setPhase("score_confirmation");
      if (data.player1Score != null) setConfirmP1Score(String(data.player1Score));
      if (data.player2Score != null) setConfirmP2Score(String(data.player2Score));
      void refetch();
    };
    const handleScoreUpdate = (data: {
      player1Score: string | number;
      player2Score: string | number;
    }) => {
      setP1Score(String(data.player1Score ?? ""));
      setP2Score(String(data.player2Score ?? ""));
    };
    const handleScoreConfirmed = (payload: unknown) => {
      const data = payload as RoomScoreConfirmedSocket | undefined;
      if (
        data &&
        roomCode &&
        (!data.roomCode || data.roomCode.toUpperCase() === roomCode.toUpperCase())
      ) {
        dispatch(
          apiSlice.util.updateQueryData(
            "getRoomByCode",
            roomCode,
            (draft: MatchRoomDto | undefined) => {
              if (!draft) return;
              if (typeof data.player1Score === "number") {
                draft.livePlayer1Score = data.player1Score;
              }
              if (typeof data.player2Score === "number") {
                draft.livePlayer2Score = data.player2Score;
              }
              if (data.player1ScoreConfirmedAt !== undefined) {
                draft.player1ScoreConfirmedAt = data.player1ScoreConfirmedAt ?? null;
              }
              if (data.player2ScoreConfirmedAt !== undefined) {
                draft.player2ScoreConfirmedAt = data.player2ScoreConfirmedAt ?? null;
              }
              if (data.player1ConfirmedP1Score !== undefined) {
                draft.player1ConfirmedP1Score = data.player1ConfirmedP1Score;
              }
              if (data.player1ConfirmedP2Score !== undefined) {
                draft.player1ConfirmedP2Score = data.player1ConfirmedP2Score;
              }
              if (data.player2ConfirmedP1Score !== undefined) {
                draft.player2ConfirmedP1Score = data.player2ConfirmedP1Score;
              }
              if (data.player2ConfirmedP2Score !== undefined) {
                draft.player2ConfirmedP2Score = data.player2ConfirmedP2Score;
              }
            },
          ),
        );
      }
      void refetch();
    };
    const handleScoresAgreed = (payload: unknown) => {
      const data = payload as {
        player1Score?: number;
        player2Score?: number;
      };
      if (roomCode) {
        dispatch(
          apiSlice.util.updateQueryData(
            "getRoomByCode",
            roomCode,
            (draft: MatchRoomDto | undefined) => {
              if (!draft) return;
              draft.scoreAgreementStatus = "AGREED";
              draft.status = "COMPLETED";
              draft.match = { ...draft.match, status: "COMPLETED" };
              if (typeof data.player1Score === "number") {
                draft.livePlayer1Score = data.player1Score;
              }
              if (typeof data.player2Score === "number") {
                draft.livePlayer2Score = data.player2Score;
              }
            },
          ),
        );
      }
      setPhase("verified");
      void refetch();
      toast.success("Both players agree — match confirmed!");
    };
    const handleScoresDisputed = () => {
      if (roomCode) {
        dispatch(
          apiSlice.util.updateQueryData(
            "getRoomByCode",
            roomCode,
            (draft: MatchRoomDto | undefined) => {
              if (!draft) return;
              draft.scoreAgreementStatus = "DISPUTED";
            },
          ),
        );
      }
      setPhase("proof_submission");
      void refetch();
      toast.error("Scores don't match — VOD analysis will run.");
    };

    socket.on("room:match-started", handleMatchStarted);
    socket.on("room:match-ended", handleMatchEnded);
    socket.on("room:score-update", handleScoreUpdate);
    socket.on("room:score-confirmed", handleScoreConfirmed);
    socket.on("room:scores-agreed", handleScoresAgreed);
    socket.on("room:scores-disputed", handleScoresDisputed);

    return () => {
      socket.off("room:match-started", handleMatchStarted);
      socket.off("room:match-ended", handleMatchEnded);
      socket.off("room:score-update", handleScoreUpdate);
      socket.off("room:score-confirmed", handleScoreConfirmed);
      socket.off("room:scores-agreed", handleScoresAgreed);
      socket.off("room:scores-disputed", handleScoresDisputed);
    };
  }, [socket, refetch, roomCode, dispatch]);

  const handleConfirmDetectedTeam = useCallback(async () => {
    const k = teamClubKey.trim().toLowerCase();
    if (k.length < 2) {
      toast.error("Enter a club key (slug, e.g. real_madrid)");
      return;
    }
    try {
      await confirmTeam({ roomCode, clubKey: k }).unwrap();
      toast.success("Team selection saved for this season");
      void refetch();
    } catch (err) {
      toast.error(parseConfirmTeamError(err));
    }
  }, [confirmTeam, roomCode, teamClubKey, refetch]);

  const handleStart = useCallback(async () => {
    const r = room;
    if (
      !r?.player1Side ||
      !r?.player2Side ||
      !r.player1KitColor?.trim() ||
      !r.player2KitColor?.trim()
    ) {
      toast.error(
        "Both players must set home/away side and jersey colour before starting the match.",
      );
      return;
    }
    try {
      await startMatch(roomCode).unwrap();
      setPhase("in_progress");
      toast.success("Match started");
    } catch (err) {
      toast.error(parseStartMatchError(err));
    }
  }, [roomCode, room, startMatch]);

  const handleEnd = useCallback(async () => {
    const s1 = parseInt(p1Score, 10);
    const s2 = parseInt(p2Score, 10);
    if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
      toast.error("Please enter valid scores");
      return;
    }
    try {
      const result = await endMatch({ roomCode, player1Score: s1, player2Score: s2 }).unwrap();
      // Keep RTK room in sync immediately so the phase sync effect does not reset to
      // `in_progress` before refetch (same race as the opponent on `room:match-ended`).
      dispatch(
        apiSlice.util.updateQueryData(
          "getRoomByCode",
          roomCode,
          (draft: MatchRoomDto | undefined) => {
            if (!draft?.match) return;
            draft.matchEndedAt = result.endedAt;
            draft.proofDeadline = result.proofDeadline;
            draft.scoreConfirmationDeadline = result.scoreConfirmationDeadline;
            draft.livePlayer1Score = s1;
            draft.livePlayer2Score = s2;
            draft.scoreAgreementStatus = "PENDING";
            draft.match = { ...draft.match, status: "PENDING_PROOF" };
            const isPlayer1 = draft.match.player1Id === userId;
            if (isPlayer1) {
              draft.player1ConfirmedP1Score = s1;
              draft.player1ConfirmedP2Score = s2;
              draft.player1ScoreConfirmedAt = result.endedAt;
            } else {
              draft.player2ConfirmedP1Score = s1;
              draft.player2ConfirmedP2Score = s2;
              draft.player2ScoreConfirmedAt = result.endedAt;
            }
          },
        ),
      );
      setPhase("score_confirmation");
      setConfirmP1Score(String(s1));
      setConfirmP2Score(String(s2));
      toast.success("Match ended. Waiting for opponent to confirm the score.");
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Failed to end match"
      );
    }
  }, [roomCode, p1Score, p2Score, endMatch, dispatch, userId]);

  const handleConfirmScore = useCallback(async () => {
    const s1 = parseInt(confirmP1Score, 10);
    const s2 = parseInt(confirmP2Score, 10);
    if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
      toast.error("Please enter valid scores");
      return;
    }
    try {
      const result = await confirmScore({
        roomCode,
        player1Score: s1,
        player2Score: s2,
      }).unwrap();
      if (result.status === "agreed") {
        setPhase("verified");
        toast.success("Both players agree — match confirmed!");
      } else if (result.status === "disputed") {
        setPhase("proof_submission");
        toast.error("Scores don't match — VOD analysis will run.");
      } else {
        toast.success("Score confirmed. Waiting for opponent.");
      }
      refetch();
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to confirm score",
      );
    }
  }, [roomCode, confirmP1Score, confirmP2Score, confirmScore, refetch]);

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

  const bothPlayersStreaming = useMemo(() => {
    if (!room) return false;
    const p1 =
      room.player1StreamPlatform === "TWITCH" || room.player1StreamPlatform === "YOUTUBE";
    const p2 =
      room.player2StreamPlatform === "TWITCH" || room.player2StreamPlatform === "YOUTUBE";
    return p1 && p2;
  }, [room?.player1StreamPlatform, room?.player2StreamPlatform]);

  const player1Name =
    room?.match?.player1?.profile?.displayName || "Player 1";
  const player2Name =
    room?.match?.player2?.profile?.displayName || "Player 2";

  const inProgressP1KitSwatch = kitSwatchStyle(room?.player1KitColor ?? undefined);
  const inProgressP2KitSwatch = kitSwatchStyle(room?.player2KitColor ?? undefined);

  const showStreamReplayCard =
    !!room?.matchEndedAt &&
    (room.player1StreamPlatform === "TWITCH" ||
      room.player1StreamPlatform === "YOUTUBE" ||
      room.player2StreamPlatform === "TWITCH" ||
      room.player2StreamPlatform === "YOUTUBE");

  const handleRefreshReplays = useCallback(async () => {
    try {
      await refreshStreamReplays(roomCode).unwrap();
      await refetch();
      toast.success("Replay links refreshed");
    } catch {
      toast.error("Could not refresh replay links");
    }
  }, [roomCode, refreshStreamReplays, refetch]);

  const serverMatchComplete =
    room &&
    room.match?.status === "COMPLETED" &&
    room.match.result &&
    room.status !== "COMPLETED";

  if (serverMatchComplete && room) {
    const r = room.match.result!;
    const isForfeit = r.status === "FORFEIT";
    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6 min-w-0">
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
        <div className="xl:col-span-4 flex flex-col gap-6 xl:sticky xl:top-20 xl:self-start w-full min-w-0">
          <MatchRoomSidebar room={room} gate={gate} isGateLoading={isGateLoading} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
      {/* Left Column - Main Content */}
      <div className="xl:col-span-8 flex flex-col gap-6 min-w-0">
        <div className="flex items-center justify-between p-6 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm xl:sticky xl:top-20 xl:z-30 ring-1 ring-border/30">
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
                  : phase === "score_confirmation"
                    ? "outline"
                    : phase === "processing_vod"
                      ? "secondary"
                      : phase === "proof_submission"
                        ? proofSubmitted || hasServerRecordedMyProof
                          ? "default"
                          : "secondary"
                        : "outline"
            }
            className="px-4 py-1.5 text-xs font-black uppercase tracking-widest"
          >
            {phase === "ready" && "Ready"}
            {phase === "in_progress" && `Live ${matchElapsed}`}
            {phase === "submit_scores" && "Enter Scores"}
            {phase === "score_confirmation" && "Confirm Score"}
            {phase === "proof_submission" &&
              (proofSubmitted || hasServerRecordedMyProof ? "Proof submitted" : "Submit Proof")}
            {phase === "grace_expired" && "Submit Result"}
            {phase === "processing_vod" && "Verifying"}
            {phase === "verified" && "Verified"}
          </Badge>
        </div>

        {showMatchRoomFeedback && (
          <div
            className="flex flex-col gap-3 rounded-2xl border border-violet-500/35 bg-gradient-to-r from-violet-500/[0.12] via-card/90 to-primary/[0.08] p-4 shadow-md backdrop-blur-xl ring-1 ring-violet-500/20 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            role="region"
            aria-label="Pilot feedback reminder"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15">
                <Sparkles className="size-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="min-w-0">
                <p className="font-black font-heading text-sm tracking-tight text-foreground">
                  Pilot feedback is ready
                </p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground sm:text-sm">
                  The full form is further down this page — jump to it so you don&apos;t miss it.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-10 shrink-0 border-violet-500/40 bg-background/90 font-black uppercase tracking-wider hover:bg-violet-500/10"
              onClick={scrollToMatchRoomFeedback}
            >
              Jump to form
            </Button>
          </div>
        )}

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
                    After the match, ensure to end your stream and Twitch turns the broadcast into a VOD (if enabled on the channel).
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

        {room?.teamDetectionConfirmSuggestion && room.matchEndedAt && (
          <div className="p-6 rounded-[2rem] border border-cyan-500/30 bg-cyan-500/5 backdrop-blur-xl shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="size-5 text-cyan-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black font-heading tracking-tight text-sm">
                  Confirm your club
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  We detected{" "}
                  <span className="font-mono font-bold text-foreground">
                    {room.teamDetectionConfirmSuggestion.detectedClubKey}
                  </span>{" "}
                  from stream frames. Confirm or correct the slug so future matches map scores
                  correctly.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <Input
                value={teamClubKey}
                onChange={(e) => setTeamClubKey(e.target.value)}
                placeholder="club_key"
                className="font-mono sm:max-w-xs"
              />
              <Button
                type="button"
                onClick={() => void handleConfirmDetectedTeam()}
                disabled={isConfirmingTeam}
                className="font-bold shrink-0"
              >
                {isConfirmingTeam ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Save club"
                )}
              </Button>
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
                <div className="flex items-center justify-center gap-2 rounded-xl border border-border/40 bg-background/60 px-3 py-2 min-h-10">
                  {inProgressP1KitSwatch ? (
                    <span
                      className="size-6 rounded-md border border-border/60 shadow-sm shrink-0 ring-1 ring-black/5"
                      style={inProgressP1KitSwatch}
                      aria-hidden
                    />
                  ) : null}
                  <p className="text-[11px] font-semibold text-foreground/90 leading-snug text-center">
                    {sideAndKitLine(room?.player1Side, room?.player1KitColor)}
                  </p>
                </div>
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
                <div className="flex items-center justify-center gap-2 rounded-xl border border-border/40 bg-background/60 px-3 py-2 min-h-10">
                  {inProgressP2KitSwatch ? (
                    <span
                      className="size-6 rounded-md border border-border/60 shadow-sm shrink-0 ring-1 ring-black/5"
                      style={inProgressP2KitSwatch}
                      aria-hidden
                    />
                  ) : null}
                  <p className="text-[11px] font-semibold text-foreground/90 leading-snug text-center">
                    {sideAndKitLine(room?.player2Side, room?.player2KitColor)}
                  </p>
                </div>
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
                disabled={isEnding || !canSubmitEndMatchScores(p1Score, p2Score)}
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

        {phase === "score_confirmation" && room && (
          <ScoreConfirmationCard
            room={room}
            userId={userId}
            player1Name={player1Name}
            player2Name={player2Name}
            confirmP1Score={confirmP1Score}
            confirmP2Score={confirmP2Score}
            setConfirmP1Score={setConfirmP1Score}
            setConfirmP2Score={setConfirmP2Score}
            isConfirmingScore={isConfirmingScore}
            onConfirm={handleConfirmScore}
          />
        )}

        {phase === "proof_submission" && room && !proofSubmitted && !hasServerRecordedMyProof && (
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
            {bothPlayersStreaming && !isInfoRequested && (
              <div className="flex items-start gap-3 p-4 rounded-2xl border border-primary/20 bg-primary/5 text-sm text-muted-foreground">
                <Video className="size-5 shrink-0 text-primary mt-0.5" />
                <p>
                  <span className="font-semibold text-foreground">Both players are on Twitch or YouTube.</span> Each
                  of you can submit your stream replay as proof — no upload required unless you prefer a screenshot or
                  clip.
                </p>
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
              eligibleForReplayProof={eligibleForReplayProof}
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

        {showProofSubmittedSummary && (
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

        {phase === "processing_vod" && room && (
          <div className="flex flex-col items-center gap-4 p-10 rounded-[2rem] border border-primary/30 bg-primary/5 backdrop-blur-xl shadow-sm text-center">
            <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Loader2 className="size-10 text-primary animate-spin" />
            </div>
            <div>
              <h3 className="text-2xl font-black font-heading tracking-tight mb-2">Verifying Stream Replay</h3>
              <p className="text-muted-foreground font-medium max-w-sm">
                The match result has been submitted. Stream VOD analysis is running &mdash; the result will be confirmed shortly.
              </p>
              {(room.livePlayer1Score != null || room.match?.result) && (
                <p className="mt-3 text-lg font-black text-foreground">
                  {room.match?.result
                    ? `${room.match.result.player1Score} – ${room.match.result.player2Score}`
                    : `${room.livePlayer1Score ?? 0} – ${room.livePlayer2Score ?? 0}`}
                  <span className="block text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                    Provisional score
                  </span>
                </p>
              )}
            </div>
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

        {showMatchRoomFeedback && (
            <MatchRoomFeedbackCard
              matchRoomId={room.id}
              onDismissed={() => {
                if (feedbackDismissKey) {
                  sessionStorage.setItem(feedbackDismissKey, "1");
                  setMatchRoomFeedbackDismissed(true);
                }
              }}
              onSubmitted={() => void refetch()}
            />
          )}
      </div>

      {/* Right Column - Sidebar */}
      <div className="xl:col-span-4 flex flex-col gap-6 xl:sticky xl:top-20 xl:self-start w-full min-w-0">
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
