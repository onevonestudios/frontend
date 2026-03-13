"use client";

import { useState } from "react";
import { 
    Search, Filter, MoreHorizontal, ShieldCheck, Mail, Calendar, 
    CheckCircle2, XCircle, UserCog, Ban, UserCheck, Loader2, Plus, Trash2,
    Users
} from "lucide-react";
import { format } from "date-fns";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    useGetMeQuery,
    useGetAllUsersQuery,
    useDisableUsersMutation,
    useEnableUsersMutation,
    useDeleteUsersMutation,
    AdminUserListItem
} from "@/lib/redux/features/users/usersApiSlice";
import { InviteAdminModal } from "@/components/admin/InviteAdminModal";
import { EditAdminModal } from "@/components/admin/EditAdminModal";
import { toast } from "sonner";

export default function ManageAdminsPage() {
    const { data: currentUser } = useGetMeQuery();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<string>("ALL_ADMINS"); // Default to ALL_ADMINS
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    
    // Modal states
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [userToEdit, setUserToEdit] = useState<AdminUserListItem | null>(null);

    // Delete confirmation state
    const [deleteConfirmation, setDeleteConfirmation] = useState<{
        isOpen: boolean;
        ids: string[];
        isBulk: boolean;
    }>({
        isOpen: false,
        ids: [],
        isBulk: false,
    });

    // Queries & Mutations
    const { data, isLoading, isFetching } = useGetAllUsersQuery({
        page,
        limit: 20,
        search,
        role: roleFilter, 
    });
    
    const [disableUsers, { isLoading: isDisabling }] = useDisableUsersMutation();
    const [deleteUsers, { isLoading: isDeleting }] = useDeleteUsersMutation();
    const [enableUsers, { isLoading: isEnabling }] = useEnableUsersMutation();

    const users = data?.data || [];
    const meta = data?.meta;
    const totalPages = meta?.totalPages || 1;
    const totalAdmins = meta?.total || 0;

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedUsers(users.map(u => u.id).filter(id => id !== currentUser?.id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleSelectUser = (userId: string, checked: boolean) => {
        if (checked) {
            setSelectedUsers(prev => [...prev, userId]);
        } else {
            setSelectedUsers(prev => prev.filter(id => id !== userId));
        }
    };

    const handleBulkDisable = async () => {
        if (!selectedUsers.length) return;
        try {
            await disableUsers({ userIds: selectedUsers }).unwrap();
            toast.success("Admins Disabled", {
                description: `${selectedUsers.length} admin(s) have been disabled.`
            });
            setSelectedUsers([]);
        } catch (error: any) {
            toast.error("Action Failed", {
                description: error?.data?.message || "Failed to disable admins."
            });
        }
    };

    const handleBulkEnable = async () => {
        if (!selectedUsers.length) return;
        try {
            await enableUsers({ userIds: selectedUsers }).unwrap();
            toast.success("Admins Enabled", {
                description: `${selectedUsers.length} admin(s) have been enabled.`
            });
            setSelectedUsers([]);
        } catch (error: any) {
            toast.error("Action Failed", {
                description: error?.data?.message || "Failed to enable admins."
            });
        }
    };

    const confirmDelete = async () => {
        const ids = deleteConfirmation.ids;
        if (!ids.length) return;
        
        try {
            await deleteUsers({ userIds: ids }).unwrap();
            toast.success("Admins Deleted", {
                description: `${ids.length} admin(s) have been permanently deleted.`
            });
            if (deleteConfirmation.isBulk) {
                setSelectedUsers([]);
            }
        } catch (error: any) {
            toast.error("Action Failed", {
                description: error?.data?.message || "Failed to delete admins."
            });
        } finally {
            setDeleteConfirmation({ isOpen: false, ids: [], isBulk: false });
        }
    };

    const openBulkDeleteConfirmation = () => {
        if (!selectedUsers.length) return;
        setDeleteConfirmation({
            isOpen: true,
            ids: selectedUsers,
            isBulk: true,
        });
    };

    const openSingleDeleteConfirmation = (userId: string) => {
        setDeleteConfirmation({
            isOpen: true,
            ids: [userId],
            isBulk: false,
        });
    };

    const handleEditClick = (user: AdminUserListItem) => {
        setUserToEdit(user);
        setShowEditModal(true);
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_ADMINS", "INVITE_ADMIN"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/admins"
                />
                
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={currentUser}
                        isUserLoading={false}
                        isNewUser={false}
                    />

                    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <ShieldCheck className="size-6" />
                                    </div>
                                    Manage Admins
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Invite and manage administrators and super admins.
                                </p>
                            </div>
                            <Button onClick={() => setShowInviteModal(true)} className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5 font-bold h-12 px-6 rounded-xl">
                                <Plus className="mr-2 h-4 w-4" />
                                Invite Admin
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Admins</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{totalAdmins}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Filters</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-2">
                                        {roleFilter !== "ALL_ADMINS" ? (
                                            <Badge variant="secondary">{roleFilter.replace("_", " ")}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">None</span>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Selection</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-primary">{selectedUsers.length}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Filters & Table */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className="relative w-full sm:w-72">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search admins..."
                                            className="pl-9 bg-background border-border/50"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </div>
                                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                                        <SelectTrigger className="w-[160px] bg-background border-border/50">
                                            <SelectValue placeholder="Role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ALL_ADMINS">All Roles</SelectItem>
                                            <SelectItem value="ADMIN">Admins</SelectItem>
                                            <SelectItem value="SUPER_ADMIN">Super Admins</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {selectedUsers.length > 0 && (
                                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-200">
                                        <span className="text-sm text-muted-foreground font-medium hidden sm:inline">
                                            {selectedUsers.length} selected
                                        </span>
                                        <div className="h-4 w-px bg-border mx-2 hidden sm:block" />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10"
                                            onClick={handleBulkEnable}
                                            disabled={isEnabling}
                                        >
                                            <CheckCircle2 className="size-3.5 mr-2" />
                                            Enable
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-destructive/50 text-destructive hover:bg-destructive/10"
                                            onClick={handleBulkDisable}
                                            disabled={isDisabling}
                                        >
                                            <Ban className="size-3.5 mr-2" />
                                            Disable
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-destructive/50 text-destructive hover:bg-destructive/10"
                                            onClick={openBulkDeleteConfirmation}
                                            disabled={isDeleting}
                                        >
                                            <Trash2 className="size-3.5 mr-2" />
                                            Delete
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {isLoading || isFetching ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : users.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <ShieldCheck className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No admins found</h3>
                                    <p className="text-muted-foreground">Try adjusting your filters.</p>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="w-[50px] text-center">
                                                    <Checkbox
                                                        checked={users.length > 0 && selectedUsers.length === users.length}
                                                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                                                    />
                                                </TableHead>
                                                <TableHead className="font-bold text-sm">User</TableHead>
                                                <TableHead className="font-bold text-sm">Role</TableHead>
                                                <TableHead className="font-bold text-sm">Status</TableHead>
                                                <TableHead className="font-bold text-sm">Joined</TableHead>
                                                <TableHead className="font-bold text-sm text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {users.map((user) => (
                                                <TableRow key={user.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                    <TableCell className="text-center">
                                                        <Checkbox
                                                            checked={selectedUsers.includes(user.id)}
                                                            onCheckedChange={(checked) => handleSelectUser(user.id, !!checked)}
                                                            disabled={user.id === currentUser?.id}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                                                                {user.firstName?.[0] || user.email?.[0]?.toUpperCase()}
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="font-bold text-sm text-foreground">
                                                                    {user.firstName} {user.lastName}
                                                                </span>
                                                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                                    <Mail className="size-3" />
                                                                    {user.email}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge 
                                                            variant="outline" 
                                                            className={
                                                                user.role === "SUPER_ADMIN" 
                                                                    ? "bg-amber-500/10 text-amber-700 border-amber-500/20" 
                                                                    : "bg-blue-500/10 text-blue-700 border-blue-500/20"
                                                            }
                                                        >
                                                            {user.role.replace("_", " ")}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {user.disabledAt ? (
                                                            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 gap-1">
                                                                <XCircle className="size-3" /> Disabled
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 gap-1">
                                                                <CheckCircle2 className="size-3" /> Active
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                                                            <Calendar className="size-3.5" />
                                                            {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : "N/A"}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                    <MoreHorizontal className="size-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem onClick={() => handleEditClick(user)}>
                                                                    <UserCog className="size-4 mr-2" />
                                                                    Edit Details
                                                                </DropdownMenuItem>
                                                                {user.disabledAt ? (
                                                                    <DropdownMenuItem 
                                                                        onClick={() => enableUsers({ userIds: [user.id] })}
                                                                        className="text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50"
                                                                    >
                                                                        <UserCheck className="size-4 mr-2" />
                                                                        Enable Account
                                                                    </DropdownMenuItem>
                                                                ) : (
                                                                    <DropdownMenuItem 
                                                                        onClick={() => disableUsers({ userIds: [user.id] })}
                                                                        className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                        disabled={user.id === currentUser?.id}
                                                                    >
                                                                        <Ban className="size-4 mr-2" />
                                                                        Disable Account
                                                                    </DropdownMenuItem>
                                                                )}
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem 
                                                                    onClick={() => openSingleDeleteConfirmation(user.id)}
                                                                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                    disabled={user.id === currentUser?.id}
                                                                >
                                                                    <Trash2 className="size-4 mr-2" />
                                                                    Delete Account
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                            
                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between p-4 border-t border-border/50 bg-muted/10">
                                    <p className="text-xs text-muted-foreground">
                                        Page {page} of {totalPages}
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className="h-8"
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={page === totalPages}
                                            className="h-8"
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>

                <InviteAdminModal 
                    open={showInviteModal} 
                    onOpenChange={setShowInviteModal} 
                />
                
                <EditAdminModal 
                    user={userToEdit}
                    open={showEditModal}
                    onOpenChange={setShowEditModal}
                />

                <AlertDialog 
                    open={deleteConfirmation.isOpen} 
                    onOpenChange={(open) => {
                        if (!open) setDeleteConfirmation(prev => ({ ...prev, isOpen: false }));
                    }}
                >
                    <AlertDialogContent className="bg-background/95 backdrop-blur-xl border-border/50">
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                {deleteConfirmation.isBulk 
                                    ? `You are about to delete ${deleteConfirmation.ids.length} admin account(s). This action cannot be undone.`
                                    : "You are about to delete this admin account. This action cannot be undone."
                                }
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                                onClick={confirmDelete}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    "Delete"
                                )}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </RouteGuard>
    );
}