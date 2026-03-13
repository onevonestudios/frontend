"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Info, Layers, Loader2, Pencil, Plus, Search, XCircle } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    type CreateDivisionBody,
    type DivisionDto,
    useCreateDivisionMutation,
    useGetDivisionsAdminQuery,
    useUpdateDivisionMutation,
} from "@/lib/redux/features/divisions/divisionsApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type DivisionFormState = {
    name: string;
    description: string;
    order?: number;
};

const EMPTY_FORM: DivisionFormState = {
    name: "",
    description: "",
};

function getErrorMessage(error: unknown, fallback: string): string {
    return error && typeof error === "object" && "data" in error && typeof (error as { data?: { message?: string } }).data?.message === "string"
        ? (error as { data: { message: string } }).data.message
        : fallback;
}

export default function DivisionsPage() {
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const [editRow, setEditRow] = useState<DivisionDto | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [createForm, setCreateForm] = useState<DivisionFormState>(EMPTY_FORM);
    const [editForm, setEditForm] = useState<DivisionFormState>(EMPTY_FORM);

    const { data: user, isLoading: isUserLoading } = useGetMeQuery(undefined);
    const { data: divisions = [], isLoading } = useGetDivisionsAdminQuery(undefined);
    const [createDivision, { isLoading: isCreating }] = useCreateDivisionMutation();
    const [updateDivision, { isLoading: isUpdating }] = useUpdateDivisionMutation();

    const canManageDivisions = user?.permissions?.includes("MANAGE_DIVISIONS") ?? false;

    const filteredDivisions = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) {
            return divisions;
        }

        return divisions.filter((division) =>
            division.name.toLowerCase().includes(query) ||
            (division.description ?? "").toLowerCase().includes(query),
        );
    }, [divisions, searchQuery]);

    const activeCount = divisions.filter((division) => division.isActive).length;
    const inactiveCount = divisions.length - activeCount;
    const linkedLeagueCount = divisions.reduce((total, division) => total + (division._count?.leagues ?? 0), 0);

    const handleCreate = async () => {
        const name = createForm.name.trim();

        if (!name) {
            toast.error("Division name is required");
            return;
        }

        try {
            await createDivision({
                name,
                description: createForm.description.trim() || null,
                order: createForm.order,
            }).unwrap();
            toast.success("Division created successfully");
            setCreateOpen(false);
            setCreateForm(EMPTY_FORM);
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Failed to create division"));
        }
    };

    const openEdit = (division: DivisionDto) => {
        setEditRow(division);
        setEditForm({
            name: division.name,
            description: division.description ?? "",
            order: division.order,
        });
    };

    const handleUpdate = async () => {
        if (!editRow) {
            return;
        }

        const name = editForm.name.trim();
        if (!name) {
            toast.error("Division name is required");
            return;
        }

        try {
            await updateDivision({
                id: editRow.id,
                body: {
                    name,
                    description: editForm.description.trim() || null,
                    order: editForm.order,
                },
            }).unwrap();
            toast.success("Division updated successfully");
            setEditRow(null);
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Failed to update division"));
        }
    };

    const handleToggleActive = async (division: DivisionDto) => {
        try {
            await updateDivision({
                id: division.id,
                body: { isActive: !division.isActive },
            }).unwrap();
            toast.success(division.isActive ? "Division deactivated" : "Division activated");
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Failed to update division"));
        }
    };

    return (
        <RouteGuard requireAdmin requiredPermissions={["VIEW_DIVISIONS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/divisions"
                />
                <main className="relative z-0 flex flex-1 flex-col overflow-x-hidden overflow-y-auto pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={false} />

                    <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-8 p-6 lg:p-10">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                            <div>
                                <h1 className="flex items-center gap-3 font-heading text-3xl font-black tracking-tight text-foreground">
                                    <div className="rounded-xl border border-primary/20 bg-primary/10 p-2.5 text-primary">
                                        <Layers className="size-6" />
                                    </div>
                                    Manage Divisions
                                </h1>
                                <p className="mt-2 max-w-3xl text-sm font-medium text-muted-foreground">
                                    Add new divisions, update their display order, and activate or deactivate them safely.
                                    Existing divisions with linked leagues can still be reordered or deactivated, but renaming them is blocked by the backend.
                                </p>
                            </div>
                            <Button
                                onClick={() => setCreateOpen(true)}
                                disabled={!canManageDivisions || isCreating}
                                className="h-12 rounded-xl px-6 font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-primary/30"
                            >
                                {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                                Add Division
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                            <Card className="border-border/50 bg-card/50 shadow-sm backdrop-blur-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Total Divisions</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{divisions.length}</div>
                                </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/50 shadow-sm backdrop-blur-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Active</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-emerald-500">{activeCount}</div>
                                </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/50 shadow-sm backdrop-blur-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Inactive</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-muted-foreground">{inactiveCount}</div>
                                </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/50 shadow-sm backdrop-blur-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Linked Leagues</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-primary">{linkedLeagueCount}</div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="flex flex-col overflow-hidden border-border/50 bg-card/50 shadow-sm backdrop-blur-sm">
                            <div className="flex flex-col items-center justify-between gap-4 border-b border-border/50 bg-muted/20 p-4 sm:flex-row">
                                <div className="relative w-full sm:w-80">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search divisions..."
                                        className="border-border/50 bg-background pl-9 focus-visible:ring-primary/20"
                                        value={searchQuery}
                                        onChange={(event) => setSearchQuery(event.target.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                    <Info className="h-3.5 w-3.5" />
                                    <span>Inactive divisions stay readable, but new seasons only use active ones.</span>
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
                                            <TableRow className="border-border/50 hover:bg-transparent">
                                                <TableHead className="font-bold">Division</TableHead>
                                                <TableHead className="font-bold">Description</TableHead>
                                                <TableHead className="w-[100px] text-center font-bold">Order</TableHead>
                                                <TableHead className="w-[120px] text-center font-bold">Leagues</TableHead>
                                                <TableHead className="w-[150px] font-bold">Status</TableHead>
                                                <TableHead className="w-[180px] text-right font-bold">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredDivisions.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="py-16 text-center">
                                                        <div className="flex flex-col items-center gap-3">
                                                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                                                <Layers className="size-6 text-muted-foreground" />
                                                            </div>
                                                            <p className="text-lg font-medium text-foreground">No divisions found</p>
                                                            <p className="max-w-xs text-center text-sm text-muted-foreground">
                                                                {searchQuery ? "Try adjusting your search terms." : "Create your first division to get started."}
                                                            </p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                filteredDivisions.map((division) => (
                                                    <TableRow key={division.id} className="group border-border/50 transition-colors hover:bg-muted/30">
                                                        <TableCell>
                                                            <div className="flex flex-col gap-1">
                                                                <span className="font-bold text-foreground">{division.name}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="max-w-md text-sm text-muted-foreground">
                                                            <span className="line-clamp-2">{division.description || "No description added."}</span>
                                                        </TableCell>
                                                        <TableCell className="text-center font-mono text-muted-foreground">{division.order}</TableCell>
                                                        <TableCell className="text-center font-mono text-muted-foreground">{division._count?.leagues ?? 0}</TableCell>
                                                        <TableCell>
                                                            <div className={cn(
                                                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider",
                                                                division.isActive
                                                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                    : "border-border bg-muted text-muted-foreground",
                                                            )}>
                                                                <span className={cn("size-1.5 rounded-full", division.isActive ? "bg-emerald-500" : "bg-muted-foreground/50")} />
                                                                {division.isActive ? "Active" : "Inactive"}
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
                                                                                onClick={() => openEdit(division)}
                                                                                disabled={!canManageDivisions}
                                                                                className="h-8 w-8 border-border/60 bg-background shadow-sm transition-colors hover:border-primary/50 hover:text-primary"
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
                                                                                onClick={() => handleToggleActive(division)}
                                                                                disabled={!canManageDivisions || isUpdating}
                                                                                className={cn(
                                                                                    "h-8 w-8 border-border/60 bg-background shadow-sm transition-colors",
                                                                                    division.isActive
                                                                                        ? "hover:border-destructive/50 hover:text-destructive"
                                                                                        : "hover:border-emerald-500/50 hover:text-emerald-500",
                                                                                )}
                                                                            >
                                                                                {division.isActive ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                                                                            </Button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>{division.isActive ? "Deactivate" : "Activate"}</TooltipContent>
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

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="border-border/50 bg-background/95 backdrop-blur-xl sm:max-w-[520px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Plus className="size-5 text-primary" />
                            Add Division
                        </DialogTitle>
                        <DialogDescription>Create a new division for future season generation.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-5 py-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                            <Input value={createForm.name} onChange={(event) => setCreateForm((form) => ({ ...form, name: event.target.value }))} />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                            <Textarea value={createForm.description} onChange={(event) => setCreateForm((form) => ({ ...form, description: event.target.value }))} />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Sort Order</label>
                            <Input
                                type="number"
                                min={0}
                                value={createForm.order ?? ""}
                                onChange={(event) => setCreateForm((form) => ({ ...form, order: event.target.value === "" ? undefined : parseInt(event.target.value, 10) }))}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreate} disabled={!canManageDivisions || isCreating}>
                            {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Create Division
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editRow} onOpenChange={(open) => !open && setEditRow(null)}>
                <DialogContent className="border-border/50 bg-background/95 backdrop-blur-xl sm:max-w-[520px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Pencil className="size-5 text-primary" />
                            Edit Division
                        </DialogTitle>
                        <DialogDescription>
                            Update details for <span className="font-bold text-foreground">{editRow?.name}</span>.
                        </DialogDescription>
                    </DialogHeader>
                    {editRow ? (
                        <>
                            <div className="grid gap-5 py-4">
                                <div className="grid gap-2">
                                    <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                                    <Input value={editForm.name} onChange={(event) => setEditForm((form) => ({ ...form, name: event.target.value }))} />
                                    {editRow._count?.leagues ? (
                                        <p className="text-[11px] text-muted-foreground">
                                            This division already has leagues, so renaming it will be blocked to protect existing mappings.
                                        </p>
                                    ) : null}
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                                    <Textarea value={editForm.description} onChange={(event) => setEditForm((form) => ({ ...form, description: event.target.value }))} />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Sort Order</label>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={editForm.order ?? 0}
                                        onChange={(event) => setEditForm((form) => ({ ...form, order: event.target.value === "" ? undefined : parseInt(event.target.value, 10) }))}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setEditRow(null)}>Cancel</Button>
                                <Button onClick={handleUpdate} disabled={!canManageDivisions || isUpdating}>
                                    {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </>
                    ) : null}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
