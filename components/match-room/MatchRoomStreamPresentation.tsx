"use client";

import { useCallback, useEffect, useState } from "react";
import { useSetStreamPresentationMutation } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import type { MatchRoomDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LayoutPanelLeft } from "lucide-react";
import { kitSwatchStyle, presetLabelForHex } from "./kit-color-presets";
import { KitColorPicker } from "./KitColorPicker";

function parsePresentationError(err: unknown): string {
  const e = err as {
    data?: { message?: string | { message?: string; code?: string }; code?: string };
  };
  const m = e?.data?.message;
  if (typeof m === "string") return m;
  if (m && typeof m === "object" && "message" in m && typeof m.message === "string") {
    return m.message;
  }
  return "Could not save";
}

function sideLabel(side: "HOME" | "AWAY" | null | undefined): string {
  if (side === "HOME") return "Home (left on scoreboard)";
  if (side === "AWAY") return "Away (right on scoreboard)";
  return "Not set yet";
}

interface MatchRoomStreamPresentationProps {
  roomCode: string;
  room: MatchRoomDto;
  userId: string;
}

export function MatchRoomStreamPresentation({
  roomCode,
  room,
  userId,
}: MatchRoomStreamPresentationProps) {
  const [setPresentation, { isLoading }] = useSetStreamPresentationMutation();
  const isPlayer1 = room.match.player1Id === userId;
  const p1Name = room.match.player1?.profile?.displayName ?? "Player 1";
  const p2Name = room.match.player2?.profile?.displayName ?? "Player 2";
  const opponentName = isPlayer1 ? p2Name : p1Name;

  const mySide = isPlayer1 ? room.player1Side : room.player2Side;
  const theirSide = isPlayer1 ? room.player2Side : room.player1Side;
  const myKit = isPlayer1 ? room.player1KitColor : room.player2KitColor;
  const theirKit = isPlayer1 ? room.player2KitColor : room.player1KitColor;
  const theirKitSwatchStyle = kitSwatchStyle(theirKit ?? undefined);
  const theirKitPresetLabel = presetLabelForHex(theirKit ?? undefined);

  const opponentTookHome = theirSide === "HOME";
  const opponentTookAway = theirSide === "AWAY";
  const canPickHome = !opponentTookHome;
  const canPickAway = !opponentTookAway;

  const [kitDraft, setKitDraft] = useState(myKit ?? "");
  useEffect(() => {
    // Reset draft when server kit changes (refetch / other tab); local edits still use setKitDraft in save handler.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync of controlled draft to prop
    setKitDraft(myKit ?? "");
  }, [myKit]);

  const matchStarted = !!room.matchStartedAt;
  const matchEnded = !!room.matchEndedAt;
  const canStillSetSide = !matchEnded;

  const saveSide = useCallback(
    async (side: "HOME" | "AWAY") => {
      try {
        await setPresentation({ roomCode, side }).unwrap();
        toast.success(
          side === "HOME"
            ? "Saved: you’re on the home side (left on the EA scoreboard)."
            : "Saved: you’re on the away side (right on the EA scoreboard).",
        );
      } catch (err) {
        toast.error(parsePresentationError(err));
      }
    },
    [roomCode, setPresentation],
  );

  const saveKit = useCallback(async () => {
    const trimmed = kitDraft.trim();
    if (!trimmed) {
      toast.message("Pick a colour below or enter a hex code.");
      return;
    }
    try {
      await setPresentation({ roomCode, kitColor: trimmed }).unwrap();
      toast.success("Kit colour saved.");
    } catch (err) {
      toast.error(parsePresentationError(err));
    }
  }, [kitDraft, roomCode, setPresentation]);

  const saveKitHex = useCallback(
    async (hex: string) => {
      try {
        await setPresentation({ roomCode, kitColor: hex }).unwrap();
        setKitDraft(hex);
        toast.success("Kit colour saved.");
      } catch (err) {
        toast.error(parsePresentationError(err));
      }
    },
    [roomCode, setPresentation],
  );

  return (
    <div className="rounded-2xl border border-violet-500/25 bg-violet-500/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <LayoutPanelLeft className="size-4 text-violet-600" />
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Your side on the broadcast
        </p>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        In <strong className="text-foreground">EA FC</strong>, the pause / match UI shows one club on the{" "}
        <strong className="text-foreground">left (home)</strong> and one on the{" "}
        <strong className="text-foreground">right (away)</strong>. Tell us which side{" "}
        <strong className="text-foreground">your</strong> team is on so automated checks can match badges and kits to
        the right player.
      </p>
      <div className="rounded-xl border border-border/50 bg-background/60 p-4 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">You</p>
        {matchStarted && !mySide && canStillSetSide ? (
          <p className="text-xs text-amber-600 dark:text-amber-400 rounded-lg bg-amber-500/10 px-3 py-2 border border-amber-500/20">
            Set home or away before submitting proof — it helps match the broadcast scoreboard to this room for
            auto-confirmation.
          </p>
        ) : null}
        {!canStillSetSide ? (
          <p className="text-sm font-medium">{sideLabel(mySide)}</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={mySide === "HOME" ? "default" : "secondary"}
                className="font-bold"
                disabled={isLoading || !canPickHome}
                title={
                  !canPickHome
                    ? `${opponentName} is already on the home (left) side — pick away.`
                    : undefined
                }
                onClick={() => void saveSide("HOME")}
              >
                Home — left
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mySide === "AWAY" ? "default" : "secondary"}
                className="font-bold"
                disabled={isLoading || !canPickAway}
                title={
                  !canPickAway
                    ? `${opponentName} is already on the away (right) side — pick home.`
                    : undefined
                }
                onClick={() => void saveSide("AWAY")}
              >
                Away — right
              </Button>
            </div>
            {(opponentTookHome || opponentTookAway) && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                {opponentTookHome &&
                  `${opponentName} chose home — you must be away (right). `}
                {opponentTookAway &&
                  `${opponentName} chose away — you must be home (left). `}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Current: <span className="font-medium text-foreground">{sideLabel(mySide)}</span>
            </p>
          </>
        )}
      </div>
      <div className="rounded-xl border border-border/50 bg-background/40 p-4 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Opponent ({opponentName})</p>
        <p className="text-sm text-muted-foreground">{sideLabel(theirSide)}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Kit colour</span>
          {theirKit?.trim() ? (
            <span className="inline-flex flex-wrap items-center gap-2 text-sm text-foreground">
              {theirKitSwatchStyle ? (
                <span
                  className="size-7 shrink-0 rounded-md border border-border shadow-sm"
                  style={theirKitSwatchStyle}
                  title={theirKit.trim()}
                  aria-hidden
                />
              ) : null}
              <span className="font-medium">
                {theirKitPresetLabel ?? "Custom"}
                <span className="text-muted-foreground font-normal"> · </span>
                <span className="font-mono text-xs text-muted-foreground break-all">{theirKit.trim()}</span>
              </span>
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">Not shared yet</span>
          )}
        </div>
      </div>
      {!matchStarted && (
        <KitColorPicker
          kitDraft={kitDraft}
          onKitDraftChange={setKitDraft}
          isLoading={isLoading}
          onSaveCustom={() => void saveKit()}
          onPickPreset={(hex) => void saveKitHex(hex)}
        />
      )}
    </div>
  );
}
