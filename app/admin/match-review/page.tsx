"use client";

import { useState, useMemo } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
  useGetReviewQueueQuery,
  useGetReviewDetailQuery,
  useRefreshAdminReplayLinksMutation,
  useMakeReviewDecisionMutation,
  type ReviewQueueItem,
  type MatchStreamReviewDto,
} from "@/lib/redux/features/match-review/matchReviewApiSlice";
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
  XCircle,
  AlertTriangle,
  ArrowUp,
  MessageSquare,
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
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { format } from "date-fns";

type ReviewMatchRoom = ReviewQueueItem["matchRoom"];

function streamPlatformLabel(platform: string | null | undefined): string | null {
  if (!platform) return null;
  if (platform === "TWITCH") return "Twitch";
  if (platform === "YOUTUBE") return "YouTube";
  return platform;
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

function decisionBadge(decision: string) {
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

function StreamValidationMetadata({
  stream,
  matchStartedAt,
  matchEndedAt,
}: {
  stream: MatchStreamReviewDto;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const rows: { label: string; value: string }[] = [
    {
      label: "Match started (room)",
      value: formatStreamDate(matchStartedAt),
    },
    {
      label: "Match ended (room)",
      value: formatStreamDate(matchEndedAt),
    },
    {
      label: "Stream / VOD start (API)",
      value: formatStreamDate(stream.streamStartedAt),
    },
    {
      label: "Stream end (API)",
      value: formatStreamDate(stream.streamEndedAt),
    },
    {
      label: "Platform media ID",
      value: stream.streamId || "—",
    },
    {
      label: "Live when checked",
      value: stream.isLiveVerified ? "Yes" : "No",
    },
    {
      label: "VOD available (API)",
      value: stream.vodAvailable ? "Yes" : "No",
    },
    {
      label: "Validated at",
      value: formatStreamDate(stream.validatedAt),
    },
  ];

  return (
    <div className="mt-3 rounded-lg border border-border/40 bg-muted/20 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full p-3 hover:bg-muted/30 transition-colors"
      >
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Validation context (stored from platform API)
        </p>
        <ChevronDown
          className={`size-3.5 text-muted-foreground transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>
      
      {isExpanded && (
        <div className="p-3 pt-0 border-t border-border/40">
          <p className="text-[11px] text-muted-foreground mb-3 mt-2 leading-snug">
            We compare stream start/end to the room match window (5 min late-start grace, ≥80% overlap when an end time exists). Use the rows below with the error message to see why it passed or failed.
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5 min-w-0">
                <dt className="font-bold text-muted-foreground uppercase tracking-wide text-[10px]">
                  {label}
                </dt>
                <dd className="font-mono text-foreground break-all">{value}</dd>
              </div>
            ))}
          </dl>
          {stream.validationStatus === "VALID" && !stream.validationError && (
            <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Temporal checks passed for this submission.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function MatchTimeline({ item }: { item: ReviewQueueItem }) {
  const room = item.matchRoom;
  const events = [
    { label: "Room Created", time: item.createdAt },
    { label: "Player A Joined", time: room.playerAJoinedAt },
    { label: "Player B Joined", time: room.playerBJoinedAt },
    { label: "Match Started", time: room.matchStartedAt },
    { label: "Match Ended", time: room.matchEndedAt },
  ].filter((e) => e.time);

  room.proofs.forEach((p) => {
    events.push({ label: `Proof (${p.proofType})`, time: p.submittedAt });
  });

  room.streams.forEach((s) => {
    events.push({
      label: `Stream link (${s.platform})`,
      time: s.createdAt,
    });
  });

  events.sort((a, b) => new Date(a.time!).getTime() - new Date(b.time!).getTime());

  return (
    <div className="space-y-2">
      {events.map((e, i) => (
        <div key={i} className="flex items-center gap-3 text-sm">
          <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
          <span className="text-muted-foreground w-16 shrink-0">
            {format(new Date(e.time!), "HH:mm:ss")}
          </span>
          <span>{e.label}</span>
        </div>
      ))}
    </div>
  );
}

function ReviewDetailDialog({
  item,
  open,
  onClose,
}: {
  item: ReviewQueueItem | null;
  open: boolean;
  onClose: () => void;
}) {
  const [decision, setDecision] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [p1Score, setP1Score] = useState<string>("");
  const [p2Score, setP2Score] = useState<string>("");
  const [showAllStreams, setShowAllStreams] = useState(false);
  const [makeDecision, { isLoading }] = useMakeReviewDecisionMutation();
  const matchRoomId = item?.matchRoomId ?? "";
  const { data: detail, isFetching: detailFetching } = useGetReviewDetailQuery(matchRoomId, {
    skip: !open || !item,
  });
  const [refreshReplays, { isLoading: refreshReplayLoading }] =
    useRefreshAdminReplayLinksMutation();

  if (!item) return null;

  const active = detail ?? item;
  const canDecide = ["PENDING", "INFO_REQUESTED", "ESCALATED"].includes(active.decision);

  const handleRefreshReplays = async () => {
    try {
      await refreshReplays(item.matchRoomId).unwrap();
      toast.success("Replay links refreshed");
    } catch (err) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to refresh replay links",
      );
    }
  };

  const handleDecision = async () => {
    if (!decision) return;
    try {
      await makeDecision({
        matchRoomId: item.matchRoomId,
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

  const room = active.matchRoom;
  const p1GateLine = gateChannelDescription(room, 1);
  const p2GateLine = gateChannelDescription(room, 2);
  const p1 = room.match.player1;
  const p2 = room.match.player2;
  const confirmedResult = room.match.result;

  const prefillScores = () => {
    setP1Score(String(room.livePlayer1Score ?? 0));
    setP2Score(String(room.livePlayer2Score ?? 0));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[min(72rem,calc(100vw-2rem))] max-w-[min(72rem,calc(100vw-2rem))] sm:max-w-[min(72rem,calc(100vw-2rem))] max-h-[85vh] flex flex-col bg-background/95 backdrop-blur-xl border-border/50 rounded-[2rem] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-border/50 bg-muted/10 shrink-0">
          <DialogTitle className="flex items-center gap-3 text-2xl font-black font-heading tracking-tight">
            <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20">
              <Shield className="h-6 w-6" />
            </div>
            Match Review <span className="text-muted-foreground font-mono ml-2 text-lg">{room.roomCode}</span>
          </DialogTitle>
        </DialogHeader>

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

          <div className="grid grid-cols-2 gap-6">
            <div className="p-4 rounded-2xl border border-border/50 bg-card/50">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Player 1</p>
              <p className="font-bold text-lg">
                {p1.profile?.displayName || p1.id}
              </p>
              <Badge variant="outline" className="mt-2 rounded-md">{p1.skillTier}</Badge>
            </div>
            <div className="p-4 rounded-2xl border border-border/50 bg-card/50">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Player 2</p>
              <p className="font-bold text-lg">
                {p2.profile?.displayName || p2.id}
              </p>
              <Badge variant="outline" className="mt-2 rounded-md">{p2.skillTier}</Badge>
            </div>
          </div>

            {/* Scores Summary */}
            <div className="p-5 rounded-2xl border border-border/50 bg-card/50 shadow-sm">
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Activity className="size-5 text-primary" />
                Scores
              </h4>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Room Live Scores</p>
                  <p className="text-2xl font-black font-heading">
                    {room.livePlayer1Score} - {room.livePlayer2Score}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Confirmed Result</p>
                  <p className="text-2xl font-black font-heading">
                    {confirmedResult
                      ? `${confirmedResult.player1Score} - ${confirmedResult.player2Score}`
                      : <span className="text-muted-foreground">TBC</span>}
                  </p>
                </div>
              </div>
            </div>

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
                      className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/50"
                    >
                      <div className="p-2 bg-muted rounded-lg text-muted-foreground">
                        {proofIcon(proof.proofType)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold flex items-center gap-2">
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
                          className="text-sm font-bold text-primary hover:underline px-3 py-1.5 bg-primary/10 rounded-lg"
                        >
                          View
                        </a>
                      )}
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
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl shrink-0"
                    disabled={refreshReplayLoading || detailFetching}
                    onClick={handleRefreshReplays}
                  >
                    {refreshReplayLoading ? (
                      <Loader2 className="size-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="size-4 mr-2" />
                    )}
                    Refresh replay links
                  </Button>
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
                          Featured broadcast (YouTube)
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
                          ) : stream.validationStatus === "INVALID" ? (
                            <p className="text-xs text-muted-foreground mt-2">
                              No detailed error string was stored; see metadata below.
                            </p>
                          ) : null}
                          <StreamValidationMetadata
                            stream={stream}
                            matchStartedAt={room.matchStartedAt}
                            matchEndedAt={room.matchEndedAt}
                          />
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
                  {(room.riskAssessment.factors as { type: string; points: number; details: string }[]).map(
                    (f, i) => (
                      <div key={i} className="flex justify-between items-center p-2 rounded-lg bg-muted/30">
                        <span className="text-muted-foreground">{f.details || f.type}</span>
                        <span className="font-mono font-bold text-rose-500">+{f.points}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Clock className="size-5 text-primary" />
                Timeline
              </h4>
              <div className="p-4 rounded-2xl border border-border/50 bg-card/50">
                <MatchTimeline item={active} />
              </div>
            </div>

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
                  if (val === "APPROVED" && p1Score === "" && p2Score === "") {
                    prefillScores();
                  }
                }}>
                  <SelectTrigger className="h-12 rounded-xl bg-background border-border/50">
                    <SelectValue placeholder="Select decision..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APPROVED">Approve Match</SelectItem>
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
                      Verify the scores from the submitted proofs. Pre-filled from room live scores.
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
              disabled={!decision || isLoading}
              className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Submit Decision
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AdminMatchReviewContent() {
  const [page, setPage] = useState(1);
  const [filterDecision, setFilterDecision] = useState<string>("PENDING");
  const [selectedItem, setSelectedItem] = useState<ReviewQueueItem | null>(null);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const isNewUser = !user?.profile?.displayName;

  const { data, isLoading } = useGetReviewQueueQuery(
    { page, limit: 20, decision: filterDecision || undefined },
    { pollingInterval: 30000 }
  );

  const items = useMemo(() => data?.items || [], [data]);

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
                    <TableRow key={item.id} className="hover:bg-muted/30 border-border/50">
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
                        {format(new Date(item.createdAt), "MMM d, HH:mm")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl hover:bg-primary/10 hover:text-primary"
                          onClick={() => setSelectedItem(item)}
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
            item={selectedItem}
            open={!!selectedItem}
            onClose={() => setSelectedItem(null)}
          />
        </div>
      </main>
    </div>
  );
}

export default function AdminMatchReviewPage() {
  return (
    <RouteGuard requireAdmin requiredPermissions={["VIEW_MATCH_REVIEWS"]}>
      <AdminMatchReviewContent />
    </RouteGuard>
  );
}
