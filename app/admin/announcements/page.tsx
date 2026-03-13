"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, Megaphone, Plus, Trash2, Globe, Layers, Pencil, Calendar, CheckCircle2, Pin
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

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
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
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
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Megaphone className="size-6" />
                                    </div>
                                    Announcements
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Create and manage announcements visible to all users or specific leagues.
                                </p>
                            </div>
                            <Button onClick={() => { resetForm(); setCreateOpen(true); }} className="h-12 px-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                                <Plus className="size-4 mr-2" />
                                New Announcement
                            </Button>
                        </div>

                        {/* Stats/Info Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Active</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-primary">{announcements.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pinned Global</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-sky-500">{announcements.filter((a: Announcement) => a.pinned && a.scope === "GLOBAL").length}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm opacity-60">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">League Specific</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">{announcements.filter((a: Announcement) => a.scope === "LEAGUE").length}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Content Area */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                    <Layers className="size-4" />
                                    Filter Scope
                                </div>
                                <Select
                                    value={filterScope || "all"}
                                    onValueChange={(v) => setFilterScope(v === "all" ? "" : (v as "GLOBAL" | "LEAGUE"))}
                                >
                                    <SelectTrigger className="w-[180px] bg-background border-border/50 h-9">
                                        <SelectValue placeholder="All Scopes" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Scopes</SelectItem>
                                        <SelectItem value="GLOBAL">Global Only</SelectItem>
                                        <SelectItem value="LEAGUE">League Only</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {isListLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="size-8 animate-spin text-primary" />
                                </div>
                            ) : announcements.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <Megaphone className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No announcements found</h3>
                                    <p className="text-muted-foreground max-w-sm mb-6">
                                        Create your first announcement to share news with your users.
                                    </p>
                                    <Button onClick={() => { resetForm(); setCreateOpen(true); }} variant="outline">
                                        Create Now
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="w-[100px] font-bold text-sm">Scope</TableHead>
                                                <TableHead className="font-bold text-sm">Title</TableHead>
                                                <TableHead className="font-bold text-sm">League</TableHead>
                                                <TableHead className="font-bold text-sm">Status</TableHead>
                                                <TableHead className="font-bold text-sm">Created</TableHead>
                                                <TableHead className="font-bold text-sm text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {announcements.map((a: Announcement) => (
                                                <TableRow key={a.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                    <TableCell>
                                                        {a.scope === "GLOBAL" ? (
                                                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 gap-1 pl-1.5">
                                                                <Globe className="size-3" />
                                                                Global
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="text-muted-foreground border-border gap-1 pl-1.5">
                                                                <Layers className="size-3" />
                                                                League
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium text-foreground">{a.title}</div>
                                                        <div className="text-xs text-muted-foreground line-clamp-1 max-w-[300px]">{a.body}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {a.league ? (
                                                            <span className="text-sm font-medium text-primary">{a.league.name}</span>
                                                        ) : (
                                                            <span className="text-sm text-muted-foreground">—</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {a.pinned && (
                                                                <Badge variant="secondary" className="bg-sky-500/10 text-sky-600 border-sky-500/20 gap-1 pl-1.5 text-[10px]">
                                                                    <Pin className="size-3" /> Pinned
                                                                </Badge>
                                                            )}
                                                            {a.activeUntil && new Date(a.activeUntil) < new Date() && (
                                                                <Badge variant="outline" className="text-[10px] bg-muted">Expired</Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                                                            <Calendar className="size-3.5" />
                                                            {format(new Date(a.createdAt), "MMM d, yyyy")}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 hover:text-primary"
                                                                onClick={() => setEditingAnnouncement(a)}
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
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
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </Card>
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
                <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>{editingAnnouncement ? "Edit Announcement" : "New Announcement"}</DialogTitle>
                        <DialogDescription>
                            Create updates visible to your users. Global posts appear on the main dashboard.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="ann-title" className="text-xs font-bold uppercase text-muted-foreground">Title</Label>
                            <Input
                                id="ann-title"
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                placeholder="e.g. Server Maintenance Update"
                                maxLength={100}
                                className="font-bold"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ann-body" className="text-xs font-bold uppercase text-muted-foreground">Content</Label>
                            <Textarea
                                id="ann-body"
                                value={formBody}
                                onChange={(e) => setFormBody(e.target.value)}
                                placeholder="Write your announcement here..."
                                rows={4}
                                className="resize-none"
                            />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-muted-foreground">Scope</Label>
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
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="GLOBAL">Global (All Users)</SelectItem>
                                        <SelectItem value="LEAGUE">Specific League</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-muted-foreground">Active Until</Label>
                                <Input
                                    type="datetime-local"
                                    value={formActiveUntil}
                                    onChange={(e) => setFormActiveUntil(e.target.value)}
                                    className="text-sm"
                                />
                            </div>
                        </div>

                        {formScope === "LEAGUE" && (
                            <div className="p-4 bg-muted/30 rounded-xl border border-border/50 space-y-4">
                                <h4 className="text-sm font-bold flex items-center gap-2">
                                    <Layers className="size-4 text-primary" />
                                    Target League
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs text-muted-foreground">Season</Label>
                                        <Select
                                            value={formSeasonId}
                                            onValueChange={(v) => {
                                                setFormSeasonId(v);
                                                setFormDivisionId("");
                                                setFormLeagueId("");
                                            }}
                                        >
                                            <SelectTrigger className="h-9">
                                                <SelectValue placeholder="Season" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {seasons.map((s) => (
                                                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs text-muted-foreground">Division</Label>
                                        <Select
                                            value={formDivisionId}
                                            onValueChange={(v) => {
                                                setFormDivisionId(v);
                                                setFormLeagueId("");
                                            }}
                                            disabled={!formSeasonId}
                                        >
                                            <SelectTrigger className="h-9">
                                                <SelectValue placeholder="Division" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {divisions.map((d) => (
                                                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">League</Label>
                                    <Select
                                        value={formLeagueId}
                                        onValueChange={setFormLeagueId}
                                        disabled={!formSeasonId || !formDivisionId}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="Select specific league" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {leaguesInSeasonAndDivision.map((l) => (
                                                <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formSeasonId && formDivisionId && leaguesInSeasonAndDivision.length === 0 && (
                                        <p className="text-[10px] text-destructive mt-1">No leagues found in this selection.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-2 pt-2">
                            <Checkbox
                                id="ann-pinned"
                                checked={formPinned}
                                onCheckedChange={(c) => setFormPinned(!!c)}
                            />
                            <Label htmlFor="ann-pinned" className="text-sm font-medium cursor-pointer">Pin to top of list</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => { setCreateOpen(false); resetForm(); }}
                        >
                            Cancel
                        </Button>
                        <Button 
                            onClick={editingAnnouncement ? handleUpdate : handleCreate} 
                            disabled={isUpdating || isCreating}
                            className="shadow-lg shadow-primary/20"
                        >
                            {isUpdating || isCreating ? <Loader2 className="size-4 mr-2 animate-spin" /> : null}
                            {editingAnnouncement ? "Save Changes" : "Create Announcement"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                <DialogContent className="max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <Trash2 className="size-5" />
                            Delete Announcement?
                        </DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. <span className="font-bold text-foreground">"{deleteConfirm?.title}"</span> will be permanently removed.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setDeleteConfirm(null)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={!!deletingId}
                            onClick={handleDeleteConfirm}
                            className="shadow-lg shadow-destructive/20"
                        >
                            {deletingId ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Delete Forever
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}