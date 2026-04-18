"use client";

import { useCallback, useEffect, useState } from "react";
import { useSetStreamPresentationMutation } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import type { MatchRoomDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LayoutPanelLeft, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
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
    <Collapsible className="rounded-[1.25rem] border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 backdrop-blur-xl shadow-lg p-4 space-y-3 group/collapsible overflow-hidden relative">
      {/* Subtle glassmorphic gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 pointer-events-none -z-10" />

      <CollapsibleTrigger asChild>
        <button type="button" className="flex w-full items-center justify-between gap-2 focus:outline-none group">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-violet-500/20 text-violet-600 dark:text-violet-400">
              <LayoutPanelLeft className="size-4" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-foreground/80 text-left drop-shadow-sm">
              Your side on the broadcast
            </p>
          </div>
          <div className="p-1 rounded-full bg-white/20 dark:bg-white/10 backdrop-blur-sm">
            <ChevronDown className="size-4 shrink-0 text-foreground/60 transition-transform duration-300 group-data-[state=open]/collapsible:rotate-180" />
          </div>
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-4">
          {/* Left Column: Sides */}
          <div className="space-y-3 flex flex-col justify-center">
            {/* You */}
            <div className="rounded-xl border border-white/20 dark:border-white/10 bg-white/40 dark:bg-black/30 backdrop-blur-md p-3 relative overflow-hidden shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">You</p>
              {matchStarted && !mySide && canStillSetSide && (
                <p className="text-[10px] text-amber-600 dark:text-amber-400 rounded-md bg-amber-500/10 px-2 py-1 mb-2 border border-amber-500/20 leading-tight">
                  Set home/away before submitting proof.
                </p>
              )}
              {!canStillSetSide ? (
                <p className="text-xs font-semibold text-foreground">{sideLabel(mySide)}</p>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={mySide === "HOME" ? "default" : "secondary"}
                      className={`h-7 px-3 text-[11px] font-bold rounded-lg transition-all ${mySide === "HOME" ? "shadow-md" : "bg-white/50 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10"}`}
                      disabled={isLoading || !canPickHome}
                      onClick={() => void saveSide("HOME")}
                    >
                      Home (Left)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={mySide === "AWAY" ? "default" : "secondary"}
                      className={`h-7 px-3 text-[11px] font-bold rounded-lg transition-all ${mySide === "AWAY" ? "shadow-md" : "bg-white/50 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10"}`}
                      disabled={isLoading || !canPickAway}
                      onClick={() => void saveSide("AWAY")}
                    >
                      Away (Right)
                    </Button>
                  </div>
                  {(opponentTookHome || opponentTookAway) && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 leading-tight">
                      {opponentTookHome && `${opponentName} chose home.`}
                      {opponentTookAway && `${opponentName} chose away.`}
                    </p>
                  )}
                  <p className="text-[10px] text-muted-foreground">
                    Current: <span className="font-semibold text-foreground/80">{sideLabel(mySide)}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Opponent */}
            <div className="rounded-xl border border-white/10 dark:border-white/5 bg-white/20 dark:bg-black/10 backdrop-blur-md p-3 relative overflow-hidden shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Opponent</p>
                <p className="text-[10px] font-medium truncate opacity-70">{opponentName}</p>
              </div>
              <p className="text-xs font-semibold text-foreground/80">{sideLabel(theirSide)}</p>
              <div className="flex items-center gap-1.5 pt-1.5 mt-1.5 border-t border-white/10 dark:border-white/5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Kit</span>
                {theirKit?.trim() ? (
                  <div className="flex items-center gap-1.5 bg-background/30 rounded-md px-1.5 py-0.5">
                    {theirKitSwatchStyle ? (
                      <span
                        className="size-3.5 shrink-0 rounded-[3px] border border-border shadow-sm"
                        style={theirKitSwatchStyle}
                        aria-hidden
                      />
                    ) : null}
                    <span className="text-[10px] font-semibold text-foreground">
                      {theirKitPresetLabel ?? "Custom"}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] font-medium text-muted-foreground italic">Not shared</span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Kit Color Picker */}
          {!matchStarted && (
            <div className="rounded-xl border border-white/20 dark:border-white/10 bg-white/40 dark:bg-black/30 backdrop-blur-md p-3 shadow-sm flex flex-col h-full">
              <KitColorPicker
                kitDraft={kitDraft}
                isLoading={isLoading}
                onPickPreset={(hex) => void saveKitHex(hex)}
              />
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
