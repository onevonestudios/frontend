"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  useActivateStreamMutation,
  useIssueOverlayTokenMutation,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { MatchRoomStreamPresentation } from "./MatchRoomStreamPresentation";
import type { MatchRoomDto, StreamGateSnapshotDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Play,
  Radio,
  ShieldCheck,
  Clock,
  AlertTriangle,
  ExternalLink,
  Copy,
} from "lucide-react";

function parseApiError(err: unknown): string {
  const e = err as {
    data?: { message?: string | { message?: string; code?: string }; code?: string };
  };
  const m = e?.data?.message;
  if (typeof m === "string") return m;
  if (m && typeof m === "object" && "message" in m && typeof m.message === "string") {
    return m.message;
  }
  return "Something went wrong";
}

interface MatchRoomStreamPrepProps {
  roomCode: string;
  room: MatchRoomDto;
  userId: string;
  onStartMatch: () => void;
  isStarting: boolean;
  gate?: StreamGateSnapshotDto;
  isGateLoading: boolean;
}

export function MatchRoomStreamPrep({
  roomCode,
  room,
  userId,
  onStartMatch,
  isStarting,
  gate,
  isGateLoading,
}: MatchRoomStreamPrepProps) {
  const [activateStream, { isLoading: isActivating }] = useActivateStreamMutation();
  const [issueOverlayToken, { isLoading: overlayBusy }] = useIssueOverlayTokenMutation();

  const verificationCode = gate?.verificationCode ?? room.verificationCode ?? "—";

  const isPlayer1 = room.match.player1Id === userId;
  const my = isPlayer1 ? gate?.player1 : gate?.player2;
  const their = isPlayer1 ? gate?.player2 : gate?.player1;

  const p1Name = room.match.player1?.profile?.displayName ?? "Player 1";
  const p2Name = room.match.player2?.profile?.displayName ?? "Player 2";

  const presentationReady =
    room.player1Side != null &&
    room.player2Side != null &&
    Boolean(room.player1KitColor?.trim()) &&
    Boolean(room.player2KitColor?.trim());

  const presentationHint = (() => {
    if (presentationReady) return null;
    const missing: string[] = [];
    if (!room.player1Side) missing.push(`${p1Name}: side`);
    if (!room.player2Side) missing.push(`${p2Name}: side`);
    if (!room.player1KitColor?.trim()) missing.push(`${p1Name}: jersey colour`);
    if (!room.player2KitColor?.trim()) missing.push(`${p2Name}: jersey colour`);
    return missing.length
      ? `Still needed — ${missing.join(", ")}. Use “Your side on the broadcast” above.`
      : null;
  })();

  const deadlineMs = room.streamSetupDeadlineAt
    ? new Date(room.streamSetupDeadlineAt).getTime()
    : null;

  const [deadlineLabel, setDeadlineLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!deadlineMs) {
      setDeadlineLabel(null);
      return;
    }
    const tick = () => {
      const left = deadlineMs - Date.now();
      if (left <= 0) {
        setDeadlineLabel("Expired");
        return;
      }
      const m = Math.floor(left / 60000);
      const s = Math.floor((left % 60000) / 1000);
      setDeadlineLabel(`${m}:${s.toString().padStart(2, "0")}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadlineMs]);

  const copyObsOverlayUrl = useCallback(async () => {
    try {
      const { token } = await issueOverlayToken(roomCode).unwrap();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/overlay/match-room?token=${encodeURIComponent(token)}`;
      await navigator.clipboard.writeText(url);
      toast.success(
        "Overlay link copied — OBS Browser Source, second screen, or phone browser; or use stream title instead",
      );
    } catch (err) {
      toast.error(parseApiError(err));
    }
  }, [issueOverlayToken, roomCode]);

  const handleActivate = useCallback(
    async (platform: "TWITCH" | "YOUTUBE") => {
      try {
        await activateStream({ roomCode, platform }).unwrap();
        toast.success(
          platform === "TWITCH"
            ? "Twitch channel locked for this match"
            : "YouTube channel locked for this match",
        );
      } catch (err) {
        toast.error(parseApiError(err));
      }
    },
    [activateStream, roomCode],
  );

  const phaseLabel = gate?.roomStreamPhase?.replace(/_/g, " ") ?? "Loading…";

  const showEmbed =
    gate?.atLeastOneLive &&
    (gate.featuredEmbed.twitchChannel ||
      gate.featuredEmbed.youtubeVideoId ||
      gate.featuredEmbed.youtubeChannelId);

  return (
    <div className="flex flex-col gap-8 p-8 lg:p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Radio className="size-4" />
          Pre-match stream ritual
        </div>
        <h3 className="text-2xl font-black font-heading tracking-tight">
          Verify & go live
        </h3>
        <p className="text-muted-foreground font-medium text-sm max-w-lg mx-auto leading-relaxed">
          At least one player links Twitch or YouTube and goes live from that channel. Show this match
          code on-screen (squad name, overlay, or title). Kick off unlocks once a stream is stable (~25s).
          The other player can still activate if they broadcast too.
        </p>
      </div>

      {gate?.streamSetupExpired && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="size-5 shrink-0 text-destructive mt-0.5" />
          <div>
            <p className="font-bold text-destructive text-sm">Stream setup time expired</p>
            <p className="text-sm text-muted-foreground mt-1">
              This room can no longer be started. Contact support or your league admin if you need
              help.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Match verification code
          </p>
          <p className="text-3xl sm:text-4xl font-mono font-black tracking-[0.2em] text-primary">
            {verificationCode}
          </p>
          <p className="text-xs text-muted-foreground">
            Make this code visible on your broadcast before kick off.
          </p>
        </div>
        <div className="rounded-2xl border border-border/50 bg-background/80 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Room state
            </span>
            <Badge variant="outline" className="font-mono text-[10px] uppercase">
              {isGateLoading ? "…" : phaseLabel}
            </Badge>
          </div>
          {deadlineLabel && !gate?.streamSetupExpired && (
            <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
              <Clock className="size-4" />
              Stream setup: <span className="text-foreground tabular-nums">{deadlineLabel}</span>{" "}
              left
            </div>
          )}
          {gate && (
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheck className="size-4 text-emerald-600" />
              <span className="text-muted-foreground">Trust:</span>
              <span className="font-bold">{gate.trustLevel}</span>
              <span className="text-muted-foreground text-xs">({gate.confidence}%)</span>
            </div>
          )}
        </div>
      </div>

      <MatchRoomStreamPresentation roomCode={roomCode} room={room} userId={userId} />

      <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Copy className="size-4 text-cyan-600" />
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Showing the verification code on stream (optional)
          </p>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          After the match we may check your <strong className="text-foreground">VOD</strong> for this room’s code: early
          video frames <strong className="text-foreground">and</strong>, when the platform allows, your{" "}
          <strong className="text-foreground">stream or video title</strong>. You do{" "}
          <strong className="text-foreground">not</strong> need OBS. Many players stream straight from a{" "}
          <strong className="text-foreground">PS5, Xbox, or phone</strong>—those apps usually cannot add a “browser
          overlay,” so use one of the options below.
        </p>
        <div className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-foreground">
            If you stream from a console (no OBS)
          </p>
          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 leading-relaxed">
            <li>
              <strong className="text-foreground">Stream title:</strong> Put the room code + verification code in your{" "}
              <strong className="text-foreground">Twitch or YouTube stream title</strong> before you go live, and leave it
              up for ~10–15 seconds after kick off (that title is also what we can read from the platform after the match).
              You can change the title back right after. Use the Twitch/YouTube app on your phone if the console UI is
              awkward.
            </li>
            <li>
              <strong className="text-foreground">In-game text:</strong> Squad name, club name, or any on-screen label the
              broadcast shows clearly (already mentioned above).
            </li>
            <li>
              <strong className="text-foreground">Second screen:</strong> Copy the link below, open it on a{" "}
              <strong className="text-foreground">phone, tablet, or laptop</strong> in fullscreen. If your stream includes a{" "}
              <strong className="text-foreground">webcam</strong>, hold that device so the code is readable for ~10–15s after
              kick off (works for some setups).
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-foreground">
            If you use OBS, Streamlabs, or similar on PC
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground">OBS</strong> is free software that sends your game + overlays to Twitch/YouTube.
            The link below opens a <strong className="text-foreground">simple page</strong> with the code in large text.
          </p>
          <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1.5 leading-relaxed">
            <li>
              Click <strong className="text-foreground">Copy overlay link</strong>, then in OBS:{" "}
              <strong className="text-foreground">Sources → + → Browser</strong>, paste the URL, size about{" "}
              <strong className="text-foreground">800×200</strong> (or full width so it’s readable).
            </li>
            <li>
              After kick off, show that source for ~<strong className="text-foreground">10–15 seconds</strong>, then hide it
              and play as normal.
            </li>
          </ol>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="font-bold"
          disabled={overlayBusy}
          onClick={() => void copyObsOverlayUrl()}
        >
          {overlayBusy ? <Loader2 className="size-4 animate-spin" /> : <Copy className="size-4" />}
          <span className="ml-2">Copy overlay link</span>
        </Button>
        <p className="text-xs text-muted-foreground">
          One-time link for this room. Safe to paste into a browser or OBS; don’t share it publicly if you want the code
          private to this match.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border/50 p-5 space-y-3">
          <p className="font-bold text-sm">{isPlayer1 ? p1Name : p2Name} (you)</p>
          {my?.activated ? (
            <p className="text-sm text-muted-foreground">
              Activated{" "}
              <span className="font-mono font-bold text-foreground">{my.platform}</span>
              {my.subject ? (
                <>
                  {" "}
                  · <span className="font-mono text-xs">{my.subject}</span>
                </>
              ) : null}
              {my.isLive ? (
                <Badge className="ml-2 bg-emerald-600">Live</Badge>
              ) : (
                <Badge variant="secondary" className="ml-2">
                  Offline
                </Badge>
              )}
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Link{" "}
                <Link href="/profile" className="text-primary font-bold underline-offset-4 hover:underline inline-flex items-center gap-1">
                  Twitch or YouTube in Profile <ExternalLink className="size-3" />
                </Link>{" "}
                before choosing a platform here.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isActivating}
                  onClick={() => handleActivate("TWITCH")}
                  className="font-bold"
                >
                  {isActivating ? <Loader2 className="size-4 animate-spin" /> : null}
                  Use Twitch
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isActivating}
                  onClick={() => handleActivate("YOUTUBE")}
                  className="font-bold"
                >
                  Use YouTube
                </Button>
              </div>
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-border/50 p-5 space-y-2">
          <p className="font-bold text-sm">{isPlayer1 ? p2Name : p1Name} (opponent)</p>
          {their?.activated ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-mono font-bold text-foreground">{their.platform}</span>
              {their.isLive ? (
                <Badge className="ml-2 bg-emerald-600">Live</Badge>
              ) : (
                <Badge variant="secondary" className="ml-2">
                  Not live
                </Badge>
              )}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Not activated yet — optional if the other player is live.
            </p>
          )}
        </div>
      </div>

      {!gate?.atLeastOneLive && gate?.atLeastOneActivated && (
        <p className="text-center text-sm font-medium text-muted-foreground">
          Waiting for a live stream on an activated channel…
        </p>
      )}

      {gate?.atLeastOneLive && !gate.streamStable && (
        <p className="text-center text-sm text-amber-600 dark:text-amber-400 font-medium bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
          Hold steady — stream must stay live ~25s with consecutive checks before kick off.
        </p>
      )}

      <div className="flex flex-col items-center gap-3 pt-2">
        <Button
          onClick={onStartMatch}
          disabled={
            isStarting ||
            !gate?.streamStable ||
            gate?.streamSetupExpired ||
            isGateLoading ||
            !presentationReady
          }
          size="lg"
          className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider shadow-xl shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-500"
        >
          {isStarting ? (
            <Loader2 className="size-5 animate-spin mr-2" />
          ) : (
            <Play className="size-5 mr-2" />
          )}
          Start match
        </Button>
        {!presentationReady && (
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400 text-center max-w-md">
            {presentationHint}
          </p>
        )}
        {gate && !gate.streamStable && !gate.streamSetupExpired && (
          <p className="text-xs text-muted-foreground text-center max-w-md">
            {!gate.atLeastOneActivated &&
              "At least one player must choose Twitch or YouTube (linked account). "}
            {gate.atLeastOneActivated &&
              !gate.atLeastOneLive &&
              "Go live from your activated Twitch or YouTube channel. "}
            {gate.atLeastOneActivated &&
              gate.atLeastOneLive &&
              !gate.streamStable &&
              "Keep the stream running until the stability check passes. "}
          </p>
        )}
      </div>
    </div>
  );
}
