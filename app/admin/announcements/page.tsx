"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, Megaphone, Plus, Trash2, Globe, Layers, Pencil
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAnnouncementsAdminQuery,
    useCreateAnnouncementMutation,
    useUpdateAnnouncementMutation,
    useDeleteAnnouncementMutation,
    type Announcement,
} from "@/lib/redux/features/announcements/announcementsApiSlice";
import { useGetLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetSeasonsQuery, useGetDivisionsQuery } from "@/lib/redux/features/seasons/seasonsApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AdminAnnouncementsPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [filterScope, setFilterScope] = useState<"GLOBAL" | "LEAGUE" | "">("");
    const [formTitle, setFormTitle] = useState("");
    const [formBody, setFormBody] = useState("");
    const [formScope, setFormScope] = useState<"GLOBAL" | "LEAGUE">("GLOBAL");
    const [formSeasonId, setFormSeasonId] = useState<string>("");
    const [formDivisionId, setFormDivisionId] = useState<string>("");
    const [formLeagueId, setFormLeagueId] = useState<string>("");
    const [formPinned, setFormPinned] = useState(false);
    const [formActiveUntil, setFormActiveUntil] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const { data: announcements = [], isLoading: isListLoading } = useGetAnnouncementsAdminQuery(
        filterScope ? { scope: filterScope } : undefined
    );
    const { data: leaguesData } = useGetLeaguesQuery({ limit: 500, allSeasons: true });
    const leagues = leaguesData?.data ?? [];
    const { data: seasons = [] } = useGetSeasonsQuery();
    const { data: divisions = [] } = useGetDivisionsQuery();

    const leaguesInSeasonAndDivision = useMemo(() => {
        if (!formSeasonId || !formDivisionId) return [];
        return leagues.filter((l) => {
            const leagueSeasonId = (l as { seasonId?: string }).seasonId ?? (l as { seasonTier?: { season?: { id: string } } }).seasonTier?.season?.id;
            return leagueSeasonId === formSeasonId && l.divisionId === formDivisionId;
        });
    }, [leagues, formSeasonId, formDivisionId]);
    const [createAnnouncement, { isLoading: isCreating }] = useCreateAnnouncementMutation();
    const [updateAnnouncement, { isLoading: isUpdating }] = useUpdateAnnouncementMutation();
    const [deleteAnnouncement] = useDeleteAnnouncementMutation();

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        if (editingAnnouncement) {
            setFormTitle(editingAnnouncement.title);
            setFormBody(editingAnnouncement.body);
            setFormScope(editingAnnouncement.scope);
            setFormPinned(editingAnnouncement.pinned);
            setFormActiveUntil(
                editingAnnouncement.activeUntil
                    ? format(new Date(editingAnnouncement.activeUntil), "yyyy-MM-dd'T'HH:mm")
                    : ""
            );
            if (editingAnnouncement.scope === "LEAGUE" && editingAnnouncement.leagueId) {
                const league = leagues.find(
                    (l: { id: string; divisionId?: string; seasonId?: string; seasonTier?: { season?: { id: string } } }) =>
                        l.id === editingAnnouncement.leagueId
                ) as { id: string; divisionId?: string; seasonId?: string; seasonTier?: { season?: { id: string } } } | undefined;
                if (league) {
                    const leagueSeasonId = league.seasonId ?? league.seasonTier?.season?.id;
                    setFormSeasonId(leagueSeasonId ?? "");
                    setFormDivisionId(league.divisionId ?? "");
                    setFormLeagueId(editingAnnouncement.leagueId);
                } else {
                    setFormSeasonId("");
                    setFormDivisionId("");
                    setFormLeagueId(editingAnnouncement.leagueId);
                }
            } else {
                setFormSeasonId("");
                setFormDivisionId("");
                setFormLeagueId("");
            }
        }
    }, [editingAnnouncement, leagues]);

    const resetForm = () => {
        setFormTitle("");
        setFormBody("");
        setFormScope("GLOBAL");
        setFormSeasonId("");
        setFormDivisionId("");
        setFormLeagueId("");
        setFormPinned(false);
        setFormActiveUntil("");
        setEditingAnnouncement(null);
    };

    const handleCreate = async () => {
        if (!formTitle.trim() || !formBody.trim()) {
            toast.error("Title and body are required");
            return;
        }
        if (formScope === "LEAGUE" && !formLeagueId) {
            toast.error("Select a league for league-scoped announcements");
            return;
        }
        try {
            await createAnnouncement({
                title: formTitle.trim(),
                body: formBody.trim(),
                scope: formScope,
                leagueId: formScope === "LEAGUE" ? formLeagueId : null,
                pinned: formPinned,
                activeUntil: formActiveUntil ? new Date(formActiveUntil).toISOString() : null,
            }).unwrap();
            toast.success("Announcement created");
            setCreateOpen(false);
            resetForm();
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to create announcement";
            toast.error(msg);
        }
    };

    const handleUpdate = async () => {
        if (!editingAnnouncement) return;
        if (!formTitle.trim() || !formBody.trim()) {
            toast.error("Title and body are required");
            return;
        }
        if (formScope === "LEAGUE" && !formLeagueId) {
            toast.error("Select a league for league-scoped announcements");
            return;
        }
        try {
            await updateAnnouncement({
                id: editingAnnouncement.id,
                title: formTitle.trim(),
                body: formBody.trim(),
                scope: formScope,
                leagueId: formScope === "LEAGUE" ? formLeagueId : null,
                pinned: formPinned,
                activeUntil: formActiveUntil ? new Date(formActiveUntil).toISOString() : null,
            }).unwrap();
            toast.success("Announcement updated");
            setEditingAnnouncement(null);
            resetForm();
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to update announcement";
            toast.error(msg);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteConfirm) return;
        const { id, title } = deleteConfirm;
        setDeleteConfirm(null);
        setDeletingId(id);
        try {
            await deleteAnnouncement(id).unwrap();
            toast.success("Announcement deleted");
        } catch {
            toast.error("Failed to delete announcement");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_ANNOUNCEMENTS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/announcements"
                />
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                                <Megaphone className="size-7 text-primary" />
                                Announcements
                            </h1>
                            <div className="flex items-center gap-3">
                                <Select
                                    value={filterScope || "all"}
                                    onValueChange={(v) => setFilterScope(v === "all" ? "" : (v as "GLOBAL" | "LEAGUE"))}
                                >
                                    <SelectTrigger className="w-[10rem]">
                                        <SelectValue placeholder="Scope" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="GLOBAL">Global</SelectItem>
                                        <SelectItem value="LEAGUE">League</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button onClick={() => { resetForm(); setCreateOpen(true); }}>
                                    <Plus className="size-4 mr-2" />
                                    New announcement
                                </Button>
                            </div>
                        </div>

                        <p className="text-sm text-muted-foreground">
                            Global announcements appear on the dashboard only. League announcements appear only on that league&apos;s page.
                        </p>

                        {isListLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : announcements.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
                                No announcements yet. Create one to show on the dashboard and league pages.
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border bg-muted/30">
                                                <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Scope</th>
                                                <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Title</th>
                                                <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">League</th>
                                                <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Pinned</th>
                                                <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Created</th>
                                                <th className="text-right p-4 text-xs font-bold uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {announcements.map((a: Announcement) => (
                                                <tr key={a.id} className={cn("border-b border-border/50", a.pinned && "bg-primary/5")}>
                                                    <td className="p-4">
                                                        {a.scope === "GLOBAL" ? (
                                                            <span className="inline-flex items-center gap-1.5 text-sm">
                                                                <Globe className="size-4 text-muted-foreground" />
                                                                Global
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 text-sm">
                                                                <Layers className="size-4 text-muted-foreground" />
                                                                League
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="p-4">
                                                        <span className="font-medium">{a.title}</span>
                                                        {a.pinned && (
                                                            <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">Pinned</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4 text-sm text-muted-foreground">
                                                        {a.league?.name ?? "—"}
                                                    </td>
                                                    <td className="p-4">{a.pinned ? "Yes" : "No"}</td>
                                                    <td className="p-4 text-sm text-muted-foreground">
                                                        {format(new Date(a.createdAt), "MMM d, yyyy HH:mm")}
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => setEditingAnnouncement(a)}
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                                onClick={() => setDeleteConfirm({ id: a.id, title: a.title })}
                                                                disabled={deletingId === a.id}
                                                            >
                                                                {deletingId === a.id ? (
                                                                    <Loader2 className="size-4 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="size-4" />
                                                                )}
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Dialog
                open={createOpen || !!editingAnnouncement}
                onOpenChange={(open) => {
                    if (!open) {
                        setCreateOpen(false);
                        resetForm();
                    }
                }}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingAnnouncement ? "Edit announcement" : "New announcement"}</DialogTitle>
                        <DialogDescription>
                            Global announcements are shown on the dashboard only. League announcements are shown only on the selected league page.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div>
                            <Label htmlFor="ann-title">Title</Label>
                            <Input
                                id="ann-title"
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                placeholder="Announcement title"
                                maxLength={200}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="ann-body">Body</Label>
                            <Textarea
                                id="ann-body"
                                value={formBody}
                                onChange={(e) => setFormBody(e.target.value)}
                                placeholder="Announcement content (supports plain text)"
                                rows={4}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label>Scope</Label>
                            <Select
                                value={formScope}
                                onValueChange={(v) => {
                                    setFormScope(v as "GLOBAL" | "LEAGUE");
                                    if (v === "GLOBAL") {
                                        setFormSeasonId("");
                                        setFormDivisionId("");
                                        setFormLeagueId("");
                                    }
                                }}
                            >
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="GLOBAL">Global</SelectItem>
                                    <SelectItem value="LEAGUE">League</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {formScope === "LEAGUE" && (
                            <div className="space-y-4">
                                <div>
                                    <Label>Season</Label>
                                    <Select
                                        value={formSeasonId}
                                        onValueChange={(v) => {
                                            setFormSeasonId(v);
                                            setFormDivisionId("");
                                            setFormLeagueId("");
                                        }}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue placeholder="Select season" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {seasons.map((s) => (
                                                <SelectItem key={s.id} value={s.id}>
                                                    {s.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Division</Label>
                                    <Select
                                        value={formDivisionId}
                                        onValueChange={(v) => {
                                            setFormDivisionId(v);
                                            setFormLeagueId("");
                                        }}
                                        disabled={!formSeasonId}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue placeholder="Select division" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {divisions.map((d) => (
                                                <SelectItem key={d.id} value={d.id}>
                                                    {d.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>League</Label>
                                    <Select
                                        value={formLeagueId}
                                        onValueChange={setFormLeagueId}
                                        disabled={!formSeasonId || !formDivisionId}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue placeholder="Select league" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {leaguesInSeasonAndDivision.map((l) => (
                                                <SelectItem key={l.id} value={l.id}>
                                                    {l.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formSeasonId && formDivisionId && leaguesInSeasonAndDivision.length === 0 && (
                                        <p className="text-xs text-muted-foreground mt-1">No leagues in this season and division.</p>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="ann-pinned"
                                checked={formPinned}
                                onCheckedChange={(c) => setFormPinned(!!c)}
                            />
                            <Label htmlFor="ann-pinned" className="font-normal cursor-pointer">Pin at top</Label>
                        </div>
                        <div>
                            <Label htmlFor="ann-activeUntil">Active until (optional)</Label>
                            <Input
                                id="ann-activeUntil"
                                type="datetime-local"
                                value={formActiveUntil}
                                onChange={(e) => setFormActiveUntil(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => { setCreateOpen(false); resetForm(); }}
                        >
                            Cancel
                        </Button>
                        {editingAnnouncement ? (
                            <Button onClick={handleUpdate} disabled={isUpdating}>
                                {isUpdating ? <><Loader2 className="size-4 mr-2 animate-spin" /> Saving…</> : "Save"}
                            </Button>
                        ) : (
                            <Button onClick={handleCreate} disabled={isCreating}>
                                {isCreating ? <><Loader2 className="size-4 mr-2 animate-spin" /> Creating…</> : "Create"}
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-heading">Delete announcement?</DialogTitle>
                        <DialogDescription>
                            {deleteConfirm ? `"${deleteConfirm.title}" will be permanently deleted.` : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0 pt-4">
                        <Button type="button" variant="outline" onClick={() => setDeleteConfirm(null)} className="rounded-xl">
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={!!deletingId}
                            onClick={handleDeleteConfirm}
                            className="rounded-xl"
                        >
                            {deletingId ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
