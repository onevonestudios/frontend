"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, RefreshCw, ShieldCheck, Users, CheckCircle, ArrowUp, ArrowDown, X, Wallet, Search, Filter, Ban, CheckCircle2, UserCog, MoreHorizontal, Award
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAllUsersQuery,
    useSetUserSkillTierMutation,
    useSetBulkUserSkillTierMutation,
    useDisableUsersMutation,
    useEnableUsersMutation,
    type AdminUserListItem,
} from "@/lib/redux/features/users/usersApiSlice";
import { useAdminAdjustWalletMutation } from "@/lib/redux/features/wallet/walletApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

function maskEmail(email: string): string {
    if (!email || !email.includes("@")) return "***";
    const [local, domain] = email.split("@");
    if (!local || !domain) return "***";
    const localMasked = local.length <= 2 ? "***" : `${local.slice(0, 1)}***`;
    const dotIdx = domain.lastIndexOf(".");
    const domainName = dotIdx > 0 ? domain.slice(0, dotIdx) : domain;
    const ext = dotIdx > 0 ? domain.slice(dotIdx) : "";
    const domainMasked = domainName.length <= 2 ? "***" : `${domainName.slice(0, 1)}***`;
    return `${localMasked}@${domainMasked}${ext}`;
}

const SKILL_TIERS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;
const SKILL_TIER_LABELS: Record<string, string> = {
    ELITE: "Elite",
    ADVANCED: "Advanced",
    INTERMEDIATE: "Intermediate",
    BEGINNER: "Beginner",
};
const TIER_TYPE_LABELS: Record<string, string> = {
    PREMIER: "Premier",
    CONFERENCE: "Conference",
    REGIONAL: "Regional",
    ACADEMY: "Academy",
};
const STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "disabled", label: "Disabled" },
    { value: "pending_deletion", label: "Pending deletion" },
    { value: "deleted", label: "Deleted" },
] as const;
const ITEMS_PER_PAGE = 20;

function formatNextSeasonEligibility(user: AdminUserListItem): string | null {
    const eligibility = user.nextSeasonEligibility;
    if (!eligibility) {
        return null;
    }

    const skillTierLabel = eligibility.skillTier
        ? (SKILL_TIER_LABELS[eligibility.skillTier] ?? eligibility.skillTier)
        : null;
    const allowedTierTypes = (eligibility.allowedTierTypes ?? [])
        .map((type) => TIER_TYPE_LABELS[type] ?? type);

    if (skillTierLabel && allowedTierTypes.length > 0) {
        return `${skillTierLabel} — ${allowedTierTypes.join(", ")}${allowedTierTypes.length === 1 ? " only" : ""}`;
    }

    return skillTierLabel;
}

export default function AdminUsersPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [currentPage, setCurrentPage] = useState(1);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [editingTierFor, setEditingTierFor] = useState<string | null>(null);
    const [selectedTier, setSelectedTier] = useState<Record<string, string>>({});
    const [selectedRankPoints, setSelectedRankPoints] = useState<Record<string, string>>({});
    const [filterStatus, setFilterStatus] = useState("active");
    const [filterSkillTier, setFilterSkillTier] = useState("");
    const [filterSearch, setFilterSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(filterSearch);
        }, 300);
        return () => clearTimeout(t);
    }, [filterSearch]);

    const { data: usersResponse, isLoading: isUsersLoading, isFetching, error: usersError, refetch } = useGetAllUsersQuery({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        role: "USER",
        skillTier: filterSkillTier || undefined,
        search: debouncedSearch.trim() || undefined,
        status: filterStatus || undefined,
    });
    const [setUserSkillTier, { isLoading: isSettingTier }] = useSetUserSkillTierMutation();
    const [setBulkUserSkillTier, { isLoading: isBulkSettingTier }] = useSetBulkUserSkillTierMutation();
    const [disableUsers, { isLoading: isDisabling }] = useDisableUsersMutation();
    const [enableUsers, { isLoading: isEnabling }] = useEnableUsersMutation();
    const [adminAdjustWallet, { isLoading: isAdjustingWallet }] = useAdminAdjustWalletMutation();
    const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());

    const [adjustWalletUser, setAdjustWalletUser] = useState<{ id: string; displayName: string } | null>(null);
    const [adjustType, setAdjustType] = useState<"credit" | "debit">("credit");
    const [adjustAmountDollars, setAdjustAmountDollars] = useState("");
    const [adjustDescription, setAdjustDescription] = useState("");
    const [showAdjustWalletConfirm, setShowAdjustWalletConfirm] = useState(false);
    const [bulkTierValue, setBulkTierValue] = useState("");

    const canChangeDisabled = (u: AdminUserListItem) => {
        if (!user || u.id === user.id) {
            return false;
        }
        if (user.role === "SUPER_ADMIN") {
            return true;
        }
        if (user.role === "ADMIN" && u.role === "USER") {
            return true;
        }
        return false;
    };

    const canEditUser = (u: AdminUserListItem) => !u.deleteRequestedAt && !u.deletedAt;

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        setCurrentPage(1);
    }, [filterStatus, filterSkillTier, debouncedSearch]);

    useEffect(() => {
        setSelectedUserIds(new Set());
    }, [currentPage, filterStatus, filterSkillTier, debouncedSearch]);

    const users = usersResponse?.data ?? [];
    const meta = usersResponse?.meta;
    const totalPages = meta?.totalPages ?? 1;
    const total = meta?.total ?? 0;

    const hasActiveFilters = filterStatus !== "active" || filterSkillTier || !!debouncedSearch.trim();

    const selectableOnPage = users.filter((u) => canChangeDisabled(u) && canEditUser(u));
    const selectedDisableable = selectableOnPage.filter((u) => selectedUserIds.has(u.id) && !u.disabledAt);
    const selectedEnableable = selectableOnPage.filter((u) => selectedUserIds.has(u.id) && !!u.disabledAt);

    const toggleSelect = (id: string) => {
        setSelectedUserIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const openAdjustWallet = (u: AdminUserListItem) => {
        setAdjustWalletUser({
            id: u.id,
            displayName: u.profile?.displayName ?? ([u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || u.id),
        });
        setAdjustType("credit");
        setAdjustAmountDollars("");
        setAdjustDescription("");
    };

    const requestAdjustWalletConfirm = () => {
        if (!adjustWalletUser) return;
        const amount = parseFloat(adjustAmountDollars);
        if (Number.isNaN(amount) || amount <= 0) {
            toast.error("Enter a valid positive amount.");
            return;
        }
        const description = adjustDescription.trim();
        if (!description) {
            toast.error("Description is required.");
            return;
        }
        setShowAdjustWalletConfirm(true);
    };

    const handleAdjustWalletSubmit = async () => {
        if (!adjustWalletUser) return;
        const amount = parseFloat(adjustAmountDollars);
        if (Number.isNaN(amount) || amount <= 0) return;
        const amountCents = Math.round(amount * 100);
        const finalCents = adjustType === "debit" ? -amountCents : amountCents;
        const description = adjustDescription.trim();
        if (!description) return;
        try {
            await adminAdjustWallet({
                userId: adjustWalletUser.id,
                amountCents: finalCents,
                description,
            }).unwrap();
            toast.success(`Wallet ${adjustType === "credit" ? "credited" : "debited"} successfully.`);
            setShowAdjustWalletConfirm(false);
            setAdjustWalletUser(null);
        } catch (e: unknown) {
            const msg = e && typeof e === "object" && "data" in e && typeof (e as { data: { message?: string } }).data?.message === "string"
                ? (e as { data: { message: string } }).data.message
                : "Failed to adjust wallet.";
            toast.error(msg);
        }
    };

    const toggleSelectAll = () => {
        if (selectedUserIds.size === selectableOnPage.length) {
            setSelectedUserIds(new Set());
        } else {
            setSelectedUserIds(new Set(selectableOnPage.map((u) => u.id)));
        }
    };

    const handleDisableSelected = async () => {
        if (selectedDisableable.length === 0) {
            return;
        }
        try {
            const result = await disableUsers({ userIds: selectedDisableable.map((u) => u.id) }).unwrap();
            toast.success(`${result.updatedCount} user(s) disabled`);
            setSelectedUserIds(new Set());
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to disable users");
        }
    };

    const handleEnableSelected = async () => {
        if (selectedEnableable.length === 0) {
            return;
        }
        try {
            const result = await enableUsers({ userIds: selectedEnableable.map((u) => u.id) }).unwrap();
            toast.success(`${result.updatedCount} user(s) enabled`);
            setSelectedUserIds(new Set());
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to enable users");
        }
    };
    const clearFilters = () => {
        setFilterStatus("active");
        setFilterSkillTier("");
        setFilterSearch("");
        setDebouncedSearch("");
        setCurrentPage(1);
    };

    const isNewUser = !user?.profile?.displayName;

    const handleSetTier = async (userId: string) => {
        const tier = selectedTier[userId];
        const rankPointsValue = selectedRankPoints[userId];
        const parsedRankPoints = rankPointsValue?.trim() ? Number(rankPointsValue) : undefined;
        if (!tier && parsedRankPoints == null) {
            toast.error("Select a tier or enter total rank points");
            return;
        }
        if (parsedRankPoints != null && (!Number.isInteger(parsedRankPoints) || parsedRankPoints < 0)) {
            toast.error("Rank points must be a non-negative whole number");
            return;
        }
        try {
            await setUserSkillTier({
                userId,
                skillTier: parsedRankPoints == null ? tier : undefined,
                rankPoints: parsedRankPoints,
            }).unwrap();
            toast.success("User rank updated");
            setEditingTierFor(null);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to update rank");
        }
    };

    const handleBulkSetTier = async () => {
        if (!bulkTierValue || selectedUserIds.size === 0) {
            toast.error("Select a tier and at least one user.");
            return;
        }
        try {
            const { updatedCount } = await setBulkUserSkillTier({
                userIds: Array.from(selectedUserIds),
                skillTier: bulkTierValue,
            }).unwrap();
            refetch();
            toast.success(`Skill tier set to ${bulkTierValue} for ${updatedCount} user${updatedCount !== 1 ? "s" : ""}.`);
            setSelectedUserIds(new Set());
            setBulkTierValue("");
        } catch (err: unknown) {
            const message = (err as { data?: { message?: string } })?.data?.message ?? "Failed to set skill tiers.";
            toast.error(message);
        }
    };

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_USERS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/users"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Users className="size-6" />
                                    </div>
                                    Manage Users
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    View all users, update their skill tiers, manage statuses, and adjust wallets.
                                </p>
                            </div>
                            <Button
                                onClick={() => refetch()}
                                variant="outline"
                                className="h-12 px-4 rounded-xl gap-2"
                            >
                                <RefreshCw className={cn("size-4", isFetching ? "animate-spin" : "")} />
                                Refresh
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Users</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading">{total}</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Filters</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={hasActiveFilters ? "default" : "secondary"}>
                                            {hasActiveFilters ? "On" : "Off"}
                                        </Badge>
                                        {filterStatus && <Badge variant="outline" className="text-[10px]">{filterStatus}</Badge>}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Selection</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-black font-heading text-primary">{selectedUserIds.size}</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Filters & Actions */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-border/50 flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between bg-muted/20">
                                <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                                    <div className="relative w-full sm:w-64">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search by name or email..."
                                            value={filterSearch}
                                            onChange={(e) => setFilterSearch(e.target.value)}
                                            className="pl-9 bg-background border-border/50"
                                        />
                                    </div>
                                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                                        <SelectTrigger className="w-[140px] bg-background border-border/50">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Statuses</SelectItem>
                                            {STATUS_OPTIONS.map((o) => (
                                                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Select value={filterSkillTier} onValueChange={setFilterSkillTier}>
                                        <SelectTrigger className="w-[140px] bg-background border-border/50">
                                            <SelectValue placeholder="All Tiers" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Tiers</SelectItem>
                                            {SKILL_TIERS.map((t) => (
                                                <SelectItem key={t} value={t}>{t}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {hasActiveFilters && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearFilters}
                                            className="h-10 px-3 text-muted-foreground hover:text-foreground"
                                        >
                                            <X className="size-4 mr-2" />
                                            Clear
                                        </Button>
                                    )}
                                </div>

                                {selectedUserIds.size > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 animate-in fade-in slide-in-from-right-5">
                                        <div className="h-6 w-px bg-border mx-2 hidden xl:block" />
                                        <span className="text-sm font-medium text-muted-foreground mr-2">
                                            {selectedUserIds.size} selected
                                        </span>
                                        
                                        {selectedEnableable.length > 0 && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10"
                                                onClick={handleEnableSelected}
                                                disabled={isEnabling}
                                            >
                                                {isEnabling ? <Loader2 className="size-3.5 animate-spin mr-2" /> : <CheckCircle2 className="size-3.5 mr-2" />}
                                                Enable
                                            </Button>
                                        )}
                                        
                                        {selectedDisableable.length > 0 && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="border-destructive/50 text-destructive hover:bg-destructive/10"
                                                onClick={handleDisableSelected}
                                                disabled={isDisabling}
                                            >
                                                {isDisabling ? <Loader2 className="size-3.5 animate-spin mr-2" /> : <Ban className="size-3.5 mr-2" />}
                                                Disable
                                            </Button>
                                        )}

                                        <div className="flex items-center gap-2 bg-background border border-border/50 rounded-lg p-1">
                                            <Select value={bulkTierValue} onValueChange={setBulkTierValue}>
                                                <SelectTrigger className="h-7 w-[110px] border-0 bg-transparent text-xs focus:ring-0">
                                                    <SelectValue placeholder="Set Tier..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {SKILL_TIERS.map((t) => (
                                                        <SelectItem key={t} value={t}>{t}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-7 px-2 text-xs"
                                                onClick={handleBulkSetTier}
                                                disabled={!bulkTierValue || isBulkSettingTier}
                                            >
                                                Apply
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {isUsersLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : users.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <Users className="size-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">No users found</h3>
                                    <p className="text-muted-foreground max-w-sm">
                                        Try adjusting your filters or search query to find what you&apos;re looking for.
                                    </p>
                                    <Button variant="outline" className="mt-6" onClick={clearFilters}>
                                        Clear Filters
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-muted/10">
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="w-12 text-center">
                                                    <Checkbox
                                                        checked={selectableOnPage.length > 0 && selectableOnPage.every((u) => selectedUserIds.has(u.id))}
                                                        onCheckedChange={toggleSelectAll}
                                                    />
                                                </TableHead>
                                                <TableHead className="font-bold text-sm">User</TableHead>
                                                <TableHead className="font-bold text-sm">Status</TableHead>
                                                <TableHead className="font-bold text-sm">Skill Tier</TableHead>
                                                <TableHead className="font-bold text-sm">Rank Points</TableHead>
                                                <TableHead className="font-bold text-sm">Next Season</TableHead>
                                                <TableHead className="font-bold text-sm text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {users.map((u) => (
                                                <TableRow key={u.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                    <TableCell className="text-center">
                                                        {canChangeDisabled(u) && (
                                                            <Checkbox
                                                                checked={selectedUserIds.has(u.id)}
                                                                onCheckedChange={() => toggleSelect(u.id)}
                                                            />
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-foreground">
                                                                {u.profile?.displayName ?? ([u.firstName, u.lastName].filter(Boolean).join(" ") || "—")}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground font-mono">
                                                                {u.email ? maskEmail(u.email) : "—"}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {u.deletedAt ? (
                                                            <Badge variant="destructive" className="text-[10px]">Deleted</Badge>
                                                        ) : u.deleteRequestedAt ? (
                                                            <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-600">Deletion Req</Badge>
                                                        ) : u.disabledAt ? (
                                                            <Badge variant="outline" className="text-[10px] border-destructive text-destructive">Disabled</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="text-[10px] border-emerald-500 text-emerald-600 bg-emerald-500/5">Active</Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {canEditUser(u) && editingTierFor === u.id ? (
                                                            <div className="flex items-center gap-2">
                                                                <Select
                                                                    value={selectedTier[u.id] ?? u.skillTier ?? ""}
                                                                    onValueChange={(val) => setSelectedTier(prev => ({ ...prev, [u.id]: val }))}
                                                                >
                                                                    <SelectTrigger className="h-8 w-[120px] text-xs">
                                                                        <SelectValue placeholder="Select" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {SKILL_TIERS.map((t) => (
                                                                            <SelectItem key={t} value={t}>{t}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                <Input
                                                                    type="number"
                                                                    min="0"
                                                                    step="1"
                                                                    value={selectedRankPoints[u.id] ?? ""}
                                                                    onChange={(e) => setSelectedRankPoints((prev) => ({ ...prev, [u.id]: e.target.value }))}
                                                                    placeholder="Points"
                                                                    className="h-8 w-[110px] text-xs"
                                                                />
                                                                <Button
                                                                    size="icon"
                                                                    className="h-8 w-8"
                                                                    onClick={() => handleSetTier(u.id)}
                                                                    disabled={isSettingTier}
                                                                >
                                                                    {isSettingTier ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle className="size-3" />}
                                                                </Button>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-8 w-8"
                                                                    onClick={() => setEditingTierFor(null)}
                                                                >
                                                                    <X className="size-3" />
                                                                </Button>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant="secondary" className="font-normal">
                                                                    {u.skillTier ?? "Unranked"}
                                                                </Badge>
                                                                {canEditUser(u) && (
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingTierFor(u.id);
                                                                            setSelectedTier((prev) => ({ ...prev, [u.id]: u.skillTier ?? "" }));
                                                                            setSelectedRankPoints((prev) => ({ ...prev, [u.id]: String(u.rankPoints ?? 0) }));
                                                                        }}
                                                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
                                                                    >
                                                                        <UserCog className="size-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="font-semibold text-foreground">
                                                            {u.rankPoints ?? 0}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {u.nextSeasonEligibility ? (
                                                                <>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-sm">
                                                                            {formatNextSeasonEligibility(u)}
                                                                        </span>
                                                                        <span className="text-[11px] text-muted-foreground">
                                                                            {u.nextSeasonEligibility.forSeasonName}
                                                                        </span>
                                                                    </div>
                                                                    {u.lastPromotionRelegation === "PROMOTION" && (
                                                                        <ArrowUp className="size-3.5 text-emerald-500" />
                                                                    )}
                                                                    {u.lastPromotionRelegation === "RELEGATION" && (
                                                                        <ArrowDown className="size-3.5 text-amber-500" />
                                                                    )}
                                                                </>
                                                            ) : (
                                                                <span className="text-muted-foreground text-xs">—</span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {canEditUser(u) ? (
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                        <MoreHorizontal className="size-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem
                                                                        onClick={() => {
                                                                            setEditingTierFor(u.id);
                                                                            setSelectedTier((prev) => ({ ...prev, [u.id]: u.skillTier ?? "" }));
                                                                            setSelectedRankPoints((prev) => ({ ...prev, [u.id]: String(u.rankPoints ?? 0) }));
                                                                        }}
                                                                    >
                                                                        <Award className="size-4 mr-2" />
                                                                        Set Rank
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => openAdjustWallet(u)}>
                                                                        <Wallet className="size-4 mr-2" />
                                                                        Adjust Wallet
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        ) : (
                                                            <span className="text-muted-foreground text-xs">—</span>
                                                        )}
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
                                        Showing page {currentPage} of {totalPages} ({total} total)
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            disabled={currentPage <= 1}
                                            className="h-8"
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                            disabled={currentPage >= totalPages}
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
            </div>

            <Dialog open={!!adjustWalletUser} onOpenChange={(open) => { if (!open) { setAdjustWalletUser(null); setShowAdjustWalletConfirm(false); } }}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Wallet className="size-5 text-primary" />
                            Adjust Wallet Balance
                        </DialogTitle>
                        <DialogDescription>
                            Manually credit or debit funds for this user.
                        </DialogDescription>
                    </DialogHeader>
                    {adjustWalletUser && (
                        <div className="space-y-4 py-2">
                            <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                                <Label className="text-xs font-bold uppercase text-muted-foreground">User</Label>
                                <p className="text-sm font-medium mt-1">{adjustWalletUser.displayName}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Type</Label>
                                    <Select
                                        value={adjustType}
                                        onValueChange={(v) => setAdjustType(v as "credit" | "debit")}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="credit">Credit (+)</SelectItem>
                                            <SelectItem value="debit">Debit (-)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Amount (USD)</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={adjustAmountDollars}
                                            onChange={(e) => setAdjustAmountDollars(e.target.value)}
                                            className="pl-7"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-muted-foreground">Description</Label>
                                <Input
                                    placeholder="Reason for adjustment..."
                                    maxLength={500}
                                    value={adjustDescription}
                                    onChange={(e) => setAdjustDescription(e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setAdjustWalletUser(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={requestAdjustWalletConfirm}
                            disabled={isAdjustingWallet || !adjustAmountDollars.trim() || !adjustDescription.trim()}
                            className="shadow-lg shadow-primary/20"
                        >
                            Review
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showAdjustWalletConfirm && !!adjustWalletUser} onOpenChange={(open) => { if (!open) setShowAdjustWalletConfirm(false); }}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
                    <DialogHeader>
                        <DialogTitle>Confirm Adjustment</DialogTitle>
                        <DialogDescription>
                            Please verify the details below before proceeding. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {adjustWalletUser && (
                        <div className="space-y-4 py-2">
                            <div className="p-4 bg-muted/30 rounded-xl border border-border/50 text-center space-y-1">
                                <p className="text-xs text-muted-foreground uppercase font-bold">Amount</p>
                                <p className={cn(
                                    "text-2xl font-black tracking-tight",
                                    adjustType === "credit" ? "text-emerald-500" : "text-destructive"
                                )}>
                                    {adjustType === "credit" ? "+" : "-"}${adjustAmountDollars.trim()}
                                </p>
                                <p className="text-sm font-medium text-foreground pt-2">{adjustWalletUser.displayName}</p>
                            </div>
                            <div className="text-sm text-muted-foreground text-center px-4">
                                &quot;{adjustDescription.trim()}&quot;
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setShowAdjustWalletConfirm(false)}
                        >
                            Back
                        </Button>
                        <Button
                            onClick={handleAdjustWalletSubmit}
                            disabled={isAdjustingWallet}
                            className={cn(
                                "shadow-lg",
                                adjustType === "credit" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20" : "bg-destructive hover:bg-destructive/90 shadow-destructive/20"
                            )}
                        >
                            {isAdjustingWallet ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                            Confirm {adjustType === "credit" ? "Credit" : "Debit"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}