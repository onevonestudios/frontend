"use client";

import { MobilePipeline, MobileReports, mobileApprovalScore } from "./MobileReview";
import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  Suspense,
  type ReactNode,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
  useGetReviewQueueQuery,
  useGetAdminMatchRoomPipelineQuery,
  useSearchAdminMatchRoomsQuery,
  useRefreshAdminReplayLinksMutation,
  useRerunAdminVodAnalysisMutation,
  useUpdateStreamVodKickoffOffsetMutation,
  useMakeReviewDecisionMutation,
  useReassessMatchRiskMutation,
  useGetMatchReviewPipelineConfigQuery,
  type ReviewQueueItem,
  type AdminMatchSearchItem,
  type MatchStreamReviewDto,
  type RiskFactorDto,
} from "@/lib/redux/features/match-review/matchReviewApiSlice";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  CheckCircle2,
  AlertTriangle,
  Shield,
  Clock,
  Image,
  Video,
  Loader2,
  Eye,
  Activity,
  Trophy,
  Gamepad2,
  Calendar,
  ExternalLink,
  ChevronDown,
  RefreshCw,
  Sparkles,
  Gavel,
  Search,
  ScrollText,
  Flag,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { format } from "date-fns";
import { kitSwatchStyle } from "@/components/match-room/kit-color-presets";
import { sideAndKitLine } from "@/components/match-room/match-room-presentation-display";

type ReviewMatchRoom = ReviewQueueItem["matchRoom"];

/** Twitch/YouTube rows are the only platforms the VOD worker analyzes. */
function hasTwitchOrYoutubeStreamRow(
  room: ReviewMatchRoom,
  playerId: string,
): boolean {
  return room.streams.some((s) => {
    if (s.playerId !== playerId) return false;
    const p = String(s.platform).toUpperCase();
    return p === "TWITCH" || p === "YOUTUBE";
  });
}

const LOOKUP_MATCH_STATUS_OPTIONS = [
  "SCHEDULED",
  "ROOM_ACTIVE",
  "IN_PROGRESS",
  "PENDING_PROOF",
  "COMPLETED",
  "CANCELLED",
  "POSTPONED",
] as const;

const LOOKUP_ROOM_STATUS_OPTIONS = [
  "WAITING",
  "ACTIVE",
  "EXPIRED",
  "COMPLETED",
] as const;

const LOOKUP_REVIEW_OPTIONS = [
  { value: "", label: "Any review" },
  { value: "NONE", label: "No review row" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ESCALATED", label: "Escalated" },
  { value: "INFO_REQUESTED", label: "Info requested" },
] as const;

type PipelineActionLogEntry = {
  id: string;
  at: string;
  kind: "replay_refresh" | "vod_requeue";
  title: string;
  lines: string[];
};

function PipelineActionLogPanel({
  entries,
  onClear,
}: {
  entries: PipelineActionLogEntry[];
  onClear: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  if (entries.length === 0) return null;
  return (
    <div className="rounded-2xl border border-border/50 bg-muted/15 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 border-b border-border/40 bg-muted/10">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex flex-1 min-w-0 items-center gap-2 text-left hover:opacity-90"
        >
          <ScrollText className="size-4 shrink-0 text-primary" />
          <span className="text-sm font-bold truncate">Pipeline action log</span>
          <Badge variant="secondary" className="text-[10px] shrink-0">
            {entries.length}
          </Badge>
          <ChevronDown
            className={`size-4 shrink-0 text-muted-foreground transition-transform ml-auto ${expanded ? "rotate-180" : ""}`}
          />
        </button>
        <Button type="button" variant="ghost" size="sm" className="h-8 text-xs shrink-0" onClick={onClear}>
          Clear
        </Button>
      </div>
      {expanded ? (
        <div className="max-h-72 overflow-y-auto p-3 space-y-3 text-xs">
          {entries.map((e) => (
            <div
              key={e.id}
              className="rounded-lg border border-border/30 bg-background/50 p-2.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  {e.title}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground/90">{e.at}</span>
              </div>
              <pre className="whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-foreground/90">
                {e.lines.join("\n")}
              </pre>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function streamPlatformLabel(platform: string | null | undefined): string | null {
  if (!platform) return null;
  if (platform === "TWITCH") return "Twitch";
  if (platform === "YOUTUBE") return "YouTube";
  return platform;
}

/**
 * `broadcastReplayUrl` is YouTube when the room has a featured video id; otherwise it falls back to
 * the first resolved player replay (often Twitch VOD). Label from the URL host.
 */
function featuredBroadcastLabelFromUrl(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return "Featured broadcast (YouTube)";
  }
  if (lower.includes("twitch.tv")) {
    return "Featured broadcast (Twitch)";
  }
  return "Featured broadcast";
}

/** Stream gate: platform + channel/handle from room, when the player used the gate. */
function gateChannelDescription(room: ReviewMatchRoom, playerSlot: 1 | 2): string | null {
  const platform =
    playerSlot === 1 ? room.player1StreamPlatform : room.player2StreamPlatform;
  const subject =
    playerSlot === 1 ? room.player1StreamSubject : room.player2StreamSubject;
  const pl = streamPlatformLabel(platform);
  const ch = subject?.replace(/^#/, "").trim() ?? "";
  if (pl && ch) return `${pl} · ${ch}`;
  if (pl) return pl;
  if (ch) return ch;
  return null;
}

function gateChannelForPlayerId(room: ReviewMatchRoom, playerId: string): string | null {
  if (playerId === room.match.player1Id) return gateChannelDescription(room, 1);
  if (playerId === room.match.player2Id) return gateChannelDescription(room, 2);
  return null;
}

function channelHintFromSubmittedStream(stream: MatchStreamReviewDto): string | null {
  const url = stream.streamUrl?.trim() ?? "";
  if (!url) return null;
  try {
    if (stream.platform === "TWITCH") {
      const m = url.match(/twitch\.tv\/([^/?#]+)/i);
      const login = m?.[1]?.toLowerCase();
      return login && login !== "videos" ? login : null;
    }
    if (stream.platform === "YOUTUBE") {
      const host = new URL(url.startsWith("http") ? url : `https://${url}`).hostname;
      if (host.includes("youtu.be")) {
        return null;
      }
      const ch = new URL(url.startsWith("http") ? url : `https://${url}`).pathname
        .replace(/^\/(channel\/|c\/|user\/|@)?/i, "")
        .split("/")
        .filter(Boolean)[0];
      return ch || null;
    }
  } catch {
    return null;
  }
  return null;
}

function decisionBadge(decision: string | null | undefined) {
  if (decision == null || decision === "") {
    return (
      <Badge variant="outline" className="rounded-md text-muted-foreground">
        No review
      </Badge>
    );
  }
  switch (decision) {
    case "PENDING":
      return <Badge variant="outline" className="rounded-md">Pending</Badge>;
    case "APPROVED":
      return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 rounded-md">Approved</Badge>;
    case "REJECTED":
      return <Badge variant="destructive" className="rounded-md">Rejected</Badge>;
    case "ESCALATED":
      return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20 rounded-md">Escalated</Badge>;
    case "INFO_REQUESTED":
      return <Badge variant="secondary" className="rounded-md">Info Requested</Badge>;
    default:
      return <Badge variant="outline" className="rounded-md">{decision}</Badge>;
  }
}

function riskBadge(score: number | undefined) {
  if (score === undefined || score === null) return <span className="text-muted-foreground">-</span>;
  if (score <= 30) return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 rounded-md">{score}</Badge>;
  if (score <= 50) return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20 rounded-md">{score}</Badge>;
  if (score <= 70) return <Badge className="bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20 hover:bg-orange-500/20 rounded-md">{score}</Badge>;
  return <Badge variant="destructive" className="rounded-md">{score}</Badge>;
}

function proofIcon(type: string) {
  if (type === "SCREENSHOT") return <Image className="h-3.5 w-3.5" />;
  if (type === "VIDEO") return <Video className="h-3.5 w-3.5" />;
  return <Shield className="h-3.5 w-3.5" />;
}

function formatStreamDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return format(new Date(iso), "MMM d, yyyy HH:mm:ss");
  } catch {
    return iso;
  }
}

function summaryNum(v: unknown): number | null {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return v;
}

function parseStreamAnalysisSummary(
  stream: MatchStreamReviewDto,
): Record<string, unknown> | null {
  const s = stream.contentAnalysisSummary;
  if (!s || typeof s !== "object") return null;
  return s as Record<string, unknown>;
}

type VodStreamLogRow = {
  id: string;
  playerLabel: string;
  platform: string;
  urlValidation: string;
  contentStatus: string;
  hudLine: string;
  mappedLine: string;
  usedAgentFallback: boolean;
  verificationCode: string;
  matchesLiveLine: string;
  hudSelectionReason: string | null;
  validationError: string | null;
  contentError: string | null;
};

function formatHudSelectionReason(reason: string | null | undefined): string {
  switch (reason) {
    case "NONE": return "No HUD";
    case "TIMELINE_ONLY": return "Timeline only";
    case "AGENT_ONLY": return "Agent (fallback)";
    case "BOTH_AGREE_USE_TIMELINE": return "Timeline ✓ agent";
    case "DISAGREE_PREFER_AGENT_HIGH_CONFIDENCE": return "Agent (high conf)";
    case "DISAGREE_PREFER_AGENT_TIMELINE_NOT_MONOTONIC": return "Agent (timeline bad)";
    case "DISAGREE_PREFER_AGENT_TIMELINE_SPARSE": return "Agent (sparse)";
    case "DISAGREE_PREFER_TIMELINE_MONOTONIC": return "Timeline (agent low)";
    case "DISAGREE_UNRESOLVED_AGENT_WEAK": return "Unresolved";
    default: return reason ?? "—";
  }
}

type VodRoomRollup = {
  consensusHud: { home: number; away: number } | null;
  consensusFixture: { p1: number; p2: number } | null;
  hudConflict: boolean;
  fixtureConflict: boolean;
  dualStreamDivergent: boolean;
  streamRows: VodStreamLogRow[];
};

function sameHud(
  a: { home: number; away: number },
  b: { home: number; away: number },
): boolean {
  return a.home === b.home && a.away === b.away;
}

function sameFixture(
  a: { p1: number; p2: number },
  b: { p1: number; p2: number },
): boolean {
  return a.p1 === b.p1 && a.p2 === b.p2;
}

function mapHudToFixture(
  room: ReviewMatchRoom,
  homeScore: number,
  awayScore: number,
): { p1: number; p2: number } | null {
  if (room.player1Side === "HOME") {
    return { p1: homeScore, p2: awayScore };
  }
  if (room.player1Side === "AWAY") {
    return { p1: awayScore, p2: homeScore };
  }
  if (room.player2Side === "HOME") {
    return { p1: awayScore, p2: homeScore };
  }
  if (room.player2Side === "AWAY") {
    return { p1: homeScore, p2: awayScore };
  }
  return null;
}

/** Aggregate VOD timeline / validation across streams for the review modal. */
function rollupVodAnalysisForRoom(
  room: ReviewMatchRoom,
  p1Name: string,
  p2Name: string,
): VodRoomRollup {
  const streams = [...(room.streams ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  let dualStreamDivergent = false;
  const hudFromCompleted: { home: number; away: number }[] = [];
  const fixtureFromCompleted: { p1: number; p2: number }[] = [];
  const streamRows: VodStreamLogRow[] = [];

  for (const stream of streams) {
    const sum = parseStreamAnalysisSummary(stream);
    if (sum?.dualStreamDivergent === true) {
      dualStreamDivergent = true;
    }

    const playerLabel =
      stream.playerId === room.match.player1Id ? p1Name : p2Name;
    const fh = sum ? summaryNum(sum.finalHomeScore) : null;
    const fa = sum ? summaryNum(sum.finalAwayScore) : null;
    const rp1 = sum ? summaryNum(sum.resolvedPlayer1Score) : null;
    const rp2 = sum ? summaryNum(sum.resolvedPlayer2Score) : null;
    const ah = sum ? summaryNum(sum.agentFinalHomeScore) : null;
    const aa = sum ? summaryNum(sum.agentFinalAwayScore) : null;
    const agentConf = sum ? summaryNum(sum.agentConfidence) : null;
    const agentMapped =
      ah != null && aa != null ? mapHudToFixture(room, ah, aa) : null;

    const completed = stream.contentAnalysisStatus === "COMPLETED";
    if (completed && fh != null && fa != null) {
      hudFromCompleted.push({ home: fh, away: fa });
    }
    if (completed && rp1 != null && rp2 != null) {
      fixtureFromCompleted.push({ p1: rp1, p2: rp2 });
    } else if (completed && fh != null && fa != null) {
      const mappedFromHud = mapHudToFixture(room, fh, fa);
      if (mappedFromHud) fixtureFromCompleted.push(mappedFromHud);
    } else if (completed && agentMapped) {
      fixtureFromCompleted.push(agentMapped);
    }

    const usedAgentFallback = fh == null && fa == null && ah != null && aa != null;
    const hudLine =
      fh != null && fa != null
        ? `${fh} – ${fa}`
        : usedAgentFallback
          ? `${ah} – ${aa} (agent${agentConf != null ? ` ${Math.round(agentConf * 100)}%` : ""})`
          : "—";
    let mappedLine = "—";
    if (rp1 != null && rp2 != null) {
      mappedLine = `${rp1} – ${rp2}`;
    } else if (usedAgentFallback && agentMapped) {
      mappedLine = `${agentMapped.p1} – ${agentMapped.p2} (agent)`;
    } else if (fh != null && fa != null) {
      mappedLine = "Unmapped (need both sides)";
    }

    const vc =
      sum?.verificationCodeFound === true
        ? "Yes"
        : sum?.verificationCodeFound === false
          ? "No"
          : "—";
    const vm =
      sum?.vodScoreMatchesLive === true
        ? "Yes"
        : sum?.vodScoreMatchesLive === false
          ? "No"
          : "—";
    const hudSelectionReason =
      sum && typeof sum.finalHudSelectionReason === "string"
        ? sum.finalHudSelectionReason
        : null;

    streamRows.push({
      id: stream.id,
      playerLabel,
      platform: stream.platform,
      urlValidation: stream.validationStatus,
      contentStatus: stream.contentAnalysisStatus ?? "—",
      hudLine,
      mappedLine,
      usedAgentFallback,
      verificationCode: vc,
      matchesLiveLine: vm,
      hudSelectionReason,
      validationError: stream.validationError ?? null,
      contentError: stream.contentAnalysisError ?? null,
    });
  }

  let consensusHud: { home: number; away: number } | null = null;
  let hudConflict = false;
  if (hudFromCompleted.length > 0) {
    const first = hudFromCompleted[0]!;
    const allMatch = hudFromCompleted.every((h) => sameHud(h, first));
    consensusHud = allMatch ? first : null;
    hudConflict = !allMatch && hudFromCompleted.length > 1;
  }

  let consensusFixture: { p1: number; p2: number } | null = null;
  let fixtureConflict = false;
  if (fixtureFromCompleted.length > 0) {
    const first = fixtureFromCompleted[0]!;
    const allMatch = fixtureFromCompleted.every((f) => sameFixture(f, first));
    consensusFixture = allMatch ? first : null;
    fixtureConflict = !allMatch && fixtureFromCompleted.length > 1;
  }

  return {
    consensusHud,
    consensusFixture,
    hudConflict,
    fixtureConflict,
    dualStreamDivergent,
    streamRows,
  };
}

function VodStreamValidationSummaryPanel({
  room,
  p1Name,
  p2Name,
}: {
  room: ReviewMatchRoom;
  p1Name: string;
  p2Name: string;
}) {
  const rollup = useMemo(
    () => rollupVodAnalysisForRoom(room, p1Name, p2Name),
    [room, p1Name, p2Name],
  );

  if (!room.streams?.length) {
    return (
      <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm">
        <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
          <Video className="size-5 text-violet-500" />
          VOD &amp; stream validation
        </h4>
        <p className="text-sm text-muted-foreground">
          No stream URLs on this room — nothing to analyze. Replay/VOD cards above may still apply
          when the gate linked a channel without a row here.
        </p>
      </div>
    );
  }

  const liveP1 = room.livePlayer1Score;
  const liveP2 = room.livePlayer2Score;
  const vodDiffersFromLive =
    rollup.consensusFixture != null &&
    (rollup.consensusFixture.p1 !== liveP1 || rollup.consensusFixture.p2 !== liveP2);

  return (
    <div className="p-5 rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] shadow-sm space-y-4">
      <div>
        <h4 className="font-bold text-lg flex items-center gap-2">
          <Video className="size-5 text-violet-600 dark:text-violet-400" />
          VOD &amp; stream validation
        </h4>
        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
          Timeline OCR on the broadcast VOD: HUD home/away, then mapping to P1–P2 using room sides.
          URL validation (VALID/INVALID) is separate from content analysis status.
        </p>
      </div>

      {rollup.dualStreamDivergent ? (
        <div className="rounded-lg border border-destructive/35 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">
          Dual-stream divergent — do not treat derived scores as authoritative until re-analysis or
          manual review.
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border/50 bg-background/80 p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
            HUD final (consensus)
          </p>
          <p className="text-2xl font-black font-heading mt-1 tabular-nums">
            {rollup.consensusHud
              ? `${rollup.consensusHud.home} – ${rollup.consensusHud.away}`
              : rollup.hudConflict
                ? "Conflict"
                : "—"}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">Broadcast home – away</p>
        </div>
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
            Derived P1 – P2
          </p>
          <p className="text-2xl font-black font-heading mt-1 tabular-nums text-violet-900 dark:text-violet-100">
            {rollup.consensusFixture
              ? `${rollup.consensusFixture.p1} – ${rollup.consensusFixture.p2}`
              : rollup.fixtureConflict
                ? "Conflict"
                : "—"}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">From VOD + sides</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-background/80 p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
            Room live (input)
          </p>
          <p className="text-2xl font-black font-heading mt-1 tabular-nums">
            {liveP1} – {liveP2}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">End-match form</p>
        </div>
      </div>

      {vodDiffersFromLive ? (
        <p className="text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
          Derived VOD score (P1–P2) differs from room live input. System confirmation prefers VOD
          when analysis passes quality rules; use Approve scores below to override if needed.
        </p>
      ) : null}

      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
          Per-stream log
        </p>
        <div className="rounded-xl border border-border/50 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[10px] uppercase whitespace-nowrap">Player</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">URL</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">Content</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">HUD final</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">Mapped P1–P2</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">HUD source</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">Code</TableHead>
                <TableHead className="text-[10px] uppercase whitespace-nowrap">Vs live</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rollup.streamRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-xs font-medium whitespace-nowrap max-w-[8rem] truncate">
                    {row.playerLabel}
                  </TableCell>
                  <TableCell className="text-xs font-mono whitespace-nowrap">{row.urlValidation}</TableCell>
                  <TableCell className="text-xs font-mono whitespace-nowrap">{row.contentStatus}</TableCell>
                  <TableCell className="text-xs font-mono whitespace-nowrap">
                    {row.hudLine}
                  </TableCell>
                  <TableCell className="text-xs font-mono whitespace-nowrap">
                    {row.mappedLine}
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap">
                    <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      row.hudSelectionReason?.startsWith("AGENT")
                        ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : row.hudSelectionReason === "DISAGREE_UNRESOLVED_AGENT_WEAK"
                          ? "bg-destructive/10 text-destructive"
                          : row.hudSelectionReason === "NONE" || row.hudSelectionReason == null
                            ? "bg-muted text-muted-foreground"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    }`}>
                      {formatHudSelectionReason(row.hudSelectionReason)}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{row.verificationCode}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{row.matchesLiveLine}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {rollup.streamRows.some((r) => r.validationError || r.contentError) ? (
          <ul className="mt-2 space-y-1 text-[11px] text-destructive/90">
            {rollup.streamRows.flatMap((row) => {
              const items: ReactNode[] = [];
              if (row.validationError) {
                items.push(
                  <li key={`${row.id}-val`}>
                    <span className="font-bold">{row.playerLabel} URL:</span> {row.validationError}
                  </li>,
                );
              }
              if (row.contentError) {
                items.push(
                  <li key={`${row.id}-vod`}>
                    <span className="font-bold">{row.playerLabel} VOD:</span> {row.contentError}
                  </li>,
                );
              }
              return items;
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function VodAnalysisDiagnosticsPanel({
  room,
  p1Name,
  p2Name,
}: {
  room: ReviewMatchRoom;
  p1Name: string;
  p2Name: string;
}) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [jsonOpenByStream, setJsonOpenByStream] = useState<Record<string, boolean>>({});

  const rollup = useMemo(
    () => rollupVodAnalysisForRoom(room, p1Name, p2Name),
    [room, p1Name, p2Name],
  );
  const vodJob = room.vodAnalysisJobs?.[0];

  const streamsSorted = useMemo(() => {
    const list = [...(room.streams ?? [])];
    const pri = (platform: string) =>
      platform === "TWITCH" || platform === "YOUTUBE" ? 0 : 1;
    list.sort((a, b) => pri(a.platform) - pri(b.platform) || a.id.localeCompare(b.id));
    return list;
  }, [room.streams]);

  const targetLabel =
    vodJob?.targetPlayerId === room.match.player1Id
      ? p1Name
      : vodJob?.targetPlayerId === room.match.player2Id
        ? p2Name
        : vodJob?.targetPlayerId
          ? vodJob.targetPlayerId
          : null;

  const copyJson = useCallback(async (json: string, label: string) => {
    try {
      await navigator.clipboard.writeText(json);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }, []);

  const sidesSet =
    room.player1Side != null ||
    room.player2Side != null;

  return (
    <div className="p-5 rounded-2xl border border-slate-500/25 bg-slate-500/[0.04] shadow-sm space-y-4">
      <button
        type="button"
        onClick={() => setDetailOpen(!detailOpen)}
        className="flex w-full items-start justify-between gap-3 text-left"
      >
        <div>
          <h4 className="font-bold text-lg flex items-center gap-2">
            <ScrollText className="size-5 text-slate-600 dark:text-slate-400" />
            VOD analysis diagnostics
          </h4>
          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
            Full worker job row, per-stream URL/VOD errors, and raw{" "}
            <span className="font-mono text-[10px]">contentAnalysisSummary</span> JSON from the
            database — use this when scores look wrong or analysis failed silently.
          </p>
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-muted-foreground transition-transform mt-1 ${
            detailOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {detailOpen && (
        <div className="space-y-5 pt-1 border-t border-border/40">
          <div className="rounded-xl border border-border/50 bg-background/60 p-3 text-xs space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Rollup interpretation
            </p>
            <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground leading-snug">
              <li>
                <span className="font-semibold text-foreground">HUD consensus:</span>{" "}
                {rollup.hudConflict
                  ? "Streams disagree on broadcast home–away — check each stream JSON below."
                  : rollup.consensusHud
                    ? `All completed analyses agree on ${rollup.consensusHud.home}–${rollup.consensusHud.away} (home–away).`
                    : "No completed HUD pair extracted from summaries yet."}
              </li>
              <li>
                <span className="font-semibold text-foreground">P1–P2 mapping:</span>{" "}
                {rollup.fixtureConflict
                  ? "Mapped scores conflict between streams or mapping paths."
                  : rollup.consensusFixture
                    ? `Consensus ${rollup.consensusFixture.p1}–${rollup.consensusFixture.p2} for ${p1Name}–${p2Name}.`
                    : sidesSet
                      ? "No mapped P1–P2 yet — HUD may be missing or sides could not map HUD to players."
                      : "Neither player HOME/AWAY set — HUD cannot map to P1–P2."}
              </li>
              {rollup.dualStreamDivergent ? (
                <li className="text-destructive font-semibold">
                  dualStreamDivergent — independent streams reported incompatible timelines; treat as
                  high risk.
                </li>
              ) : null}
              <li>
                <span className="font-semibold text-foreground">Room agreement gate:</span>{" "}
                <span className="font-mono">{room.scoreAgreementStatus ?? "—"}</span>
                {" — "}
                When <span className="font-mono">AGREED</span>, the worker skips unless an admin
                forces re-analysis.
              </li>
              <li>
                <span className="font-semibold text-foreground">Match window:</span>{" "}
                {formatStreamDate(room.matchStartedAt)} → {formatStreamDate(room.matchEndedAt)}
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border/50 bg-background/60 p-3 text-xs space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Background job (<span className="font-mono">vod_analysis_jobs</span>)
            </p>
            {vodJob ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Job id</dt>
                  <dd className="font-mono text-[11px] break-all">{vodJob.id}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Status</dt>
                  <dd className="font-mono">{vodJob.status}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Attempts</dt>
                  <dd className="font-mono">{vodJob.attempts}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">
                    Target scope
                  </dt>
                  <dd className="font-mono text-[11px]">
                    {targetLabel ?? "All Twitch / YouTube streams in room"}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Created</dt>
                  <dd className="font-mono text-[11px]">{formatStreamDate(vodJob.createdAt)}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Updated</dt>
                  <dd className="font-mono text-[11px]">{formatStreamDate(vodJob.updatedAt)}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground uppercase text-[10px]">Locked at</dt>
                  <dd className="font-mono text-[11px]">
                    {vodJob.lockedAt ? formatStreamDate(vodJob.lockedAt) : "—"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-muted-foreground italic">No job row — worker never queued or row missing.</p>
            )}
            {vodJob?.lastError ? (
              <div className="mt-2 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-destructive">
                    lastError (full)
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[10px] rounded-md"
                    onClick={() => void copyJson(vodJob.lastError!, "Job error")}
                  >
                    Copy
                  </Button>
                </div>
                <pre className="max-h-56 overflow-auto rounded-lg border border-destructive/25 bg-destructive/5 p-2 text-[11px] font-mono text-destructive whitespace-pre-wrap break-words">
                  {vodJob.lastError}
                </pre>
              </div>
            ) : vodJob ? (
              <p className="text-[11px] text-muted-foreground mt-2">
                No <span className="font-mono">lastError</span> — job finished or never failed.
              </p>
            ) : null}
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Per-stream errors &amp; raw worker JSON
            </p>
            {streamsSorted.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No stream rows on this room.</p>
            ) : (
              streamsSorted.map((stream) => {
                const playerLabel =
                  stream.playerId === room.match.player1Id ? p1Name : p2Name;
                const summary = stream.contentAnalysisSummary;
                const rawJson =
                  summary != null
                    ? JSON.stringify(summary, null, 2)
                    : null;
                const jsonOpen = jsonOpenByStream[stream.id] ?? false;
                const samples = parseScoreTimelineSamples(summary);

                return (
                  <div
                    key={stream.id}
                    className="rounded-xl border border-border/50 bg-background/70 p-3 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-foreground">{playerLabel}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {stream.platform}
                      </Badge>
                      <span className="font-mono text-[10px] text-muted-foreground truncate max-w-[12rem]" title={stream.id}>
                        {stream.id}
                      </span>
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <dt className="text-muted-foreground font-semibold">URL validation</dt>
                        <dd className="font-mono">{stream.validationStatus}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground font-semibold">Content analysis</dt>
                        <dd className="font-mono">{stream.contentAnalysisStatus ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground font-semibold">Content ran at</dt>
                        <dd className="font-mono text-[10px]">
                          {stream.contentAnalysisAt
                            ? formatStreamDate(stream.contentAnalysisAt)
                            : "—"}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-muted-foreground font-semibold">Kickoff override (s)</dt>
                        <dd className="font-mono">
                          {stream.vodKickoffOffsetOverrideSec ?? "—"}
                        </dd>
                      </div>
                    </dl>
                    {stream.validationError ? (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-destructive mb-0.5">
                          validationError
                        </p>
                        <pre className="max-h-32 overflow-auto rounded-md border border-destructive/20 bg-destructive/5 p-2 text-[11px] font-mono whitespace-pre-wrap break-words">
                          {stream.validationError}
                        </pre>
                      </div>
                    ) : null}
                    {stream.contentAnalysisError ? (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-destructive mb-0.5">
                          contentAnalysisError
                        </p>
                        <pre className="max-h-32 overflow-auto rounded-md border border-destructive/20 bg-destructive/5 p-2 text-[11px] font-mono whitespace-pre-wrap break-words">
                          {stream.contentAnalysisError}
                        </pre>
                      </div>
                    ) : null}
                    {samples && samples.length > 0 ? (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">
                          Score timeline samples (first 15)
                        </p>
                        <div className="max-h-36 overflow-auto rounded-md border border-border/40 font-mono text-[10px]">
                          <table className="w-full text-left">
                            <thead className="sticky top-0 bg-muted/80">
                              <tr>
                                <th className="p-1.5">Clock</th>
                                <th className="p-1.5">Home</th>
                                <th className="p-1.5">Away</th>
                              </tr>
                            </thead>
                            <tbody>
                              {samples.slice(0, 15).map((row, i) => (
                                <tr key={i} className="border-t border-border/30">
                                  <td className="p-1.5 whitespace-nowrap">
                                    {formatMatchClockFromKickoffSec(row.matchRelativeSec)}
                                  </td>
                                  <td className="p-1.5">{row.homeScore}</td>
                                  <td className="p-1.5">{row.awayScore}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-[10px] rounded-md"
                        onClick={() =>
                          setJsonOpenByStream((prev) => ({
                            ...prev,
                            [stream.id]: !jsonOpen,
                          }))
                        }
                      >
                        {jsonOpen ? "Hide" : "Show"} full JSON
                      </Button>
                      {rawJson ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-[10px] rounded-md"
                          onClick={() =>
                            void copyJson(rawJson, "Stream summary JSON")
                          }
                        >
                          Copy JSON
                        </Button>
                      ) : null}
                    </div>
                    {jsonOpen && rawJson ? (
                      <pre className="max-h-72 overflow-auto rounded-lg border border-border/50 bg-muted/30 p-2 text-[10px] font-mono leading-relaxed whitespace-pre-wrap break-words">
                        {rawJson}
                      </pre>
                    ) : jsonOpen && !rawJson ? (
                      <p className="text-[11px] text-muted-foreground italic">
                        No contentAnalysisSummary stored for this stream.
                      </p>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function parseScoreTimelineSamples(
  summary: unknown,
): Array<{ matchRelativeSec: number; homeScore: number; awayScore: number }> | null {
  if (!summary || typeof summary !== "object") return null;
  const raw = (summary as Record<string, unknown>).scoreTimelineSamples;
  if (!Array.isArray(raw)) return null;
  const out: Array<{ matchRelativeSec: number; homeScore: number; awayScore: number }> = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const t =
      typeof o.matchRelativeSec === "number" ? o.matchRelativeSec : Number(o.matchRelativeSec);
    const h = typeof o.homeScore === "number" ? o.homeScore : Number(o.homeScore);
    const a = typeof o.awayScore === "number" ? o.awayScore : Number(o.awayScore);
    if (!Number.isFinite(t) || !Number.isFinite(h) || !Number.isFinite(a)) continue;
    out.push({ matchRelativeSec: t, homeScore: h, awayScore: a });
  }
  return out.length > 0 ? out : null;
}

/** Match clock from seconds since kickoff (e.g. 125 → 2:05). */
function formatMatchClockFromKickoffSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

/** Platform URL validation + VOD content analysis + raw worker response (collapsible). */
function StreamAndVodMetadataCollapsible({
  stream,
  matchRoomId,
  matchStartedAt,
  matchEndedAt,
}: {
  stream: MatchStreamReviewDto;
  matchRoomId: string;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [rawJsonOpen, setRawJsonOpen] = useState(false);
  const [kickoffOverrideInput, setKickoffOverrideInput] = useState("");
  const [updateKickoff, { isLoading: kickoffSaving }] =
    useUpdateStreamVodKickoffOffsetMutation();

  const syncKickoffInputFromStream = useCallback(() => {
    setKickoffOverrideInput(
      stream.vodKickoffOffsetOverrideSec != null
        ? String(stream.vodKickoffOffsetOverrideSec)
        : "",
    );
  }, [stream.vodKickoffOffsetOverrideSec]);

  useEffect(() => {
    if (open) syncKickoffInputFromStream();
  }, [open, stream.id, syncKickoffInputFromStream]);

  const validationRows: { label: string; value: string }[] = [
    { label: "Match started (room)", value: formatStreamDate(matchStartedAt) },
    { label: "Match ended (room)", value: formatStreamDate(matchEndedAt) },
    { label: "Stream / VOD start (API)", value: formatStreamDate(stream.streamStartedAt) },
    { label: "Stream end (API)", value: formatStreamDate(stream.streamEndedAt) },
    { label: "Platform media ID", value: stream.streamId || "—" },
    { label: "Live when checked", value: stream.isLiveVerified ? "Yes" : "No" },
    { label: "VOD available (API)", value: stream.vodAvailable ? "Yes" : "No" },
    { label: "Validated at", value: formatStreamDate(stream.validatedAt) },
    { label: "Stream URL (submitted)", value: stream.streamUrl || "—" },
  ];

  const summary = stream.contentAnalysisSummary;
  const vodRows: { label: string; value: string }[] = [];
  if (summary && typeof summary === "object") {
    const s = summary as Record<string, unknown>;
    const add = (key: string, label: string) => {
      const v = s[key];
      if (v === undefined || v === null) return;
      vodRows.push({
        label,
        value: typeof v === "object" ? JSON.stringify(v) : String(v),
      });
    };
    // Score derivation
    add("resolvedPlayer1Score", "Derived P1 score (VOD + sides)");
    add("resolvedPlayer2Score", "Derived P2 score (VOD + sides)");
    add("finalHomeScore", "Final home score (HUD)");
    add("finalAwayScore", "Final away score (HUD)");
    add("finalHudSelectionReason", "HUD selection reason");
    add("vodScoreMatchesLive", "VOD final vs room (side-mapped)");
    add("vodScoreMatchMode", "VOD vs room comparison mode");
    add("expectedHudHome", "Expected HUD home (from room + sides)");
    add("expectedHudAway", "Expected HUD away (from room + sides)");
    add("roomLiveP1", "Room live P1 score");
    add("roomLiveP2", "Room live P2 score");

    // Verification
    add("verificationCodeFound", "Verification / room token on VOD or title");
    add("verificationCodeFromFrames", "Verification code from VOD frames");
    add("verificationCodeFromTitle", "Verification code in stream title");

    // Timeline quality
    add("monotonicityOk", "Score monotonicity OK");
    add("timelineSampleCount", "Timeline samples");
    // scoreTimelineSamples: shown as table below (avoid huge JSON in grid)

    // Kickoff anchor
    add("vodKickoffOffsetSec", "VOD kickoff offset used (effective, s)");
    add("vodKickoffOffsetApiSec", "VOD kickoff from API clocks (s)");
    add("vodKickoffAnchorSource", "Kickoff anchor (override | scan | api)");

    // Agent conclusion
    const agentConf = s["agentConfidence"];
    if (agentConf != null) {
      const confPct =
        typeof agentConf === "number" ? `${Math.round(agentConf * 100)}%` : String(agentConf);
      vodRows.push({ label: "Agent confidence", value: confPct });
    }
    add("agentFinalHomeScore", "Agent final home score");
    add("agentFinalAwayScore", "Agent final away score");
    add("agentReliableForSelection", "Agent reliable for selection");
    add("agentSource", "Agent score source");
    add("agentSamplesAttempted", "Agent samples attempted");
    add("agentSamplesSucceeded", "Agent samples succeeded");
    add("agentDisabled", "VOD score agent disabled (env)");
    add("finalHudFromTimeline", "Final HUD from 30s timeline");
    add("finalHudFromAgentFallback", "Final HUD filled from agent (timeline empty)");
  }

  const rawSummaryJson =
    summary && typeof summary === "object"
      ? JSON.stringify(summary, null, 2)
      : null;

  return (
    <div className="mt-3 rounded-lg border border-border/40 bg-muted/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full p-3 hover:bg-muted/30 transition-colors text-left gap-2"
      >
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Stream & VOD metadata
          </p>
          <p className="text-[11px] text-muted-foreground/90 mt-0.5 leading-snug">
            Platform validation windows, VOD analysis fields, and optional raw worker JSON.
          </p>
        </div>
        <ChevronDown
          className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="p-3 pt-0 border-t border-border/40 space-y-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
              URL / platform validation
            </p>
            <p className="text-[11px] text-muted-foreground mb-2 leading-snug">
              Stream start/end vs room window (grace + overlap rules). Pair with validation status above.
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              {validationRows.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-0.5 min-w-0">
                  <dt className="font-bold text-muted-foreground uppercase tracking-wide text-[10px]">
                    {label}
                  </dt>
                  <dd className="font-mono text-foreground break-all">{value}</dd>
                </div>
              ))}
            </dl>
            {stream.validationStatus === "VALID" && !stream.validationError && (
              <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Temporal checks passed for this submission.
              </p>
            )}
            <div className="mt-3 rounded-md border border-border/40 bg-background/40 p-2 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                VOD kickoff override (admin)
              </p>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Seconds from start of the VOD file to match kickoff. When set, the next VOD analysis
                skips automatic scan/API kickoff for this stream. Clear to restore automatic
                behavior, then rerun VOD analysis.
              </p>
              <p className="text-xs font-mono text-foreground">
                Stored override:{" "}
                {stream.vodKickoffOffsetOverrideSec != null
                  ? `${stream.vodKickoffOffsetOverrideSec}s`
                  : "—"}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  step={1}
                  placeholder="e.g. 420"
                  className="h-8 w-32 text-xs font-mono"
                  value={kickoffOverrideInput}
                  onChange={(e) => setKickoffOverrideInput(e.target.value)}
                  disabled={kickoffSaving}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs"
                  disabled={kickoffSaving}
                  onClick={async () => {
                    const n = parseInt(kickoffOverrideInput.trim(), 10);
                    if (!Number.isFinite(n) || n < 0) {
                      toast.error("Enter a non-negative integer (seconds).");
                      return;
                    }
                    try {
                      await updateKickoff({
                        matchRoomId,
                        streamId: stream.id,
                        vodKickoffOffsetOverrideSec: n,
                      }).unwrap();
                      toast.success("Kickoff override saved. Rerun VOD analysis to apply.");
                    } catch {
                      toast.error("Could not save kickoff override.");
                    }
                  }}
                >
                  Save override
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs"
                  disabled={kickoffSaving}
                  onClick={async () => {
                    try {
                      await updateKickoff({
                        matchRoomId,
                        streamId: stream.id,
                        vodKickoffOffsetOverrideSec: null,
                      }).unwrap();
                      setKickoffOverrideInput("");
                      toast.success("Override cleared. Rerun VOD analysis to apply.");
                    } catch {
                      toast.error("Could not clear override.");
                    }
                  }}
                >
                  Clear
                </Button>
              </div>
            </div>
          </div>

          {stream.contentAnalysisError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-2 text-xs">
              <span className="font-bold text-destructive">Content analysis error: </span>
              <span className="text-destructive/90 break-all">{stream.contentAnalysisError}</span>
            </div>
          ) : null}

          {vodRows.length > 0 ? (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                VOD pipeline response
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {vodRows.map(({ label, value }) => (
                  <div key={label} className="min-w-0">
                    <dt className="font-bold text-muted-foreground uppercase tracking-wide text-[10px]">
                      {label}
                    </dt>
                    <dd className="font-mono break-all text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {(() => {
            const samples = parseScoreTimelineSamples(summary);
            if (!samples?.length) return null;
            return (
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">
                  VOD timeline score samples (HUD OCR)
                </p>
                <p className="text-[11px] text-muted-foreground mb-2 leading-snug">
                  One row per sampled frame on the VOD timeline. Match time is seconds from kickoff
                  using the effective anchor (API, on-VOD code scan, or admin override). Rerun VOD
                  analysis to refresh.
                </p>
                <div className="rounded-md border border-border/40 overflow-hidden max-h-56 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-[10px] uppercase h-8">Match t</TableHead>
                        <TableHead className="text-[10px] uppercase h-8">HUD home</TableHead>
                        <TableHead className="text-[10px] uppercase h-8">HUD away</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {samples.map((r, idx) => (
                        <TableRow key={`${r.matchRelativeSec}-${idx}`}>
                          <TableCell className="text-xs font-mono py-1 whitespace-nowrap">
                            {formatMatchClockFromKickoffSec(r.matchRelativeSec)}
                            <span className="text-muted-foreground ml-1">({r.matchRelativeSec}s)</span>
                          </TableCell>
                          <TableCell className="text-xs font-mono py-1">{r.homeScore}</TableCell>
                          <TableCell className="text-xs font-mono py-1">{r.awayScore}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            );
          })()}

          {rawSummaryJson ? (
            <div className="rounded-md border border-border/50 bg-muted/30 overflow-hidden">
              <button
                type="button"
                onClick={() => setRawJsonOpen(!rawJsonOpen)}
                className="flex w-full items-center justify-between px-2 py-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/50"
              >
                Raw content analysis JSON
                <ChevronDown
                  className={`size-3 transition-transform ${rawJsonOpen ? "rotate-180" : ""}`}
                />
              </button>
              {rawJsonOpen ? (
                <pre className="max-h-48 overflow-auto p-2 text-[10px] leading-relaxed border-t border-border/40 font-mono whitespace-pre-wrap break-all">
                  {rawSummaryJson}
                </pre>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

type TimelineTone = "default" | "success" | "warning" | "destructive";

type TimelineEvent = {
  label: string;
  time: string;
  tone?: TimelineTone;
};

function forfeitTypeLabel(type: string | undefined) {
  switch (type) {
    case "OPPONENT_NO_SHOW":
      return "Opponent no-show";
    case "MUTUAL_NO_SHOW":
      return "Mutual no-show";
    case "MUTUAL_KICKOFF_DEADLINE":
      return "Kickoff deadline missed";
    default:
      return type && type !== "NONE" ? type : "None";
  }
}

function forfeitWinnerDisplayName(room: ReviewMatchRoom): string | null {
  if (!room.forfeitWinnerId) return null;
  const { player1, player2 } = room.match;
  if (room.forfeitWinnerId === player1.id) {
    return player1.profile?.displayName ?? "Player 1";
  }
  if (room.forfeitWinnerId === player2.id) {
    return player2.profile?.displayName ?? "Player 2";
  }
  return null;
}

function playerDisplayName(
  player: ReviewMatchRoom["match"]["player1"],
  fallback: string,
) {
  return player.profile?.displayName ?? fallback;
}

function buildRoomOutcome(item: ReviewQueueItem) {
  const room = item.matchRoom;
  const p1Name = playerDisplayName(room.match.player1, "Player 1");
  const p2Name = playerDisplayName(room.match.player2, "Player 2");
  const result = room.match.result;
  const forfeit = room.forfeitType && room.forfeitType !== "NONE" ? room.forfeitType : null;
  const forfeitWinner = forfeitWinnerDisplayName(room);
  const bothJoined = Boolean(room.playerAJoinedAt && room.playerBJoinedAt);
  const anyJoined = Boolean(room.playerAJoinedAt || room.playerBJoinedAt);

  let headline: string;
  let detail: string | null = null;
  let tone: "success" | "warning" | "destructive" | "muted" = "muted";

  if (forfeit) {
    headline = `Forfeit — ${forfeitTypeLabel(forfeit)}`;
    if (forfeitWinner) {
      detail = `Awarded to ${forfeitWinner}`;
    } else if (forfeit === "MUTUAL_NO_SHOW" || forfeit === "MUTUAL_KICKOFF_DEADLINE") {
      detail = "No winner recorded";
    }
    tone = "destructive";
  } else if (room.matchEndedAt) {
    const live = `${room.livePlayer1Score}–${room.livePlayer2Score}`;
    headline = result
      ? `Played to completion — ${result.player1Score}–${result.player2Score} on record`
      : `Match ended in room — live score ${live}`;
    if (result?.status === "CONFIRMED") {
      detail = result.confirmedBySystem
        ? "Result confirmed by system / pipeline"
        : result.confirmedBy
          ? `Confirmed by ${
              result.confirmedBy === room.match.player1.id
                ? p1Name
                : result.confirmedBy === room.match.player2.id
                  ? p2Name
                  : "a player"
            }`
          : "Result confirmed";
      tone = "success";
    } else if (result?.status === "DISPUTED") {
      detail = "Fixture result is disputed";
      tone = "warning";
    } else if (result?.status === "PENDING") {
      detail = result.submittedBy
        ? `Submitted by ${
            result.submittedBy === room.match.player1.id
              ? p1Name
              : result.submittedBy === room.match.player2.id
                ? p2Name
                : "a player"
          } — awaiting confirmation`
        : "Result pending confirmation";
      tone = "warning";
    } else {
      detail = `Room live score was ${live}`;
      tone = "warning";
    }
  } else if (room.matchStartedAt) {
    headline = "Kickoff started — match not marked ended in room";
    detail = `Live score ${room.livePlayer1Score}–${room.livePlayer2Score}`;
    tone = "warning";
  } else if (bothJoined) {
    headline = "Both players joined — kickoff never started";
    tone = "warning";
  } else if (room.playerAJoinedAt || room.playerBJoinedAt) {
    const joined = room.playerAJoinedAt ? p1Name : p2Name;
    const missing = room.playerAJoinedAt ? p2Name : p1Name;
    headline = `Only ${joined} joined — ${missing} never entered the room`;
    tone = "warning";
  } else if (anyJoined) {
    headline = "Partial join activity in room";
    tone = "warning";
  } else if (room.status === "EXPIRED") {
    headline = "Room expired — neither player joined";
    tone = "muted";
  } else {
    headline = "Waiting for players — no join activity yet";
    tone = "muted";
  }

  return { headline, detail, tone, p1Name, p2Name, forfeit, forfeitWinner, result };
}

function RoomOutcomeSummary({ item }: { item: ReviewQueueItem }) {
  const [detailOpen, setDetailOpen] = useState(false);
  const room = item.matchRoom;
  const outcome = buildRoomOutcome(item);
  const result = outcome.result;

  const toneClasses = {
    success: "border-emerald-500/30 bg-emerald-500/[0.04]",
    warning: "border-amber-500/30 bg-amber-500/[0.04]",
    destructive: "border-destructive/30 bg-destructive/[0.04]",
    muted: "border-slate-500/25 bg-slate-500/[0.04]",
  } as const;

  const facts: { label: string; value: ReactNode }[] = [
    { label: "Room status", value: room.status.replace(/_/g, " ") },
    {
      label: outcome.p1Name,
      value: room.playerAJoinedAt
        ? format(new Date(room.playerAJoinedAt), "MMM d, HH:mm:ss")
        : "Did not join",
    },
    {
      label: outcome.p2Name,
      value: room.playerBJoinedAt
        ? format(new Date(room.playerBJoinedAt), "MMM d, HH:mm:ss")
        : "Did not join",
    },
    {
      label: "Kickoff",
      value: room.matchStartedAt
        ? format(new Date(room.matchStartedAt), "MMM d, HH:mm:ss")
        : "—",
    },
    {
      label: "Match ended",
      value: room.matchEndedAt
        ? format(new Date(room.matchEndedAt), "MMM d, HH:mm:ss")
        : "—",
    },
    {
      label: "Live score (room)",
      value: `${room.livePlayer1Score}–${room.livePlayer2Score}`,
    },
  ];

  if (room.proofDeadline) {
    facts.push({
      label: "Proof deadline",
      value: format(new Date(room.proofDeadline), "MMM d, HH:mm:ss"),
    });
  }

  if (outcome.forfeit) {
    facts.push({ label: "Forfeit type", value: forfeitTypeLabel(outcome.forfeit) });
    if (outcome.forfeitWinner) {
      facts.push({ label: "Forfeit winner", value: outcome.forfeitWinner });
    }
    if (room.forfeitResolvedAt) {
      facts.push({
        label: "Forfeit resolved",
        value: format(new Date(room.forfeitResolvedAt), "MMM d, HH:mm:ss"),
      });
    }
  }

  if (result) {
    facts.push({
      label: "Fixture result",
      value: `${result.player1Score}–${result.player2Score} (${result.status})`,
    });
  }

  if (room.scoreAgreementStatus && room.scoreAgreementStatus !== "PENDING") {
    facts.push({ label: "Score agreement", value: room.scoreAgreementStatus });
  }

  const summaryLine = outcome.detail
    ? `${outcome.headline} — ${outcome.detail}`
    : outcome.headline;

  return (
    <div className={`p-5 rounded-2xl border shadow-sm space-y-4 ${toneClasses[outcome.tone]}`}>
      <button
        type="button"
        onClick={() => setDetailOpen(!detailOpen)}
        className="flex w-full items-start justify-between gap-3 text-left"
      >
        <div>
          <h4 className="font-bold text-lg flex items-center gap-2">
            <Flag className="size-5 text-primary shrink-0" />
            How the room ended
          </h4>
          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
            {summaryLine}
          </p>
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-muted-foreground transition-transform mt-1 ${
            detailOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {detailOpen && (
        <div className="space-y-4 pt-1 border-t border-border/40">
          <div className="rounded-xl border border-border/40 bg-background/50 divide-y divide-border/30">
            {facts.map((row) => (
              <div
                key={row.label}
                className="flex justify-between gap-4 px-3 py-2 text-sm"
              >
                <span className="text-muted-foreground font-medium shrink-0">{row.label}</span>
                <span className="font-semibold text-right break-all">{row.value}</span>
              </div>
            ))}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-2">
              Event timeline
            </p>
            <MatchTimeline item={item} />
          </div>
        </div>
      )}
    </div>
  );
}

function MatchTimeline({ item }: { item: ReviewQueueItem }) {
  const room = item.matchRoom;
  const p1Name = playerDisplayName(room.match.player1, "Player 1");
  const p2Name = playerDisplayName(room.match.player2, "Player 2");
  const result = room.match.result;

  const events: TimelineEvent[] = [];

  if (room.createdAt) {
    events.push({ label: "Room created", time: room.createdAt });
  }
  events.push({ label: "Scheduled fixture", time: room.match.scheduledDate, tone: "default" });
  if (room.playerAJoinedAt) {
    events.push({ label: `${p1Name} joined`, time: room.playerAJoinedAt, tone: "success" });
  }
  if (room.playerBJoinedAt) {
    events.push({ label: `${p2Name} joined`, time: room.playerBJoinedAt, tone: "success" });
  }
  if (room.matchStartedAt) {
    events.push({ label: "Kickoff / match started", time: room.matchStartedAt, tone: "success" });
  }
  if (room.matchEndedAt) {
    events.push({
      label: `Match ended (live ${room.livePlayer1Score}–${room.livePlayer2Score})`,
      time: room.matchEndedAt,
      tone: "success",
    });
  }
  if (room.proofDeadline) {
    events.push({ label: "Proof deadline", time: room.proofDeadline, tone: "warning" });
  }

  room.proofs.forEach((p) => {
    const who =
      p.playerId === room.match.player1.id
        ? p1Name
        : p.playerId === room.match.player2.id
          ? p2Name
          : "Player";
    events.push({
      label: `${who} proof (${p.proofType}${p.isLate ? ", late" : ""})`,
      time: p.submittedAt,
    });
  });

  room.streams.forEach((s) => {
    const who =
      s.playerId === room.match.player1.id
        ? p1Name
        : s.playerId === room.match.player2.id
          ? p2Name
          : "Player";
    events.push({
      label: `${who} stream (${s.platform})`,
      time: s.createdAt,
    });
  });

  if (result?.submittedAt) {
    events.push({
      label: `Result submitted (${result.player1Score}–${result.player2Score})`,
      time: result.submittedAt,
    });
  }
  if (result?.confirmedAt) {
    events.push({
      label: result.confirmedBySystem
        ? "Result confirmed (system / pipeline)"
        : "Result confirmed",
      time: result.confirmedAt,
      tone: "success",
    });
  }

  if (room.forfeitType && room.forfeitType !== "NONE" && room.forfeitResolvedAt) {
    const winner = forfeitWinnerDisplayName(room);
    events.push({
      label: winner
        ? `Forfeit — ${forfeitTypeLabel(room.forfeitType)} (${winner})`
        : `Forfeit — ${forfeitTypeLabel(room.forfeitType)}`,
      time: room.forfeitResolvedAt,
      tone: "destructive",
    });
  }

  if (room.riskAssessment?.assessedAt) {
    events.push({
      label: `Risk assessed (${room.riskAssessment.action})`,
      time: room.riskAssessment.assessedAt,
    });
  }

  if (item.createdAt) {
    events.push({ label: "Entered review queue", time: item.createdAt });
  }
  if (item.reviewedAt) {
    events.push({
      label: item.decision ? `Review decision: ${item.decision}` : "Review completed",
      time: item.reviewedAt,
      tone: item.decision === "APPROVED" ? "success" : item.decision === "REJECTED" ? "destructive" : "warning",
    });
  }

  events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  const toneDot: Record<TimelineTone, string> = {
    default: "bg-primary",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    destructive: "bg-destructive",
  };

  const sameDay =
    events.length >= 2 &&
    format(new Date(events[0]!.time), "yyyy-MM-dd") ===
      format(new Date(events[events.length - 1]!.time), "yyyy-MM-dd");

  return (
    <div className="space-y-2">
      {events.map((e, i) => (
        <div key={i} className="flex items-start gap-3 text-sm">
          <div
            className={`h-2 w-2 rounded-full shrink-0 mt-1.5 ${toneDot[e.tone ?? "default"]}`}
          />
          <span className="text-muted-foreground w-[5.5rem] shrink-0 tabular-nums">
            {sameDay
              ? format(new Date(e.time), "HH:mm:ss")
              : format(new Date(e.time), "MMM d HH:mm")}
          </span>
          <span className="min-w-0">{e.label}</span>
        </div>
      ))}
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">No room events recorded yet.</p>
      ) : null}
    </div>
  );
}

function normalizeRiskFactors(
  factors: RiskFactorDto[] | Record<string, unknown>[] | undefined,
): RiskFactorDto[] {
  if (!factors?.length) return [];
  return factors.map((f) => {
    const o = f as Record<string, unknown>;
    return {
      type: String(o.type ?? ""),
      points: Number(o.points ?? 0),
      details: String(o.details ?? o.type ?? ""),
      isTrust: o.isTrust === true,
      triggeredAt: typeof o.triggeredAt === "string" ? o.triggeredAt : undefined,
    };
  });
}

function formatDurationMs(ms: number): string {
  if (ms <= 0) return "0:00";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function ProofSubmissionMeta({ proof }: { proof: ReviewQueueItem["matchRoom"]["proofs"][number] }) {
  const [open, setOpen] = useState(false);
  const meta = proof.metadata;
  if (!meta || typeof meta !== "object" || Object.keys(meta).length === 0) return null;
  const entries = Object.entries(meta).filter(
    ([k]) => k !== "__proto__" && k !== "constructor",
  );
  if (entries.length === 0) return null;
  return (
    <div className="mt-2 w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
      >
        {open ? "Hide" : "Show"} submission details
      </button>
      {open && (
        <dl className="mt-2 grid grid-cols-1 gap-1 text-[11px] p-2 rounded-lg bg-muted/20 border border-border/40">
          {entries.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5 min-w-0">
              <dt className="font-bold text-muted-foreground">{k}</dt>
              <dd className="font-mono break-all">
                {typeof v === "object" ? JSON.stringify(v) : String(v)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function PipelineAutomationCard({
  active,
  matchRoomId,
  dialogOpen,
}: {
  active: ReviewQueueItem;
  matchRoomId: string;
  dialogOpen: boolean;
}) {
  const [reassess, { isLoading: reassessLoading }] = useReassessMatchRiskMutation();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const room = active.matchRoom;
  const vodJob = room.vodAnalysisJobs?.[0];
  const vodRollup = useMemo(() => {
    const p1 = room.match.player1.profile?.displayName || room.match.player1.id;
    const p2 = room.match.player2.profile?.displayName || room.match.player2.id;
    return rollupVodAnalysisForRoom(room, p1, p2);
  }, [room]);
  const risk = room.riskAssessment;
  const streamContentStatuses = (room.streams ?? [])
    .map((s) => s.contentAnalysisStatus)
    .filter((x): x is string => Boolean(x));
  const hasCompletedStreamAnalysis = (room.streams ?? []).some(
    (s) => s.contentAnalysisStatus === "COMPLETED",
  );

  useEffect(() => {
    if (!dialogOpen) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [dialogOpen]);

  const autoApproveRemainingMs =
    active.decision === "PENDING" && active.autoApproveAt
      ? new Date(active.autoApproveAt).getTime() - nowMs
      : null;

  const handleReassess = useCallback(async () => {
    try {
      await reassess(matchRoomId).unwrap();
      toast.success("Risk reassessed");
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Failed to reassess risk",
      );
    }
  }, [reassess, matchRoomId]);

  return (
    <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm space-y-4">
      <h4 className="font-bold text-lg flex items-center gap-2">
        <Gavel className="size-5 text-primary" />
        Pipeline and automation
      </h4>

      <div className="grid grid-cols-1 gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground font-medium">Match status</span>
          <Badge variant="outline" className="rounded-md font-mono text-[10px]">
            {room.match.status}
          </Badge>
          <span className="text-muted-foreground font-medium">Room</span>
          <Badge variant="outline" className="rounded-md font-mono text-[10px]">
            {room.status}
          </Badge>
        </div>

        {active.decision === "INFO_REQUESTED" && active.additionalProofDeadline ? (
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs">
            <p className="font-bold text-amber-700 dark:text-amber-400">Additional proof deadline</p>
            <p className="font-mono mt-1">{formatStreamDate(active.additionalProofDeadline)}</p>
          </div>
        ) : null}

        {active.decision === "PENDING" && active.autoApproveAt ? (
          <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-1">
            <p className="font-bold text-foreground">Soft-flag auto-approve</p>
            <p className="text-muted-foreground">
              If no admin action, this match auto-approves at the time below (room live scores become
              the result).
            </p>
            <p className="font-mono font-bold">{formatStreamDate(active.autoApproveAt)}</p>
            {autoApproveRemainingMs != null && autoApproveRemainingMs > 0 ? (
              <p className="text-muted-foreground">
                Time remaining:{" "}
                <span className="font-mono text-foreground">
                  {formatDurationMs(autoApproveRemainingMs)}
                </span>
              </p>
            ) : null}
            {autoApproveRemainingMs != null && autoApproveRemainingMs <= 0 ? (
              <p className="text-amber-600 dark:text-amber-400 font-medium">
                Deadline passed — next cron pass should finalize if still pending.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="p-3 rounded-xl border border-border/40 bg-muted/20 text-xs space-y-2">
          <div>
            <p className="font-bold flex items-center gap-2">
              <Activity className="size-3.5" />
              Broadcast VOD analysis queue
            </p>
            <p className="text-muted-foreground leading-snug mt-1.5">
              This is the background worker that runs scoreboard OCR and timeline checks on the
              recording. It is{" "}
              <span className="font-semibold text-foreground/90">not</span> the same step as stream
              URL validation — links can show <span className="font-mono">VALID</span> and still have
              this job <span className="font-mono">PENDING</span> while analysis is queued or running.
            </p>
          </div>
          {vodJob ? (
            <>
              <p>
                <span className="text-muted-foreground">Job status:</span>{" "}
                <Badge variant="outline" className="ml-1 rounded-md text-[10px]">
                  {vodJob.status}
                </Badge>
                <span className="text-muted-foreground ml-2">Attempts:</span>{" "}
                <span className="font-mono">{vodJob.attempts}</span>
              </p>
              <p className="text-muted-foreground">
                Updated: {formatStreamDate(vodJob.updatedAt)}
              </p>
              {streamContentStatuses.length > 0 ? (
                <p className="text-muted-foreground">
                  Per-stream content analysis:{" "}
                  <span className="font-mono text-foreground/90">{streamContentStatuses.join(", ")}</span>
                </p>
              ) : null}
              {hasCompletedStreamAnalysis &&
              (vodJob.status === "PENDING" || vodJob.status === "PROCESSING") ? (
                <p className="text-amber-700 dark:text-amber-400/90 leading-snug">
                  At least one stream already has content analysis{" "}
                  <span className="font-mono">COMPLETED</span>. The job row can lag briefly or after a
                  re-queue — use Re-analyze VOD on the room if it stays stuck.
                </p>
              ) : null}
              {vodJob.lastError ? (
                <p className="text-destructive break-words mt-1 font-mono text-[11px]">
                  {vodJob.lastError.length > 400
                    ? `${vodJob.lastError.slice(0, 400)}…`
                    : vodJob.lastError}{" "}
                  <span className="text-muted-foreground font-sans">
                    (full job error in &quot;VOD analysis diagnostics&quot; below)
                  </span>
                </p>
              ) : null}
              {vodJob.status === "COMPLETED" ? (
                <div className="mt-2 pt-2 border-t border-border/50 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                    VOD result (from stream analysis)
                  </p>
                  <p className="text-base font-black font-mono tabular-nums text-violet-900 dark:text-violet-100">
                    {vodRollup.consensusFixture
                      ? `${vodRollup.consensusFixture.p1} – ${vodRollup.consensusFixture.p2}`
                      : vodRollup.consensusHud
                        ? `${vodRollup.consensusHud.home} – ${vodRollup.consensusHud.away}`
                        : "—"}
                  </p>
                  <p className="text-[10px] text-muted-foreground leading-snug">
                    {vodRollup.consensusFixture
                      ? "Player 1 – Player 2 (mapped from broadcast using room sides)."
                      : vodRollup.consensusHud
                        ? "Broadcast home – away. Full P1–P2 mapping appears in the Scores section when sides allow it."
                        : "No finalized HUD or mapped score in stream summaries — expand per-stream rows in VOD & stream validation below."}
                  </p>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-muted-foreground italic">No VOD analysis job row for this room.</p>
          )}
        </div>

        {risk ? (
          <div className="p-3 rounded-xl border border-border/40 bg-muted/20 text-xs space-y-1">
            <p className="font-bold flex items-center gap-2">
              <Sparkles className="size-3.5" />
              Risk snapshot
            </p>
            <p>
              <span className="text-muted-foreground">Action:</span>{" "}
              <span className="font-mono font-bold">{risk.action}</span>
            </p>
            {risk.assessedAt ? (
              <p className="text-muted-foreground">
                Assessed at: <span className="font-mono">{formatStreamDate(risk.assessedAt)}</span>
              </p>
            ) : null}
            <p className="text-muted-foreground leading-snug pt-1">
              If VOD or content analysis was still running when this was computed, re-run after jobs
              complete for an updated score.
            </p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">No risk assessment stored yet.</p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg w-full sm:w-auto"
          disabled={reassessLoading}
          onClick={() => void handleReassess()}
        >
          {reassessLoading ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
          Reassess risk
        </Button>
      </div>

      {room.teamDetectionResults && room.teamDetectionResults.length > 0 ? (
        <div className="pt-2 border-t border-border/40">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Team detection (latest)
          </p>
          <ul className="space-y-1 text-xs">
            {room.teamDetectionResults.map((t) => (
              <li key={`${t.userId}-${t.createdAt}`} className="flex flex-wrap gap-x-2 gap-y-0.5">
                <span className="font-mono">{t.detectedClubKey}</span>
                <span className="text-muted-foreground">
                  conf {(t.confidence * 100).toFixed(0)}%
                </span>
                <span className="text-muted-foreground">{formatStreamDate(t.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function ReviewDetailDialog({
  matchRoomId,
  queueItem,
  open,
  onClose,
}: {
  matchRoomId: string | null;
  queueItem: ReviewQueueItem | null;
  open: boolean;
  onClose: () => void;
}) {
  const [decision, setDecision] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [p1Score, setP1Score] = useState<string>("");
  const [p2Score, setP2Score] = useState<string>("");
  const [showAllStreams, setShowAllStreams] = useState(false);
  const [pipelineLog, setPipelineLog] = useState<PipelineActionLogEntry[]>([]);
  const [showRerunConfirm, setShowRerunConfirm] = useState(false);
  /** `null` = all VALID Twitch/YouTube streams in the room; otherwise that player’s stream row(s) only. */
  const [vodRerunTargetPlayerId, setVodRerunTargetPlayerId] = useState<string | null>(null);
  const [makeDecision, { isLoading }] = useMakeReviewDecisionMutation();
  const { currentData: detail, isFetching: detailFetching, refetch } = useGetAdminMatchRoomPipelineQuery(
    matchRoomId ?? "",
    { skip: !open || !matchRoomId },
  );
  const [refreshReplays, { isLoading: refreshReplayLoading }] =
    useRefreshAdminReplayLinksMutation();
  const [rerunVod, { isLoading: rerunVodLoading }] = useRerunAdminVodAnalysisMutation();

  const appendPipelineLog = useCallback((entry: Omit<PipelineActionLogEntry, "id" | "at">) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setPipelineLog((prev) =>
      [{ id, at: new Date().toISOString(), ...entry }, ...prev].slice(0, 14),
    );
  }, []);

  const handleRefreshReplays = useCallback(async () => {
    if (!matchRoomId) return;
    try {
      const data = await refreshReplays(matchRoomId).unwrap();
      const lines =
        data.steps && data.steps.length > 0
          ? data.steps
          : [
              `P1 replay: ${data.player1ReplayUrl ?? "—"}`,
              `P2 replay: ${data.player2ReplayUrl ?? "—"}`,
              `Broadcast: ${data.broadcastReplayUrl ?? "—"}`,
            ];
      appendPipelineLog({
        kind: "replay_refresh",
        title: "Twitch VOD sync & replay URLs",
        lines,
      });
      toast.success("Replay links refreshed");
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to refresh replay links",
      );
    }
  }, [matchRoomId, refreshReplays, appendPipelineLog]);

  const executeRerunVod = useCallback(async () => {
    if (!matchRoomId) return;
    setShowRerunConfirm(false);
    try {
      const data = await rerunVod({
        matchRoomId,
        targetPlayerId: vodRerunTargetPlayerId,
      }).unwrap();
      appendPipelineLog({
        kind: "vod_requeue",
        title: "VOD content analysis re-queue",
        lines: [
          data.message,
          data.enqueued
            ? "Job status should show PENDING on the pipeline card; worker ~30s."
            : "Enqueue was not confirmed — check server logs / Prisma VOD job model.",
        ],
      });
      toast[data.enqueued ? "success" : "warning"](data.message);
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to re-queue VOD analysis",
      );
    }
  }, [matchRoomId, rerunVod, appendPipelineLog, vodRerunTargetPlayerId]);

  const handleRerunVod = useCallback(() => {
    if (!matchRoomId) return;
    setShowRerunConfirm(true);
  }, [matchRoomId]);

  const didPrefillNoReviewScores = useRef(false);

  useEffect(() => {
    if (!open) {
      didPrefillNoReviewScores.current = false;
      return;
    }
    if (!detail || detail.id != null) return;
    const r = detail.matchRoom;
    if (r.match.league?.gameVersion === "FC_MOBILE") return;
    const matchHasFinished =
      Boolean(r.matchEndedAt) ||
      r.match.status === "COMPLETED" ||
      r.status === "COMPLETED";
    if (!matchHasFinished) return;
    if (didPrefillNoReviewScores.current) return;
    didPrefillNoReviewScores.current = true;
    const rollup = rollupVodAnalysisForRoom(
      r,
      r.match.player1.profile?.displayName || r.match.player1.id,
      r.match.player2.profile?.displayName || r.match.player2.id,
    );
    if (rollup.consensusFixture) {
      setP1Score(String(rollup.consensusFixture.p1));
      setP2Score(String(rollup.consensusFixture.p2));
    } else {
      setP1Score(String(r.livePlayer1Score ?? 0));
      setP2Score(String(r.livePlayer2Score ?? 0));
    }
  }, [open, detail]);

  if (!matchRoomId) return null;

  if (open && !queueItem && !detail && detailFetching) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Loading match room</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading match room…</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const active = detail ?? (queueItem?.matchRoomId === matchRoomId ? queueItem : null);
  if (!active) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Could not load</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This match room could not be loaded. Check the id and try again.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" className="rounded-xl" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  const canDecide =
    Boolean(active.id) &&
    active.decision != null &&
    ["PENDING", "INFO_REQUESTED", "ESCALATED"].includes(active.decision);

  const room = active.matchRoom;
  const isMobile = room.match.league?.gameVersion === "FC_MOBILE";
  const mobileScore = mobileApprovalScore(p1Score, p2Score);

  const matchHasFinished =
    Boolean(room.matchEndedAt) ||
    room.match.status === "COMPLETED" ||
    room.status === "COMPLETED";

  /** No `MatchReview` row yet — admin can still approve with scores (backend creates the row). */
  const canConfirmOfficialResult =
    !active.id && matchHasFinished;
  const vodJob = room.vodAnalysisJobs?.[0];
  const vodPending = vodJob?.status === "PENDING" || vodJob?.status === "PROCESSING";
  const mobileApprovalBlocked = isMobile && (
    !mobileScore || !room.matchEndedAt || !detail || detailFetching || rerunVodLoading ||
    (vodJob?.status !== "COMPLETED" && vodJob?.status !== "FAILED")
  );

  const handleConfirmOfficialResult = async () => {
    if (mobileApprovalBlocked) return;
    if (p1Score === "" || p2Score === "") {
      toast.error("Enter both player scores.");
      return;
    }
    const n1 = Number(p1Score);
    const n2 = Number(p2Score);
    if (!Number.isFinite(n1) || !Number.isFinite(n2) || n1 < 0 || n2 < 0) {
      toast.error("Scores must be valid non-negative numbers.");
      return;
    }
    try {
      await makeDecision({
        matchRoomId,
        decision: "APPROVED",
        notes: notes || undefined,
        player1Score: n1,
        player2Score: n2,
      }).unwrap();
      toast.success("Official result confirmed — standings will update.");
      setDecision("");
      setNotes("");
      setP1Score("");
      setP2Score("");
      onClose();
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Failed to confirm result",
      );
    }
  };

  const handleDecision = async () => {
    if (!decision) return;
    if (decision === "APPROVED" && mobileApprovalBlocked) return;
    try {
      await makeDecision({
        matchRoomId,
        decision,
        notes: notes || undefined,
        player1Score: decision === "APPROVED" && p1Score !== "" ? Number(p1Score) : undefined,
        player2Score: decision === "APPROVED" && p2Score !== "" ? Number(p2Score) : undefined,
      }).unwrap();
      toast.success(`Decision: ${decision}`);
      setDecision("");
      setNotes("");
      setP1Score("");
      setP2Score("");
      onClose();
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Failed"
      );
    }
  };

  const p1GateLine = gateChannelDescription(room, 1);
  const p2GateLine = gateChannelDescription(room, 2);
  const p1 = room.match.player1;
  const p2 = room.match.player2;
  const confirmedResult = room.match.result;
  const p1VodStreamRow = hasTwitchOrYoutubeStreamRow(room, p1.id);
  const p2VodStreamRow = hasTwitchOrYoutubeStreamRow(room, p2.id);

  const vodAlreadyConfirmedForRerun =
    !isMobile && vodJob?.status === "COMPLETED" &&
    room.streams?.some(
      (s) =>
        s.contentAnalysisStatus === "COMPLETED" &&
        (s.contentAnalysisSummary?.agentFinalHomeScore != null ||
          s.contentAnalysisSummary?.finalHomeScore != null),
    );

  const prefillScores = () => {
    const rollup = rollupVodAnalysisForRoom(
      room,
      p1.profile?.displayName || p1.id,
      p2.profile?.displayName || p2.id,
    );
    if (rollup.consensusFixture) {
      setP1Score(String(rollup.consensusFixture.p1));
      setP2Score(String(rollup.consensusFixture.p2));
    } else {
      setP1Score(String(room.livePlayer1Score ?? 0));
      setP2Score(String(room.livePlayer2Score ?? 0));
    }
  };

  return (
    <>
    <AlertDialog open={showRerunConfirm} onOpenChange={setShowRerunConfirm}>
      <AlertDialogContent className="rounded-2xl max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {vodAlreadyConfirmedForRerun ? "Re-run VOD analysis?" : "Run VOD analysis?"}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              {isMobile ? (
                <p>Reanalyze the FC Mobile recordings for this room? The new advisory will replace the previous one. Approval still requires an admin decision.</p>
              ) : vodAlreadyConfirmedForRerun ? (
                <>
                  <p>
                    VOD analysis has already completed and confirmed a score for this match. Re-running
                    will overwrite the existing result with a fresh analysis pass.
                  </p>
                  <p className="font-semibold text-foreground">
                    Are you sure you want to discard the current VOD-confirmed score and re-analyze?
                  </p>
                </>
              ) : (
                <p>
                  This will enqueue a new VOD content analysis job for this room (~30s worker pickup).
                  Choose which broadcast to analyze, or all valid Twitch / YouTube streams.
                </p>
              )}
              {!isMobile && <div className="space-y-2 pt-1 [&_*]:text-foreground">
                <Label htmlFor="vod-rerun-scope-confirm" className="text-sm font-medium">
                  Player stream / VOD scope
                </Label>
                <Select
                  value={vodRerunTargetPlayerId ?? "all"}
                  onValueChange={(v) =>
                    setVodRerunTargetPlayerId(v === "all" ? null : v)
                  }
                >
                  <SelectTrigger id="vod-rerun-scope-confirm" className="rounded-xl w-full">
                    <SelectValue placeholder="Choose streams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Twitch / YouTube streams</SelectItem>
                    <SelectItem value={p1.id} disabled={!p1VodStreamRow}>
                      {p1.profile?.displayName ?? "Player 1"} (their stream only)
                    </SelectItem>
                    <SelectItem value={p2.id} disabled={!p2VodStreamRow}>
                      {p2.profile?.displayName ?? "Player 2"} (their stream only)
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Player-only options require a Twitch or YouTube stream row for that player. If the row
                  is still invalid, sync replays or fix the URL, then run again.
                </p>
              </div>}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
          <AlertDialogAction
            className={
              vodAlreadyConfirmedForRerun
                ? "rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : "rounded-xl"
            }
            onClick={() => void executeRerunVod()}
          >
            {vodAlreadyConfirmedForRerun ? "Yes, re-run analysis" : "Run analysis"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[min(72rem,calc(100vw-2rem))] max-w-[min(72rem,calc(100vw-2rem))] sm:max-w-[min(72rem,calc(100vw-2rem))] max-h-[85vh] flex flex-col bg-background/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-border/50 bg-muted/10 shrink-0">
          <DialogTitle className="flex flex-wrap items-center gap-3 text-2xl font-black font-heading tracking-tight">
            <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20">
              <Shield className="h-6 w-6" />
            </div>
            <span>Match Review</span>
            <span className="text-muted-foreground font-mono text-lg">{room.roomCode}</span>
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {decisionBadge(active.decision)}
              <Badge variant="outline" className="rounded-md font-mono text-[10px]">
                {room.match.status}
              </Badge>
              {confirmedResult?.status && (
                <Badge
                  variant="outline"
                  className={`rounded-md font-mono text-[10px] ${
                    confirmedResult.status === "CONFIRMED"
                      ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : confirmedResult.status === "DISPUTED"
                        ? "border-destructive/30 text-destructive"
                        : ""
                  }`}
                >
                  {confirmedResult.status}
                </Badge>
              )}
              {vodPending ? (
                <Badge className="gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 rounded-md">
                  <Loader2 className="size-3 animate-spin" />
                  VOD running
                </Badge>
              ) : null}
            </div>
          </DialogTitle>
        </DialogHeader>

        {!active.id ? (
          <div className="px-6 py-3 shrink-0 text-sm text-muted-foreground bg-muted/20 border-b border-border/40">
            {matchHasFinished ? (
              <>
                Not in the review queue yet — you can still{" "}
                <span className="font-semibold text-foreground">
                  confirm the official result below
                </span>{" "}
                (standings update via the same pipeline as an approved review).
              </>
            ) : (
              <>
                Not in review queue — full admin decisions appear once a review exists or the match is
                flagged. Finish or end the match first to confirm scores here.
              </>
            )}
          </div>
        ) : null}

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-y-auto flex-1">
          {/* Left Column: Context & Evidence */}
          <div className="lg:col-span-7 space-y-8">
            {/* League & Match Context */}
            <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-wrap items-center gap-x-6 gap-y-2">
            {room.match.league && (
              <div className="flex items-center gap-2">
                <Trophy className="size-4 text-primary shrink-0" />
                <span className="text-sm font-bold">{room.match.league.name}</span>
                {room.match.league.tierType && (
                  <Badge variant="outline" className="rounded-md text-[10px]">{room.match.league.tierType}</Badge>
                )}
              </div>
            )}
            {room.match.season && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="size-3.5 shrink-0" />
                <span className="font-medium">{room.match.season.name}</span>
              </div>
            )}
            {room.match.league?.gameVersion && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Gamepad2 className="size-3.5 shrink-0" />
                <span className="font-medium">{room.match.league.gameVersion}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-3.5 shrink-0" />
              <span className="font-medium">{format(new Date(room.match.scheduledDate), "MMM d, yyyy 'at' HH:mm")}</span>
            </div>
          </div>

          {isMobile ? (
            <>
              <MobileReports room={room} />
              <VodAnalysisDiagnosticsPanel
                room={room}
                p1Name={p1.profile?.displayName || p1.id}
                p2Name={p2.profile?.displayName || p2.id}
              />
            </>
          ) : (
          <>
          <div className="grid grid-cols-2 gap-4">
            {/* Player 1 card */}
            {(() => {
              const p1IsSubmitter = confirmedResult?.submittedBy === p1.id;
              const p1IsConfirmer = confirmedResult?.confirmedBy === p1.id;
              const p1Proofs = room.proofs.filter((pr) => pr.playerId === p1.id);
              const p1Stream = room.streams.find((s) => s.playerId === p1.id);
              return (
                <div className="p-4 rounded-2xl border border-border/50 bg-card/50 space-y-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Player 1</p>
                    <p className="font-bold text-base mt-0.5 leading-tight">
                      {p1.profile?.displayName || p1.id}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <Badge variant="outline" className="rounded-md text-[10px]">{p1.skillTier}</Badge>
                      {p1IsSubmitter && (
                        <Badge className="rounded-md text-[10px] bg-primary/10 text-primary border-primary/20">Submitted result</Badge>
                      )}
                      {p1IsConfirmer && (
                        <Badge className="rounded-md text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">Confirmed result</Badge>
                      )}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/40 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Side & kit</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {kitSwatchStyle(room.player1KitColor ?? undefined) ? (
                        <span
                          title={room.player1KitColor ?? undefined}
                          className="inline-block size-4 rounded border border-border/60 shrink-0 shadow-sm"
                          style={kitSwatchStyle(room.player1KitColor ?? undefined)!}
                        />
                      ) : null}
                      <p className="text-xs font-semibold text-foreground/90">
                        {sideAndKitLine(room.player1Side, room.player1KitColor)}
                      </p>
                    </div>
                  </div>
                  {(p1Proofs.length > 0 || p1Stream) && (
                    <div className="pt-2 border-t border-border/40 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Submissions</p>
                      {p1Proofs.map((pr) => (
                        <div key={pr.id} className="flex items-center gap-1.5 text-[11px]">
                          {proofIcon(pr.proofType)}
                          <span className="font-mono">{pr.proofType}</span>
                          <Badge variant="outline" className={`rounded text-[9px] ${pr.validationStatus === "VALID" ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : pr.validationStatus === "INVALID" ? "border-destructive/30 text-destructive" : ""}`}>{pr.validationStatus}</Badge>
                          {pr.isLate && <Badge className="rounded text-[9px] bg-amber-500/10 text-amber-600 border-amber-500/20">LATE</Badge>}
                        </div>
                      ))}
                      {p1Stream && (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Video className="size-3 shrink-0" />
                          <span className="font-mono">{p1Stream.platform}</span>
                          <Badge variant="outline" className={`rounded text-[9px] ${p1Stream.validationStatus === "VALID" ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : p1Stream.validationStatus === "INVALID" ? "border-destructive/30 text-destructive" : ""}`}>{p1Stream.validationStatus}</Badge>
                          {p1Stream.contentAnalysisStatus && (
                            <Badge variant="secondary" className="rounded text-[9px] font-mono">{p1Stream.contentAnalysisStatus}</Badge>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
            {/* Player 2 card */}
            {(() => {
              const p2IsSubmitter = confirmedResult?.submittedBy === p2.id;
              const p2IsConfirmer = confirmedResult?.confirmedBy === p2.id;
              const p2Proofs = room.proofs.filter((pr) => pr.playerId === p2.id);
              const p2Stream = room.streams.find((s) => s.playerId === p2.id);
              return (
                <div className="p-4 rounded-2xl border border-border/50 bg-card/50 space-y-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Player 2</p>
                    <p className="font-bold text-base mt-0.5 leading-tight">
                      {p2.profile?.displayName || p2.id}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <Badge variant="outline" className="rounded-md text-[10px]">{p2.skillTier}</Badge>
                      {p2IsSubmitter && (
                        <Badge className="rounded-md text-[10px] bg-primary/10 text-primary border-primary/20">Submitted result</Badge>
                      )}
                      {p2IsConfirmer && (
                        <Badge className="rounded-md text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">Confirmed result</Badge>
                      )}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/40 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Side & kit</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {kitSwatchStyle(room.player2KitColor ?? undefined) ? (
                        <span
                          title={room.player2KitColor ?? undefined}
                          className="inline-block size-4 rounded border border-border/60 shrink-0 shadow-sm"
                          style={kitSwatchStyle(room.player2KitColor ?? undefined)!}
                        />
                      ) : null}
                      <p className="text-xs font-semibold text-foreground/90">
                        {sideAndKitLine(room.player2Side, room.player2KitColor)}
                      </p>
                    </div>
                  </div>
                  {(p2Proofs.length > 0 || p2Stream) && (
                    <div className="pt-2 border-t border-border/40 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Submissions</p>
                      {p2Proofs.map((pr) => (
                        <div key={pr.id} className="flex items-center gap-1.5 text-[11px]">
                          {proofIcon(pr.proofType)}
                          <span className="font-mono">{pr.proofType}</span>
                          <Badge variant="outline" className={`rounded text-[9px] ${pr.validationStatus === "VALID" ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : pr.validationStatus === "INVALID" ? "border-destructive/30 text-destructive" : ""}`}>{pr.validationStatus}</Badge>
                          {pr.isLate && <Badge className="rounded text-[9px] bg-amber-500/10 text-amber-600 border-amber-500/20">LATE</Badge>}
                        </div>
                      ))}
                      {p2Stream && (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Video className="size-3 shrink-0" />
                          <span className="font-mono">{p2Stream.platform}</span>
                          <Badge variant="outline" className={`rounded text-[9px] ${p2Stream.validationStatus === "VALID" ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : p2Stream.validationStatus === "INVALID" ? "border-destructive/30 text-destructive" : ""}`}>{p2Stream.validationStatus}</Badge>
                          {p2Stream.contentAnalysisStatus && (
                            <Badge variant="secondary" className="rounded text-[9px] font-mono">{p2Stream.contentAnalysisStatus}</Badge>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

            {/* Scores Summary */}
            {(() => {
              const rollupForScores = rollupVodAnalysisForRoom(
                room,
                p1.profile?.displayName || p1.id,
                p2.profile?.displayName || p2.id,
              );
              const vodJob = room.vodAnalysisJobs?.[0];
              const vodIsProcessing = vodJob?.status === "PENDING" || vodJob?.status === "PROCESSING";
              const vodCompleted = vodJob?.status === "COMPLETED";
              const vodFailed = vodJob?.status === "FAILED";

              const vodScore = rollupForScores.consensusFixture;
              const vodHud = rollupForScores.consensusHud;

              const liveMatchesConfirmed =
                confirmedResult &&
                confirmedResult.player1Score === room.livePlayer1Score &&
                confirmedResult.player2Score === room.livePlayer2Score;
              const vodMatchesLive =
                vodScore != null &&
                vodScore.p1 === room.livePlayer1Score &&
                vodScore.p2 === room.livePlayer2Score;
              const vodMatchesConfirmed =
                vodScore != null &&
                confirmedResult != null &&
                vodScore.p1 === confirmedResult.player1Score &&
                vodScore.p2 === confirmedResult.player2Score;

              const resultStatus = confirmedResult?.status;
              const resultStatusColor =
                resultStatus === "CONFIRMED"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : resultStatus === "DISPUTED"
                    ? "text-destructive"
                    : resultStatus === "ADMIN_OVERRIDE"
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-amber-600 dark:text-amber-400";

              return (
                <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-lg flex items-center gap-2">
                      <Activity className="size-5 text-primary" />
                      Scores
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      {vodIsProcessing && (
                        <Badge className="gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 rounded-md">
                          <Loader2 className="size-3 animate-spin" />
                          VOD analyzing…
                        </Badge>
                      )}
                      {vodCompleted && !vodIsProcessing && (
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 rounded-md">
                          VOD complete
                        </Badge>
                      )}
                      {vodFailed && (
                        <Badge variant="destructive" className="rounded-md">
                          VOD failed
                        </Badge>
                      )}
                      {!vodJob && (
                        <Badge variant="outline" className="rounded-md text-muted-foreground">
                          No VOD job
                        </Badge>
                      )}
                      {resultStatus && (
                        <Badge variant="outline" className={`rounded-md font-mono text-[10px] ${resultStatusColor}`}>
                          Result: {resultStatus}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                    {/* Player-submitted (room live) */}
                    <div className={`rounded-xl border p-3 ${
                      !liveMatchesConfirmed && confirmedResult
                        ? "border-amber-500/30 bg-amber-500/5"
                        : "border-border/50 bg-background/80"
                    }`}>
                      <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                        Player submitted
                      </p>
                      <p className="text-2xl font-black font-heading mt-1 tabular-nums">
                        {room.livePlayer1Score} – {room.livePlayer2Score}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {p1.profile?.displayName ?? "P1"} – {p2.profile?.displayName ?? "P2"}
                      </p>
                    </div>

                    {/* VOD score */}
                    <div className={`rounded-xl border p-3 ${
                      vodScore
                        ? vodMatchesLive && vodMatchesConfirmed
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-violet-500/30 bg-violet-500/5"
                        : "border-border/50 bg-background/80"
                    }`}>
                      <p className={`text-[10px] font-black uppercase tracking-wider ${
                        vodScore ? "text-violet-700 dark:text-violet-300" : "text-muted-foreground"
                      }`}>
                        VOD analysis
                      </p>
                      <p className={`text-2xl font-black font-heading mt-1 tabular-nums ${
                        vodScore ? "text-violet-900 dark:text-violet-100" : "text-muted-foreground"
                      }`}>
                        {vodIsProcessing
                          ? "…"
                          : vodScore
                            ? `${vodScore.p1} – ${vodScore.p2}`
                            : vodHud
                              ? `${vodHud.home} – ${vodHud.away}`
                              : "—"}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {vodIsProcessing
                          ? "In progress"
                          : vodScore
                            ? "P1 – P2 mapped"
                            : vodHud
                              ? "Broadcast HUD (map to P1–P2 when sides are set)"
                              : vodCompleted
                                ? "No aggregate in summaries — see per-stream VOD panel below"
                                : "Not run"}
                      </p>
                    </div>

                    {/* Confirmed result */}
                    <div className={`rounded-xl border p-3 ${
                      resultStatus === "CONFIRMED"
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : resultStatus === "DISPUTED"
                          ? "border-destructive/30 bg-destructive/5"
                          : "border-border/50 bg-background/80"
                    }`}>
                      <p className={`text-[10px] font-black uppercase tracking-wider ${resultStatusColor}`}>
                        {resultStatus === "CONFIRMED"
                          ? "Confirmed result"
                          : resultStatus === "DISPUTED"
                            ? "Disputed result"
                            : resultStatus === "ADMIN_OVERRIDE"
                              ? "Admin override"
                              : "Pending result"}
                      </p>
                      <p className={`text-2xl font-black font-heading mt-1 tabular-nums ${resultStatusColor}`}>
                        {confirmedResult
                          ? `${confirmedResult.player1Score} – ${confirmedResult.player2Score}`
                          : <span className="text-muted-foreground">TBC</span>}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {confirmedResult?.confirmedBySystem ? "System confirmed" : confirmedResult?.confirmedBy ? "Opponent confirmed" : confirmedResult ? "Awaiting confirmation" : "Not submitted"}
                      </p>
                    </div>
                  </div>

                  {/* Divergence warnings */}
                  {resultStatus === "DISPUTED" && (
                    <div className="rounded-lg border border-destructive/35 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">
                      Score disputed — players submitted conflicting results. Admin review required.
                    </div>
                  )}
                  {!liveMatchesConfirmed && confirmedResult && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Room live scores differ from the confirmed result — opponent may have corrected the score at confirmation.
                    </div>
                  )}
                  {vodScore && !vodMatchesConfirmed && confirmedResult && (
                    <div className="rounded-lg border border-violet-500/30 bg-violet-500/8 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-400">
                      VOD-derived score ({vodScore.p1}–{vodScore.p2}) differs from confirmed result ({confirmedResult.player1Score}–{confirmedResult.player2Score}).
                      System confirmation favours VOD when it passes quality thresholds.
                    </div>
                  )}
                  {vodScore && !vodMatchesLive && !confirmedResult && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      VOD-derived score ({vodScore.p1}–{vodScore.p2}) differs from player-submitted ({room.livePlayer1Score}–{room.livePlayer2Score}).
                    </div>
                  )}
                  {vodIsProcessing && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                      VOD analysis is running — match result finalization is held until analysis completes or the fallback timer expires.
                    </div>
                  )}
                </div>
              );
            })()}

            <VodStreamValidationSummaryPanel
              room={room}
              p1Name={p1.profile?.displayName || p1.id}
              p2Name={p2.profile?.displayName || p2.id}
            />

            <VodAnalysisDiagnosticsPanel
              room={room}
              p1Name={p1.profile?.displayName || p1.id}
              p2Name={p2.profile?.displayName || p2.id}
            />

            <RoomOutcomeSummary item={active} />
          </>
          )}

            <div>
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Image className="size-5 text-primary" />
                Submitted Proofs
              </h4>
              <div className="space-y-3">
                {room.proofs.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No proofs submitted.</p>
                ) : (
                  room.proofs.map((proof) => (
                    <div
                      key={proof.id}
                      className="flex flex-col gap-3 p-4 rounded-xl border border-border/50 bg-card/50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-muted rounded-lg text-muted-foreground shrink-0">
                          {proofIcon(proof.proofType)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold flex items-center gap-2 flex-wrap">
                            {proof.playerId === room.match.player1Id
                              ? p1.profile?.displayName
                              : p2.profile?.displayName}
                            {proof.isLate && (
                              <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20 rounded-md text-[9px] px-1.5 py-0">
                                LATE
                              </Badge>
                            )}
                          </p>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-0.5">
                            {proof.proofType} • {proof.validationStatus}
                          </p>
                        </div>
                        {proof.fileUrl && (
                          <a
                            href={proof.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-primary hover:underline px-3 py-1.5 bg-primary/10 rounded-lg shrink-0"
                          >
                            View
                          </a>
                        )}
                      </div>
                      <ProofSubmissionMeta proof={proof} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h4 className="font-bold text-lg flex items-center gap-2">
                  <Video className="size-5 text-primary" />
                  Stream links
                </h4>
                {room.matchEndedAt ? (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      disabled={refreshReplayLoading || detailFetching || rerunVodLoading}
                      onClick={handleRefreshReplays}
                    >
                      {refreshReplayLoading ? (
                        <Loader2 className="size-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="size-4 mr-2" />
                      )}
                      Refresh replay links
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="rounded-xl"
                      disabled={refreshReplayLoading || detailFetching || rerunVodLoading}
                      onClick={handleRerunVod}
                    >
                      {rerunVodLoading ? (
                        <Loader2 className="size-4 animate-spin mr-2" />
                      ) : (
                        <Sparkles className="size-4 mr-2" />
                      )}
                      Rerun VOD analysis
                    </Button>
                  </div>
                ) : null}
              </div>

              {room.matchEndedAt ? (
                <div className="mb-4 space-y-3 p-4 rounded-xl border border-border/50 bg-card/50">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Resolved replay links
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    Includes URLs from the stream gate when players did not paste a link. Use refresh
                    to re-sync Twitch VODs after the broadcast ends.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                      <div className="min-w-0 shrink-0">
                        <span className="font-medium text-muted-foreground">
                          {p1.profile?.displayName || "Player 1"}
                        </span>
                        {p1GateLine ? (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{p1GateLine}</p>
                        ) : null}
                      </div>
                      {room.player1ReplayUrl ? (
                        <a
                          href={room.player1ReplayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-primary hover:underline break-all inline-flex items-center gap-1 sm:text-right sm:max-w-[min(100%,28rem)]"
                        >
                          {room.player1ReplayUrl}
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                      <div className="min-w-0 shrink-0">
                        <span className="font-medium text-muted-foreground">
                          {p2.profile?.displayName || "Player 2"}
                        </span>
                        {p2GateLine ? (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{p2GateLine}</p>
                        ) : null}
                      </div>
                      {room.player2ReplayUrl ? (
                        <a
                          href={room.player2ReplayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-primary hover:underline break-all inline-flex items-center gap-1 sm:text-right sm:max-w-[min(100%,28rem)]"
                        >
                          {room.player2ReplayUrl}
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                    {room.broadcastReplayUrl ? (
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pt-2 border-t border-border/40">
                        <span className="font-medium text-muted-foreground shrink-0">
                          {featuredBroadcastLabelFromUrl(room.broadcastReplayUrl)}
                        </span>
                        <a
                          href={room.broadcastReplayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-primary hover:underline break-all inline-flex items-center gap-1"
                        >
                          {room.broadcastReplayUrl}
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                  {!room.player1ReplayUrl &&
                  !room.player2ReplayUrl &&
                  !room.broadcastReplayUrl &&
                  !detailFetching &&
                  !refreshReplayLoading ? (
                    <p className="text-xs text-muted-foreground italic pt-1">
                      No replay URL resolved yet. If players used the Twitch stream gate, try Refresh
                      replay links once the VOD is available.
                    </p>
                  ) : null}
                </div>
              ) : null}

              {room.matchEndedAt ? (
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Submitted stream URLs
                </p>
              ) : null}
              <div className="space-y-3">
                {room.streams.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No stream URL submitted.</p>
                ) : (
                  <>
                    {[...room.streams]
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
                      )
                      .slice(0, showAllStreams ? undefined : 4)
                      .map((stream) => {
                      const gateLine = gateChannelForPlayerId(room, stream.playerId);
                      const twitchFromUrl = channelHintFromSubmittedStream(stream);
                      const platformHuman = streamPlatformLabel(stream.platform);
                      const channelSubtitle =
                        gateLine?.includes(" · ")
                          ? gateLine
                          : twitchFromUrl && platformHuman
                            ? `${platformHuman} · ${twitchFromUrl}`
                            : gateLine && gateLine !== platformHuman
                              ? gateLine
                              : null;
                      return (
                      <div
                        key={stream.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-border/50 bg-card/50"
                      >
                        <div className="p-2 bg-muted rounded-lg text-muted-foreground shrink-0 self-start">
                          <Video className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold flex flex-wrap items-center gap-2">
                            {stream.playerId === room.match.player1Id
                              ? p1.profile?.displayName
                              : p2.profile?.displayName}
                            <Badge variant="outline" className="rounded-md text-[10px]">
                              {platformHuman ?? stream.platform}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`rounded-md text-[10px] ${
                                stream.validationStatus === "VALID"
                                  ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                                  : stream.validationStatus === "INVALID"
                                    ? "border-destructive/30 text-destructive"
                                    : ""
                              }`}
                            >
                              {stream.validationStatus}
                            </Badge>
                            {!isMobile && stream.contentAnalysisStatus ? (
                              <Badge
                                variant="secondary"
                                className="rounded-md text-[10px] font-mono max-w-[14rem] truncate"
                                title="Scoreboard/timeline analysis on the broadcast VOD — separate from URL validation (VALID) and from the room VOD queue job."
                              >
                                Content: {stream.contentAnalysisStatus}
                              </Badge>
                            ) : null}
                            {stream.streamVerified ? (
                              <Badge className="rounded-md text-[10px] bg-primary/15 text-primary border-primary/20">
                                Stream verified
                              </Badge>
                            ) : null}
                          </p>
                          {channelSubtitle ? (
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {channelSubtitle}
                            </p>
                          ) : null}
                          <a
                            href={stream.streamUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-primary hover:underline break-all mt-1 inline-flex items-center gap-1"
                          >
                            {stream.streamUrl}
                            <ExternalLink className="size-3 shrink-0" />
                          </a>
                          {stream.validationError ? (
                            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 font-medium">
                              <span className="font-bold text-foreground/80">Reason: </span>
                              {stream.validationError}
                            </p>
                          ) : !isMobile && stream.validationStatus === "INVALID" ? (
                            <p className="text-xs text-muted-foreground mt-2">
                              No detailed error string was stored; see metadata below.
                            </p>
                          ) : null}
                          {!isMobile && <StreamAndVodMetadataCollapsible
                            stream={stream}
                            matchRoomId={room.id}
                            matchStartedAt={room.matchStartedAt}
                            matchEndedAt={room.matchEndedAt}
                          />}
                        </div>
                      </div>
                    );
                    })}
                    {!showAllStreams && room.streams.length > 4 && (
                      <Button
                        variant="outline"
                        className="w-full rounded-xl border-dashed border-border/50 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowAllStreams(true)}
                      >
                        Load {room.streams.length - 4} more streams
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Analysis & Action */}
          <div className="lg:col-span-5 space-y-8">
            {isMobile ? (
              <MobilePipeline
                room={room}
                onRefresh={() => void refetch()}
                refreshing={detailFetching}
                onUseScore={matchHasFinished && (canDecide || canConfirmOfficialResult) && detail && !isLoading
                  ? (first, second) => {
                      if (canDecide) setDecision("APPROVED");
                      setP1Score(first);
                      setP2Score(second);
                    }
                  : undefined}
              />
            ) : (
              <PipelineAutomationCard
                active={active}
                matchRoomId={matchRoomId}
                dialogOpen={open}
              />
            )}

            <PipelineActionLogPanel entries={pipelineLog} onClear={() => setPipelineLog([])} />

            {room.riskAssessment && (
              <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-lg flex items-center gap-2">
                    <AlertTriangle className="size-5 text-primary" />
                    Risk Assessment
                  </h4>
                  {riskBadge(room.riskAssessment.normalizedScore)}
                </div>
                <div className="space-y-2 text-sm font-medium">
                  {normalizeRiskFactors(
                    room.riskAssessment.factors as RiskFactorDto[],
                  ).map((f, i) => (
                    <div
                      key={i}
                      className={`flex justify-between items-center gap-2 p-2 rounded-lg ${
                        f.isTrust ? "bg-emerald-500/10 border border-emerald-500/15" : "bg-muted/30"
                      }`}
                    >
                      <span className="text-muted-foreground min-w-0">{f.details || f.type}</span>
                      <span
                        className={`font-mono font-bold shrink-0 ${
                          f.isTrust ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                        }`}
                      >
                        {f.isTrust ? `−${f.points}` : `+${f.points}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canConfirmOfficialResult && (
              <div className="p-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] shadow-sm space-y-4">
                <h4 className="font-bold text-lg flex items-center gap-2">
                  <Shield className="size-5 text-emerald-600 dark:text-emerald-400" />
                  Official result
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This room has no review-queue entry yet. Enter the final score and confirm — the match
                  result is recorded and standings update the same way as approving a queued review.
                </p>
                <div className="space-y-3 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    Confirm scores
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {p1.profile?.displayName || "Player 1"} score
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={p1Score}
                        onChange={(e) => setP1Score(e.target.value)}
                        className="h-12 rounded-xl bg-background border-border/50 text-center text-xl font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {p2.profile?.displayName || "Player 2"} score
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={p2Score}
                        onChange={(e) => setP2Score(e.target.value)}
                        className="h-12 rounded-xl bg-background border-border/50 text-center text-xl font-bold"
                      />
                    </div>
                  </div>
                </div>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes (stored on the review record)"
                  rows={2}
                  className="rounded-xl bg-background border-border/50 resize-none"
                />
                <Button
                  type="button"
                  onClick={() => void handleConfirmOfficialResult()}
                  disabled={isLoading || mobileApprovalBlocked}
                  className="w-full rounded-xl font-bold shadow-lg shadow-primary/20"
                >
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Confirm result & update standings
                </Button>
              </div>
            )}

            {canDecide && (
              <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm space-y-4">
                <h4 className="font-bold text-lg">
                  {active.decision === "PENDING" ? "Make Decision" : "Update Decision"}
                </h4>
                {active.decision !== "PENDING" && (
                  <p className="text-sm text-muted-foreground">
                    Current decision: {decisionBadge(active.decision)}
                  </p>
                )}
                <Select value={decision} onValueChange={(val) => {
                  setDecision(val);
                  if (!isMobile && val === "APPROVED" && p1Score === "" && p2Score === "") {
                    prefillScores();
                  }
                }}>
                  <SelectTrigger className="h-12 rounded-xl bg-background border-border/50">
                    <SelectValue placeholder="Select decision..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APPROVED" disabled={isMobile && !matchHasFinished}>Approve Match</SelectItem>
                    <SelectItem value="REJECTED">Reject (Fraud/Invalid)</SelectItem>
                    <SelectItem value="INFO_REQUESTED">Request More Info</SelectItem>
                    <SelectItem value="ESCALATED">Escalate to Super Admin</SelectItem>
                  </SelectContent>
                </Select>

                {decision === "APPROVED" && (
                  <div className="space-y-3 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      Confirm Scores
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isMobile
                        ? "Verify both scores against the reports and replay before confirming."
                        : "Verify the scores from the submitted proofs. Pre-filled from room live scores."}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {p1.profile?.displayName || "Player 1"} Score
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={p1Score}
                          onChange={(e) => setP1Score(e.target.value)}
                          className="h-12 rounded-xl bg-background border-border/50 text-center text-xl font-bold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {p2.profile?.displayName || "Player 2"} Score
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={p2Score}
                          onChange={(e) => setP2Score(e.target.value)}
                          className="h-12 rounded-xl bg-background border-border/50 text-center text-xl font-bold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add review notes or reason for decision (optional)"
                  rows={3}
                  className="rounded-xl bg-background border-border/50 resize-none"
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="p-6 pt-4 border-t border-border/50 bg-muted/10 sm:justify-between shrink-0">
          <Button variant="ghost" onClick={onClose} className="rounded-xl">
            Cancel
          </Button>
          {canDecide && (
            <Button 
              onClick={handleDecision} 
              disabled={!decision || isLoading || (decision === "APPROVED" && mobileApprovalBlocked)}
              className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isMobile && decision === "APPROVED" ? `Confirm approval${mobileScore ? ` · ${mobileScore.label}` : ""}` : "Submit Decision"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

function AdminMatchReviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [filterDecision, setFilterDecision] = useState<string>("PENDING");
  const [dialogQueueItem, setDialogQueueItem] = useState<ReviewQueueItem | null>(null);
  const [dialogMatchRoomId, setDialogMatchRoomId] = useState<string | null>(null);
  const [lookupInput, setLookupInput] = useState("");
  const [debouncedLookup, setDebouncedLookup] = useState("");
  const [searchPage, setSearchPage] = useState(1);
  const [lookupHasStream, setLookupHasStream] = useState(false);
  const [lookupMatchEnded, setLookupMatchEnded] = useState(false);
  const [lookupMatchStatus, setLookupMatchStatus] = useState<string>("");
  const [lookupRoomStatus, setLookupRoomStatus] = useState<string>("");
  const [lookupReviewDecision, setLookupReviewDecision] = useState<string>("");
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const { data: pipelineConfig } = useGetMatchReviewPipelineConfigQuery();
  const isNewUser = !user?.profile?.displayName;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedLookup(lookupInput.trim()), 400);
    return () => clearTimeout(t);
  }, [lookupInput]);

  useEffect(() => {
    queueMicrotask(() => {
      setSearchPage(1);
    });
  }, [
    debouncedLookup,
    lookupHasStream,
    lookupMatchEnded,
    lookupMatchStatus,
    lookupRoomStatus,
    lookupReviewDecision,
  ]);

  const lookupCanQuery = useMemo(() => {
    const hasText = debouncedLookup.length >= 2;
    const hasFilters =
      lookupHasStream ||
      lookupMatchEnded ||
      Boolean(lookupMatchStatus) ||
      Boolean(lookupRoomStatus) ||
      Boolean(lookupReviewDecision);
    return hasText || hasFilters;
  }, [
    debouncedLookup,
    lookupHasStream,
    lookupMatchEnded,
    lookupMatchStatus,
    lookupRoomStatus,
    lookupReviewDecision,
  ]);

  const paramRoomId = searchParams.get("matchRoom")?.trim();
  const paramRoomValid =
    paramRoomId && paramRoomId.length >= 8 ? paramRoomId : null;
  /** Explicit pick from queue/search wins over `?matchRoom=` deep link. */
  const activeMatchRoomId = dialogMatchRoomId ?? paramRoomValid;

  const { data, isLoading } = useGetReviewQueueQuery(
    { page, limit: 20, decision: filterDecision || undefined },
    { pollingInterval: 30000 }
  );

  const searchLimit = 20;
  const { data: searchData, isFetching: searchFetching } = useSearchAdminMatchRoomsQuery(
    {
      q: debouncedLookup,
      page: searchPage,
      limit: searchLimit,
      hasStream: lookupHasStream || undefined,
      matchEnded: lookupMatchEnded || undefined,
      matchStatus: lookupMatchStatus || undefined,
      roomStatus: lookupRoomStatus || undefined,
      reviewDecision: lookupReviewDecision || undefined,
    },
    { skip: !lookupCanQuery }
  );

  const searchItems = useMemo(() => searchData?.items ?? [], [searchData]);

  const items = useMemo(() => data?.items || [], [data]);

  const openDialogFromQueue = useCallback((item: ReviewQueueItem) => {
    setDialogQueueItem(item);
    setDialogMatchRoomId(item.matchRoomId);
  }, []);

  const openDialogFromSearch = useCallback((row: AdminMatchSearchItem) => {
    setDialogQueueItem(null);
    setDialogMatchRoomId(row.matchRoomId);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogQueueItem(null);
    setDialogMatchRoomId(null);
    if (searchParams.get("matchRoom")) {
      router.replace("/admin/match-review", { scroll: false });
    }
  }, [searchParams, router]);

  return (
    <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
      <DashboardSidebar
        isCollapsed={isLeftCollapsed}
        setIsCollapsed={setIsLeftCollapsed}
        isNewUser={isNewUser}
        activePath="/admin/match-review"
      />
      <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
        
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                <Shield className="size-4" />
                Match Operations
              </div>
              <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                Match Review Queue
              </h1>
              <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-2xl leading-relaxed">
                Review flagged matches, verify proofs, and make decisions.
              </p>
            </div>
          </div>

          {pipelineConfig && !pipelineConfig.vodAnalysisEnabled ? (
            <div
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100"
              role="status"
            >
              <strong className="font-semibold">VOD analysis is disabled</strong> in server configuration (
              <code className="text-xs font-mono">VOD_ANALYSIS_ENABLED</code>). Verification-code and VOD score
              trust factors will not run unless jobs are enqueued (e.g. admin reanalyze). Risk scores rely more on
              penalties until enabled.
            </div>
          ) : null}

          <div className="flex items-center justify-between bg-card/50 backdrop-blur-sm border border-border/50 p-4 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Queue Status</p>
                <p className="text-2xl font-black font-heading">{data?.total ?? 0} <span className="text-base font-medium text-muted-foreground">matches</span></p>
              </div>
            </div>
            <Select value={filterDecision} onValueChange={setFilterDecision}>
              <SelectTrigger className="w-48 bg-background border-border/50 rounded-xl h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="ESCALATED">Escalated</SelectItem>
                <SelectItem value="INFO_REQUESTED">Info Requested</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border border-border/50 rounded-2xl bg-card/50 backdrop-blur-sm shadow-sm p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary shrink-0">
                <Search className="size-5" />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Lookup match room
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Search by room code, verification code, match or room id (CUID), or player display
                    name (partial). Use filters to narrow results or browse recent rooms (last ~6
                    months) without a text query. Opens the same detail view; you can confirm official
                    scores when the match has finished even if no review row exists yet.
                  </p>
                </div>
                <Input
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="e.g. ABC12D, clxxxxxxxx…, or player name"
                  className="max-w-xl h-11 rounded-xl bg-background border-border/50"
                />
                <div className="flex flex-col gap-3 pt-2 border-t border-border/30 mt-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Narrow results
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="lookup-has-stream"
                        checked={lookupHasStream}
                        onCheckedChange={(v) => setLookupHasStream(v === true)}
                      />
                      <Label htmlFor="lookup-has-stream" className="text-sm font-medium cursor-pointer">
                        Has stream
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="lookup-match-ended"
                        checked={lookupMatchEnded}
                        onCheckedChange={(v) => setLookupMatchEnded(v === true)}
                      />
                      <Label htmlFor="lookup-match-ended" className="text-sm font-medium cursor-pointer">
                        Match ended
                      </Label>
                    </div>
                    <div className="flex items-center gap-2 min-w-[140px]">
                      <Label className="text-xs text-muted-foreground shrink-0">Match</Label>
                      <Select value={lookupMatchStatus || "__all__"} onValueChange={(v) => setLookupMatchStatus(v === "__all__" ? "" : v)}>
                        <SelectTrigger className="h-9 rounded-lg bg-background text-xs">
                          <SelectValue placeholder="Any status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__all__">Any match status</SelectItem>
                          {LOOKUP_MATCH_STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2 min-w-[140px]">
                      <Label className="text-xs text-muted-foreground shrink-0">Room</Label>
                      <Select value={lookupRoomStatus || "__all__"} onValueChange={(v) => setLookupRoomStatus(v === "__all__" ? "" : v)}>
                        <SelectTrigger className="h-9 rounded-lg bg-background text-xs">
                          <SelectValue placeholder="Any room status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__all__">Any room status</SelectItem>
                          {LOOKUP_ROOM_STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2 min-w-[180px]">
                      <Label className="text-xs text-muted-foreground shrink-0">Review</Label>
                      <Select
                        value={lookupReviewDecision || "__any__"}
                        onValueChange={(v) => setLookupReviewDecision(v === "__any__" ? "" : v)}
                      >
                        <SelectTrigger className="h-9 rounded-lg bg-background text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LOOKUP_REVIEW_OPTIONS.map((o) => (
                            <SelectItem key={o.value || "any"} value={o.value || "__any__"}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {lookupCanQuery ? (
              <div className="border border-border/40 rounded-xl overflow-hidden bg-background/50">
                {searchFetching ? (
                  <div className="flex items-center justify-center py-10 gap-3 text-muted-foreground text-sm">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    Searching…
                  </div>
                ) : searchData && searchData.total === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8 px-4">
                    No match rooms found
                    {debouncedLookup.length >= 2 ? ` for “${debouncedLookup}”` : ""}
                    {debouncedLookup.length < 2 ? " for the selected filters." : "."}
                  </p>
                ) : (
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="font-bold text-xs uppercase tracking-wider">Room</TableHead>
                        <TableHead className="font-bold text-xs uppercase tracking-wider">League</TableHead>
                        <TableHead className="font-bold text-xs uppercase tracking-wider">Players</TableHead>
                        <TableHead className="font-bold text-xs uppercase tracking-wider">Stream</TableHead>
                        <TableHead className="font-bold text-xs uppercase tracking-wider">Scheduled</TableHead>
                        <TableHead className="font-bold text-xs uppercase tracking-wider">Review</TableHead>
                        <TableHead className="w-[100px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {searchItems.map((row) => (
                        <TableRow key={row.matchRoomId} className="hover:bg-muted/30 border-border/50">
                          <TableCell className="font-mono text-sm">
                            {row.roomCode}
                            <span className="text-muted-foreground text-xs block mt-0.5">
                              verif {row.verificationCode}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm max-w-[160px] truncate">
                            {row.leagueName ?? "—"}
                          </TableCell>
                          <TableCell className="text-sm">
                            <span className="block">{row.player1DisplayName ?? "—"}</span>
                            <span className="text-xs text-muted-foreground">vs</span>
                            <span className="block">{row.player2DisplayName ?? "—"}</span>
                          </TableCell>
                          <TableCell className="text-xs">
                            {row.hasStream ? (
                              <Badge variant="outline" className="rounded-md text-[10px] border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                                Yes
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {format(new Date(row.scheduledDate), "MMM d, yyyy HH:mm")}
                          </TableCell>
                          <TableCell>{decisionBadge(row.reviewDecision)}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="rounded-xl hover:bg-primary/10 hover:text-primary"
                              onClick={() => openDialogFromSearch(row)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Open
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                {searchData && searchData.total > 0 && !searchFetching ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/40 px-4 py-3 bg-muted/10 text-sm text-muted-foreground">
                    <span>
                      {searchData.total}{" "}
                      {searchData.total === 1 ? "result" : "results"}
                      {searchData.totalPages > 1
                        ? ` · Page ${searchData.page} of ${searchData.totalPages}`
                        : null}
                      <span className="text-xs block sm:inline sm:ml-1 mt-1 sm:mt-0">
                        (latest scheduled first; last ~6 months when using filters only)
                      </span>
                    </span>
                    {searchData.totalPages > 1 ? (
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                          disabled={searchPage <= 1}
                          onClick={() => setSearchPage((p) => Math.max(1, p - 1))}
                        >
                          Previous
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                          disabled={searchPage >= searchData.totalPages}
                          onClick={() =>
                            setSearchPage((p) => Math.min(searchData.totalPages, p + 1))
                          }
                        >
                          Next
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground px-1 pb-1">
                Enter at least 2 characters or turn on a filter to search.
              </p>
            )}
          </div>

          <div className="border border-border/50 rounded-2xl bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-border/50">
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Room</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">League</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Players</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Risk Score</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Proofs</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Decision</TableHead>
                  <TableHead className="font-bold text-sm uppercase tracking-wider">Created</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-16 text-muted-foreground"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                          <CheckCircle2 className="size-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Queue is empty</h3>
                        <p className="text-sm">No reviews found for this filter.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id ?? item.matchRoomId} className="hover:bg-muted/30 border-border/50">
                      <TableCell className="font-mono text-sm font-medium">
                        {item.matchRoom.roomCode}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p className="font-medium truncate max-w-[140px]">{item.matchRoom.match.league?.name || "-"}</p>
                          {item.matchRoom.match.league?.tierType && (
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">{item.matchRoom.match.league.tierType}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">
                          <p>{item.matchRoom.match.player1.profile?.displayName || "P1"}</p>
                          <p className="text-xs text-muted-foreground my-0.5">vs</p>
                          <p>{item.matchRoom.match.player2.profile?.displayName || "P2"}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {riskBadge(item.matchRoom.riskAssessment?.normalizedScore)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1.5">
                          {item.matchRoom.proofs.map((p) => (
                            <div key={p.id} title={`${p.proofType}${p.isLate ? " (LATE)" : ""}`} className="relative p-1.5 bg-muted rounded-md text-muted-foreground">
                              {proofIcon(p.proofType)}
                              {p.isLate && (
                                <span className="absolute -top-1.5 -right-1.5 size-3 bg-amber-500 rounded-full border border-background" title="Late submission" />
                              )}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{decisionBadge(item.decision)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground font-medium">
                        {item.createdAt
                          ? format(new Date(item.createdAt), "MMM d, HH:mm")
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl hover:bg-primary/10 hover:text-primary"
                          onClick={() => openDialogFromQueue(item)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border/50 px-6 py-4 bg-muted/10">
                <span className="text-sm font-medium text-muted-foreground">
                  Page {page} of {data.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    disabled={page === data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>

          <ReviewDetailDialog
            key={activeMatchRoomId ?? "closed"}
            matchRoomId={activeMatchRoomId}
            queueItem={dialogQueueItem}
            open={activeMatchRoomId !== null}
            onClose={closeDialog}
          />
        </div>
      </main>
    </div>
  );
}

export default function AdminMatchReviewPage() {
  return (
    <RouteGuard requireAdmin requiredPermissions={["VIEW_MATCH_REVIEWS"]}>
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center bg-muted/10">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        }
      >
        <AdminMatchReviewContent />
      </Suspense>
    </RouteGuard>
  );
}
