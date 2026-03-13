"use client";

import { useState } from "react";
import { Plus, Pencil, Loader2, Gamepad2 } from "lucide-react";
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
    useGetGameVersionsQuery,
    useCreateGameVersionMutation,
    useUpdateGameVersionMutation,
    type GameVersionDto,
    type CreateGameVersionBody,
} from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";

export default function GameVersionsPage() {
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const { data: user, isLoading: isUserLoading } = useGetMeQuery(undefined);
    const [createOpen, setCreateOpen] = useState(false);
    const [editRow, setEditRow] = useState<GameVersionDto | null>(null);
    const [createForm, setCreateForm] = useState<CreateGameVersionBody>({ code: "", name: "" });
    const [editForm, setEditForm] = useState<{ name: string; order: number }>({ name: "", order: 0 });

    const { data: versions = [], isLoading } = useGetGameVersionsQuery(undefined);
    const [createGameVersion, { isLoading: isCreating }] = useCreateGameVersionMutation();
    const [updateGameVersion, { isLoading: isUpdating }] = useUpdateGameVersionMutation();

    const handleCreate = async () => {
        const code = createForm.code.trim().toUpperCase();
        const name = createForm.name.trim();
        if (!code || !name) {
            toast.error("Code and name are required");
            return;
        }
        try {
            await createGameVersion({ code, name, order: createForm.order }).unwrap();
            toast.success("Game version created");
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
            toast.success("Game version updated");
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
            <div className="flex h-screen overflow-hidden bg-background">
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
                    <div className="p-6 flex-1">
                        <div className="mx-auto max-w-4xl">
                            <div className="mb-6 flex items-center justify-between">
                                <h1 className="text-2xl font-bold tracking-tight">Game Versions</h1>
                                <Button
                                    onClick={() => setCreateOpen(true)}
                                    disabled={isCreating}
                                    className="gap-2"
                                >
                                    {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                    Add version
                                </Button>
                            </div>

                            <div className="rounded-xl border border-border/50 bg-card shadow-sm">
                                {isLoading ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Code</TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Order</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="w-[140px]">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {versions.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                                        No game versions yet. Create one to get started.
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                versions.map((row) => (
                                                    <TableRow key={row.id}>
                                                        <TableCell className="font-mono font-medium">{row.code}</TableCell>
                                                        <TableCell>{row.name}</TableCell>
                                                        <TableCell>{row.order}</TableCell>
                                                        <TableCell>
                                                            <Badge variant={row.isActive ? "default" : "secondary"}>
                                                                {row.isActive ? "Active" : "Inactive"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => openEdit(row)}
                                                                    className="gap-1"
                                                                >
                                                                    <Pencil className="h-3.5 w-3.5" />
                                                                    Edit
                                                                </Button>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => handleToggleActive(row)}
                                                                    disabled={isUpdating}
                                                                >
                                                                    {row.isActive ? "Deactivate" : "Activate"}
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                )}
                            </div>

                            <p className="mt-4 text-sm text-muted-foreground">
                                Season leagues are created only for active game versions. User preferred game version is limited to active versions; if deactivated, users default to &quot;all&quot;.
                            </p>
                        </div>
                    </div>
                </main>
            </div>

            {/* Create modal */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add game version</DialogTitle>
                        <DialogDescription>Create a new game version (e.g. FC27). Code must be unique and alphanumeric.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium">Code</label>
                            <Input
                                placeholder="e.g. FC27"
                                value={createForm.code}
                                onChange={(e) => setCreateForm((f) => ({ ...f, code: e.target.value }))}
                            />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-medium">Name</label>
                            <Input
                                placeholder="e.g. FC 27"
                                value={createForm.name}
                                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                            />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-medium">Order (optional)</label>
                            <Input
                                type="number"
                                min={0}
                                value={createForm.order ?? ""}
                                onChange={(e) => setCreateForm((f) => ({ ...f, order: e.target.value === "" ? undefined : parseInt(e.target.value, 10) }))}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreate} disabled={isCreating}>
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            Create
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit modal */}
            <Dialog open={!!editRow} onOpenChange={(open) => !open && setEditRow(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit game version</DialogTitle>
                        <DialogDescription>Update name and display order. Code cannot be changed.</DialogDescription>
                    </DialogHeader>
                    {editRow && (
                        <>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <label className="text-sm font-medium">Code</label>
                                    <Input value={editRow.code} disabled className="font-mono" />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-medium">Name</label>
                                    <Input
                                        value={editForm.name}
                                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-medium">Order</label>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={editForm.order}
                                        onChange={(e) => setEditForm((f) => ({ ...f, order: parseInt(e.target.value, 10) || 0 }))}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setEditRow(null)}>Cancel</Button>
                                <Button onClick={handleUpdate} disabled={isUpdating}>
                                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                    Save
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
