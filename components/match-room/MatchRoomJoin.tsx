"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSocket } from "@/lib/socket/SocketProvider";
import {
  useJoinRoomMutation,
  useLeaveRoomMutation,
  useGetRoomByCodeQuery,
  useNudgeOpponentMutation,
  type MatchRoomDto,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Clock,
  Users,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  ShieldAlert,
  Trophy,
  BellRing,
} from "lucide-react";
import { MatchAvailabilityControl } from "@/components/match/MatchAvailabilityControl";

interface MatchRoomJoinProps {
  roomCode?: string;
  onBothReady: (roomCode: string) => void;
}

type ForfeitSnapshot = {
  forfeitType: string;
  forfeitWinnerId?: string;
  player1Score: number;
  player2Score: number;
};

function forfeitSnapshotFromRoom(room: MatchRoomDto | undefined): ForfeitSnapshot | null {
  if (!room) return null;
  const res = room.match?.result;
  const ft = room.forfeitType;
  if (res?.status === "FORFEIT") {
    const inferredType =
      ft === "MUTUAL_NO_SHOW" ||
        ft === "MUTUAL_KICKOFF_DEADLINE" ||
        ft === "OPPONENT_NO_SHOW"
        ? ft
        : res.player1Score === res.player2Score
          ? "MUTUAL_NO_SHOW"
          : "OPPONENT_NO_SHOW";
    return {
      forfeitType: inferredType,
      forfeitWinnerId: room.forfeitWinnerId ?? undefined,
      player1Score: res.player1Score,
      player2Score: res.player2Score,
    };
  }
  if (ft === "MUTUAL_NO_SHOW" || ft === "MUTUAL_KICKOFF_DEADLINE") {
    return {
      forfeitType: ft,
      player1Score: res?.player1Score ?? 0,
      player2Score: res?.player2Score ?? 0,
    };
  }
  if (ft === "OPPONENT_NO_SHOW") {
    return {
      forfeitType: "OPPONENT_NO_SHOW",
      forfeitWinnerId: room.forfeitWinnerId ?? undefined,
      player1Score: res?.player1Score ?? 0,
      player2Score: res?.player2Score ?? 0,
    };
  }
  return null;
}

export function MatchRoomJoin({ roomCode: initialCode, onBothReady }: MatchRoomJoinProps) {
  const [roomCode, setRoomCode] = useState(initialCode || "");
  const [joined, setJoined] = useState(false);
  const [bothReady, setBothReady] = useState(false);
  const [countdown, setCountdown] = useState<string>("");
  const [forfeitCountdown, setForfeitCountdown] = useState<string>("");
  const [forfeitResult, setForfeitResult] = useState<{
    forfeitType: string;
    forfeitWinnerId?: string;
    player1Score: number;
    player2Score: number;
  } | null>(null);
  const socketRoomJoined = useRef(false);
  /** Latest room code for unmount cleanup (leave socket channel without REST leave). */
  const roomCodeRef = useRef(roomCode);

  const { socket, connected } = useSocket();
  const { data: me } = useGetMeQuery();
  const meId = me?.id;
  const [joinRoom, { isLoading: isJoining }] = useJoinRoomMutation();
  const [leaveRoom, { isLoading: isLeaving }] = useLeaveRoomMutation();
  const [nudgeOpponent, { isLoading: isNudging }] = useNudgeOpponentMutation();
  const [nudgeCooldownUntil, setNudgeCooldownUntil] = useState<number>(0);
  const [nudgeCountdown, setNudgeCountdown] = useState<number>(0);
  const { data: room } = useGetRoomByCodeQuery(roomCode, {
    skip: !roomCode || !joined,
    pollingInterval: 5000,
  });

  roomCodeRef.current = roomCode;

  // Leaving the match-room page without clicking Leave keeps the REST join flags but we must
  // leave the Socket.IO channel so the server can nudge the opponent when both are API-joined.
  useEffect(() => {
    return () => {
      const code = roomCodeRef.current?.trim().toUpperCase();
      const sock = socket;
      if (!sock || !code || !socketRoomJoined.current) return;
      sock.emit("room:leave", { roomCode: code });
      socketRoomJoined.current = false;
    };
  }, [socket]);

  // Join Socket.IO room whenever socket becomes available/reconnects and user has API-joined
  useEffect(() => {
    if (socket && joined && roomCode) {
      socket.emit("room:join", { roomCode: roomCode.trim().toUpperCase() });
      socketRoomJoined.current = true;
    }
  }, [socket, joined, roomCode, connected]);

  // Fallback: detect both-ready and match-started from polling data
  useEffect(() => {
    if (!room || !joined) return;

    const bothJoined = !!room.playerAJoinedAt && !!room.playerBJoinedAt;
    if (bothJoined && !bothReady) {
      setBothReady(true);
    }

    if (room.matchStartedAt) {
      onBothReady(roomCode);
    }
  }, [room, joined, bothReady, roomCode, onBothReady]);

  useEffect(() => {
    if (!room) return;
    const baseExpiry = new Date(room.expiresAt).getTime();
    const effectiveExpiry =
      room.matchStartedAt && !room.matchEndedAt
        ? baseExpiry + 10 * 60 * 1000
        : baseExpiry;

    const interval = setInterval(() => {
      const remaining = effectiveExpiry - Date.now();
      if (remaining <= 0) {
        setCountdown("Expired");
        clearInterval(interval);
        return;
      }
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setCountdown(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [room]);

  useEffect(() => {
    if (!room || !joined || bothReady || room.matchStartedAt) {
      setForfeitCountdown("");
      return;
    }

    const opponentJoined = room.playerAJoinedAt && room.playerBJoinedAt;
    if (opponentJoined) {
      setForfeitCountdown("");
      return;
    }

    const forfeitDeadline = new Date(room.expiresAt).getTime();
    if (forfeitDeadline <= 0) return;

    const interval = setInterval(() => {
      const remaining = forfeitDeadline - Date.now();
      if (remaining <= 0) {
        setForfeitCountdown("0:00");
        clearInterval(interval);
        return;
      }
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setForfeitCountdown(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [room, joined, bothReady]);

  useEffect(() => {
    if (!socket) return;

    const handlePlayerJoined = (data: { bothReady: boolean }) => {
      if (data.bothReady) {
        setBothReady(true);
        onBothReady(roomCode);
      }
    };

    const handleBothReady = (data: { roomCode: string }) => {
      setBothReady(true);
      onBothReady(data.roomCode);
    };

    const handleMatchStarted = () => {
      onBothReady(roomCode);
    };

    const handleExpired = () => {
      toast.error("Match room has expired");
    };

    const handleRoomAssigned = (data: { roomCode: string; matchId: string }) => {
      if (!joined && !roomCode) {
        setRoomCode(data.roomCode);
        toast.info(`Match room ${data.roomCode} is ready!`);
      }
    };

    const handlePlayerLeft = () => {
      toast.info("A player left the room");
    };

    const handleForfeit = (data: {
      roomCode: string;
      matchId: string;
      forfeitType: string;
      forfeitWinnerId?: string;
      player1Score: number;
      player2Score: number;
    }) => {
      setForfeitResult(data);
    };

    const handleOpponentNudge = (data: {
      targetUserId?: string;
      senderName?: string;
    }) => {
      // Both players are in the room channel — only show the toast to the
      // intended recipient. Outside the room (room:opponent-nudge fired via
      // `emitToUser`) the payload omits `targetUserId` and is already scoped
      // to the right user by socket id.
      if (data.targetUserId && data.targetUserId !== meId) return;
      toast.info(
        data.senderName
          ? `${data.senderName} is waiting for you — return to the match room`
          : "Your opponent is waiting for you in the match room",
        { duration: 6000, icon: "👋" },
      );
    };

    socket.on("room:player-joined", handlePlayerJoined);
    socket.on("room:both-ready", handleBothReady);
    socket.on("room:match-started", handleMatchStarted);
    socket.on("room:expired", handleExpired);
    socket.on("room:assigned", handleRoomAssigned);
    socket.on("room:player-left", handlePlayerLeft);
    socket.on("room:forfeit", handleForfeit);
    socket.on("room:opponent-nudge", handleOpponentNudge);

    return () => {
      socket.off("room:player-joined", handlePlayerJoined);
      socket.off("room:both-ready", handleBothReady);
      socket.off("room:match-started", handleMatchStarted);
      socket.off("room:expired", handleExpired);
      socket.off("room:assigned", handleRoomAssigned);
      socket.off("room:player-left", handlePlayerLeft);
      socket.off("room:forfeit", handleForfeit);
      socket.off("room:opponent-nudge", handleOpponentNudge);
    };
  }, [socket, onBothReady, joined, roomCode, meId]);

  // Tick down the local cooldown so the button label stays accurate without
  // hitting the API for the canonical value.
  useEffect(() => {
    if (nudgeCooldownUntil <= 0) {
      setNudgeCountdown(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((nudgeCooldownUntil - Date.now()) / 1000));
      setNudgeCountdown(remaining);
      if (remaining === 0) setNudgeCooldownUntil(0);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [nudgeCooldownUntil]);

  const handleNudge = useCallback(async () => {
    if (!roomCode) return;
    try {
      const result = await nudgeOpponent({ roomCode }).unwrap();
      if (result.sent) {
        // Cooldown locally for the same 60s the backend enforces so the user
        // sees an accurate "try again in Ns" hint instead of an error toast.
        setNudgeCooldownUntil(Date.now() + 60_000);
        toast.success(
          result.reachedVia === "socket"
            ? "Opponent pinged in the room"
            : result.reachedVia === "dashboard"
              ? "Opponent pinged — they're online and got a popup"
              : "Notification sent. We'll keep trying when they're online.",
        );
      } else {
        setNudgeCooldownUntil(Date.now() + result.retryAfterSeconds * 1000);
        toast.info(`Hold on — you can nudge again in ${result.retryAfterSeconds}s`);
      }
    } catch (err) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not nudge opponent right now";
      toast.error(msg);
    }
  }, [roomCode, nudgeOpponent]);

  const handleJoin = useCallback(async () => {
    if (!roomCode.trim()) return;
    try {
      const code = roomCode.trim().toUpperCase();
      const result = await joinRoom({ roomCode: code }).unwrap();
      setJoined(true);
      socketRoomJoined.current = false;

      if (socket) {
        socket.emit("room:join", { roomCode: code });
        socketRoomJoined.current = true;
      }

      if (result.bothReady || result.room?.matchStartedAt) {
        setBothReady(true);
        onBothReady(code);
      }

      toast.success(result.alreadyJoined ? "Already in room" : "Joined room");
    } catch (err) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to join room";
      toast.error(msg);
    }
  }, [roomCode, joinRoom, socket, onBothReady]);

  const handleLeave = useCallback(async () => {
    if (!roomCode.trim()) return;
    try {
      const code = roomCode.trim().toUpperCase();
      await leaveRoom(code).unwrap();
      setJoined(false);
      setBothReady(false);
      setCountdown("");
      setForfeitResult(null);
      if (socket) {
        socket.emit("room:leave", { roomCode: code });
      }
      socketRoomJoined.current = false;
      toast.success("Left room");
    } catch (err) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to leave room";
      toast.error(msg);
    }
  }, [roomCode, leaveRoom, socket]);

  const forfeitFromPoll = useMemo(() => forfeitSnapshotFromRoom(room), [room]);
  const displayForfeit = forfeitResult ?? forfeitFromPoll;

  // Auto-join when navigating with a room code from URL or notification
  useEffect(() => {
    if (initialCode && !joined && !bothReady) {
      handleJoin();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  const isRoomExpiredRaw = countdown === "Expired" || room?.status === "EXPIRED";
  const inGracePeriod = room?.matchStartedAt && !room?.matchEndedAt &&
    new Date(room.expiresAt).getTime() + 10 * 60 * 1000 > Date.now();
  const isExpired = isRoomExpiredRaw && !inGracePeriod;
  const isPendingProof = room?.match?.status === "PENDING_PROOF";
  const isInfoRequested = room?.review?.decision === "INFO_REQUESTED" &&
    room?.review?.additionalProofDeadline &&
    new Date(room.review.additionalProofDeadline) > new Date();

  if (displayForfeit && joined) {
    const isMutual =
      displayForfeit.forfeitType === "MUTUAL_NO_SHOW" ||
      displayForfeit.forfeitType === "MUTUAL_KICKOFF_DEADLINE";
    const isKickoffDeadlineForfeit =
      displayForfeit.forfeitType === "MUTUAL_KICKOFF_DEADLINE";
    const iWon =
      !isMutual &&
      meId &&
      displayForfeit.forfeitWinnerId &&
      displayForfeit.forfeitWinnerId === meId;
    const iLost =
      !isMutual &&
      meId &&
      displayForfeit.forfeitWinnerId &&
      displayForfeit.forfeitWinnerId !== meId;
    return (
      <div className="flex flex-col items-center gap-4 p-8 rounded-[2rem] border border-amber-500/30 bg-amber-500/5 shadow-sm">
        <div className="size-16 rounded-2xl bg-amber-500/10 flex items-center justify-center">
          {isMutual ? (
            <ShieldAlert className="size-8 text-amber-500" />
          ) : (
            <Trophy className="size-8 text-amber-500" />
          )}
        </div>
        <h3 className="text-xl font-black font-heading tracking-tight">
          {isMutual
            ? isKickoffDeadlineForfeit
              ? "Forfeit — no kickoff"
              : "Mutual Forfeit"
            : iLost
              ? "You Forfeited"
              : "Opponent Forfeited"}
        </h3>
        <Badge variant="outline" className="text-lg px-6 py-2 font-mono tracking-widest border-amber-500/30 text-amber-500 bg-amber-500/5">
          {displayForfeit.player1Score} – {displayForfeit.player2Score}
        </Badge>
        <p className="text-muted-foreground text-sm font-medium text-center max-w-xs">
          {isMutual
            ? isKickoffDeadlineForfeit
              ? "The stream setup period and extra grace time ended before the match started. This is recorded as a 0-0 forfeit for both players."
              : "Neither player joined in time. Both players have forfeited this match."
            : iLost
              ? "You did not join within the allowed time. This match is recorded as a forfeit loss."
              : iWon || !meId
                ? "Your opponent did not join within the allowed time. You win by forfeit!"
                : "This match was resolved by forfeit."}
        </p>
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-widest">
          Forfeit — Non-disputable
        </Badge>
      </div>
    );
  }

  if (isExpired && joined && !isPendingProof && !isInfoRequested) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 rounded-[2rem] border border-destructive/30 bg-destructive/5 shadow-sm">
        <div className="size-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <AlertTriangle className="size-8 text-destructive" />
        </div>
        <h3 className="text-xl font-black font-heading tracking-tight">Room Expired</h3>
        <Badge variant="outline" className="text-lg px-6 py-2 font-mono tracking-widest border-destructive/30 text-destructive bg-destructive/5">
          {roomCode}
        </Badge>
        <p className="text-muted-foreground text-sm font-medium text-center max-w-xs">
          This match room has expired. A new room will be created if needed.
        </p>
      </div>
    );
  }

  if (bothReady) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 rounded-[2rem] border border-border/50 bg-card shadow-sm">
        <div className="size-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
          <CheckCircle2 className="size-8 text-emerald-500" />
        </div>
        <h3 className="text-xl font-black font-heading tracking-tight">Both Players Ready</h3>
        <Badge variant="outline" className="text-lg px-6 py-2 font-mono tracking-widest border-emerald-500/30 text-emerald-500 bg-emerald-500/5">
          {roomCode}
        </Badge>
        <p className="text-muted-foreground text-sm font-medium">Match can begin</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-8 rounded-[2rem] border border-border/50 bg-card shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black font-heading tracking-tight">Match Room</h3>
        {countdown && (
          <div className={`flex items-center gap-2 text-sm font-bold px-3 py-1.5 rounded-lg border ${
            isExpired
              ? "text-destructive bg-destructive/10 border-destructive/30"
              : "text-muted-foreground bg-muted/50 border-border/50"
          }`}>
            <Clock className="size-4" />
            <span>{isExpired ? "Room Expired" : `Expires in ${countdown}`}</span>
          </div>
        )}
      </div>

      {!joined ? (
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">Enter the 6-character code to join the match room.</p>
          <div className="flex gap-3">
            <Input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              maxLength={6}
              className="h-14 rounded-2xl font-mono text-center text-xl tracking-[0.2em] uppercase bg-background border-border/50 focus-visible:ring-primary/20"
            />
            <Button 
              onClick={handleJoin} 
              disabled={isJoining || roomCode.length < 6}
              className="h-14 px-8 rounded-xl font-bold"
            >
              {isJoining ? <Loader2 className="size-5 animate-spin" /> : "Join"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 py-6">
          <Badge variant="secondary" className="text-2xl px-8 py-3 font-mono tracking-[0.2em] border border-border/50 shadow-inner">
            {roomCode}
          </Badge>
          <div className="flex items-center gap-3 text-muted-foreground bg-muted/30 px-4 py-2 rounded-xl border border-border/50">
            <Users className="size-5" />
            <span className="text-sm font-medium">Waiting for opponent to join...</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">You're in</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNudge}
            disabled={isNudging || nudgeCountdown > 0}
            className="gap-2 rounded-xl border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
            aria-label="Nudge opponent to join the match room"
          >
            {isNudging ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <BellRing className="size-4" />
            )}
            {nudgeCountdown > 0
              ? `Nudge again in ${nudgeCountdown}s`
              : "Nudge opponent"}
          </Button>

          {/* Availability self-report — lets each player flag whether they're
              still on track. Surfaces opponent status under the chips so the
              waiting player isn't left guessing. */}
          {room?.match?.id && meId && (
            <div className="w-full max-w-md mt-1 p-4 rounded-2xl bg-muted/20 border border-border/40">
              <MatchAvailabilityControl
                matchId={room.match.id}
                selfUserId={meId}
                opponentUserId={
                  room.match.player1Id === meId
                    ? room.match.player2Id
                    : room.match.player1Id
                }
                opponentName={
                  (room.match.player1Id === meId
                    ? room.match.player2?.profile?.displayName
                    : room.match.player1?.profile?.displayName) ?? "Opponent"
                }
                size="sm"
              />
            </div>
          )}

          {forfeitCountdown && (
            <div className="w-full mt-1 flex flex-col items-center gap-1.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-center">
              <ShieldAlert className="size-5" />
              <span className="text-xs font-bold uppercase tracking-wide">Forfeit warning</span>
              <span className="text-xs leading-relaxed">
                {forfeitCountdown === "0:00"
                  ? "Time is up — your opponent has forfeited the match."
                  : `If your opponent doesn't join within ${forfeitCountdown}, they will forfeit and you win 3–0.`}
              </span>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLeave}
            disabled={isLeaving}
            className="mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5"
          >
            {isLeaving ? <Loader2 className="size-3 animate-spin" /> : <LogOut className="size-3" />}
            Leave Room
          </Button>
        </div>
      )}
    </div>
  );
}
