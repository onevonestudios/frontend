"use client";

import { useState } from "react";
import { CableIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  useReportDisconnectMutation,
  type DisconnectReportResultDto,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";

interface ReportDisconnectButtonProps {
  roomCode: string;
  /** Minutes of wall-clock time elapsed since kickoff — used in the
   *  pre-confirmation copy so the player knows which policy will apply. */
  elapsedMinutes: number;
  thresholdMinutes?: number;
}

const DEFAULT_THRESHOLD = 70;

/**
 * In-match "Report disconnect" CTA. Opens a confirmation dialog with policy
 * preview, accepts a short optional reason, and renders the backend's policy
 * decision (replay/reschedule vs VOD-derive) so the player knows exactly
 * what happens next without having to refresh.
 */
export function ReportDisconnectButton({
  roomCode,
  elapsedMinutes,
  thresholdMinutes = DEFAULT_THRESHOLD,
}: ReportDisconnectButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [result, setResult] = useState<DisconnectReportResultDto | null>(null);
  const [report, { isLoading }] = useReportDisconnectMutation();

  const willTriggerVod = elapsedMinutes >= thresholdMinutes;

  const handleConfirm = async () => {
    try {
      const data = await report({ roomCode, reason: reason.trim() || null }).unwrap();
      setResult(data);
      toast.success("Disconnect reported", {
        description: data.policyMessage,
      });
    } catch (err) {
      toast.error("Could not report disconnect", {
        description:
          (err as { data?: { message?: string } })?.data?.message ??
          "Please try again in a moment.",
      });
    }
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setResult(null);
      setReason("");
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-2 rounded-xl border-amber-500/40 text-amber-600 hover:bg-amber-500/10 hover:text-amber-600 dark:text-amber-400"
      >
        <CableIcon className="size-4" />
        Report disconnect
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-lg bg-card border-border/50 rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black font-heading tracking-tight">
              {result ? "Disconnect recorded" : "Report a disconnect"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {result
                ? result.policyMessage
                : willTriggerVod
                  ? `You're ${elapsedMinutes} minutes into the match — past the ${thresholdMinutes}-minute regulation mark. Reporting now commits to a VOD-derived final score (with manual review as fallback). Submit any proof screenshots you have to corroborate.`
                  : `You're ${elapsedMinutes} minutes into the match — under the ${thresholdMinutes}-minute regulation mark. After reporting you'll be offered replay, reschedule, or manual review.`}
            </DialogDescription>
          </DialogHeader>

          {!result && (
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                What happened? (optional)
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value.slice(0, 280))}
                maxLength={280}
                placeholder="ISP outage, controller died, game crashed, …"
                className="rounded-xl min-h-20"
              />
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {reason.length}/280
              </p>
            </div>
          )}

          {result && result.nextActions.length > 0 && (
            <ul className="space-y-1.5 text-sm text-foreground bg-muted/30 border border-border/50 rounded-xl p-4">
              {result.nextActions.map((action) => (
                <li key={action} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-primary shrink-0" />
                  {nextActionLabel(action)}
                </li>
              ))}
            </ul>
          )}

          <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpenChange(false)}
              className="font-bold"
            >
              {result ? "Close" : "Cancel"}
            </Button>
            {!result && (
              <Button
                type="button"
                onClick={handleConfirm}
                disabled={isLoading}
                className="gap-2 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-white"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CableIcon className="size-4" />
                )}
                Confirm disconnect
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function nextActionLabel(
  action: DisconnectReportResultDto["nextActions"][number],
): string {
  switch (action) {
    case "REPLAY_AGREED":
      return "Replay agreed with opponent — kick off again from the room.";
    case "REQUEST_RESCHEDULE":
      return "Raise a reschedule request to play later.";
    case "REQUEST_MANUAL_REVIEW":
      return "Request admin review to manually decide the outcome.";
    case "WAIT_FOR_VOD_ANALYSIS":
      return "Stay put — VOD analysis is running and will set the final score.";
    case "SUBMIT_PROOF_SCREENSHOT":
      return "Upload any score screenshots you have to corroborate the VOD result.";
    default:
      return action;
  }
}
