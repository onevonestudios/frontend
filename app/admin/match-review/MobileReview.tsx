import type { ReviewQueueItem } from "@/lib/redux/features/match-review/matchReviewApiSlice";
import { Button } from "@/components/ui/button";

type Room = ReviewQueueItem["matchRoom"];

function scorePair(p1?: number | null, p2?: number | null) {
  if (p1 == null || p2 == null || !Number.isSafeInteger(p1) || !Number.isSafeInteger(p2) || p1 < 0 || p2 < 0) {
    return null;
  }
  return { p1, p2, label: `${p1}–${p2}` };
}

export function mobileApprovalScore(p1: string, p2: string) {
  return /^\d+$/.test(p1) && /^\d+$/.test(p2) && Number(p1) <= 30 && Number(p2) <= 30
    ? scorePair(Number(p1), Number(p2)) : null;
}

export function MobileReports({ room }: { room: Room }) {
  const first = scorePair(room.player1ConfirmedP1Score, room.player1ConfirmedP2Score);
  const second = scorePair(room.player2ConfirmedP1Score, room.player2ConfirmedP2Score);
  const { player1, player2, result } = room.match;
  const conflict = first && second && first.label !== second.label;
  return (
    <section className="space-y-3 rounded-2xl border border-border/50 bg-card/50 p-5 text-sm break-words">
      <h4 className="text-lg font-bold">FC Mobile · Player reports</h4>
      <p className="text-muted-foreground">
        Score order: P1 {player1.profile?.displayName || player1.id} – P2 {player2.profile?.displayName || player2.id}
      </p>
      {[player1, player2].map((player, i) => (
        <div key={player.id} className="flex justify-between gap-3 border-t pt-3">
          <span className="min-w-0">{player.profile?.displayName || player.id} reported</span>
          <strong className="shrink-0 tabular-nums">{(i === 0 ? first : second)?.label ?? "Not reported"}</strong>
        </div>
      ))}
      {conflict || result?.status === "DISPUTED" || room.scoreAgreementStatus === "DISPUTED" ? (
        <p className="font-semibold text-amber-700 dark:text-amber-400">
          {conflict ? "Player reports disagree." : "Score disputed."}
        </p>
      ) : null}
      {result?.status === "CONFIRMED" && (
        <p className="font-bold">Official result: {result.player1Score}–{result.player2Score}</p>
      )}
    </section>
  );
}

export function MobilePipeline({ room, onUseScore, onRefresh, refreshing }: {
  room: Room;
  onUseScore?: (p1: string, p2: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { mobileReview: review, mobileStreamEvidence: evidence } = room;
  const job = room.vodAnalysisJobs?.[0];
  const pending = job?.status === "PENDING" || job?.status === "PROCESSING";
  const detected = scorePair(review?.player1Score, review?.player2Score);
  const winner = detected && (detected.p1 > detected.p2 ? room.match.player1 : room.match.player2);
  const supported = detected && [
    [room.player1ConfirmedP1Score, room.player1ConfirmedP2Score],
    [room.player2ConfirmedP1Score, room.player2ConfirmedP2Score],
  ].map(([a, b], index) => a === detected.p1 && b === detected.p2
    ? (index === 0 ? room.match.player1 : room.match.player2) : null)
    .filter(player => player != null);
  const streamCount = evidence?.streams?.length ?? 0;
  return (
    <section className="space-y-3 rounded-2xl border border-primary/20 bg-primary/5 p-5 text-sm break-words">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-lg font-bold">FC Mobile · VOD advisory</h4>
        <Button type="button" variant="outline" size="sm" disabled={refreshing} onClick={onRefresh}>
          {refreshing ? "Refreshing…" : "Refresh review"}
        </Button>
      </div>
      <p className="text-muted-foreground">
        {streamCount ? `Streams: ${streamCount} · Gaps: ${evidence?.gaps?.length ?? 0}` : "No mobile stream evidence"}
        {job && ` · Job: ${job.status}`}
      </p>
      {job?.status === "FAILED" && job.lastError && <p className="text-destructive">{job.lastError}</p>}
      {pending && <p role="status">VOD analysis pending. Refresh after analysis finishes to enable approval.{review ? " Previous advisory below." : ""}</p>}
      {review ? (
        <>
          <div className="rounded-xl bg-background/80 p-3">
            <p className="text-muted-foreground">Detected score (P1–P2)</p>
            <p className="text-2xl font-bold tabular-nums">{detected?.label ?? "Unavailable"}</p>
            {detected && winner && (
              <p>{detected.p1 === detected.p2 ? "Draw" : `Winner: ${winner.profile?.displayName || winner.id}`}</p>
            )}
          </div>
          <p className="font-semibold">
            Recommendation: {review.recommendation === "REVIEW_SCORE" && detected
              ? `Review score ${detected.label} and approve if the replay confirms it.`
              : "Manual review required. Check the recording before deciding."}
          </p>
          {supported?.length === 1 && <p>The VOD supports {supported[0].profile?.displayName || supported[0].id}’s report.</p>}
          <p>Confidence: {review.confidence == null ? "Unavailable" : `${Math.round(review.confidence * 100)}%`}</p>
          <p>Coverage: {review.coverage === "OUTSIDE_PLAY" ? "Gaps outside observed gameplay"
            : review.coverage === "UNCERTAIN" ? "UNCERTAIN — verify interruptions" : "No gaps reported"}
            {review.model && ` · ${review.model}`}</p>
          <p>Flags: {review.reasons.join(" · ") || "None"}</p>
          {onUseScore && !pending && review.recommendation === "REVIEW_SCORE" && detected && (
            <Button type="button" variant="outline" className="rounded-xl"
              onClick={() => onUseScore(String(detected.p1), String(detected.p2))}>
              Use detected score
            </Button>
          )}
        </>
      ) : !pending && <p>No VOD advisory available.</p>}
      {onUseScore && <p className="text-muted-foreground">Check or enter both scores below. Only admin confirmation updates standings.</p>}
    </section>
  );
}
