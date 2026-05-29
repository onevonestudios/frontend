"use client";

import { useEffect, useState } from "react";
import {
  useGetMeQuery,
  useUpdateProfileMutation,
} from "@/lib/redux/features/users/usersApiSlice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Gamepad2, CheckCircle2, Pencil, ShieldCheck, UserPlus } from "lucide-react";

const GAMETAG_MIN_LEN = 2;
const GAMETAG_MAX_LEN = 50;

/** Mirrors the backend `zodEaPsnDisplayName` rules so we fail fast before hitting the API. */
export function validateGametag(raw: string): string | null {
  const value = raw.trim();
  if (value.length < GAMETAG_MIN_LEN) return "EA / PSN ID must be at least 2 characters";
  if (value.length > GAMETAG_MAX_LEN) return "EA / PSN ID must be at most 50 characters";
  if (/\s/.test(value)) return "EA / PSN ID cannot contain spaces";
  return null;
}

function parseApiError(err: unknown): string {
  const e = err as {
    data?: { message?: string | { message?: string } };
  };
  const m = e?.data?.message;
  if (typeof m === "string") return m;
  if (m && typeof m === "object" && typeof m.message === "string") return m.message;
  return "Could not save your gametag. Please try again.";
}

interface MatchRoomGametagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called once the user confirms (or successfully saves) their gametag. */
  onConfirmed: (gametag: string) => void;
}

/**
 * Pre-match checklist gate: confirms the user's gametag (EA / PSN ID) — the handle the
 * opponent uses to add them on EA FC — or collects it when missing.
 */
export function MatchRoomGametagDialog({
  open,
  onOpenChange,
  onConfirmed,
}: MatchRoomGametagDialogProps) {
  const { data: user, isLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  const currentGametag = user?.profile?.displayName?.trim() ?? "";
  const hasGametag = currentGametag.length > 0;

  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Reset local state whenever the dialog (re)opens or the loaded gametag changes.
  // When no gametag exists we drop straight into collect/edit mode.
  useEffect(() => {
    if (!open) return;
    setValue(currentGametag);
    setIsEditing(!hasGametag);
    setError(null);
  }, [open, currentGametag, hasGametag]);

  const handleConfirm = () => {
    onConfirmed(currentGametag);
    onOpenChange(false);
  };

  const handleSave = async () => {
    const trimmed = value.trim();
    const validationError = validateGametag(trimmed);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      await updateProfile({ displayName: trimmed }).unwrap();
      toast.success("Gametag saved");
      onConfirmed(trimmed);
      onOpenChange(false);
    } catch (err) {
      toast.error(parseApiError(err));
    }
  };

  const showEditor = isEditing || !hasGametag;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden rounded-2xl border-border/50 bg-card p-0 shadow-2xl sm:max-w-lg">
        <div className="relative border-b border-border/50 bg-gradient-to-br from-primary/10 via-background to-background px-6 py-6">
          <div className="absolute right-14 top-6 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-primary">
            Required
          </div>
          <DialogHeader className="max-w-[82%] text-left">
            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-sm">
              <Gamepad2 className="size-6" />
            </div>
            <DialogTitle className="font-heading text-2xl font-black tracking-tight">
              {showEditor ? (hasGametag ? "Update your gametag" : "Add your gametag") : "Confirm your gametag"}
            </DialogTitle>
            <DialogDescription className="pt-1 text-sm font-medium leading-relaxed text-muted-foreground">
              Your opponent needs this EA FC handle to add you before kick off.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div className="flex gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-bold text-foreground">Double-check spelling and symbols.</p>
              <p className="mt-1 text-muted-foreground">
                This should be your exact <strong className="text-foreground">EA / PSN ID</strong>, with no spaces.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center rounded-2xl border border-border/50 bg-muted/20 py-10">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : showEditor ? (
            <div className="space-y-3">
              <label htmlFor="match-room-gametag" className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">
                EA / PSN ID
              </label>
              <input
                id="match-room-gametag"
                value={value}
                autoFocus
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSave();
                }}
                className="h-14 w-full rounded-2xl border-2 border-border/60 bg-background px-4 text-base font-black tracking-tight shadow-sm transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:ring-0"
                placeholder="Your Gamertag"
                aria-invalid={!!error}
              />
              <div className="flex items-center justify-between gap-3 text-xs">
                <p className={error ? "font-bold text-destructive" : "font-medium text-muted-foreground"}>
                  {error ?? "2-50 characters. Spaces are not allowed."}
                </p>
                <span className="shrink-0 font-mono font-bold text-muted-foreground">
                  {value.trim().length}/{GAMETAG_MAX_LEN}
                </span>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border/50 bg-background shadow-sm">
              <div className="border-b border-border/50 bg-muted/30 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current EA / PSN ID</p>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <p className="min-w-0 truncate font-heading text-2xl font-black tracking-tight text-foreground">{currentGametag}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="shrink-0 rounded-xl font-bold"
                >
                  <Pencil className="size-4 mr-1" /> Edit
                </Button>
              </div>
            </div>
          )}
        </div>

        {!isLoading && (
          <DialogFooter className="gap-2 border-t border-border/50 bg-muted/20 px-6 py-4 sm:gap-2">
            {showEditor ? (
              <>
                {hasGametag && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setError(null);
                    }}
                    disabled={isSaving}
                    className="rounded-xl font-bold"
                  >
                    Cancel
                  </Button>
                )}
                <Button type="button" onClick={() => void handleSave()} disabled={isSaving} className="rounded-xl font-bold shadow-sm">
                  {isSaving ? <Loader2 className="size-4 animate-spin mr-2" /> : <UserPlus className="size-4 mr-2" />}
                  Save gametag
                </Button>
              </>
            ) : (
              <Button type="button" onClick={handleConfirm} className="w-full rounded-xl font-black shadow-sm sm:w-auto">
                <CheckCircle2 className="size-4 mr-2" /> Yes, this is correct
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
