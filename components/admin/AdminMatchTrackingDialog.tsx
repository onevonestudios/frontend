"use client";

import Link from "next/link";
import { Loader2, ExternalLink, ClipboardList } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatInTimezone } from "@/lib/utils/date-time";
import type { AdminMatchTrackingDto } from "@/lib/redux/features/matches/matchesApiSlice";
import { cn } from "@/lib/utils";

const TRACKING_DATETIME_FMT: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
};

function fmt(iso: string | null | undefined, timezone: string) {
    if (!iso) return "—";
    try {
        return formatInTimezone(iso, timezone, TRACKING_DATETIME_FMT);
    } catch {
        return iso;
    }
}

function forfeitLabel(type: string) {
    switch (type) {
        case "OPPONENT_NO_SHOW":
            return "Opponent no-show";
        case "MUTUAL_NO_SHOW":
            return "Mutual no-show";
        case "MUTUAL_KICKOFF_DEADLINE":
            return "Kickoff deadline missed";
        default:
            return type === "NONE" ? "None" : type;
    }
}

function TrackingRow({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex justify-between gap-4 py-1.5 border-b border-border/30 last:border-0 text-sm", className)}>
            <span className="text-muted-foreground font-medium shrink-0">{label}</span>
            <span className="font-semibold text-foreground text-right break-all">{value}</span>
        </div>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-border/50 bg-muted/20 p-3 sm:p-4 space-y-1">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">{title}</h4>
            {children}
        </div>
    );
}

export function AdminMatchTrackingDialog({
    open,
    onOpenChange,
    isLoading,
    data,
    timezone,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    isLoading: boolean;
    data: AdminMatchTrackingDto | undefined;
    timezone: string;
}) {
    const fixture = data?.fixture;
    const room = data?.room;
    const p1 = fixture?.player1.displayName ?? "Player 1";
    const p2 = fixture?.player2.displayName ?? "Player 2";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[min(90vh,720px)] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <ClipboardList className="size-5 text-primary shrink-0" />
                        Match tracking
                    </DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                ) : !data || !fixture ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No tracking data for this fixture.</p>
                ) : (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{fixture.status.replace(/_/g, " ")}</Badge>
                            {room ? (
                                <Badge variant="secondary">Room {room.roomCode}</Badge>
                            ) : (
                                <Badge variant="outline" className="text-muted-foreground">No room yet</Badge>
                            )}
                            {data.review?.decision ? (
                                <Badge variant="outline" className="border-amber-500/40 text-amber-600">
                                    Review: {data.review.decision}
                                </Badge>
                            ) : null}
                            {fixture.pendingDispute ? (
                                <Badge variant="destructive">Dispute open</Badge>
                            ) : null}
                        </div>

                        <p className="text-sm font-bold text-center">
                            {p1} <span className="text-muted-foreground font-normal">vs</span> {p2}
                        </p>

                        <Section title="Fixture">
                            <TrackingRow label="League" value={fixture.leagueName} />
                            <TrackingRow label="Season" value={fixture.seasonName} />
                            <TrackingRow label="Scheduled" value={fmt(fixture.scheduledDate, timezone)} />
                            {fixture.result ? (
                                <>
                                    <TrackingRow
                                        label="Result"
                                        value={`${fixture.result.player1Score} – ${fixture.result.player2Score} (${fixture.result.status})`}
                                    />
                                    <TrackingRow label="Submitted" value={fmt(fixture.result.submittedAt, timezone)} />
                                    <TrackingRow label="Confirmed" value={fmt(fixture.result.confirmedAt, timezone)} />
                                    {fixture.result.ocrDetectedScore ? (
                                        <TrackingRow label="OCR score" value={fixture.result.ocrDetectedScore} />
                                    ) : null}
                                    {fixture.result.ocrFailureReason ? (
                                        <TrackingRow label="OCR note" value={fixture.result.ocrFailureReason} />
                                    ) : null}
                                </>
                            ) : (
                                <TrackingRow label="Result" value="Not submitted" />
                            )}
                            {fixture.pendingReschedule ? (
                                <TrackingRow
                                    label="Reschedule pending"
                                    value={`${fixture.pendingReschedule.requestedByName} → ${fmt(fixture.pendingReschedule.proposedScheduledDate, timezone)}`}
                                />
                            ) : null}
                        </Section>

                        {room ? (
                            <Section title="Match room">
                                <TrackingRow label="Room status" value={room.status.replace(/_/g, " ")} />
                                <TrackingRow label="Room created" value={fmt(room.createdAt, timezone)} />
                                <TrackingRow label={`${p1} joined`} value={fmt(room.playerAJoinedAt, timezone)} />
                                <TrackingRow label={`${p2} joined`} value={fmt(room.playerBJoinedAt, timezone)} />
                                <TrackingRow label="Kickoff" value={fmt(room.matchStartedAt, timezone)} />
                                <TrackingRow label="Match ended" value={fmt(room.matchEndedAt, timezone)} />
                                <TrackingRow label="Proof deadline" value={fmt(room.proofDeadline, timezone)} />
                                <TrackingRow
                                    label="Live score (room)"
                                    value={`${room.livePlayer1Score} – ${room.livePlayer2Score}`}
                                />
                                {room.forfeitType !== "NONE" ? (
                                    <>
                                        <TrackingRow label="Forfeit" value={forfeitLabel(room.forfeitType)} />
                                        <TrackingRow label="Forfeit winner" value={room.forfeitWinnerName ?? "—"} />
                                        <TrackingRow label="Forfeit resolved" value={fmt(room.forfeitResolvedAt, timezone)} />
                                    </>
                                ) : null}
                            </Section>
                        ) : null}

                        {(data.proofs.length > 0 || data.streams.length > 0) && (
                            <Section title="Proofs & streams">
                                {data.proofs.length === 0 ? (
                                    <p className="text-xs text-muted-foreground py-1">No proofs submitted.</p>
                                ) : (
                                    data.proofs.map((p) => (
                                        <TrackingRow
                                            key={p.id}
                                            label={p.playerName}
                                            value={`${p.proofType} · ${p.validationStatus}${p.isLate ? " (late)" : ""}`}
                                        />
                                    ))
                                )}
                                {data.streams.map((s) => (
                                    <TrackingRow
                                        key={s.id}
                                        label={`Stream (${s.platform})`}
                                        value={`${s.validationStatus}${s.contentAnalysisStatus ? ` · VOD ${s.contentAnalysisStatus}` : ""}`}
                                    />
                                ))}
                            </Section>
                        )}

                        {(data.risk || data.vodJob || data.review) && (
                            <Section title="Pipeline">
                                {data.risk ? (
                                    <TrackingRow
                                        label="Risk"
                                        value={`${data.risk.action} (score ${data.risk.normalizedScore})`}
                                    />
                                ) : null}
                                {data.vodJob ? (
                                    <TrackingRow
                                        label="VOD job"
                                        value={
                                            data.vodJob.lastError
                                                ? `${data.vodJob.status} — ${data.vodJob.lastError}`
                                                : data.vodJob.status
                                        }
                                    />
                                ) : null}
                                {data.review?.reviewerName ? (
                                    <TrackingRow label="Reviewed by" value={data.review.reviewerName} />
                                ) : null}
                                {data.review?.notes ? (
                                    <TrackingRow label="Review notes" value={data.review.notes} />
                                ) : null}
                            </Section>
                        )}

                        {data.matchRoomId ? (
                            <Button asChild className="w-full" variant="outline">
                                <Link href={`/admin/match-review?matchRoom=${encodeURIComponent(data.matchRoomId)}`}>
                                    <ExternalLink className="size-4 mr-2" />
                                    Open full pipeline in Match Review
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
