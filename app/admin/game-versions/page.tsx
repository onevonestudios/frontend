"use client";

import { useState } from "react";
import { Plus, Pencil, Loader2, Gamepad2, Info, Search, Filter, History, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    useGetGameVersionsQuery,
    useCreateGameVersionMutation,
    useUpdateGameVersionMutation,
    type GameVersionDto,
    type CreateGameVersionBody,
} from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function GameVersionsPage() {
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const { data: user, isLoading: isUserLoading } = useGetMeQuery(undefined);
    const [createOpen, setCreateOpen] = useState(false);
    const [editRow, setEditRow] = useState<GameVersionDto | null>(null);
    const [createForm, setCreateForm] = useState<CreateGameVersionBody>({ code: "", name: "" });
    const [editForm, setEditForm] = useState<{ name: string; order: number }>({ name: "", order: 0 });
    const [searchQuery, setSearchQuery] = useState("");

    const { data: versions = [], isLoading } = useGetGameVersionsQuery(undefined);
    const [createGameVersion, { isLoading: isCreating }] = useCreateGameVersionMutation();
    const [updateGameVersion, { isLoading: isUpdating }] = useUpdateGameVersionMutation();

    const filteredVersions = versions.filter(v => 
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        v.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const activeCount = versions.filter(v => v.isActive).length;

    const handleCreate = async () => {
        const code = createForm.code.trim().toUpperCase();
        const name = createForm.name.trim();
        if (!code || !name) {
            toast.error("Code and name are required");
            return;
        }
        try {
            await createGameVersion({ code, name, order: createForm.order }).unwrap();
            toast.success("Game version created successfully");
            setCreateOpen(false);
            setCreateForm({ code: "", name: "" });
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to create game version";
            toast.error(msg);
        }
    };

    const openEdit = (row: GameVersionDto) => {
        setEditRow(row);
        setEditForm({ name: row.name, order: row.order });
    };

    const handleUpdate = async () => {
        if (!editRow) return;
        const name = editForm.name.trim();
        if (!name) {
            toast.error("Name is required");
            return;
        }
        try {
            await updateGameVersion({
                id: editRow.id,
                body: { name, order: editForm.order },
            }).unwrap();
            toast.success("Game version updated successfully");
            setEditRow(null);
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to update game version";
            toast.error(msg);
        }
    };

    const handleToggleActive = async (row: GameVersionDto) => {
        try {
            await updateGameVersion({
                id: row.id,
                body: { isActive: !row.isActive },
            }).unwrap();
            toast.success(row.isActive ? "Game version deactivated" : "Game version activated");
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data?: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to update game version";
            toast.error(msg);
        }
    };

    return (
        <RouteGuard requireAdmin requiredPermissions={["VIEW_GAME_VERSIONS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/game-versions"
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
                                        <Gamepad2 className="size-6" />
                                    </div>
                                    Game Versions
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Manage the game titles available on the platform (e.g. FC24, FC25). 
                                    Active versions determine which games users can select for their profile and leagues.
                                </p>
                            </div>
                            <Button
                                onClick={() => setCreateOpen(true)}
                                disabled={isCreating}
                                className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5 font-bold h-12 px-6 rounded-xl"
                            >
                                {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                                Add New Version
                            </Button>
                        </div>

                        {/* Stats / Info Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Versions</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{versions.length}</div>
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
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Legacy</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">{versions.length - activeCount}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content Card */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                                <div className="relative w-full sm:w-72">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Search versions..." 
                                        className="pl-9 bg-background border-border/50 focus-visible:ring-primary/20"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                    <Info className="h-3.5 w-3.5" />
                                    <span>Sorted by display order</span>
                                </div>
                            </div>

                            {isLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="w-[100px] font-bold">Code</TableHead>
                                                <TableHead className="font-bold">Game Name</TableHead>
                                                <TableHead className="w-[100px] font-bold text-center">Order</TableHead>
                                                <TableHead className="w-[150px] font-bold">Status</TableHead>
                                                <TableHead className="w-[180px] font-bold text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredVersions.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-16">
                                                        <div className="flex flex-col items-center gap-3">
                                                            <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                                                                <Gamepad2 className="size-6 text-muted-foreground" />
                                                            </div>
                                                            <p className="text-lg font-medium text-foreground">No versions found</p>
                                                            <p className="text-sm text-muted-foreground max-w-xs text-center">
                                                                {searchQuery ? "Try adjusting your search terms" : "Get started by adding a new game version"}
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
                                                filteredVersions.map((row) => (
                                                    <TableRow key={row.id} className="hover:bg-muted/30 border-border/50 transition-colors group">
                                                        <TableCell>
                                                            <Badge variant="outline" className="font-mono bg-background text-xs font-bold border-border/60">
                                                                {row.code}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="font-bold text-foreground">{row.name}</span>
                                                        </TableCell>
                                                        <TableCell className="text-center font-mono text-muted-foreground">
                                                            {row.order}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className={cn(
                                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border",
                                                                row.isActive 
                                                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400" 
                                                                    : "bg-muted text-muted-foreground border-border"
                                                            )}>
                                                                {row.isActive ? (
                                                                    <>
                                                                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                        Active
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                                                                        Inactive
                                                                    </>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <TooltipProvider delayDuration={0}>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <Button
                                                                                variant="outline"
                                                                                size="icon"
                                                                                onClick={() => openEdit(row)}
                                                                                className="h-8 w-8 bg-background border-border/60 hover:border-primary/50 hover:text-primary transition-colors shadow-sm"
                                                                            >
                                                                                <Pencil className="h-3.5 w-3.5" />
                                                                            </Button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>Edit details</TooltipContent>
                                                                    </Tooltip>
                                                                </TooltipProvider>

                                                                <TooltipProvider delayDuration={0}>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <Button
                                                                                variant="outline"
                                                                                size="icon"
                                                                                onClick={() => handleToggleActive(row)}
                                                                                disabled={isUpdating}
                                                                                className={cn(
                                                                                    "h-8 w-8 bg-background border-border/60 transition-colors shadow-sm",
                                                                                    row.isActive 
                                                                                        ? "hover:border-destructive/50 hover:text-destructive" 
                                                                                        : "hover:border-emerald-500/50 hover:text-emerald-500"
                                                                                )}
                                                                            >
                                                                                {row.isActive ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                                                                            </Button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>{row.isActive ? "Deactivate" : "Activate"}</TooltipContent>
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

            {/* Create modal */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-[425px] border-border/50 bg-background/95 backdrop-blur-xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Plus className="size-5 text-primary" />
                            Add Game Version
                        </DialogTitle>
                        <DialogDescription>
                            Create a new game version for the platform.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-5 py-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Code</label>
                            <Input
                                placeholder="e.g. FC27"
                                value={createForm.code}
                                onChange={(e) => setCreateForm((f) => ({ ...f, code: e.target.value }))}
                                className="font-mono bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                            />
                            <p className="text-[10px] text-muted-foreground">Unique identifier used in URLs and database (e.g. FC24, FIFA23)</p>
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Display Name</label>
                            <Input
                                placeholder="e.g. EA SPORTS FC 27"
                                value={createForm.name}
                                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                                className="bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                            />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Sort Order</label>
                            <Input
                                type="number"
                                min={0}
                                value={createForm.order ?? ""}
                                placeholder="0"
                                onChange={(e) => setCreateForm((f) => ({ ...f, order: e.target.value === "" ? undefined : parseInt(e.target.value, 10) }))}
                                className="bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                            />
                            <p className="text-[10px] text-muted-foreground">Higher numbers appear first in lists.</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreate} disabled={isCreating} className="shadow-lg shadow-primary/20">
                            {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Create Version
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit modal */}
            <Dialog open={!!editRow} onOpenChange={(open) => !open && setEditRow(null)}>
                <DialogContent className="sm:max-w-[425px] border-border/50 bg-background/95 backdrop-blur-xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Pencil className="size-5 text-primary" />
                            Edit Game Version
                        </DialogTitle>
                        <DialogDescription>
                            Update details for <span className="font-mono font-bold text-foreground">{editRow?.code}</span>
                        </DialogDescription>
                    </DialogHeader>
                    {editRow && (
                        <>
                            <div className="grid gap-5 py-4">
                                <div className="grid gap-2">
                                    <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Display Name</label>
                                    <Input
                                        value={editForm.name}
                                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                                        className="bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Sort Order</label>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={editForm.order}
                                        onChange={(e) => setEditForm((f) => ({ ...f, order: parseInt(e.target.value, 10) || 0 }))}
                                        className="bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setEditRow(null)}>Cancel</Button>
                                <Button onClick={handleUpdate} disabled={isUpdating} className="shadow-lg shadow-primary/20">
                                    {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
