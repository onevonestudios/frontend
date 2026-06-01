"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Swords, Clock, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  computeCurrentMatchPromptState,
  readDismissals,
  writeDismissals,
  type CurrentMatchInput,
  type CurrentMatchPhase,
} from "@/lib/match-room/current-match-prompt";
import { MatchAvailabilityControl } from "@/components/match/MatchAvailabilityControl";

interface CurrentMatchPromptProps {
  /**
   * The user's next/current match — pass `null` when the user has no upcoming
   * match. We compute the popup phase here rather than at the call site so the
   * dashboard doesn't need to know about join-window timing rules.
   */
  match:
    | (CurrentMatchInput & {
        opponentName?: string | null;
        leagueName?: string | null;
        selfUserId?: string | null;
        opponentUserId?: string | null;
      })
    | null;
  /**
   * Fires whenever the popup transitions between rendered and not-rendered.
   * Useful for the dashboard to suspend other blocking modals (e.g. the
   * onboarding checklist) while this time-sensitive prompt is on screen.
   */
  onVisibilityChange?: (visible: boolean) => void;
}

const PHASE_COPY: Record<
  CurrentMatchPhase,
  { badge: string; title: string; cta: string; description: (mins: number | null) => string }
> = {
  opening_soon: {
    badge: "Opening soon",
    title: "Your match room opens shortly",
    cta: "Open match room",
    description: (mins) =>
      mins != null
        ? `Kickoff in ${mins} minutes — the room opens 10 minutes before kickoff. Get your stream ready now.`
        : "The match room is about to open. Get your stream ready now.",
  },
  open: {
    badge: "Room open",
    title: "Your match room is open",
    cta: "Join the match room",
    description: (mins) =>
      mins != null && mins > 0
        ? `Kickoff in ${mins} minute${mins === 1 ? "" : "s"}. Jump in, start your stream, and wait for your opponent.`
        : "Kickoff is now. Jump in, start your stream, and confirm readiness with your opponent.",
  },
  live: {
    badge: "Live now",
    title: "Match in progress",
    cta: "Enter the match",
    description: () =>
      "Your match is live. Re-join the room to keep your stream verified and submit your result.",
  },
};

export function CurrentMatchPrompt({
  match,
  onVisibilityChange,
}: CurrentMatchPromptProps) {
  // Re-render every 30s so the countdown / phase progression stay accurate
  // without burning CPU on a per-second timer (the dashboard already has one
  // for the hero card — this is the cheap one).
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!match?.matchId) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 30_000);
    return () => window.clearInterval(id);
  }, [match?.matchId]);

  const [dismissals, setDismissals] = useState<Set<string>>(() => new Set());
  // Hydrate from sessionStorage once on mount (avoids SSR hydration mismatch
  // because `readDismissals` always returns an empty set on the server).
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    setDismissals(readDismissals());
  }, []);

  const state = useMemo(
    () =>
      computeCurrentMatchPromptState(
        match ? { ...match, now: Date.now() } : null,
        dismissals,
      ),
    // `tick` is intentionally part of the dep list so the countdown / phase
    // re-evaluate every 30s without us needing to read `Date.now()` outside.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [match?.matchId, match?.scheduledDate, match?.isLive, dismissals, tick],
  );

  const visible = !!(
    state.visible &&
    state.phase &&
    state.dismissalKey &&
    match?.matchId
  );

  // Notify the dashboard whenever our visibility flips so it can step the
  // onboarding checklist out of the way while we're on screen. Effect rather
  // than inline call so we don't fire setState during render.
  useEffect(() => {
    onVisibilityChange?.(visible);
    return () => {
      // On unmount, make sure the parent's "popup is showing" flag resets so
      // any modal it was suspending (onboarding checklist, etc.) re-opens.
      onVisibilityChange?.(false);
    };
  }, [visible, onVisibilityChange]);

  if (!visible) {
    return null;
  }

  const copy = PHASE_COPY[state.phase];
  const href = `/dashboard/match-room?matchId=${encodeURIComponent(match.matchId)}`;

  const handleDismiss = (open: boolean) => {
    if (open) return;
    const next = new Set(dismissals);
    next.add(state.dismissalKey!);
    setDismissals(next);
    writeDismissals(next);
  };

  return (
    <Dialog open onOpenChange={handleDismiss}>
      <DialogContent
        className="max-w-md bg-card border-border/50 rounded-[2rem] p-0 overflow-hidden outline-none shadow-2xl"
        aria-describedby="current-match-prompt-description"
      >
        <div className="relative p-6 pb-4 border-b border-border/50 bg-emerald-500/5">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-3">
            <Badge
              className={
                state.phase === "live"
                  ? "bg-emerald-500 text-white border-none animate-pulse w-fit px-3 py-1 text-[10px] uppercase tracking-widest"
                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 w-fit px-3 py-1 text-[10px] uppercase tracking-widest"
              }
            >
              {copy.badge}
            </Badge>
            <DialogHeader className="text-left space-y-1.5">
              <DialogTitle className="text-2xl font-black font-heading tracking-tight">
                {copy.title}
              </DialogTitle>
              <DialogDescription
                id="current-match-prompt-description"
                className="text-sm text-muted-foreground"
              >
                {copy.description(state.minutesUntilKickoff)}
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="p-6 pt-5 space-y-5 bg-background/40">
          <div className="rounded-2xl border border-border/50 bg-muted/30 p-4 flex items-center gap-3">
            <div className="size-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Swords className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground truncate">
                {match.leagueName ?? "Your league"}
              </p>
              <p className="text-sm font-bold text-foreground truncate">
                {match.opponentName ? `vs ${match.opponentName}` : "vs Opponent"}
              </p>
            </div>
            {state.phase !== "live" && state.minutesUntilKickoff != null && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border/50 text-xs font-mono font-bold text-foreground shrink-0">
                <Clock className="size-3.5 text-muted-foreground" />
                {state.minutesUntilKickoff}m
              </div>
            )}
          </div>

          {/* Availability widget — only shown while waiting for kickoff;
              during a live match the room itself handles status. */}
          {state.phase !== "live" &&
            match.selfUserId &&
            match.opponentUserId && (
              <MatchAvailabilityControl
                matchId={match.matchId}
                selfUserId={match.selfUserId}
                opponentUserId={match.opponentUserId}
                opponentName={match.opponentName ?? "Opponent"}
                size="sm"
                title="Confirm availability"
              />
            )}

          <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              className="font-bold text-muted-foreground hover:text-foreground"
              onClick={() => handleDismiss(false)}
            >
              Remind me later
            </Button>
            <Button
              asChild
              className="rounded-xl font-bold h-11 px-5 bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20"
            >
              <Link href={href} onClick={() => handleDismiss(false)}>
                {copy.cta}
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
