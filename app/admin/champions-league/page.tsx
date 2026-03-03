"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    Trophy,
    Plus,
    Loader2,
    MoreVertical,
    Pencil,
    ExternalLink,
    Trash2,
    UserPlus,
    X,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetSeasonsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { useGetGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import {
    useGetChampionsLeaguesQuery,
    useGetChampionsLeagueEligibilityQuery,
    useCommenceChampionsLeagueMutation,
    useUpdateChampionsLeagueMutation,
    useUpdateChampionsLeagueMatchScheduledMutation,
    useGetChampionsLeagueByIdQuery,
    useSubmitChampionsLeagueMatchResultMutation,
    useDeleteChampionsLeagueMutation,
    type ChampionsLeagueDto,
    type ChampionsLeagueStatus,
    type SkillTierOption,
} from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetAllUsersQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<ChampionsLeagueStatus, string> = {
    DRAFT: "Draft",
    OPEN: "Open",
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed",
};

function formatPrize(cents: number): string {
    if (cents === 0) return "—";
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export default function AdminChampionsLeaguePage() {
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [commenceOpen, setCommenceOpen] = useState(false);
    const [manageCl, setManageCl] = useState<ChampionsLeagueDto | null>(null);
    const [deleteConfirmCl, setDeleteConfirmCl] = useState<ChampionsLeagueDto | null>(null);
    const [addPlayerOpen, setAddPlayerOpen] = useState(false);
    const [addPlayerSearch, setAddPlayerSearch] = useState("");
    const [addPlayerSearchDebounced, setAddPlayerSearchDebounced] = useState("");
    const [addPlayerPending, setAddPlayerPending] = useState<{ userId: string; displayName: string }[]>([]);
    const [addPlayerSeasonOnly, setAddPlayerSeasonOnly] = useState(true);
    const [commenceSeasonId, setCommenceSeasonId] = useState("");
    const [commenceGameVersion, setCommenceGameVersion] = useState("");
    const [commenceSkillTier, setCommenceSkillTier] = useState<SkillTierOption>("ELITE");
    const [commenceGrandPrizeCents, setCommenceGrandPrizeCents] = useState(0);
    const [commenceName, setCommenceName] = useState("");
    const [commenceStartDate, setCommenceStartDate] = useState("");
    const [commenceEndDate, setCommenceEndDate] = useState("");
    const [resultClId, setResultClId] = useState<string | null>(null);
    const [resultMatchId, setResultMatchId] = useState<string | null>(null);

    useEffect(() => {
        const t = setTimeout(() => setAddPlayerSearchDebounced(addPlayerSearch), 300);
        return () => clearTimeout(t);
    }, [addPlayerSearch]);

    const { data: addPlayerUsersResponse } = useGetAllUsersQuery(
        {
            search: addPlayerSearchDebounced.trim() || undefined,
            role: "USER",
            limit: 30,
            ...(addPlayerSeasonOnly && commenceSeasonId ? { registeredInSeasonId: commenceSeasonId } : {}),
        },
        { skip: !addPlayerOpen }
    );
    type EditableParticipant = { userId: string; displayName?: string; divisionName?: string; positionInDivision?: number; seed: number };
    const [editableParticipants, setEditableParticipants] = useState<EditableParticipant[]>([]);
    const [manageName, setManageName] = useState("");
    const [manageGrandPrizeCents, setManageGrandPrizeCents] = useState(0);
    const [manageStatus, setManageStatus] = useState<ChampionsLeagueStatus>("OPEN");
    const [manageStartDate, setManageStartDate] = useState("");
    const [manageEndDate, setManageEndDate] = useState("");
    const [resultP1, setResultP1] = useState(0);
    const [resultP2, setResultP2] = useState(0);
    const [resultWinnerId, setResultWinnerId] = useState("");
    const [resultWentToPenalties, setResultWentToPenalties] = useState(false);
    const [resultP1Penalty, setResultP1Penalty] = useState<number | "">("");
    const [resultP2Penalty, setResultP2Penalty] = useState<number | "">("");

    const { data: user } = useGetMeQuery();
    const { data: seasons = [] } = useGetSeasonsQuery();
    const { data: gameVersions = [] } = useGetGameVersionsQuery(undefined);
    const { data: list = [], isLoading: listLoading } = useGetChampionsLeaguesQuery();
    const { data: eligibility, isLoading: eligibilityLoading, isError: eligibilityError, error: eligibilityErrorPayload } = useGetChampionsLeagueEligibilityQuery(
        { seasonId: commenceSeasonId, gameVersion: commenceGameVersion || undefined, skillTier: commenceSkillTier },
        { skip: !commenceSeasonId || commenceOpen === false }
    );

    useEffect(() => {
        if (commenceOpen && eligibility?.participants) {
            setEditableParticipants(
                eligibility.participants.map((p, idx) => ({
                    userId: p.userId,
                    displayName: p.displayName,
                    divisionName: p.divisionName,
                    positionInDivision: p.positionInDivision,
                    seed: idx + 1,
                }))
            );
        }
    }, [commenceOpen, eligibility?.participants]);
    const eligibilityErrorMessage =
        eligibilityError && eligibilityErrorPayload
            ? (typeof eligibilityErrorPayload === "object" && eligibilityErrorPayload != null && "data" in eligibilityErrorPayload
                ? (eligibilityErrorPayload as { data?: { message?: string } }).data?.message
                : null) ?? (typeof eligibilityErrorPayload === "object" && eligibilityErrorPayload != null && "message" in eligibilityErrorPayload
                ? (eligibilityErrorPayload as { message?: string }).message
                : null) ?? "Failed to load eligibility."
            : null;
    const [commence, { isLoading: isCommencing }] = useCommenceChampionsLeagueMutation();
    const [updateCl, { isLoading: isUpdating }] = useUpdateChampionsLeagueMutation();
    const [updateMatchScheduled, { isLoading: isUpdatingMatchDate }] = useUpdateChampionsLeagueMatchScheduledMutation();
    const { data: resultClDetail } = useGetChampionsLeagueByIdQuery(resultClId ?? "", { skip: !resultClId });
    const [submitResult, { isLoading: isSubmittingResult }] = useSubmitChampionsLeagueMatchResultMutation();
    const [deleteCl, { isLoading: isDeleting }] = useDeleteChampionsLeagueMutation();
    const [resultMatchScheduledDate, setResultMatchScheduledDate] = useState("");

    const validCounts = [2, 4, 8, 16];
    const isParticipantCountValid = validCounts.includes(editableParticipants.length);

    const handleCommence = async () => {
        if (!commenceSeasonId) {
            toast.error("Select a season");
            return;
        }
        if (!isParticipantCountValid) {
            toast.error("Add or remove players to get 2, 4, 8, or 16 participants");
            return;
        }
        try {
            await commence({
                sourceSeasonId: commenceSeasonId,
                gameVersion: commenceGameVersion || undefined,
                grandPrizeCents: commenceGrandPrizeCents,
                name: commenceName.trim() || undefined,
                startDate: commenceStartDate ? new Date(commenceStartDate).toISOString() : undefined,
                endDate: commenceEndDate ? new Date(commenceEndDate).toISOString() : undefined,
                skillTier: commenceSkillTier,
                participantUserIds: editableParticipants.map((p) => p.userId),
            }).unwrap();
            toast.success("Champions League commenced");
            setCommenceOpen(false);
            setCommenceSeasonId("");
            setCommenceGameVersion("");
            setCommenceSkillTier("ELITE");
            setEditableParticipants([]);
            setCommenceGrandPrizeCents(0);
            setCommenceName("");
            setCommenceStartDate("");
            setCommenceEndDate("");
        } catch (e: unknown) {
            const msg =
                e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                    ? (e as { data: { message: string } }).data.message
                    : "Failed to commence";
            toast.error(msg);
        }
    };

    const handleDelete = async () => {
        if (!deleteConfirmCl) return;
        try {
            await deleteCl(deleteConfirmCl.id).unwrap();
            toast.success("Champions League deleted");
            setDeleteConfirmCl(null);
        } catch (e: unknown) {
            const msg =
                e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                    ? (e as { data: { message: string } }).data.message
                    : "Failed to delete";
            toast.error(msg);
        }
    };

    const openManage = (cl: ChampionsLeagueDto) => {
        setManageCl(cl);
        setManageName(cl.name);
        setManageGrandPrizeCents(cl.grandPrizeCents);
        setManageStatus(cl.status);
        setManageStartDate(cl.startDate != null ? String(cl.startDate).slice(0, 10) : "");
        setManageEndDate(cl.endDate != null ? String(cl.endDate).slice(0, 10) : "");
    };

    const handleUpdate = async () => {
        if (!manageCl) return;
        try {
            await updateCl({
                id: manageCl.id,
                body: {
                    name: manageName.trim(),
                    grandPrizeCents: manageGrandPrizeCents,
                    status: manageStatus,
                    startDate: manageStartDate ? manageStartDate : null,
                    endDate: manageEndDate ? manageEndDate : null,
                },
            }).unwrap();
            toast.success("Champions League updated");
            setManageCl(null);
        } catch (e: unknown) {
            const msg =
                e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                    ? (e as { data: { message: string } }).data.message
                    : "Failed to update";
            toast.error(msg);
        }
    };

    const openResult = (clId: string, matchId: string) => {
        setResultClId(clId);
        setResultMatchId(matchId);
        setResultP1(0);
        setResultP2(0);
        setResultWinnerId("");
        setResultWentToPenalties(false);
        setResultP1Penalty("");
        setResultP2Penalty("");
    };

    const handleUpdateMatchScheduledDate = async () => {
        if (!resultClId || !resultMatchId) return;
        try {
            await updateMatchScheduled({
                championsLeagueId: resultClId,
                matchId: resultMatchId,
                body: {
                    scheduledDate: resultMatchScheduledDate
                        ? new Date(resultMatchScheduledDate).toISOString()
                        : null,
                },
            }).unwrap();
            toast.success("Match date updated");
        } catch (e: unknown) {
            const msg =
                e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                    ? (e as { data: { message: string } }).data.message
                    : "Failed to update date";
            toast.error(msg);
        }
    };

    const handleSubmitResult = async () => {
        if (!resultClId || !resultMatchId || !resultWinnerId) {
            toast.error("Select winner and enter scores");
            return;
        }
        if (resultWentToPenalties && (resultP1Penalty === "" || resultP2Penalty === "")) {
            toast.error("Enter both penalty scores when match went to penalties");
            return;
        }
        try {
            await submitResult({
                championsLeagueId: resultClId,
                matchId: resultMatchId,
                body: {
                    player1Score: resultP1,
                    player2Score: resultP2,
                    winnerId: resultWinnerId,
                    ...(resultWentToPenalties && resultP1Penalty !== "" && resultP2Penalty !== ""
                        ? { player1PenaltyScore: Number(resultP1Penalty), player2PenaltyScore: Number(resultP2Penalty) }
                        : {}),
                },
            }).unwrap();
            toast.success("Result saved");
            setResultClId(null);
            setResultMatchId(null);
        } catch (e: unknown) {
            const msg =
                e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                    ? (e as { data: { message: string } }).data.message
                    : "Failed to submit result";
            toast.error(msg);
        }
    };

    // Matches that need a result: both players set, and either not yet COMPLETED (by time) or COMPLETED but no result entered yet
    const incompleteMatches = resultClDetail?.matches?.filter(
        (m) => m.player1Id && m.player2Id && (m.status !== "COMPLETED" || m.winnerId == null)
    ) ?? [];
    const selectedMatch = resultClDetail?.matches?.find((m) => m.id === resultMatchId);

    const MATCH_STATUS_LABELS: Record<string, string> = {
        SCHEDULED: "Scheduled",
        IN_PLAY: "In Play",
        COMPLETED: "Completed",
    };

    useEffect(() => {
        if (selectedMatch) {
            setResultMatchScheduledDate(
                selectedMatch.scheduledDate
                    ? new Date(selectedMatch.scheduledDate).toISOString().slice(0, 16)
                    : ""
            );
        }
    }, [selectedMatch?.id, selectedMatch?.scheduledDate]);

    return (
        <RouteGuard requireAdmin requiredPermissions={["MANAGE_CHAMPIONS_LEAGUE"]}>
            <div className="flex h-screen overflow-hidden bg-background">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/champions-league"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={false} isNewUser={false} />
                    <div className="p-6 lg:p-10 flex-1">
                        <div className="max-w-[1200px] mx-auto">
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Trophy className="size-6" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-black font-heading tracking-tight">Champions League</h1>
                                        <p className="text-sm text-muted-foreground">Commence and manage knockout competitions (top 4 per ELITE division).</p>
                                    </div>
                                </div>
                                <Button onClick={() => setCommenceOpen(true)} className="gap-2">
                                    <Plus className="size-4" />
                                    Commence
                                </Button>
                            </div>

                            {listLoading && (
                                <div className="flex items-center justify-center py-16">
                                    <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                </div>
                            )}
                            {!listLoading && list.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-border/50 bg-muted/20 p-12 text-center">
                                    <Trophy className="size-12 text-muted-foreground/50 mx-auto mb-4" />
                                    <p className="font-medium text-muted-foreground">No Champions League yet</p>
                                    <p className="text-sm text-muted-foreground mt-1">Commence one from a season to create a 16-player knockout bracket.</p>
                                    <Button onClick={() => setCommenceOpen(true)} className="mt-6">
                                        Commence Champions League
                                    </Button>
                                </div>
                            )}
                            {!listLoading && list.length > 0 && (
                                <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border/50 bg-muted/30">
                                                <th className="text-left p-4 font-semibold">Name</th>
                                                <th className="text-left p-4 font-semibold">Season</th>
                                                <th className="text-left p-4 font-semibold">Status</th>
                                                <th className="text-left p-4 font-semibold">Grand prize</th>
                                                <th className="text-left p-4 font-semibold">Participants</th>
                                                <th className="text-left p-4 font-semibold">Winner</th>
                                                <th className="w-12 p-4" />
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {list.map((cl) => (
                                                <tr key={cl.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                                                    <td className="p-4 font-medium">{cl.name}</td>
                                                    <td className="p-4 text-muted-foreground">{cl.sourceSeason?.name ?? "—"}</td>
                                                    <td className="p-4">
                                                        <span className={cn(
                                                            "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                                                            cl.status === "OPEN" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                                                            cl.status === "IN_PROGRESS" && "bg-primary/10 text-primary border-primary/20",
                                                            cl.status === "COMPLETED" && "bg-muted text-muted-foreground border-border/50",
                                                            cl.status === "DRAFT" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                                        )}>
                                                            {STATUS_LABELS[cl.status]}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">{formatPrize(cl.grandPrizeCents)}</td>
                                                    <td className="p-4">{cl._count?.participants ?? 0}</td>
                                                    <td className="p-4 text-muted-foreground">
                                                        {cl.matches?.[0]?.winner?.profile?.displayName ?? "—"}
                                                    </td>
                                                    <td className="p-4">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="size-8">
                                                                    <MoreVertical className="size-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem asChild>
                                                                    <Link href={`/champions-league/bracket?championsLeagueId=${cl.id}`}>
                                                                        <ExternalLink className="size-4 mr-2" />
                                                                        View bracket
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    disabled={cl.status === "COMPLETED"}
                                                                    onClick={() => cl.status !== "COMPLETED" && openManage(cl)}
                                                                    title={cl.status === "COMPLETED" ? "Cannot edit a completed competition" : undefined}
                                                                >
                                                                    <Pencil className="size-4 mr-2" />
                                                                    Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    disabled={cl.status === "COMPLETED"}
                                                                    onClick={() => cl.status !== "COMPLETED" && setResultClId(cl.id)}
                                                                    title={cl.status === "COMPLETED" ? "Cannot enter results for a completed competition" : undefined}
                                                                >
                                                                    Enter result
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() => setDeleteConfirmCl(cl)}
                                                                    className="text-destructive focus:text-destructive"
                                                                >
                                                                    <Trash2 className="size-4 mr-2" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Commence modal */}
            <Dialog open={commenceOpen} onOpenChange={setCommenceOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Commence Champions League</DialogTitle>
                        <DialogDescription>
                            Choose qualification tier (top 4 per division). You need 2, 4, 8, or 16 players. Add or remove participants as needed; all must be registered in the source season.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Season</label>
                                <select
                                    value={commenceSeasonId}
                                    onChange={(e) => setCommenceSeasonId(e.target.value)}
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                >
                                    <option value="">Select season</option>
                                    {seasons.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Game version <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                <select
                                    value={commenceGameVersion}
                                    onChange={(e) => setCommenceGameVersion(e.target.value)}
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                >
                                    <option value="">Default (Active)</option>
                                    {gameVersions.map((g) => (
                                        <option key={g.id} value={g.code}>
                                            {g.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Qualification tier</label>
                                <select
                                    value={commenceSkillTier}
                                    onChange={(e) => setCommenceSkillTier(e.target.value as SkillTierOption)}
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                >
                                    <option value="ELITE">ELITE</option>
                                    <option value="ADVANCED">ADVANCED</option>
                                    <option value="INTERMEDIATE">INTERMEDIATE</option>
                                    <option value="BEGINNER">BEGINNER</option>
                                </select>
                                <p className="text-xs text-muted-foreground">Top 4 per division of this tier</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Grand prize (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                                    <input
                                        type="number"
                                        min={0}
                                        step={100}
                                        value={commenceGrandPrizeCents / 100}
                                        onChange={(e) => setCommenceGrandPrizeCents(Math.round(parseFloat(e.target.value || "0") * 100))}
                                        className="w-full rounded-lg border border-border/50 bg-background pl-7 pr-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Competition Name <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                <input
                                    type="text"
                                    value={commenceName}
                                    onChange={(e) => setCommenceName(e.target.value)}
                                    placeholder="e.g. Champions League – 2026 Q1"
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Start date <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                <input
                                    type="date"
                                    value={commenceStartDate}
                                    onChange={(e) => setCommenceStartDate(e.target.value)}
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                />
                                <p className="text-xs text-muted-foreground">With end date, fixture dates are auto-scheduled by round.</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">End date <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                <input
                                    type="date"
                                    value={commenceEndDate}
                                    onChange={(e) => setCommenceEndDate(e.target.value)}
                                    className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <h4 className="text-sm font-medium">Participants</h4>
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "text-xs font-bold px-2 py-0.5 rounded-full",
                                        isParticipantCountValid
                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                            : "bg-destructive/10 text-destructive"
                                    )}>
                                        {editableParticipants.length} players
                                    </span>
                                    {!isParticipantCountValid && editableParticipants.length > 0 && (
                                        <span className="text-[10px] text-muted-foreground">(need 2, 4, 8, or 16)</span>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 gap-1"
                                        onClick={() => setAddPlayerOpen(true)}
                                        disabled={!commenceSeasonId || editableParticipants.length >= 16}
                                    >
                                        <UserPlus className="size-3.5" /> Add player
                                    </Button>
                                </div>
                            </div>
                            <div className="rounded-xl border border-border/50 bg-muted/30 min-h-[120px] max-h-[200px] overflow-hidden flex flex-col">
                                {eligibilityLoading && commenceSeasonId ? (
                                    <div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground py-8">
                                        <Loader2 className="size-6 animate-spin" />
                                        <p className="text-xs font-medium">Checking eligibility...</p>
                                    </div>
                                ) : !commenceSeasonId ? (
                                    <div className="flex-1 flex items-center justify-center text-muted-foreground py-8 px-4 text-center">
                                        <p className="text-sm">Select a season to view qualified players</p>
                                    </div>
                                ) : editableParticipants.length > 0 ? (
                                    <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
                                        {editableParticipants.map((p, i) => (
                                            <div key={p.userId} className="flex items-center justify-between p-2 rounded-lg bg-background border border-border/50 text-xs gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="font-mono font-bold text-muted-foreground w-6 shrink-0">#{i + 1}</span>
                                                    <span className="font-medium truncate">{p.displayName ?? p.userId}</span>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    {p.divisionName != null ? (
                                                        <>
                                                            <span className="uppercase text-[10px] font-bold tracking-wider text-muted-foreground">{p.divisionName}</span>
                                                            {p.positionInDivision != null && (
                                                                <span className="bg-muted px-1.5 py-0.5 rounded text-[10px]">Pos: {p.positionInDivision}</span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="text-[10px] text-muted-foreground italic">Manual</span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditableParticipants((prev) => prev.filter((x) => x.userId !== p.userId))}
                                                        className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                                                        aria-label="Remove"
                                                    >
                                                        <X className="size-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex-1 flex items-center justify-center text-muted-foreground py-8">
                                        <p className="text-sm">No participants. Add players or select a different tier/season.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Status Messages */}
                        <div className="space-y-2">
                            {!commenceSeasonId && (
                                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-sm flex gap-2">
                                    <div className="shrink-0 mt-0.5">⚠️</div>
                                    <p>Select a season to proceed. You need 2, 4, 8, or 16 participants (qualification by selected tier or add/remove manually).</p>
                                </div>
                            )}
                            {commenceSeasonId && eligibilityErrorMessage && (
                                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex gap-2">
                                    <div className="shrink-0 mt-0.5">🚫</div>
                                    <p>{eligibilityErrorMessage}</p>
                                </div>
                            )}
                            {commenceSeasonId && !eligibilityLoading && !eligibilityErrorMessage && !isParticipantCountValid && editableParticipants.length > 0 && (
                                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-sm flex gap-2">
                                    <div className="shrink-0 mt-0.5">⚠️</div>
                                    <p>Add or remove players so the count is 2, 4, 8, or 16.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setCommenceOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCommence}
                            disabled={isCommencing || !commenceSeasonId || !!eligibilityErrorMessage || !isParticipantCountValid}
                            className="min-w-[100px]"
                        >
                            {isCommencing ? <Loader2 className="size-4 animate-spin" /> : "Commence"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add player dialog */}
            <Dialog
                open={addPlayerOpen}
                onOpenChange={(open) => {
                    setAddPlayerOpen(open);
                    if (open) {
                        setAddPlayerSeasonOnly(true);
                    } else {
                        setAddPlayerSearch("");
                        setAddPlayerPending([]);
                    }
                }}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add player</DialogTitle>
                        <DialogDescription>
                            Search and select users (checkboxes). Confirm when your list is complete. Only users registered in the source season can be added when you commence.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <Checkbox
                                checked={addPlayerSeasonOnly}
                                disabled={!commenceSeasonId}
                                onCheckedChange={(checked) => setAddPlayerSeasonOnly(checked === true)}
                            />
                            <span className={!commenceSeasonId ? "text-muted-foreground" : ""}>
                                Only show users registered in the selected season
                            </span>
                        </label>
                        {!commenceSeasonId && (
                            <p className="text-xs text-muted-foreground">Select a season in the form above to filter by season.</p>
                        )}
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={addPlayerSearch}
                            onChange={(e) => setAddPlayerSearch(e.target.value)}
                            className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                        <div className="max-h-[240px] overflow-y-auto space-y-1 custom-scrollbar">
                            {(addPlayerUsersResponse?.data ?? [])
                                .filter((u) => !editableParticipants.some((p) => p.userId === u.id))
                                .slice(0, 20)
                                .map((u) => {
                                    const displayName = u.profile?.displayName ?? u.email ?? u.id;
                                    const isSelected = addPlayerPending.some((p) => p.userId === u.id);
                                    const remaining = 16 - editableParticipants.length;
                                    const atLimit = addPlayerPending.length >= remaining;
                                    const canSelect = isSelected || addPlayerPending.length < remaining;
                                    return (
                                        <label
                                            key={u.id}
                                            className={cn(
                                                "flex items-center gap-3 w-full p-2 rounded-lg border border-border/50 bg-background hover:bg-muted/50 text-left text-sm transition-colors cursor-pointer",
                                                !canSelect && "opacity-60 cursor-not-allowed"
                                            )}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                disabled={!isSelected && atLimit}
                                                onChange={() => {
                                                    if (isSelected) {
                                                        setAddPlayerPending((prev) => prev.filter((p) => p.userId !== u.id));
                                                    } else if (!atLimit) {
                                                        setAddPlayerPending((prev) => [...prev, { userId: u.id, displayName }]);
                                                    }
                                                }}
                                                className="rounded border-border"
                                            />
                                            <span className="font-medium truncate flex-1">{displayName}</span>
                                            {u.email && <span className="text-xs text-muted-foreground truncate max-w-[140px]">{u.email}</span>}
                                        </label>
                                    );
                                })}
                        </div>
                        {addPlayerSearch.trim() && addPlayerUsersResponse?.data != null && addPlayerUsersResponse.data.filter((u) => !editableParticipants.some((p) => p.userId === u.id)).length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No users found or all are already added.</p>
                        )}
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <span className="text-sm text-muted-foreground mr-auto">
                            {addPlayerPending.length} selected
                            {editableParticipants.length + addPlayerPending.length < 16 && (
                                <span className="ml-1">(up to {16 - editableParticipants.length} can be added)</span>
                            )}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setAddPlayerOpen(false);
                                setAddPlayerSearch("");
                                setAddPlayerPending([]);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            disabled={addPlayerPending.length === 0}
                            onClick={() => {
                                setEditableParticipants((prev) => {
                                    const next = [
                                        ...prev,
                                        ...addPlayerPending.map((p) => ({
                                            userId: p.userId,
                                            displayName: p.displayName,
                                            divisionName: undefined as string | undefined,
                                            positionInDivision: undefined as number | undefined,
                                            seed: 0,
                                        })),
                                    ];
                                    return next.map((p, idx) => ({ ...p, seed: idx + 1 }));
                                });
                                setAddPlayerOpen(false);
                                setAddPlayerSearch("");
                                setAddPlayerPending([]);
                            }}
                        >
                            Confirm add {addPlayerPending.length > 0 ? `(${addPlayerPending.length})` : ""}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleteConfirmCl} onOpenChange={(open) => !open && setDeleteConfirmCl(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Champions League</DialogTitle>
                        <DialogDescription>
                            This will permanently delete &quot;{deleteConfirmCl?.name}&quot; and all its participants and matches. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirmCl(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                            {isDeleting ? <Loader2 className="size-4 animate-spin" /> : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit modal */}
            <Dialog open={!!manageCl} onOpenChange={(open) => !open && setManageCl(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Champions League</DialogTitle>
                    </DialogHeader>
                    {manageCl && (
                        <>
                            {manageCl.status === "COMPLETED" && (
                                <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                    This competition is completed. Details cannot be edited.
                                </p>
                            )}
                            <div className="space-y-4 py-4">
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Name</label>
                                    <input
                                        type="text"
                                        value={manageName}
                                        onChange={(e) => setManageName(e.target.value)}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Grand prize (USD)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        step={100}
                                        value={manageGrandPrizeCents / 100}
                                        onChange={(e) => setManageGrandPrizeCents(Math.round(parseFloat(e.target.value || "0") * 100))}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Status</label>
                                    <select
                                        value={manageStatus}
                                        onChange={(e) => setManageStatus(e.target.value as ChampionsLeagueStatus)}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {(Object.keys(STATUS_LABELS) as ChampionsLeagueStatus[]).map((s) => (
                                            <option key={s} value={s}>
                                                {STATUS_LABELS[s]}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Start date <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                    <input
                                        type="date"
                                        value={manageStartDate}
                                        onChange={(e) => setManageStartDate(e.target.value)}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">End date <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                    <input
                                        type="date"
                                        value={manageEndDate}
                                        onChange={(e) => setManageEndDate(e.target.value)}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setManageCl(null)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleUpdate} disabled={isUpdating || manageCl.status === "COMPLETED"}>
                                    {isUpdating ? <Loader2 className="size-4 animate-spin" /> : "Save"}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Enter result modal */}
            <Dialog open={!!resultClId && !resultMatchId} onOpenChange={(open) => !open && setResultClId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Select match to enter result</DialogTitle>
                    </DialogHeader>
                    {resultClId && (
                        <div className="py-4">
                            {resultClDetail?.status === "COMPLETED" ? (
                                <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                    This competition is completed. Results cannot be changed.
                                </p>
                            ) : incompleteMatches.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No matches ready (need both players set).</p>
                            ) : (
                                <ul className="space-y-2">
                                    {incompleteMatches.map((m) => (
                                        <li key={m.id}>
                                            <button
                                                type="button"
                                                className="w-full text-left rounded-lg border border-border/50 px-4 py-2 text-sm hover:bg-muted/50"
                                                onClick={() => {
                                                    setResultMatchId(m.id);
                                                    setResultP1(0);
                                                    setResultP2(0);
                                                    setResultWinnerId("");
                                                    setResultWentToPenalties(false);
                                                    setResultP1Penalty("");
                                                    setResultP2Penalty("");
                                                    setResultMatchScheduledDate(
                                                        m.scheduledDate
                                                            ? new Date(m.scheduledDate).toISOString().slice(0, 16)
                                                            : ""
                                                    );
                                                }}
                                            >
                                                <div className="flex items-center justify-between w-full pr-2">
                                                    <div>{m.round} #{m.matchOrder + 1}: {m.player1?.profile?.displayName ?? "TBD"} vs {m.player2?.profile?.displayName ?? "TBD"}</div>
                                                    <span className={cn(
                                                        "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border shrink-0 ml-2",
                                                        m.status === "SCHEDULED" && "bg-muted text-muted-foreground border-border/50",
                                                        m.status === "IN_PLAY" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 animate-pulse",
                                                        m.status === "COMPLETED" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                                    )}>
                                                        {MATCH_STATUS_LABELS[m.status] ?? m.status}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-0.5">
                                                    {m.scheduledDate
                                                        ? new Date(m.scheduledDate).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
                                                        : "Date TBD"}
                                                </div>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={!!resultMatchId && !!resultClId} onOpenChange={(open) => !open && (setResultMatchId(null), setResultClId(null))}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Enter result</DialogTitle>
                    </DialogHeader>
                    {selectedMatch && (
                        <>
                            {resultClDetail?.status === "COMPLETED" && (
                                <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                    This competition is completed. Results cannot be changed.
                                </p>
                            )}
                            <div className="space-y-4 py-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-muted-foreground">
                                        {selectedMatch.player1?.profile?.displayName ?? "Player 1"} vs {selectedMatch.player2?.profile?.displayName ?? "Player 2"}
                                    </p>
                                    <span className={cn(
                                        "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                                        selectedMatch.status === "SCHEDULED" && "bg-muted text-muted-foreground border-border/50",
                                        selectedMatch.status === "IN_PLAY" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 animate-pulse",
                                        selectedMatch.status === "COMPLETED" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                    )}>
                                        {MATCH_STATUS_LABELS[selectedMatch.status] ?? selectedMatch.status}
                                    </span>
                                </div>
                                {selectedMatch.status !== "COMPLETED" && (
                                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-sm flex gap-2">
                                        <div className="shrink-0 mt-0.5">⚠️</div>
                                        <p>Match must be completed (by schedule) before entering a result.</p>
                                    </div>
                                )}
                                <div className="flex gap-4">
                                    <div>
                                        <label className="text-xs font-medium mb-1 block">Score 1</label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={resultP1}
                                            onChange={(e) => setResultP1(parseInt(e.target.value || "0", 10))}
                                            disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                            className="w-20 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium mb-1 block">Score 2</label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={resultP2}
                                            onChange={(e) => setResultP2(parseInt(e.target.value || "0", 10))}
                                            disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                            className="w-20 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="result-penalties"
                                        checked={resultWentToPenalties}
                                        onChange={(e) => setResultWentToPenalties(e.target.checked)}
                                        disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                        className="rounded border-border/50 disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                    <label htmlFor="result-penalties" className="text-sm font-medium cursor-pointer">
                                        Won on penalties
                                    </label>
                                </div>
                                {resultWentToPenalties && (
                                    <div className="flex gap-4">
                                        <div>
                                            <label className="text-xs font-medium mb-1 block">Penalty score (Player 1)</label>
                                            <input
                                                type="number"
                                                min={0}
                                                value={resultP1Penalty}
                                                onChange={(e) => setResultP1Penalty(e.target.value === "" ? "" : parseInt(e.target.value || "0", 10))}
                                                disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                                className="w-20 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium mb-1 block">Penalty score (Player 2)</label>
                                            <input
                                                type="number"
                                                min={0}
                                                value={resultP2Penalty}
                                                onChange={(e) => setResultP2Penalty(e.target.value === "" ? "" : parseInt(e.target.value || "0", 10))}
                                                disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                                className="w-20 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                )}
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Winner</label>
                                    <select
                                        value={resultWinnerId}
                                        onChange={(e) => setResultWinnerId(e.target.value)}
                                        disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        <option value="">Select winner</option>
                                        {selectedMatch.player1Id && (
                                            <option value={selectedMatch.player1Id}>
                                                {selectedMatch.player1?.profile?.displayName ?? "Player 1"}
                                            </option>
                                        )}
                                        {selectedMatch.player2Id && (
                                            <option value={selectedMatch.player2Id}>
                                                {selectedMatch.player2?.profile?.displayName ?? "Player 2"}
                                            </option>
                                        )}
                                    </select>
                                </div>
                                <div className="flex flex-wrap items-end gap-2">
                                    <div className="flex-1 min-w-[200px]">
                                        <label className="text-sm font-medium mb-1 block">Scheduled date <span className="text-muted-foreground font-normal">(Optional)</span></label>
                                        <input
                                            type="datetime-local"
                                            value={resultMatchScheduledDate}
                                            onChange={(e) => setResultMatchScheduledDate(e.target.value)}
                                            disabled={resultClDetail?.status === "COMPLETED"}
                                            className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleUpdateMatchScheduledDate}
                                        disabled={isUpdatingMatchDate || resultClDetail?.status === "COMPLETED"}
                                    >
                                        {isUpdatingMatchDate ? <Loader2 className="size-4 animate-spin" /> : "Update date"}
                                    </Button>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setResultMatchId(null)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSubmitResult} disabled={isSubmittingResult || !resultWinnerId || resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}>
                                    {isSubmittingResult ? <Loader2 className="size-4 animate-spin" /> : "Submit result"}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
