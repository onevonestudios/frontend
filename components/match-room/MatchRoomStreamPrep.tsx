"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  useActivateStreamMutation,
  useIssueOverlayTokenMutation,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { MatchRoomStreamPresentation } from "./MatchRoomStreamPresentation";
import { MatchRoomGametagDialog } from "./MatchRoomGametagDialog";
import { showTwitchVodSetupToast } from "@/components/twitch/showTwitchVodSetupToast";
import type { MatchRoomDto, StreamGateSnapshotDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Play,
  Clock,
  AlertTriangle,
  ExternalLink,
  Copy,
  ChevronDown,
  CheckCircle2,
  Tv,
  Eye,
  Swords,
  Activity,
  Gamepad2,
  UserPlus,
} from "lucide-react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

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

  const { data: me } = useGetMeQuery();
  const myGametag = me?.profile?.displayName?.trim() ?? "";
  const twitchLogin =
    me?.oauthAccounts?.find(
      (account) => account.provider?.toLowerCase() === "twitch",
    )?.username ?? null;

  const [codeAcknowledged, setCodeAcknowledged] = useState(false);
  const [gametagConfirmed, setGametagConfirmed] = useState(false);
  const [opponentAddedConfirmed, setOpponentAddedConfirmed] = useState(false);
  const [gametagModalOpen, setGametagModalOpen] = useState(false);

  // Prompt the player to confirm their gametag as soon as they reach the checklist.
  useEffect(() => {
    setGametagModalOpen(true);
  }, []);

  const verificationCode = gate?.verificationCode ?? room.verificationCode ?? "—";

  const isPlayer1 = room.match.player1Id === userId;
  const my = isPlayer1 ? gate?.player1 : gate?.player2;
  const their = isPlayer1 ? gate?.player2 : gate?.player1;

  const p1Name = room.match.player1?.profile?.displayName ?? "Player 1";
  const p2Name = room.match.player2?.profile?.displayName ?? "Player 2";
  const opponentGametag = isPlayer1 ? p2Name : p1Name;

  // Global readiness
  const presentationReady =
    room.player1Side != null &&
    room.player2Side != null &&
    Boolean(room.player1KitColor?.trim()) &&
    Boolean(room.player2KitColor?.trim());

  // Personal readiness
  const mySide = isPlayer1 ? room.player1Side : room.player2Side;
  const myKit = isPlayer1 ? room.player1KitColor : room.player2KitColor;
  const myPresentationReady = mySide != null && Boolean(myKit?.trim());

  const presentationHint = (() => {
    if (presentationReady) return null;
    const missing: string[] = [];
    if (!room.player1Side) missing.push(`${p1Name}: side`);
    if (!room.player2Side) missing.push(`${p2Name}: side`);
    if (!room.player1KitColor?.trim()) missing.push(`${p1Name}: jersey colour`);
    if (!room.player2KitColor?.trim()) missing.push(`${p2Name}: jersey colour`);
    return missing.length
      ? `Still needed — ${missing.join(", ")}.`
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
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/overlay/match-room#token=${encodeURIComponent(token)}`;
      await navigator.clipboard.writeText(url);
      toast.success("Overlay link copied — OBS Browser Source, second screen, or phone browser; or use stream title instead");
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
        if (platform === "TWITCH") {
          if (twitchLogin) {
            showTwitchVodSetupToast(twitchLogin);
          } else {
            // We still honour the "selected Twitch" behaviour, but if no login
            // is available we cannot build the Twitch dashboard deep link.
            toast.info("Enable Twitch VODs in Creator Dashboard", {
              description:
                "Open your Twitch stream settings and turn on Store past broadcasts + Always Publish VODs.",
            });
          }
        }
      } catch (err) {
        toast.error(parseApiError(err));
      }
    },
    [activateStream, roomCode, twitchLogin],
  );

  const copyOpponentGametag = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(opponentGametag);
      toast.success("Opponent gametag copied");
    } catch {
      toast.error("Could not copy opponent gametag");
    }
  }, [opponentGametag]);

  // Stepper Logic
  // Steps 1-2 = FC identity setup; steps 3-6 = streaming setup; index 7 = kick off.
  const streamingStep1Complete = !!my?.activated || !!their?.activated;
  const streamingStep2Complete = codeAcknowledged || !my?.activated; // Optional if I'm not the one streaming
  const streamingStep3Complete = myPresentationReady;
  const streamingStep4Complete = !!gate?.streamStable;
  const canStartMatch =
    gametagConfirmed &&
    opponentAddedConfirmed &&
    gate?.streamStable &&
    presentationReady &&
    !gate?.streamSetupExpired &&
    !isGateLoading;

  // Auto-expand the first incomplete step
  const [openStep, setOpenStep] = useState<number>(1);

  useEffect(() => {
    if (!gametagConfirmed) setOpenStep(1);
    else if (!opponentAddedConfirmed) setOpenStep(2);
    else if (!streamingStep1Complete) setOpenStep(3);
    else if (!streamingStep2Complete) setOpenStep(4);
    else if (!streamingStep3Complete) setOpenStep(5);
    else if (!streamingStep4Complete) setOpenStep(6);
    else setOpenStep(7);
  }, [gametagConfirmed, opponentAddedConfirmed, streamingStep1Complete, streamingStep2Complete, streamingStep3Complete, streamingStep4Complete]);

  const steps = [
    { id: 1, complete: gametagConfirmed },
    { id: 2, complete: opponentAddedConfirmed },
    { id: 3, complete: streamingStep1Complete },
    { id: 4, complete: streamingStep2Complete },
    { id: 5, complete: streamingStep3Complete },
    { id: 6, complete: streamingStep4Complete },
  ];
  const completedStepsCount = steps.filter(s => s.complete).length;
  const progressPercentage = (completedStepsCount / steps.length) * 100;

  const StepHeader = ({ 
    num, 
    title, 
    icon: Icon, 
    isComplete, 
    isOpen, 
    onClick 
  }: { 
    num: number, 
    title: string, 
    icon: any, 
    isComplete: boolean, 
    isOpen: boolean, 
    onClick: () => void 
  }) => (
    <button 
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-4 p-5 transition-all focus:outline-none group",
        isOpen ? "bg-primary/[0.02]" : "hover:bg-muted/30"
      )}
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "flex size-10 items-center justify-center rounded-xl transition-all duration-300",
          isComplete ? "bg-emerald-500 text-white shadow-sm scale-110" : 
          isOpen ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted text-muted-foreground border border-border/50"
        )}>
          {isComplete ? <CheckCircle2 className="size-5" /> : <span className="text-sm font-bold">{num}</span>}
        </div>
        <div className="text-left flex flex-col">
          <span className={cn(
            "text-base font-bold tracking-tight transition-colors",
            isComplete ? "text-foreground" : isOpen ? "text-primary" : "text-muted-foreground"
          )}>{title}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {isComplete && <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-bold text-[10px] uppercase tracking-widest hidden sm:inline-flex">Done</Badge>}
        <div className={cn(
          "flex items-center justify-center size-8 rounded-full transition-all duration-300",
          isOpen ? "bg-primary/10" : "bg-transparent group-hover:bg-muted"
        )}>
          <ChevronDown className={cn(
            "size-4 shrink-0 transition-transform duration-300",
            isOpen ? "rotate-180 text-primary" : "text-muted-foreground",
            isComplete && !isOpen ? "opacity-0" : "opacity-100"
          )} />
        </div>
      </div>
    </button>
  );

  return (
    <div className="flex flex-col gap-0 overflow-hidden rounded-[2rem] border border-border/50 bg-card shadow-sm">
      {/* Header Section */}
      <div className="relative p-6 sm:p-8 border-b border-border/50 bg-muted/30 overflow-hidden">
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
              <Tv className="size-3.5" />
              Pre-match Checklist
            </div>
            <h3 className="text-2xl sm:text-3xl font-black font-heading tracking-tight text-foreground">
              Verify & Go Live
            </h3>
            <p className="text-muted-foreground text-sm max-w-lg">
              Complete these steps to unlock kick off. At least one player must stream the match.
            </p>
          </div>
          
          <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Progress
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold tabular-nums text-foreground">
                {completedStepsCount}<span className="text-muted-foreground/50 text-lg">/6</span>
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 h-1.5 w-full bg-muted rounded-full mt-6 overflow-hidden">
          <div 
            className="absolute top-0 left-0 h-full bg-primary transition-all duration-700 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {gate?.streamSetupExpired && (
        <div className="m-6 flex items-start gap-3 p-5 rounded-2xl border border-destructive/30 bg-destructive/5 animate-in fade-in slide-in-from-bottom-2 shadow-sm">
          <AlertTriangle className="size-5 shrink-0 text-destructive mt-0.5" />
          <div>
            <p className="font-bold text-destructive text-sm">Stream setup time expired</p>
            <p className="text-sm text-muted-foreground mt-1">
              This room can no longer be started. Contact support or your league admin if you need help.
            </p>
          </div>
        </div>
      )}

      {/* Stepper Container */}
      <div className="flex flex-col divide-y divide-border/50">

        {/* Step 1: Confirm gametag */}
        <Collapsible
          open={openStep === 1}
          onOpenChange={() => setOpenStep(1)}
          className={cn(
            "transition-all duration-300",
            openStep === 1 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={1} title="Confirm your gametag" icon={Gamepad2} isComplete={gametagConfirmed} isOpen={openStep === 1} onClick={() => setOpenStep(1)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-4 rounded-2xl bg-muted/20 border border-border/50 p-5">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your opponent will use your <strong className="text-foreground">EA / PSN ID</strong> to add you on EA FC. Confirm it&apos;s correct before kick off.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-background border border-border/50 p-4 shadow-sm">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Your gametag</p>
                  <p className="truncate text-xl font-black font-heading text-foreground">{myGametag || "Not set yet"}</p>
                </div>
                {gametagConfirmed ? (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 self-start sm:self-auto py-1.5 px-3"><CheckCircle2 className="size-3.5 mr-1.5" /> Confirmed</Badge>
                ) : (
                  <Button type="button" onClick={() => setGametagModalOpen(true)} className="font-bold shrink-0 rounded-xl shadow-sm">
                    <Gamepad2 className="size-4 mr-2" /> {myGametag ? "Confirm gametag" : "Add gametag"}
                  </Button>
                )}
              </div>
              {gametagConfirmed && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setGametagModalOpen(true)} className="font-bold text-muted-foreground hover:text-foreground">
                  Change gametag
                </Button>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Step 2: Add opponent on FC */}
        <Collapsible 
          open={openStep === 2} 
          onOpenChange={() => setOpenStep(2)} 
          className={cn(
            "transition-all duration-300",
            openStep === 2 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={2} title="Add opponent on FC" icon={UserPlus} isComplete={opponentAddedConfirmed} isOpen={openStep === 2} onClick={() => setOpenStep(2)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-4 rounded-2xl bg-muted/20 border border-border/50 p-5">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Add your opponent on EA FC before the match starts so you can invite each other quickly.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-primary/5 border border-primary/20 p-5 shadow-inner">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Opponent EA / PSN ID</p>
                  <p className="truncate text-2xl font-black font-heading text-foreground">{opponentGametag}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => void copyOpponentGametag()} className="font-bold shrink-0 rounded-xl bg-background">
                  <Copy className="size-4 mr-2" /> Copy
                </Button>
              </div>
              {opponentAddedConfirmed ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-5 shrink-0" />
                  Opponent added on FC
                </div>
              ) : (
                <Button type="button" onClick={() => setOpponentAddedConfirmed(true)} className="font-bold rounded-xl shadow-sm w-full sm:w-auto">
                  <CheckCircle2 className="size-4 mr-2" /> I've added my opponent on FC
                </Button>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Step 3 */}
        <Collapsible 
          open={openStep === 3} 
          onOpenChange={() => setOpenStep(3)} 
          className={cn(
            "transition-all duration-300",
            openStep === 3 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={3} title="Choose streaming platform" icon={Tv} isComplete={streamingStep1Complete} isOpen={openStep === 3} onClick={() => setOpenStep(3)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-4 rounded-2xl bg-muted/20 border border-border/50 p-5">
              {my?.activated ? (
                <div className="flex items-center justify-between gap-4 bg-background p-4 rounded-xl border border-border/50 shadow-sm">
                  <div>
                    <p className="text-sm font-bold text-foreground">You are activated on <span className="text-primary">{my.platform}</span></p>
                    <p className="text-xs text-muted-foreground mt-1">{my.subject}</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 py-1 px-2"><CheckCircle2 className="size-3.5 mr-1.5"/> Ready</Badge>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Link <Link href="/profile" target="_blank" rel="noopener noreferrer" className="text-primary font-bold hover:underline inline-flex items-center gap-1">Twitch or YouTube <ExternalLink className="size-3" /></Link> before choosing a platform here. Only one player is required to stream.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button type="button" onClick={() => handleActivate("TWITCH")} disabled={isActivating} className="flex-1 font-bold bg-[#6441a5] hover:bg-[#6441a5]/90 text-white h-12 rounded-xl shadow-sm">
                      {isActivating && <Loader2 className="size-4 animate-spin mr-2" />} Use Twitch
                    </Button>
                    <Button type="button" onClick={() => handleActivate("YOUTUBE")} disabled={isActivating} className="flex-1 font-bold bg-[#ff0000] hover:bg-[#ff0000]/90 text-white h-12 rounded-xl shadow-sm">
                      {isActivating && <Loader2 className="size-4 animate-spin mr-2" />} Use YouTube
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Step 4 */}
        <Collapsible 
          open={openStep === 4} 
          onOpenChange={() => setOpenStep(4)} 
          className={cn(
            "transition-all duration-300",
            openStep === 4 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={4} title="Show code on broadcast" icon={Eye} isComplete={streamingStep2Complete} isOpen={openStep === 4} onClick={() => setOpenStep(4)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-5 rounded-2xl bg-muted/20 border border-border/50 p-5">
              <div className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl bg-primary/5 border border-primary/20 shadow-inner">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Verification Code</p>
                <p className="text-4xl sm:text-5xl font-mono font-black tracking-[0.2em] text-primary drop-shadow-sm">{verificationCode}</p>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed text-center max-w-md mx-auto">
                Include this code in your <strong className="text-foreground">stream title</strong>, <strong className="text-foreground">squad name</strong>, or as an <strong className="text-foreground">on-screen overlay</strong> for the first 15 seconds of the match.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => void copyObsOverlayUrl()} disabled={overlayBusy} className="font-bold w-full sm:w-auto rounded-xl h-11 bg-background">
                  {overlayBusy ? <Loader2 className="size-4 animate-spin mr-2" /> : <Copy className="size-4 mr-2" />} Copy Overlay URL
                </Button>
                <Button type="button" onClick={() => setCodeAcknowledged(true)} className="font-bold w-full sm:w-auto rounded-xl h-11 shadow-sm">
                  <CheckCircle2 className="size-4 mr-2" /> I've added the code
                </Button>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Step 5 */}
        <Collapsible 
          open={openStep === 5} 
          onOpenChange={() => setOpenStep(5)} 
          className={cn(
            "transition-all duration-300",
            openStep === 5 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={5} title="Select sides on broadcast" icon={Swords} isComplete={streamingStep3Complete} isOpen={openStep === 5} onClick={() => setOpenStep(5)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="rounded-2xl bg-muted/20 border border-border/50 p-5">
              <MatchRoomStreamPresentation roomCode={roomCode} room={room} userId={userId} />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Step 6 */}
        <Collapsible 
          open={openStep === 6} 
          onOpenChange={() => setOpenStep(6)} 
          className={cn(
            "transition-all duration-300",
            openStep === 6 ? "bg-card" : "bg-transparent"
          )}
        >
          <StepHeader num={6} title="Check active stream" icon={Activity} isComplete={streamingStep4Complete} isOpen={openStep === 6} onClick={() => setOpenStep(6)} />
          <CollapsibleContent className="px-5 pb-6 pt-0 sm:px-16 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-4 rounded-2xl bg-muted/20 border border-border/50 p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-border/50 bg-background shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">You</p>
                  {my?.activated ? (
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold">{my.platform}</span>
                      <Badge variant={my.isLive ? "default" : "secondary"} className={cn("py-1 px-2", my.isLive ? "bg-emerald-500" : "")}>{my.isLive ? "Live" : "Offline"}</Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Not activated</p>
                  )}
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-background shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Opponent</p>
                  {their?.activated ? (
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold">{their.platform}</span>
                      <Badge variant={their.isLive ? "default" : "secondary"} className={cn("py-1 px-2", their.isLive ? "bg-emerald-500" : "")}>{their.isLive ? "Live" : "Offline"}</Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Not activated</p>
                  )}
                </div>
              </div>

              {!gate?.streamStable ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-sm font-medium">
                  <Loader2 className="size-5 animate-spin shrink-0" />
                  {gate?.atLeastOneLive ? "Analyzing stream stability (~25s remaining)..." : "Waiting for an activated channel to go live..."}
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-bold shadow-sm">
                  <CheckCircle2 className="size-6 shrink-0" />
                  Stream is stable and ready!
                </div>
              )}

              {deadlineLabel && !gate?.streamSetupExpired && (
                <div className="flex items-center justify-center gap-2 mt-2 text-xs font-bold text-muted-foreground bg-background py-2.5 rounded-xl border border-border/50 shadow-sm">
                  <Clock className="size-4" />
                  Time remaining: <span className="text-foreground tabular-nums text-sm">{deadlineLabel}</span>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
        
      </div>

      {/* Step 7: Start Match Button */}
      <div className="flex flex-col items-center gap-3 pt-6 pb-4 border-t border-border/50">
        <Button
          onClick={onStartMatch}
          disabled={!canStartMatch || isStarting}
          className="h-14 px-10 w-full sm:w-auto rounded-xl font-bold transition-all duration-300"
          style={{
            backgroundColor: canStartMatch ? 'hsl(var(--primary))' : undefined,
            opacity: canStartMatch ? 1 : 0.5,
          }}
        >
          {isStarting ? (
            <Loader2 className="size-5 animate-spin mr-2" />
          ) : (
            <Play className="size-5 mr-2" />
          )}
          {canStartMatch ? "Start Match" : "Complete Steps to Start"}
        </Button>
        <div className="h-5 mt-1">
          {!gametagConfirmed && (
            <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 text-center max-w-md animate-pulse">
              Confirm your gametag so your opponent can add you on EA FC.
            </p>
          )}
          {gametagConfirmed && !opponentAddedConfirmed && (
            <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 text-center max-w-md animate-pulse">
              Add {opponentGametag} on FC and confirm before starting.
            </p>
          )}
          {gametagConfirmed && opponentAddedConfirmed && !presentationReady && (
            <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 text-center max-w-md animate-pulse">
              {presentationHint}
            </p>
          )}
        </div>
      </div>

      <MatchRoomGametagDialog
        open={gametagModalOpen}
        onOpenChange={setGametagModalOpen}
        onConfirmed={() => setGametagConfirmed(true)}
      />
    </div>
  );
}
