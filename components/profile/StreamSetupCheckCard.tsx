"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Loader2,
  Radio,
  Video,
  ExternalLink,
  Twitch,
  Youtube,
  PlayCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useLazyGetStreamCheckQuery,
  type StreamCheckResult,
} from "@/lib/redux/features/users/usersApiSlice";
import { twitchDashboardStreamSettingsUrl } from "@/lib/twitch";
import { showTwitchVodSetupToast } from "@/components/twitch/showTwitchVodSetupToast";

/**
 * Three-state indicator: success (green check), failure (red X), unknown / not
 * applicable (muted question mark). Kept tiny because we repeat it once per
 * checklist row.
 */
type Status = "ok" | "fail" | "unknown";

function StatusIcon({ status, className }: { status: Status; className?: string }) {
  if (status === "ok") {
    return (
      <CheckCircle2
        className={cn("size-5 text-emerald-500 shrink-0", className)}
        aria-label="OK"
      />
    );
  }
  if (status === "fail") {
    return (
      <XCircle
        className={cn("size-5 text-rose-500 shrink-0", className)}
        aria-label="Action required"
      />
    );
  }
  return (
    <HelpCircle
      className={cn("size-5 text-muted-foreground shrink-0", className)}
      aria-label="Unknown"
    />
  );
}

interface ChecklistRowProps {
  status: Status;
  label: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

function ChecklistRow({ status, label, detail, icon: Icon }: ChecklistRowProps) {
  return (
    <li className="flex items-start gap-3 py-2">
      <StatusIcon status={status} className="mt-0.5" />
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <Icon className="size-4 text-muted-foreground mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5 break-words">
            {detail}
          </p>
        </div>
      </div>
    </li>
  );
}

/**
 * Derive the per-row status from the API payload. Kept here (not in the
 * service) because it encodes UI-level decisions like "treat null as unknown
 * with a soft message instead of red".
 */
function deriveRows(result: StreamCheckResult): ChecklistRowProps[] {
  const rows: ChecklistRowProps[] = [];
  const t = result.twitch;

  rows.push({
    status: t.linked ? "ok" : "fail",
    icon: Twitch,
    label: "Twitch linked",
    detail: t.linked
      ? `Connected as ${t.displayName ?? t.login ?? "your Twitch account"}.`
      : "Connect Twitch from the Linked Connections section above so we can verify your streams.",
  });

  if (t.linked) {
    rows.push({
      status: t.error ? "unknown" : t.currentlyLive ? "ok" : "unknown",
      icon: Radio,
      label: "Twitch stream live right now",
      detail: t.error
        ? t.error
        : t.currentlyLive
          ? "We can see your stream live on Twitch. Great — kickoff will not be blocked by the stream gate."
          : "You're not currently streaming. Go live on Twitch when you want to verify the stream end-to-end.",
    });

    let vodStatus: Status;
    let vodDetail: string;
    if (t.error) {
      vodStatus = "unknown";
      vodDetail = "We could not reach Twitch to check your VOD history.";
    } else if (t.hasArchivedVods === true) {
      vodStatus = "ok";
      vodDetail = t.latestVodAt
        ? `VOD storage looks enabled — most recent broadcast saved on ${new Date(t.latestVodAt).toLocaleDateString()}.`
        : "VOD storage looks enabled.";
    } else if (t.hasArchivedVods === false) {
      vodStatus = "fail";
      vodDetail =
        "We found past broadcasts but no archived VODs — toggle Store past broadcasts and Always Publish VODs in your Twitch stream settings.";
    } else {
      vodStatus = "unknown";
      vodDetail =
        "No past broadcasts on record yet. After your first stream, come back and re-run this check.";
    }
    rows.push({
      status: vodStatus,
      icon: Video,
      label: "Twitch VOD storage",
      detail: vodDetail,
    });
  }

  rows.push({
    status: result.youtube.linked ? "ok" : "unknown",
    icon: Youtube,
    label: "YouTube linked (optional)",
    detail: result.youtube.linked
      ? `Connected to channel ${result.youtube.displayName ?? result.youtube.channelId}.`
      : "Optional — connect YouTube if you'd rather stream there.",
  });

  return rows;
}

/**
 * "Test my stream" card. Lives on the profile page so a player can verify
 * their Twitch / VOD setup *before* a match — solving the common feedback of
 * losing a match because something in their streaming config was off.
 */
export function StreamSetupCheckCard() {
  const [trigger, { data, isFetching, isError, error }] =
    useLazyGetStreamCheckQuery();
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const handleCheck = async () => {
    try {
      const result = await trigger().unwrap();
      setLastCheckedAt(result.checkedAt);
      const allOk =
        result.twitch.linked &&
        !result.twitch.error &&
        result.twitch.hasArchivedVods === true;
      if (allOk) {
        toast.success("Stream setup looks good");
      } else if (
        result.twitch.linked &&
        result.twitch.hasArchivedVods === false
      ) {
        toast.warning("VOD storage looks disabled on Twitch");
      } else {
        toast.info("Stream setup check complete");
      }
    } catch (e) {
      // RTK rejects throw the serialized error — surface a generic toast
      // and let the inline error state in the card explain.
      toast.error("Could not check stream setup", {
        description:
          (e as { data?: { message?: string } })?.data?.message ??
          "Please try again in a moment.",
      });
    }
  };

  const rows = data ? deriveRows(data) : null;
  const twitchLogin = data?.twitch.login ?? null;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="lg:w-1/3 space-y-2">
        <h2 className="text-lg font-bold font-heading text-foreground">
          Test My Stream
        </h2>
        <p className="text-sm text-muted-foreground font-medium">
          Verify your Twitch / VOD setup outside a match so you don&apos;t
          lose a fixture to a configuration problem.
        </p>
      </div>
      <div className="lg:w-2/3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary shrink-0">
              <PlayCircle className="size-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Pre-match readiness check</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {lastCheckedAt
                  ? `Last checked ${new Date(lastCheckedAt).toLocaleTimeString()}.`
                  : "Run this any time you change your stream setup."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={handleCheck}
            disabled={isFetching}
            className="rounded-xl font-bold h-10 gap-2"
          >
            {isFetching ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Checking…
              </>
            ) : data ? (
              "Re-run check"
            ) : (
              "Check my stream"
            )}
          </Button>
        </div>

        {isError && !rows && (
          <p className="text-xs text-rose-500 font-medium">
            {(error as { data?: { message?: string } } | undefined)?.data
              ?.message ?? "Stream check failed — please try again."}
          </p>
        )}

        {rows && (
          <>
            <ul className="divide-y divide-border/40">
              {rows.map((row) => (
                <ChecklistRow key={row.label} {...row} />
              ))}
            </ul>

            {data?.twitch.linked && (
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                {twitchLogin && (
                  <a
                    href={twitchDashboardStreamSettingsUrl(twitchLogin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-border/50 hover:border-primary hover:text-primary text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="size-4" />
                    Open Twitch stream settings
                  </a>
                )}
                {twitchLogin && data?.twitch.hasArchivedVods !== true && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => showTwitchVodSetupToast(twitchLogin)}
                    className="rounded-xl text-xs font-bold h-10"
                  >
                    Show VOD setup steps
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
