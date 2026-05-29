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
      <DialogContent className="max-w-md overflow-hidden rounded-[2rem] border-border/40 bg-background p-6 sm:p-8 shadow-2xl sm:max-w-lg">
        <DialogHeader className="text-left space-y-3">
          <DialogTitle className="text-2xl font-black font-heading tracking-tight">
            {showEditor ? (hasGametag ? "Update your gametag" : "Add your gametag") : "Confirm your gametag"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Your opponent needs this EA FC handle to add you before kick off. Please double-check your spelling and symbols.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : showEditor ? (
            <div className="space-y-3">
              <label htmlFor="match-room-gametag" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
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
                className="h-14 w-full rounded-xl border border-border/50 bg-transparent px-4 text-lg font-medium transition-all placeholder:text-muted-foreground/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                placeholder="Your Gamertag"
                aria-invalid={!!error}
              />
              <div className="flex items-center justify-between gap-3 text-xs">
                <p className={error ? "font-medium text-destructive" : "text-muted-foreground"}>
                  {error ?? "No spaces allowed."}
                </p>
                <span className="shrink-0 font-mono text-muted-foreground">
                  {value.trim().length}/{GAMETAG_MAX_LEN}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current EA / PSN ID</p>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border/40 bg-muted/10 px-5 py-4">
                <p className="min-w-0 truncate text-xl font-bold tracking-tight text-foreground">{currentGametag}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="shrink-0 rounded-lg font-bold text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="size-3.5 mr-1.5" /> Edit
                </Button>
              </div>
            </div>
          )}
        </div>

        {!isLoading && (
          <DialogFooter className="gap-3 sm:gap-3 pt-4">
            {showEditor ? (
              <>
                {hasGametag && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setIsEditing(false);
                      setError(null);
                    }}
                    disabled={isSaving}
                    className="rounded-xl font-bold h-12 px-6"
                  >
                    Cancel
                  </Button>
                )}
                <Button type="button" onClick={() => void handleSave()} disabled={isSaving} className="rounded-xl font-bold h-12 px-8 w-full sm:w-auto">
                  {isSaving ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                  Save gametag
                </Button>
              </>
            ) : (
              <Button type="button" onClick={handleConfirm} className="w-full rounded-xl font-bold h-14 text-base">
                Yes, this is correct
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
