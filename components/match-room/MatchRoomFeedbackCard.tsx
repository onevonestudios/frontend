"use client";

import { useState, useCallback } from "react";
import { Sparkles, Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useSubmitMatchRoomFeedbackMutation } from "@/lib/redux/features/match-room/matchRoomApiSlice";

const QUICK_TAGS: { id: string; label: string; hint: string }[] = [
  {
    id: "stream_setup",
    label: "Stream link & going live",
    hint: "Finding the stream step, linking Twitch/YouTube, or going live in the room",
  },
  {
    id: "match_room_ui",
    label: "This page was confusing",
    hint: "Buttons, steps, or layout on the match room screen",
  },
  {
    id: "latency",
    label: "Lag or delay",
    hint: "Stutter, delay, or things felt out of sync",
  },
  {
    id: "proof_flow",
    label: "After-match proof",
    hint: "Uploading a clip/screenshot or using replay as proof",
  },
  {
    id: "notifications",
    label: "Emails or alerts",
    hint: "Reminders or messages from OneVOne about this match",
  },
  {
    id: "fair_play",
    label: "Fair, respectful match",
    hint: "Sportsmanlike opponent and match felt above board",
  },
];

interface MatchRoomFeedbackCardProps {
  matchRoomId: string;
  onDismissed: () => void;
  onSubmitted: () => void;
}

export function MatchRoomFeedbackCard({
  matchRoomId,
  onDismissed,
  onSubmitted,
}: MatchRoomFeedbackCardProps) {
  const [submitFeedback, { isLoading }] = useSubmitMatchRoomFeedbackMutation();
  const [overallRating, setOverallRating] = useState<number | null>(null);
  const [wouldRecommend, setWouldRecommend] = useState(8);
  const [whatWorked, setWhatWorked] = useState("");
  const [whatToImprove, setWhatToImprove] = useState("");
  const [tags, setTags] = useState<Set<string>>(() => new Set());
  const [done, setDone] = useState(false);

  const toggleTag = useCallback((id: string) => {
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSubmit = async () => {
    if (overallRating == null || overallRating < 1) {
      toast.message("Pick a star rating", {
        description: "Tap 1–5 stars for your overall match-room experience.",
      });
      return;
    }
    try {
      const res = await submitFeedback({
        matchRoomId,
        overallRating,
        wouldRecommend,
        whatWorked: whatWorked.trim() || undefined,
        whatToImprove: whatToImprove.trim() || undefined,
        quickTags: tags.size ? [...tags] : undefined,
      }).unwrap();
      if (res.duplicate) {
        toast.success("Thanks — we already have your feedback.");
      } else {
        toast.success("Thank you — your pilot feedback was saved.");
      }
      setDone(true);
      onSubmitted();
    } catch (e: unknown) {
      const msg =
        typeof e === "object" && e !== null && "data" in e
          ? String((e as { data?: { message?: string } }).data?.message ?? "Could not save feedback")
          : "Could not save feedback";
      toast.error(msg);
    }
  };

  if (done) {
    return (
      <div
        id="match-room-feedback"
        className="relative scroll-mt-28 overflow-hidden rounded-[2rem] border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-card/95 to-primary/5 p-8 shadow-lg backdrop-blur-xl"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-primary to-fuchsia-500 opacity-90" />
        <div className="flex flex-col items-center gap-3 text-center pt-2">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/15">
            <Sparkles className="size-7 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="text-lg font-black font-heading tracking-tight">You&apos;re amazing — thank you</p>
          <p className="text-sm font-medium text-muted-foreground max-w-md">
            Your notes go straight to the pilot team and help us polish the room before launch.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      id="match-room-feedback"
      className="relative scroll-mt-28 overflow-hidden rounded-[2rem] border border-violet-500/25 bg-gradient-to-br from-violet-500/[0.07] via-card/95 to-primary/[0.06] p-6 sm:p-8 shadow-lg backdrop-blur-xl"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-primary to-fuchsia-500 opacity-90" />

      <div className="flex flex-col sm:flex-row sm:items-start gap-4 pt-2">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/15">
          <Sparkles className="size-6 text-violet-600 dark:text-violet-400" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
            Submit Feedback
          </p>
          <h3 className="text-xl sm:text-2xl font-black font-heading tracking-tight text-balance">
            How was your match room?
          </h3>
          <p className="text-sm font-medium text-muted-foreground max-w-xl text-pretty">
            Two minutes tops — honest scores and a sentence or two help us ship a smoother experience for everyone.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
            Overall experience <span className="text-rose-500">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setOverallRating(n)}
                className={cn(
                  "flex size-12 sm:size-14 items-center justify-center rounded-2xl border-2 transition-all",
                  overallRating != null && n <= overallRating
                    ? "border-amber-400 bg-amber-400/20 text-amber-600 dark:text-amber-300 scale-105 shadow-md shadow-amber-500/20"
                    : "border-border/60 bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
                aria-label={`${n} out of 5 stars`}
              >
                <Star
                  className={cn(
                    "size-6 sm:size-7",
                    overallRating != null && n <= overallRating ? "fill-current" : "",
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Recommend OneVOne to a friend
            </p>
            <span className="text-sm font-black tabular-nums text-primary">{wouldRecommend} / 10</span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={wouldRecommend}
            onChange={(e) => setWouldRecommend(Number(e.target.value))}
            className="w-full h-2.5 accent-primary rounded-full cursor-pointer bg-muted"
          />
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1.5">
            <span>Not likely</span>
            <span>Very likely</span>
          </div>
        </div>

        <fieldset className="rounded-2xl border border-border/50 bg-background/40 p-4 sm:p-5 space-y-3">
          <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-0.5">
            Quick checklist <span className="font-semibold normal-case text-muted-foreground">— all optional</span>
          </legend>
          <p className="text-sm font-bold text-foreground font-heading tracking-tight text-balance px-0.5 -mt-1">
            Anything here true for you today?
          </p>
          <p className="text-sm text-muted-foreground font-medium max-w-xl text-pretty px-0.5">
            These are shortcut answers — tap every line that sounds like your experience. Tap again to turn one off.
            Leave them all off if none apply; your star rating still counts.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_TAGS.map(({ id, label, hint }) => (
              <button
                key={id}
                type="button"
                title={hint}
                aria-pressed={tags.has(id)}
                aria-label={`${label}. ${hint}`}
                onClick={() => toggleTag(id)}
                className={cn(
                  "max-w-full rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold leading-snug transition-all sm:max-w-[280px]",
                  tags.has(id)
                    ? "border-primary bg-primary/15 text-foreground ring-1 ring-primary/30"
                    : "border-border/60 bg-background/80 text-muted-foreground hover:border-primary/30 hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              What worked well?
            </label>
            <Textarea
              value={whatWorked}
              onChange={(e) => setWhatWorked(e.target.value)}
              placeholder="Optional — e.g. stream check-in felt clear…"
              className="min-h-[100px] rounded-2xl border-border/50 bg-background/80 resize-y"
              maxLength={2000}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              What should we improve?
            </label>
            <Textarea
              value={whatToImprove}
              onChange={(e) => setWhatToImprove(e.target.value)}
              placeholder="Optional — friction points, bugs, ideas…"
              className="min-h-[100px] rounded-2xl border-border/50 bg-background/80 resize-y"
              maxLength={2000}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            className="font-bold text-muted-foreground hover:text-foreground"
            onClick={onDismissed}
          >
            Maybe later
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={isLoading}
            onClick={() => void handleSubmit()}
            className="h-12 sm:h-14 rounded-2xl font-black uppercase tracking-wider shadow-lg shadow-violet-500/15 bg-gradient-to-r from-violet-600 to-primary hover:from-violet-500 hover:to-primary/90 px-8"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-5 animate-spin mr-2" />
                Sending…
              </>
            ) : (
              "Submit feedback"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
