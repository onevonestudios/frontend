"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    Trophy,
    Plus,
    Loader2,
    Pencil,
    ExternalLink,
    Trash2,
    UserPlus,
    X,
    Search,
    Info,
    Calendar,
    Medal,
    Users,
    CheckCircle2,
    AlertCircle,
    PlayCircle,
    History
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
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatDateTimeLocalInput } from "@/lib/utils/date-time";

const STATUS_LABELS: Record<ChampionsLeagueStatus, string> = {
    DRAFT: "Draft",
    OPEN: "Open",
    IN_PROGRESS: "In Progress",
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
    const [searchQuery, setSearchQuery] = useState("");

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

    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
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

    const filteredList = list.filter(cl => 
        cl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cl.sourceSeason?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const activeCount = list.filter(cl => cl.status === "OPEN" || cl.status === "IN_PROGRESS").length;
    const completedCount = list.filter(cl => cl.status === "COMPLETED").length;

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
            toast.success("Champions League commenced successfully");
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
            toast.success("Champions League updated successfully");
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
            toast.success("Result saved successfully");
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
                    ? formatDateTimeLocalInput(selectedMatch.scheduledDate)
                    : ""
            );
        }
    }, [selectedMatch?.id, selectedMatch?.scheduledDate]);

    return (
        <RouteGuard requireAdmin requiredPermissions={["MANAGE_CHAMPIONS_LEAGUE"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/champions-league"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Trophy className="size-6" />
                                    </div>
                                    Champions League
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Commence and manage knockout competitions (top 4 per ELITE division). 
                                    Oversee brackets, schedule matches, and record results.
                                </p>
                            </div>
                            <Button
                                onClick={() => setCommenceOpen(true)}
                                disabled={isCommencing}
                                className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5 font-bold h-12 px-6 rounded-xl"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Commence Season
                            </Button>
                        </div>

                        {/* Stats / Info Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Competitions</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{list.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-emerald-500">{activeCount}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Completed</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">{completedCount}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content Card */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                                <div className="relative w-full sm:w-72">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Search by name or season..." 
                                        className="pl-9 bg-background border-border/50 focus-visible:ring-primary/20"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                    <Info className="h-3.5 w-3.5" />
                                    <span>Manage results via actions</span>
                                </div>
                            </div>

                            {listLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="font-bold">Competition Name</TableHead>
                                                <TableHead className="font-bold">Season</TableHead>
                                                <TableHead className="font-bold">Status</TableHead>
                                                <TableHead className="font-bold">Prize</TableHead>
                                                <TableHead className="font-bold text-center">Players</TableHead>
                                                <TableHead className="font-bold">Winner</TableHead>
                                                <TableHead className="font-bold text-right w-[160px]">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredList.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={7} className="text-center py-16">
                                                        <div className="flex flex-col items-center gap-3">
                                                            <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                                                                <Trophy className="size-6 text-muted-foreground" />
                                                            </div>
                                                            <p className="text-lg font-medium text-foreground">No competitions found</p>
                                                            <p className="text-sm text-muted-foreground max-w-xs text-center">
                                                                {searchQuery ? "Try adjusting your search terms" : "Commence a new Champions League to get started"}
                                                            </p>
                                                            {searchQuery && (
                                                                <Button variant="link" onClick={() => setSearchQuery("")} className="text-primary">
                                                                    Clear search
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                filteredList.map((cl) => (
                                                    <TableRow key={cl.id} className="hover:bg-muted/30 border-border/50 transition-colors group">
                                                        <TableCell>
                                                            <div className="flex flex-col">
                                                                <span className="font-bold text-foreground">{cl.name}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {cl.startDate ? new Date(cl.startDate).toLocaleDateString() : "No date"}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline" className="font-medium bg-background border-border/60">
                                                                {cl.sourceSeason?.name ?? "—"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className={cn(
                                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border",
                                                                cl.status === "OPEN" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                                                                cl.status === "IN_PROGRESS" && "bg-blue-500/10 text-blue-600 border-blue-500/20",
                                                                cl.status === "COMPLETED" && "bg-muted text-muted-foreground border-border/50",
                                                                cl.status === "DRAFT" && "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                                            )}>
                                                                <span className={cn("size-1.5 rounded-full", 
                                                                    cl.status === "IN_PROGRESS" ? "bg-blue-500 animate-pulse" : 
                                                                    cl.status === "OPEN" ? "bg-emerald-500" :
                                                                    "bg-muted-foreground/50"
                                                                )} />
                                                                {STATUS_LABELS[cl.status]}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="font-mono font-medium">
                                                            {formatPrize(cl.grandPrizeCents)}
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted/30 border border-border/30 text-xs font-medium">
                                                                <Users className="size-3 text-muted-foreground" />
                                                                {cl._count?.participants ?? 0}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {cl.matches?.[0]?.winner?.profile?.displayName ? (
                                                                <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
                                                                    <Medal className="size-4" />
                                                                    {cl.matches[0].winner.profile.displayName}
                                                                </div>
                                                            ) : (
                                                                <span className="text-muted-foreground text-xs">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex items-center justify-end gap-1">
                                                                <TooltipProvider delayDuration={0}>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <Link href={`/champions-league/bracket?championsLeagueId=${cl.id}`}>
                                                                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted hover:text-foreground">
                                                                                    <ExternalLink className="size-4" />
                                                                                </Button>
                                                                            </Link>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>View Bracket</TooltipContent>
                                                                    </Tooltip>
                                                                </TooltipProvider>

                                                                {cl.status !== "COMPLETED" && (
                                                                    <>
                                                                        <TooltipProvider delayDuration={0}>
                                                                            <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                    <Button 
                                                                                        variant="ghost" 
                                                                                        size="icon" 
                                                                                        className="h-8 w-8 hover:bg-muted hover:text-foreground"
                                                                                        onClick={() => openManage(cl)}
                                                                                    >
                                                                                        <Pencil className="size-4" />
                                                                                    </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>Edit Details</TooltipContent>
                                                                            </Tooltip>
                                                                        </TooltipProvider>

                                                                        <TooltipProvider delayDuration={0}>
                                                                            <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                    <Button 
                                                                                        variant="ghost" 
                                                                                        size="icon" 
                                                                                        className="h-8 w-8 hover:bg-muted hover:text-foreground"
                                                                                        onClick={() => setResultClId(cl.id)}
                                                                                    >
                                                                                        <PlayCircle className="size-4" />
                                                                                    </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>Enter Match Results</TooltipContent>
                                                                            </Tooltip>
                                                                        </TooltipProvider>
                                                                    </>
                                                                )}

                                                                <TooltipProvider delayDuration={0}>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <Button 
                                                                                variant="ghost" 
                                                                                size="icon" 
                                                                                className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                                                                                onClick={() => setDeleteConfirmCl(cl)}
                                                                            >
                                                                                <Trash2 className="size-4" />
                                                                            </Button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>Delete</TooltipContent>
                                                                    </Tooltip>
                                                                </TooltipProvider>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>

            {/* Commence modal */}
            <Dialog open={commenceOpen} onOpenChange={setCommenceOpen}>
                <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <Trophy className="size-5 text-primary" />
                            Commence Champions League
                        </DialogTitle>
                        <DialogDescription>
                            Setup the tournament parameters. Qualification is based on the top 4 per division of the selected tier.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Season</label>
                                <select
                                    value={commenceSeasonId}
                                    onChange={(e) => setCommenceSeasonId(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Game Version</label>
                                <select
                                    value={commenceGameVersion}
                                    onChange={(e) => setCommenceGameVersion(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Qualification Tier</label>
                                <select
                                    value={commenceSkillTier}
                                    onChange={(e) => setCommenceSkillTier(e.target.value as SkillTierOption)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    <option value="ELITE">ELITE</option>
                                    <option value="ADVANCED">ADVANCED</option>
                                    <option value="INTERMEDIATE">INTERMEDIATE</option>
                                    <option value="BEGINNER">BEGINNER</option>
                                </select>
                                <p className="text-[10px] text-muted-foreground">Automatically pulls top 4 players from each division.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Grand Prize (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        step={100}
                                        value={commenceGrandPrizeCents / 100}
                                        onChange={(e) => setCommenceGrandPrizeCents(Math.round(parseFloat(e.target.value || "0") * 100))}
                                        className="pl-7"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Competition Name</label>
                                <Input
                                    type="text"
                                    value={commenceName}
                                    onChange={(e) => setCommenceName(e.target.value)}
                                    placeholder="e.g. Champions League – 2026 Q1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Start Date</label>
                                <Input
                                    type="date"
                                    value={commenceStartDate}
                                    onChange={(e) => setCommenceStartDate(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">End Date</label>
                                <Input
                                    type="date"
                                    value={commenceEndDate}
                                    onChange={(e) => setCommenceEndDate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <h4 className="text-sm font-bold">Participants</h4>
                                <div className="flex items-center gap-2">
                                    <Badge variant={isParticipantCountValid ? "secondary" : "destructive"} className="gap-1">
                                        {editableParticipants.length} players
                                        {!isParticipantCountValid && <AlertCircle className="size-3" />}
                                    </Badge>
                                    {!isParticipantCountValid && editableParticipants.length > 0 && (
                                        <span className="text-[10px] text-muted-foreground">(target: 2, 4, 8, or 16)</span>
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
                                        <p className="text-sm">No participants found. Add manually or change settings.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Status Messages */}
                        <div className="space-y-2">
                            {commenceSeasonId && eligibilityErrorMessage && (
                                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex gap-2">
                                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                                    <p>{eligibilityErrorMessage}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={() => setCommenceOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCommence}
                            disabled={isCommencing || !commenceSeasonId || !!eligibilityErrorMessage || !isParticipantCountValid}
                            className="min-w-[100px] shadow-lg shadow-primary/20"
                        >
                            {isCommencing ? <Loader2 className="size-4 animate-spin" /> : "Commence Season"}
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
                <DialogContent className="max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Add Player</DialogTitle>
                        <DialogDescription>
                            Search and select users to add to the roster.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-foreground text-muted-foreground transition-colors">
                            <Checkbox
                                checked={addPlayerSeasonOnly}
                                disabled={!commenceSeasonId}
                                onCheckedChange={(checked) => setAddPlayerSeasonOnly(checked === true)}
                            />
                            <span className={!commenceSeasonId ? "text-muted-foreground/50" : ""}>
                                Only show users registered in season
                            </span>
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search by name or email..."
                                value={addPlayerSearch}
                                onChange={(e) => setAddPlayerSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="max-h-[240px] overflow-y-auto space-y-1 custom-scrollbar border border-border/50 rounded-lg p-1">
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
                                                "flex items-center gap-3 w-full p-2 rounded-lg hover:bg-muted/50 text-left text-sm transition-colors cursor-pointer",
                                                isSelected && "bg-primary/5 border border-primary/20",
                                                !canSelect && "opacity-60 cursor-not-allowed"
                                            )}
                                        >
                                            <Checkbox
                                                checked={isSelected}
                                                disabled={!isSelected && atLimit}
                                                onCheckedChange={() => {
                                                    if (isSelected) {
                                                        setAddPlayerPending((prev) => prev.filter((p) => p.userId !== u.id));
                                                    } else if (!atLimit) {
                                                        setAddPlayerPending((prev) => [...prev, { userId: u.id, displayName }]);
                                                    }
                                                }}
                                            />
                                            <span className="font-medium truncate flex-1">{displayName}</span>
                                            {u.email && <span className="text-xs text-muted-foreground truncate max-w-[140px]">{u.email}</span>}
                                        </label>
                                    );
                                })}
                            {addPlayerUsersResponse?.data?.length === 0 && (
                                <p className="text-xs text-center text-muted-foreground py-4">No users found.</p>
                            )}
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                         <span className="text-sm text-muted-foreground mr-auto flex items-center">
                            {addPlayerPending.length} selected
                        </span>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setAddPlayerOpen(false)}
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
                            Add Players
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleteConfirmCl} onOpenChange={(open) => !open && setDeleteConfirmCl(null)}>
                <DialogContent className="bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Delete Champions League</DialogTitle>
                        <DialogDescription>
                            This will permanently delete &quot;{deleteConfirmCl?.name}&quot; and all its participants and matches. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setDeleteConfirmCl(null)}>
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
                <DialogContent className="bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Edit Champions League</DialogTitle>
                    </DialogHeader>
                    {manageCl && (
                        <>
                            {manageCl.status === "COMPLETED" && (
                                <div className="p-3 rounded-lg bg-muted border border-border/50 text-muted-foreground text-sm">
                                    This competition is completed. Details cannot be edited.
                                </div>
                            )}
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                                    <Input
                                        type="text"
                                        value={manageName}
                                        onChange={(e) => setManageName(e.target.value)}
                                        disabled={manageCl.status === "COMPLETED"}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Grand prize (USD)</label>
                                    <Input
                                        type="number"
                                        min={0}
                                        step={100}
                                        value={manageGrandPrizeCents / 100}
                                        onChange={(e) => setManageGrandPrizeCents(Math.round(parseFloat(e.target.value || "0") * 100))}
                                        disabled={manageCl.status === "COMPLETED"}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</label>
                                    <select
                                        value={manageStatus}
                                        onChange={(e) => setManageStatus(e.target.value as ChampionsLeagueStatus)}
                                        disabled={manageCl.status === "COMPLETED"}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        {(Object.keys(STATUS_LABELS) as ChampionsLeagueStatus[]).map((s) => (
                                            <option key={s} value={s}>
                                                {STATUS_LABELS[s]}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Start Date</label>
                                        <Input
                                            type="date"
                                            value={manageStartDate}
                                            onChange={(e) => setManageStartDate(e.target.value)}
                                            disabled={manageCl.status === "COMPLETED"}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">End Date</label>
                                        <Input
                                            type="date"
                                            value={manageEndDate}
                                            onChange={(e) => setManageEndDate(e.target.value)}
                                            disabled={manageCl.status === "COMPLETED"}
                                        />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setManageCl(null)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleUpdate} disabled={isUpdating || manageCl.status === "COMPLETED"}>
                                    {isUpdating ? <Loader2 className="size-4 animate-spin" /> : "Save Changes"}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Enter result modal */}
            <Dialog open={!!resultClId && !resultMatchId} onOpenChange={(open) => !open && setResultClId(null)}>
                <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Select Match</DialogTitle>
                        <DialogDescription>
                            Choose a match to enter scores or update scheduling.
                        </DialogDescription>
                    </DialogHeader>
                    {resultClId && (
                        <div className="py-2">
                            {resultClDetail?.status === "COMPLETED" ? (
                                <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                    This competition is completed. Results cannot be changed.
                                </p>
                            ) : incompleteMatches.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <CheckCircle2 className="size-8 text-muted-foreground/30 mb-2" />
                                    <p className="text-sm font-medium">All ready matches are completed</p>
                                    <p className="text-xs text-muted-foreground">Wait for previous rounds to finish to see more.</p>
                                </div>
                            ) : (
                                <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                    {incompleteMatches.map((m) => (
                                        <button
                                            key={m.id}
                                            type="button"
                                            className="w-full text-left rounded-xl border border-border/50 bg-card p-4 hover:bg-accent hover:border-accent-foreground/10 transition-all group"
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
                                                        ? formatDateTimeLocalInput(m.scheduledDate)
                                                        : ""
                                                );
                                            }}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                    {m.round} • Match {m.matchOrder + 1}
                                                </span>
                                                <Badge variant="outline" className={cn(
                                                    "text-[10px]",
                                                    m.status === "IN_PLAY" && "border-amber-500/50 text-amber-600 bg-amber-500/10",
                                                    m.status === "COMPLETED" && "border-emerald-500/50 text-emerald-600 bg-emerald-500/10"
                                                )}>
                                                    {MATCH_STATUS_LABELS[m.status] ?? m.status}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 text-sm font-bold">
                                                    <span className={m.player1 ? "text-foreground" : "text-muted-foreground"}>
                                                        {m.player1?.profile?.displayName ?? "TBD"}
                                                    </span>
                                                    <span className="text-muted-foreground text-xs font-medium">vs</span>
                                                    <span className={m.player2 ? "text-foreground" : "text-muted-foreground"}>
                                                        {m.player2?.profile?.displayName ?? "TBD"}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                                                    {m.scheduledDate
                                                        ? new Date(m.scheduledDate).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
                                                        : "No date set"}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={!!resultMatchId && !!resultClId} onOpenChange={(open) => !open && (setResultMatchId(null), setResultClId(null))}>
                <DialogContent className="bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Update Match</DialogTitle>
                    </DialogHeader>
                    {selectedMatch && (
                        <>
                            {resultClDetail?.status === "COMPLETED" && (
                                <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                    This competition is completed. Results cannot be changed.
                                </p>
                            )}
                            <div className="space-y-6 py-4">
                                <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-xl border border-border/50">
                                    <div className="flex items-center gap-8 text-lg font-black">
                                        <span className="text-center min-w-[100px]">{selectedMatch.player1?.profile?.displayName ?? "P1"}</span>
                                        <span className="text-muted-foreground text-sm font-medium">VS</span>
                                        <span className="text-center min-w-[100px]">{selectedMatch.player2?.profile?.displayName ?? "P2"}</span>
                                    </div>
                                    <div className="mt-2">
                                        <Badge variant="secondary">{MATCH_STATUS_LABELS[selectedMatch.status] ?? selectedMatch.status}</Badge>
                                    </div>
                                </div>

                                {selectedMatch.status !== "COMPLETED" && (
                                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-sm flex gap-2">
                                        <AlertCircle className="size-4 shrink-0 mt-0.5" />
                                        <p>Match must be marked as COMPLETED by the system or scheduled time before results are final.</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-center block">Score 1</label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={resultP1}
                                            onChange={(e) => setResultP1(parseInt(e.target.value || "0", 10))}
                                            disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                            className="text-center text-lg font-bold"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-center block">Score 2</label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={resultP2}
                                            onChange={(e) => setResultP2(parseInt(e.target.value || "0", 10))}
                                            disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                            className="text-center text-lg font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 justify-center">
                                    <Checkbox
                                        id="result-penalties"
                                        checked={resultWentToPenalties}
                                        onCheckedChange={(c) => setResultWentToPenalties(c === true)}
                                        disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                    />
                                    <label htmlFor="result-penalties" className="text-sm font-medium cursor-pointer">
                                        Match decided by penalties
                                    </label>
                                </div>

                                {resultWentToPenalties && (
                                    <div className="p-4 bg-muted/30 rounded-xl border border-border/50 animate-in slide-in-from-top-2">
                                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 text-center">Penalty Shootout</p>
                                        <div className="grid grid-cols-2 gap-8">
                                            <Input
                                                type="number"
                                                min={0}
                                                placeholder="P1 Pens"
                                                value={resultP1Penalty}
                                                onChange={(e) => setResultP1Penalty(e.target.value === "" ? "" : parseInt(e.target.value || "0", 10))}
                                                disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                                className="text-center"
                                            />
                                            <Input
                                                type="number"
                                                min={0}
                                                placeholder="P2 Pens"
                                                value={resultP2Penalty}
                                                onChange={(e) => setResultP2Penalty(e.target.value === "" ? "" : parseInt(e.target.value || "0", 10))}
                                                disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                                className="text-center"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Winner</label>
                                    <select
                                        value={resultWinnerId}
                                        onChange={(e) => setResultWinnerId(e.target.value)}
                                        disabled={resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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

                                <div className="pt-4 border-t border-border/50">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Scheduling</p>
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Input
                                                type="datetime-local"
                                                value={resultMatchScheduledDate}
                                                onChange={(e) => setResultMatchScheduledDate(e.target.value)}
                                                disabled={resultClDetail?.status === "COMPLETED"}
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={handleUpdateMatchScheduledDate}
                                            disabled={isUpdatingMatchDate || resultClDetail?.status === "COMPLETED"}
                                        >
                                            {isUpdatingMatchDate ? <Loader2 className="size-4 animate-spin" /> : "Update Date"}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setResultMatchId(null)}>
                                    Back
                                </Button>
                                <Button onClick={handleSubmitResult} disabled={isSubmittingResult || !resultWinnerId || resultClDetail?.status === "COMPLETED" || selectedMatch.status !== "COMPLETED"}>
                                    {isSubmittingResult ? <Loader2 className="size-4 animate-spin" /> : "Submit Result"}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
