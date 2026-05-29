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
    <Collapsible className="rounded-2xl border border-border/40 bg-card p-5 space-y-4 group/collapsible overflow-hidden relative shadow-sm">
      <CollapsibleTrigger asChild>
        <button type="button" className="flex w-full items-center justify-between gap-2 focus:outline-none group">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <LayoutPanelLeft className="size-4" />
            </div>
            <p className="text-sm font-bold uppercase tracking-widest text-foreground text-left">
              Your side on the broadcast
            </p>
          </div>
          <div className="p-1 rounded-full bg-muted/50 border border-border/40">
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[state=open]/collapsible:rotate-180" />
          </div>
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-4">
          {/* Left Column: Sides */}
          <div className="space-y-3 flex flex-col justify-center">
            {/* You */}
            <div className="rounded-xl border border-border/40 bg-muted/20 p-4 relative overflow-hidden shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">You</p>
              {matchStarted && !mySide && canStillSetSide && (
                <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 rounded-md bg-amber-500/10 px-2.5 py-1.5 mb-3 border border-amber-500/20 leading-tight">
                  Set home/away before submitting proof.
                </p>
              )}
              {!canStillSetSide ? (
                <p className="text-sm font-bold text-foreground">{sideLabel(mySide)}</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={mySide === "HOME" ? "default" : "outline"}
                      className={`h-8 px-4 text-xs font-bold rounded-lg transition-all ${mySide === "HOME" ? "shadow-sm" : "bg-background"}`}
                      disabled={isLoading || !canPickHome}
                      onClick={() => void saveSide("HOME")}
                    >
                      Home (Left)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={mySide === "AWAY" ? "default" : "outline"}
                      className={`h-8 px-4 text-xs font-bold rounded-lg transition-all ${mySide === "AWAY" ? "shadow-sm" : "bg-background"}`}
                      disabled={isLoading || !canPickAway}
                      onClick={() => void saveSide("AWAY")}
                    >
                      Away (Right)
                    </Button>
                  </div>
                  {(opponentTookHome || opponentTookAway) && (
                    <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 leading-tight">
                      {opponentTookHome && `${opponentName} chose home.`}
                      {opponentTookAway && `${opponentName} chose away.`}
                    </p>
                  )}
                  <p className="text-[10px] font-medium text-muted-foreground">
                    Current: <span className="font-bold text-foreground">{sideLabel(mySide)}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Opponent */}
            <div className="rounded-xl border border-border/40 bg-muted/10 p-4 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Opponent</p>
                <p className="text-xs font-bold truncate text-foreground/70">{opponentName}</p>
              </div>
              <p className="text-sm font-bold text-foreground/90">{sideLabel(theirSide)}</p>
              <div className="flex items-center gap-2 pt-3 mt-3 border-t border-border/40">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Kit</span>
                {theirKit?.trim() ? (
                  <div className="flex items-center gap-2 bg-background rounded-md px-2 py-1 border border-border/40 shadow-sm">
                    {theirKitSwatchStyle ? (
                      <span
                        className="size-4 shrink-0 rounded-[4px] border border-border/50 shadow-sm"
                        style={theirKitSwatchStyle}
                        aria-hidden
                      />
                    ) : null}
                    <span className="text-xs font-bold text-foreground">
                      {theirKitPresetLabel ?? "Custom"}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-muted-foreground italic">Not shared</span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Kit Color Picker */}
          {!matchStarted && (
            <div className="rounded-xl border border-border/40 bg-muted/20 p-4 shadow-sm flex flex-col h-full">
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
