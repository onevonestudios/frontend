"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  useSubmitProofMutation,
  useSubmitReplayAsProofMutation,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import type { MatchProofDto } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Camera,
  Video,
  Upload,
  CheckCircle2,
  Clock,
  Loader2,
  AlertTriangle,
} from "lucide-react";

const GRACE_PERIOD_MS = 20 * 60 * 1000;

interface ProofSubmissionProps {
  matchRoomId: string;
  userId: string;
  proofDeadline: string | null;
  onSubmitted: () => void;
  onGraceExpired?: () => void;
  allowedTypes?: ("SCREENSHOT" | "VIDEO" | "STREAM")[];
  /** When true, deadline is treated as a hard cutoff with no grace period */
  hardDeadline?: boolean;
  /** Resolved Twitch VOD / YouTube archive for this player (from match room), when available. */
  myReplayUrl?: string | null;
  /**
   * When true, this player may use stream replay as proof: they have a resolved replay URL and/or
   * a non-invalid Twitch/YouTube stream row on the room (not gate-only activation).
   */
  eligibleForReplayProof?: boolean;
  proofs?: MatchProofDto[];
  /** When admin requested more proof, replay can be submitted again */
  isInfoRequested?: boolean;
}

type DeadlineState = "on_time" | "grace" | "expired";

export function ProofSubmission({
  matchRoomId,
  userId,
  proofDeadline,
  onSubmitted,
  onGraceExpired,
  allowedTypes = ["SCREENSHOT", "VIDEO"],
  hardDeadline = false,
  myReplayUrl,
  eligibleForReplayProof = false,
  proofs = [],
  isInfoRequested = false,
}: ProofSubmissionProps) {
  const [selectedType, setSelectedType] = useState<"SCREENSHOT" | "VIDEO" | "STREAM">("SCREENSHOT");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [countdown, setCountdown] = useState<string>("");
  const [deadlineState, setDeadlineState] = useState<DeadlineState>("on_time");
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [submitProof, { isLoading }] = useSubmitProofMutation();
  const [submitReplayAsProof, { isLoading: isSubmittingReplay }] =
    useSubmitReplayAsProofMutation();

  const myProof = (() => {
    const mine = proofs.filter((p) => p.playerId === userId);
    if (mine.length === 0) return undefined;
    return mine.reduce((latest, p) =>
      new Date(p.submittedAt).getTime() >= new Date(latest.submittedAt).getTime() ? p : latest,
    );
  })();
  const hasStreamProofOnly =
    !!myProof && myProof.proofType === "STREAM" && !isInfoRequested;
  const hasFileProofOnFile =
    !!myProof &&
    (myProof.proofType === "SCREENSHOT" || myProof.proofType === "VIDEO") &&
    !isInfoRequested;
  const showReplayAsProof =
    eligibleForReplayProof && (!myProof || !!isInfoRequested);

  useEffect(() => {
    if (!proofDeadline) return;
    const dl = new Date(proofDeadline).getTime();
    const effectiveEnd = hardDeadline ? dl : dl + GRACE_PERIOD_MS;

    if (Date.now() > effectiveEnd) {
      setDeadlineState("expired");
      setCountdown(hardDeadline ? "Deadline passed" : "Grace period ended");
      onGraceExpired?.();
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();

      if (now > effectiveEnd) {
        setDeadlineState("expired");
        setCountdown(hardDeadline ? "Deadline passed" : "Grace period ended");
        clearInterval(interval);
        onGraceExpired?.();
        return;
      }

      if (!hardDeadline && now > dl) {
        setDeadlineState("grace");
        const remaining = effectiveEnd - now;
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setCountdown(`Grace: ${mins}:${secs.toString().padStart(2, "0")}`);
        return;
      }

      setDeadlineState("on_time");
      const remaining = dl - now;
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setCountdown(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [proofDeadline, onGraceExpired, hardDeadline]);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const maxSize =
        selectedType === "SCREENSHOT" ? 5 * 1024 * 1024 : 500 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error(
          `File too large. Max: ${selectedType === "SCREENSHOT" ? "5MB" : "500MB"}`
        );
        return;
      }

      setSelectedFile(file);
    },
    [selectedType]
  );

  const handleSubmit = useCallback(async () => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }

    try {
      setUploadProgress(30);
      const result = await submitProof({
        matchRoomId,
        proofType: selectedType,
        file: selectedFile,
      }).unwrap();
      setUploadProgress(100);

      if (result.validationErrors.length > 0) {
        toast.warning("Proof submitted with validation warnings", {
          description: result.validationErrors.join(", "),
        });
      } else {
        toast.success(
          deadlineState === "grace"
            ? "Late proof submitted — it will undergo additional review"
            : "Proof submitted successfully"
        );
      }

      onSubmitted();
    } catch (err) {
      setUploadProgress(0);
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to submit proof";
      toast.error(msg);
    }
  }, [selectedFile, matchRoomId, selectedType, submitProof, onSubmitted, deadlineState]);

  const handleSubmitReplayProof = useCallback(async () => {
    try {
      const result = await submitReplayAsProof(matchRoomId).unwrap();
      if (result.validationErrors.length > 0) {
        toast.warning("Replay submitted but did not pass automatic checks", {
          description: result.validationErrors.join(", "),
        });
      } else if (result.replayPending) {
        toast.success("Stream proof submitted", {
          description:
            "Your VOD link will be resolved in the background — you do not need to wait here.",
        });
      } else {
        toast.success("Stream replay submitted as proof");
      }
      onSubmitted();
    } catch (err) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not submit replay proof";
      toast.error(msg);
    }
  }, [matchRoomId, submitReplayAsProof, onSubmitted]);

  const typeOptions = [
    {
      type: "SCREENSHOT" as const,
      icon: Camera,
      label: "Screenshot",
      description: "Final score screen (5MB max)",
    },
    {
      type: "VIDEO" as const,
      icon: Video,
      label: "Video",
      description: "Full match footage (500MB max)",
    },
  ].filter((opt) => allowedTypes.includes(opt.type));

  const accept =
    selectedType === "SCREENSHOT"
      ? "image/jpeg,image/png,image/webp"
      : "video/mp4,video/quicktime,video/x-msvideo,video/webm";

  const isBlocked = deadlineState === "expired";

  return (
    <div className="flex flex-col gap-6 p-8 lg:p-10 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black font-heading tracking-tight">Submit Proof</h3>
        {countdown && (
          <Badge
            variant={isBlocked ? "destructive" : deadlineState === "grace" ? "default" : "outline"}
            className={cn(
              "px-3 py-1.5 text-xs font-bold uppercase tracking-widest",
              deadlineState === "grace" && "bg-amber-600 hover:bg-amber-600 text-white"
            )}
          >
            <Clock className="size-3 mr-1.5" />
            {countdown}
          </Badge>
        )}
      </div>

      {deadlineState === "grace" && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
          <AlertTriangle className="size-5 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold">You are in a 20-minute grace period</p>
            <p className="text-xs mt-1 text-amber-600/80 dark:text-amber-400/80">
              The ideal deadline has passed. Late submissions will be flagged for additional admin review.
            </p>
          </div>
        </div>
      )}

      {isBlocked && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
          <AlertTriangle className="size-5 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold uppercase tracking-wider">Proof grace period has ended</p>
            <p className="text-xs mt-1 text-rose-400/80">
              You can no longer submit proof here. Use the standard result submission on the league page instead.
            </p>
          </div>
        </div>
      )}

      {!isBlocked && showReplayAsProof && (
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-primary/25 bg-primary/5">
          {eligibleForReplayProof && !myReplayUrl?.trim() && (
            <div className="flex items-start gap-3 p-3 rounded-xl border border-amber-500/25 bg-amber-500/5 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                We could not resolve a broadcast archive that covers this match window (or it is
                still processing). Prefer a scoreboard screenshot or match video below; you can
                still try stream proof if a VOD becomes available.
              </p>
            </div>
          )}
          <div className="flex items-start gap-3">
            <Video className="size-5 shrink-0 text-primary mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-black font-heading tracking-tight">
                Use your stream replay as proof
              </p>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                {eligibleForReplayProof && !myReplayUrl?.trim() ? (
                  <>
                    Submitting uses your linked channel; if no valid VOD is tied to this match,
                    upload a <span className="font-semibold text-foreground/80">screenshot or video</span>{" "}
                    instead.
                  </>
                ) : (
                  <>
                    We submit your broadcast as{" "}
                    <span className="font-semibold text-foreground/80">stream proof</span>. If the VOD
                    is still processing, you can submit anyway — the archive is linked automatically
                    when ready. That is enough for your proof — a screenshot or video is optional.
                  </>
                )}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="default"
            className="w-full h-12 rounded-xl font-black uppercase tracking-wider"
            onClick={handleSubmitReplayProof}
            disabled={isSubmittingReplay}
          >
            {isSubmittingReplay ? (
              <>
                <Loader2 className="size-4 animate-spin mr-2" />
                Submitting…
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4 mr-2" />
                Submit replay as proof
              </>
            )}
          </Button>
        </div>
      )}

      {!isBlocked && hasStreamProofOnly && (
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-black font-heading tracking-tight text-emerald-800 dark:text-emerald-300">
                Stream proof on file
              </p>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                Your broadcast replay counts as your proof. You do not need to upload a screenshot or
                video unless an admin asks for more.
              </p>
            </div>
          </div>
        </div>
      )}

      {!isBlocked && hasFileProofOnFile && (
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-black font-heading tracking-tight text-emerald-800 dark:text-emerald-300">
                Screenshot / video proof on file
              </p>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                Your upload is saved. You do not need to submit again unless an admin requests more
                evidence.
              </p>
            </div>
          </div>
        </div>
      )}

      {!isBlocked && !hasStreamProofOnly && !hasFileProofOnFile && (
        <>
          {showReplayAsProof && (
            <p className="text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Or upload a file
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            {typeOptions.map((opt) => (
              <button
                key={opt.type}
                onClick={() => {
                  setSelectedType(opt.type);
                  setSelectedFile(null);
                }}
                className={cn(
                  "flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-300",
                  selectedType === opt.type
                    ? "border-primary bg-primary/5 shadow-inner"
                    : "border-border/50 bg-background/50 hover:border-primary/30 hover:bg-background"
                )}
              >
                <div className={cn(
                  "size-12 rounded-xl flex items-center justify-center transition-colors",
                  selectedType === opt.type ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                )}>
                  <opt.icon className="size-6" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="font-bold uppercase tracking-wider text-sm">{opt.label}</span>
                  <span className="text-[10px] text-muted-foreground text-center font-medium">
                    {opt.description}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="hidden"
          />

          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-14 rounded-2xl border-dashed border-2 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-colors text-muted-foreground hover:text-foreground font-bold"
          >
            <Upload className="size-5 mr-3" />
            {selectedFile ? <span className="text-foreground">{selectedFile.name}</span> : "Choose File"}
          </Button>

          {isLoading && uploadProgress > 0 && (
            <Progress value={uploadProgress} className="h-2 rounded-full" />
          )}

          <Button
            onClick={handleSubmit}
            disabled={!selectedFile || isLoading}
            className={cn(
              "w-full h-14 rounded-2xl font-black uppercase tracking-wider shadow-xl text-sm",
              deadlineState === "grace"
                ? "bg-amber-600 hover:bg-amber-500 shadow-amber-500/20"
                : "shadow-primary/20"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-5 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <CheckCircle2 className="size-5 mr-2" />
                {deadlineState === "grace" ? "Submit Late Proof" : "Submit Proof"}
              </>
            )}
          </Button>
        </>
      )}
    </div>
  );
}
