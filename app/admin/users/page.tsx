"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, RefreshCw, ShieldCheck, Users, CheckCircle, ArrowUp, ArrowDown, X, Wallet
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
const STATUS_OPTIONS = [
    { value: "", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "disabled", label: "Disabled" },
    { value: "pending_deletion", label: "Pending deletion" },
    { value: "deleted", label: "Deleted" },
] as const;
const ITEMS_PER_PAGE = 20;

export default function AdminUsersPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [currentPage, setCurrentPage] = useState(1);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [editingTierFor, setEditingTierFor] = useState<string | null>(null);
    const [selectedTier, setSelectedTier] = useState<Record<string, string>>({});
    const [filterStatus, setFilterStatus] = useState("");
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

    const hasActiveFilters = filterStatus || filterSkillTier || !!debouncedSearch.trim();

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
        setFilterStatus("");
        setFilterSkillTier("");
        setFilterSearch("");
        setDebouncedSearch("");
        setCurrentPage(1);
    };

    const isNewUser = !user?.profile?.displayName;

    const handleSetTier = async (userId: string) => {
        const tier = selectedTier[userId];
        if (!tier) {
            toast.error("Select a tier");
            return;
        }
        try {
            await setUserSkillTier({ userId, skillTier: tier }).unwrap();
            toast.success("Skill tier updated");
            setEditingTierFor(null);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to set tier");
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
            <div className="flex h-screen overflow-hidden bg-muted/20 text-foreground selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/users"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0 lg:pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 md:p-8 space-y-8 flex-1">
                        <div className="max-w-7xl mx-auto w-full">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                                <div>
                                    <h2 className="text-2xl font-black font-heading tracking-tight uppercase flex items-center gap-3 text-foreground/90">
                                        <Users className="size-8 text-primary" />
                                        Manage Users
                                    </h2>
                                    <p className="text-muted-foreground font-medium text-sm mt-1">
                                        View all users and update their skill tiers or statuses.
                                    </p>
                                </div>
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider backdrop-blur-sm self-start md:self-auto">
                                    <ShieldCheck className="size-4" />
                                    Admin Level
                                </div>
                            </div>

                            {/* Filters Glass Container */}
                            <div className="flex flex-wrap items-end gap-4 p-6 rounded-3xl border border-border/40 bg-card/60 backdrop-blur-xl shadow-lg relative overflow-hidden mb-8 group">
                                <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/15 transition-colors duration-500" />

                                <div className="relative z-10 w-full md:w-auto flex-1 min-w-[200px] space-y-2">
                                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Search Users</Label>
                                    <Input
                                        type="text"
                                        placeholder="Name or email address..."
                                        value={filterSearch}
                                        onChange={(e) => setFilterSearch(e.target.value)}
                                        className="h-11 rounded-xl bg-background/50 border-border/50 focus-visible:ring-primary shadow-inner"
                                    />
                                </div>

                                <div className="relative z-10 w-full sm:w-auto space-y-2">
                                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</Label>
                                    <div className="relative">
                                        <select
                                            className="h-11 w-full sm:w-40 appearance-none rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm font-medium shadow-inner focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary hover:bg-background/80 transition-colors"
                                            value={filterStatus}
                                            onChange={(e) => setFilterStatus(e.target.value)}
                                        >
                                            {STATUS_OPTIONS.map((o) => (
                                                <option key={o.value || "all"} value={o.value}>{o.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="relative z-10 w-full sm:w-auto space-y-2">
                                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Skill Tier</Label>
                                    <div className="relative">
                                        <select
                                            className="h-11 w-full sm:w-40 appearance-none rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm font-medium shadow-inner focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary hover:bg-background/80 transition-colors"
                                            value={filterSkillTier}
                                            onChange={(e) => setFilterSkillTier(e.target.value)}
                                        >
                                            <option value="">All Tiers</option>
                                            {SKILL_TIERS.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={clearFilters}
                                        className="relative z-10 w-full sm:w-auto h-11 px-6 rounded-xl border-border/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all shadow-sm group-hover:shadow"
                                    >
                                        <X className="size-4 mr-2" />
                                        Clear Filters
                                    </Button>
                                )}
                            </div>

                            {usersError && (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <AlertCircle className="size-16 text-destructive mb-4" />
                                    <h3 className="text-xl font-bold mb-2">Failed to load users</h3>
                                    <button
                                        onClick={() => refetch()}
                                        className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2"
                                    >
                                        <RefreshCw className="size-5" />
                                        Try Again
                                    </button>
                                </div>
                            )}

                            {isUsersLoading && (
                                <div className="flex justify-center py-16">
                                    <Loader2 className="size-12 animate-spin text-primary" />
                                </div>
                            )}

                            {!isUsersLoading && !usersError && users.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Users className="size-16 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-xl font-bold mb-2">No users found</h3>
                                    <p className="text-muted-foreground">No users in the database.</p>
                                </div>
                            )}

                            {!isUsersLoading && !usersError && users.length > 0 && (
                                <>
                                    {selectedUserIds.size > 0 && (
                                        <div className="flex flex-wrap items-center gap-2 mb-4">
                                            {selectedDisableable.length > 0 && (
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={handleDisableSelected}
                                                    disabled={isDisabling || isEnabling || isBulkSettingTier}
                                                >
                                                    {isDisabling ? <Loader2 className="size-4 animate-spin" /> : null}
                                                    Disable {selectedDisableable.length} selected
                                                </Button>
                                            )}
                                            {selectedEnableable.length > 0 && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={handleEnableSelected}
                                                    disabled={isDisabling || isEnabling || isBulkSettingTier}
                                                >
                                                    {isEnabling ? <Loader2 className="size-4 animate-spin" /> : null}
                                                    Enable {selectedEnableable.length} selected
                                                </Button>
                                            )}
                                            <div className="flex items-center gap-2">
                                                <select
                                                    value={bulkTierValue}
                                                    onChange={(e) => setBulkTierValue(e.target.value)}
                                                    className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium"
                                                    aria-label="Bulk set skill tier"
                                                >
                                                    <option value="">Set tier…</option>
                                                    {SKILL_TIERS.map((t) => (
                                                        <option key={t} value={t}>{t}</option>
                                                    ))}
                                                </select>
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={handleBulkSetTier}
                                                    disabled={!bulkTierValue || isBulkSettingTier || isDisabling || isEnabling}
                                                >
                                                    {isBulkSettingTier ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : null}
                                                    Set tier for {selectedUserIds.size} selected
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                    <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-10">
                                                        {selectableOnPage.length > 0 && (
                                                            <Checkbox
                                                                checked={
                                                                    selectableOnPage.length > 0 &&
                                                                    selectableOnPage.every((u) => selectedUserIds.has(u.id))
                                                                }
                                                                onCheckedChange={toggleSelectAll}
                                                                aria-label="Select all"
                                                            />
                                                        )}
                                                    </TableHead>
                                                    <TableHead>Email</TableHead>
                                                    <TableHead>Name</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Skill tier</TableHead>
                                                    <TableHead>Next season</TableHead>
                                                    <TableHead className="text-right">Set tier</TableHead>
                                                    <TableHead className="text-right">Wallet</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {users.map((u: AdminUserListItem) => (
                                                    <TableRow
                                                        key={u.id}
                                                        className={cn(
                                                            (u.disabledAt || u.deletedAt || u.deleteRequestedAt) && "opacity-80"
                                                        )}
                                                    >
                                                        <TableCell className="w-10">
                                                            {canChangeDisabled(u) ? (
                                                                <Checkbox
                                                                    checked={selectedUserIds.has(u.id)}
                                                                    onCheckedChange={() => toggleSelect(u.id)}
                                                                    aria-label={`Select ${u.profile?.displayName ?? (u.email ? maskEmail(u.email) : u.id)}`}
                                                                />
                                                            ) : null}
                                                        </TableCell>
                                                        <TableCell className="font-medium">
                                                            {u.email ? maskEmail(u.email) : "—"}
                                                        </TableCell>
                                                        <TableCell>
                                                            {u.profile?.displayName ?? ([u.firstName, u.lastName].filter(Boolean).join(" ") || "—")}
                                                        </TableCell>
                                                        <TableCell>
                                                            {u.deletedAt ? (
                                                                <span className="text-xs font-medium text-destructive">Deleted</span>
                                                            ) : u.deleteRequestedAt ? (
                                                                <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Pending deletion</span>
                                                            ) : u.disabledAt ? (
                                                                <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Disabled</span>
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground">Active</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {u.skillTier ?? (
                                                                <span className="text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="inline-flex items-center gap-1.5">
                                                                {u.nextSeasonEligibility ? (
                                                                    <>
                                                                        <span>
                                                                            {u.nextSeasonEligibility.skillTier}
                                                                            {u.nextSeasonEligibility.allowedTierTypes?.length
                                                                                ? ` (${u.nextSeasonEligibility.allowedTierTypes.join(", ")})`
                                                                                : ""}
                                                                        </span>
                                                                        {u.lastPromotionRelegation === "PROMOTION" && (
                                                                            <span title="Promoted"><ArrowUp className="size-4 text-emerald-600 dark:text-emerald-400" /></span>
                                                                        )}
                                                                        {u.lastPromotionRelegation === "RELEGATION" && (
                                                                            <span title="Relegated"><ArrowDown className="size-4 text-amber-600 dark:text-amber-400" /></span>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    <span className="text-muted-foreground">—</span>
                                                                )}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {canEditUser(u) ? (
                                                                editingTierFor === u.id ? (
                                                                    <div className="flex items-center justify-end gap-2">
                                                                        <select
                                                                            value={selectedTier[u.id] ?? u.skillTier ?? ""}
                                                                            onChange={(e) =>
                                                                                setSelectedTier((prev) => ({
                                                                                    ...prev,
                                                                                    [u.id]: e.target.value,
                                                                                }))
                                                                            }
                                                                            className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium"
                                                                        >
                                                                            <option value="">Select tier</option>
                                                                            {SKILL_TIERS.map((t) => (
                                                                                <option key={t} value={t}>
                                                                                    {t}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        <button
                                                                            onClick={() => handleSetTier(u.id)}
                                                                            disabled={isSettingTier || !selectedTier[u.id]}
                                                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold disabled:opacity-50"
                                                                        >
                                                                            {isSettingTier ? (
                                                                                <Loader2 className="size-3 animate-spin" />
                                                                            ) : (
                                                                                <CheckCircle className="size-3" />
                                                                            )}
                                                                            Apply
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setEditingTierFor(null);
                                                                            }}
                                                                            className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold"
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingTierFor(u.id);
                                                                            setSelectedTier((prev) => ({
                                                                                ...prev,
                                                                                [u.id]: u.skillTier ?? "",
                                                                            }));
                                                                        }}
                                                                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/20"
                                                                    >
                                                                        Set tier
                                                                    </button>
                                                                )
                                                            ) : (
                                                                <span className="text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {canEditUser(u) ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openAdjustWallet(u)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20"
                                                                >
                                                                    <Wallet className="size-3.5" />
                                                                    Adjust wallet
                                                                </button>
                                                            ) : (
                                                                <span className="text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-between mt-8">
                                            <p className="text-sm text-muted-foreground">
                                                Page {currentPage} of {totalPages} ({total} users)
                                            </p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                    disabled={currentPage <= 1}
                                                    className="px-4 py-2 rounded-xl border border-border bg-card font-bold text-sm disabled:opacity-50"
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                    disabled={currentPage >= totalPages}
                                                    className="px-4 py-2 rounded-xl border border-border bg-card font-bold text-sm disabled:opacity-50"
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            <Dialog open={!!adjustWalletUser} onOpenChange={(open) => { if (!open) { setAdjustWalletUser(null); setShowAdjustWalletConfirm(false); } }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Adjust wallet</DialogTitle>
                        <DialogDescription>
                            Credit or debit this user&apos;s wallet. Changes are recorded with your description.
                        </DialogDescription>
                    </DialogHeader>
                    {adjustWalletUser && (
                        <div className="space-y-4 py-4">
                            <div>
                                <Label className="text-muted-foreground">User</Label>
                                <p className="text-sm font-medium mt-1">{adjustWalletUser.displayName}</p>
                            </div>
                            <div>
                                <Label>Type</Label>
                                <select
                                    value={adjustType}
                                    onChange={(e) => setAdjustType(e.target.value as "credit" | "debit")}
                                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                                >
                                    <option value="credit">Credit</option>
                                    <option value="debit">Debit</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="adj-amount">Amount (USD)</Label>
                                <Input
                                    id="adj-amount"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={adjustAmountDollars}
                                    onChange={(e) => setAdjustAmountDollars(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="adj-desc">Description (required)</Label>
                                <Input
                                    id="adj-desc"
                                    type="text"
                                    placeholder="e.g. Refund for cancelled league"
                                    maxLength={500}
                                    value={adjustDescription}
                                    onChange={(e) => setAdjustDescription(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setAdjustWalletUser(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={requestAdjustWalletConfirm}
                            disabled={isAdjustingWallet || !adjustAmountDollars.trim() || !adjustDescription.trim()}
                        >
                            {isAdjustingWallet ? <Loader2 className="size-4 animate-spin" /> : null}
                            Apply
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showAdjustWalletConfirm && !!adjustWalletUser} onOpenChange={(open) => { if (!open) setShowAdjustWalletConfirm(false); }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirm wallet adjustment</DialogTitle>
                        <DialogDescription>
                            This action will update the user&apos;s balance. Please confirm the details below.
                        </DialogDescription>
                    </DialogHeader>
                    {adjustWalletUser && (
                        <div className="space-y-3 py-2">
                            <p className="text-sm">
                                <span className="font-medium">{adjustType === "credit" ? "Credit" : "Debit"}</span>
                                {" "}${adjustAmountDollars.trim()} for <span className="font-medium">{adjustWalletUser.displayName}</span>
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Description: {adjustDescription.trim()}
                            </p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowAdjustWalletConfirm(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={handleAdjustWalletSubmit}
                            disabled={isAdjustingWallet}
                        >
                            {isAdjustingWallet ? <Loader2 className="size-4 animate-spin" /> : null}
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
