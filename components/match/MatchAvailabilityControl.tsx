"use client";

import { useMemo } from "react";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useGetMatchAvailabilityQuery,
  useSetMatchAvailabilityMutation,
  type MatchAvailabilityStatus,
} from "@/lib/redux/features/matches/matchesApiSlice";

type Size = "sm" | "md";

const OPTIONS: Array<{
  status: MatchAvailabilityStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Tailwind utilities for the selected state. */
  selectedClass: string;
  /** Tailwind utilities for the unselected state border-only chip. */
  idleClass: string;
}> = [
  {
    status: "AVAILABLE",
    label: "I'm available",
    icon: CheckCircle2,
    selectedClass:
      "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400",
    idleClass: "border-border/50 hover:border-emerald-500/40 hover:text-emerald-500",
  },
  {
    status: "RUNNING_LATE",
    label: "Running late",
    icon: Clock,
    selectedClass:
      "bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400",
    idleClass: "border-border/50 hover:border-amber-500/40 hover:text-amber-500",
  },
  {
    status: "TENTATIVE",
    label: "Not sure",
    icon: HelpCircle,
    selectedClass:
      "bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-sky-400",
    idleClass: "border-border/50 hover:border-sky-500/40 hover:text-sky-500",
  },
  {
    status: "UNAVAILABLE",
    label: "Can't make it",
    icon: XCircle,
    selectedClass:
      "bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400",
    idleClass: "border-border/50 hover:border-rose-500/40 hover:text-rose-500",
  },
];

interface MatchAvailabilityControlProps {
  matchId: string;
  /** Current logged-in user id — used to find their own confirmation in the pair. */
  selfUserId: string;
  /** Opponent user id — used to render the opponent's confirmation chip. */
  opponentUserId: string;
  opponentName: string;
  /** "sm" hides labels on small screens; "md" is the default size. */
  size?: Size;
  /** Optional title; pass `null` to hide entirely. */
  title?: string | null;
  className?: string;
}

function describeOpponent(
  status: MatchAvailabilityStatus | null,
  opponentName: string,
): { label: string; tone: "ok" | "warn" | "muted" } {
  switch (status) {
    case "AVAILABLE":
      return { label: `${opponentName} confirmed they're available.`, tone: "ok" };
    case "RUNNING_LATE":
      return { label: `${opponentName} flagged they'll be running late.`, tone: "warn" };
    case "TENTATIVE":
      return { label: `${opponentName} is tentative about kickoff.`, tone: "warn" };
    case "UNAVAILABLE":
      return {
        label: `${opponentName} marked themselves unavailable — consider raising a reschedule request.`,
        tone: "warn",
      };
    default:
      return {
        label: `Waiting on ${opponentName} to confirm availability.`,
        tone: "muted",
      };
  }
}

/**
 * Reusable availability self-report widget. Drops into the match-room waiting
 * card, the league fixture row, and the dashboard "current game" prompt.
 *
 * Renders four chips and surfaces the opponent's last confirmation underneath
 * so both players always know where they stand.
 */
export function MatchAvailabilityControl({
  matchId,
  selfUserId,
  opponentUserId,
  opponentName,
  size = "md",
  title = "Confirm availability",
  className,
}: MatchAvailabilityControlProps) {
  const { data, isLoading } = useGetMatchAvailabilityQuery(matchId);
  const [setAvailability, { isLoading: isSaving }] =
    useSetMatchAvailabilityMutation();

  const selfStatus = useMemo<MatchAvailabilityStatus | null>(() => {
    if (!data) return null;
    if (data.player1?.userId === selfUserId) return data.player1.status;
    if (data.player2?.userId === selfUserId) return data.player2.status;
    return null;
  }, [data, selfUserId]);

  const opponentStatus = useMemo<MatchAvailabilityStatus | null>(() => {
    if (!data) return null;
    if (data.player1?.userId === opponentUserId) return data.player1.status;
    if (data.player2?.userId === opponentUserId) return data.player2.status;
    return null;
  }, [data, opponentUserId]);

  const handleSelect = async (status: MatchAvailabilityStatus) => {
    if (status === selfStatus) return;
    try {
      await setAvailability({ matchId, status }).unwrap();
      toast.success("Availability updated");
    } catch (err) {
      toast.error("Could not update availability", {
        description:
          (err as { data?: { message?: string } })?.data?.message ??
          "Please try again in a moment.",
      });
    }
  };

  const opponentSummary = describeOpponent(opponentStatus, opponentName);

  return (
    <div className={cn("space-y-3", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3">
          <p
            className={cn(
              "font-bold text-foreground",
              size === "sm" ? "text-xs" : "text-sm",
            )}
          >
            {title}
          </p>
          {isLoading && (
            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map(({ status, label, icon: Icon, selectedClass, idleClass }) => {
          const selected = selfStatus === status;
          return (
            <Button
              key={status}
              type="button"
              variant="outline"
              size={size === "sm" ? "sm" : "default"}
              disabled={isSaving}
              onClick={() => handleSelect(status)}
              aria-pressed={selected}
              className={cn(
                "gap-2 rounded-xl border-2 text-xs font-bold transition-colors",
                size === "sm" ? "h-8 px-3" : "h-10 px-4",
                selected ? selectedClass : idleClass,
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className={size === "sm" ? "hidden sm:inline" : ""}>
                {label}
              </span>
            </Button>
          );
        })}
      </div>
      <p
        className={cn(
          "text-xs font-medium",
          opponentSummary.tone === "ok" && "text-emerald-600 dark:text-emerald-400",
          opponentSummary.tone === "warn" && "text-amber-600 dark:text-amber-400",
          opponentSummary.tone === "muted" && "text-muted-foreground",
        )}
      >
        {opponentSummary.label}
      </p>
    </div>
  );
}
