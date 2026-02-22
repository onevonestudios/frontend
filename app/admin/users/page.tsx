"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, RefreshCw, ShieldCheck, Users, CheckCircle, ArrowUp, ArrowDown, X
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAllUsersQuery,
    useSetUserSkillTierMutation,
    useDisableUsersMutation,
    useEnableUsersMutation,
    type AdminUserListItem,
} from "@/lib/redux/features/users/usersApiSlice";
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
import { toast } from "sonner";

const SKILL_TIERS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;
const ROLE_OPTIONS = ["USER", "ADMIN", "SUPER_ADMIN"] as const;
const ITEMS_PER_PAGE = 20;

export default function AdminUsersPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [currentPage, setCurrentPage] = useState(1);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [editingTierFor, setEditingTierFor] = useState<string | null>(null);
    const [selectedTier, setSelectedTier] = useState<Record<string, string>>({});
    const [filterRole, setFilterRole] = useState("");
    const [filterSkillTier, setFilterSkillTier] = useState("");
    const [filterSearch, setFilterSearch] = useState("");

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const { data: usersResponse, isLoading: isUsersLoading, isFetching, error: usersError, refetch } = useGetAllUsersQuery({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        role: filterRole || undefined,
        skillTier: filterSkillTier || undefined,
        search: filterSearch.trim() || undefined,
    });
    const [setUserSkillTier, { isLoading: isSettingTier }] = useSetUserSkillTierMutation();
    const [disableUsers, { isLoading: isDisabling }] = useDisableUsersMutation();
    const [enableUsers, { isLoading: isEnabling }] = useEnableUsersMutation();
    const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());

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

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        setCurrentPage(1);
    }, [filterRole, filterSkillTier, filterSearch]);

    useEffect(() => {
        setSelectedUserIds(new Set());
    }, [currentPage, filterRole, filterSkillTier, filterSearch]);

    const users = usersResponse?.data ?? [];
    const meta = usersResponse?.meta;
    const totalPages = meta?.totalPages ?? 1;
    const total = meta?.total ?? 0;

    const hasActiveFilters = filterRole || filterSkillTier || !!filterSearch.trim();

    const selectableOnPage = users.filter((u) => canChangeDisabled(u));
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
        setFilterRole("");
        setFilterSkillTier("");
        setFilterSearch("");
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

    if (!isUserLoading && user && !isAdmin) {
        return null;
    }

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/users"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex flex-col min-h-screen">
                        <div className="sticky top-[73px] z-20 bg-background/80 backdrop-blur-xl border-b border-border/30 px-8 py-6">
                            <div className="max-w-8xl mx-auto flex flex-col gap-4">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider w-fit">
                                    <ShieldCheck className="size-4" />
                                    Admin
                                </span>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-8">
                            <div className="max-w-8xl mx-auto">
                                <div className="flex flex-col gap-2 mb-8">
                                    <h2 className="text-2xl font-black font-heading tracking-tight">Manage Users</h2>
                                    <p className="text-muted-foreground font-medium text-sm">
                                        View all users and set skill tier (Elite, Advanced, Intermediate, Beginner).
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-4 items-end p-4 rounded-xl border bg-card mb-8">
                                    <div className="space-y-1">
                                        <Label>Search</Label>
                                        <Input
                                            type="text"
                                            placeholder="Name or email..."
                                            value={filterSearch}
                                            onChange={(e) => setFilterSearch(e.target.value)}
                                            className="w-48"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Role</Label>
                                        <select
                                            className="flex h-9 w-36 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                            value={filterRole}
                                            onChange={(e) => setFilterRole(e.target.value)}
                                        >
                                            <option value="">All</option>
                                            {ROLE_OPTIONS.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Skill tier</Label>
                                        <select
                                            className="flex h-9 w-40 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                                            value={filterSkillTier}
                                            onChange={(e) => setFilterSkillTier(e.target.value)}
                                        >
                                            <option value="">All</option>
                                            {SKILL_TIERS.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {hasActiveFilters && (
                                        <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="shrink-0">
                                            <X className="size-4 mr-1.5" />
                                            Clear filters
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
                                        {(selectedDisableable.length > 0 || selectedEnableable.length > 0) && (
                                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                                {selectedDisableable.length > 0 && (
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={handleDisableSelected}
                                                        disabled={isDisabling || isEnabling}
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
                                                        disabled={isDisabling || isEnabling}
                                                    >
                                                        {isEnabling ? <Loader2 className="size-4 animate-spin" /> : null}
                                                        Enable {selectedEnableable.length} selected
                                                    </Button>
                                                )}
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
                                                        <TableHead>Role</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead>Skill tier</TableHead>
                                                        <TableHead>Next season</TableHead>
                                                        <TableHead className="text-right">Set tier</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {users.map((u: AdminUserListItem) => (
                                                        <TableRow
                                                            key={u.id}
                                                            className={cn(u.disabledAt && "opacity-70")}
                                                        >
                                                            <TableCell className="w-10">
                                                                {canChangeDisabled(u) ? (
                                                                    <Checkbox
                                                                        checked={selectedUserIds.has(u.id)}
                                                                        onCheckedChange={() => toggleSelect(u.id)}
                                                                        aria-label={`Select ${u.profile?.displayName ?? u.email ?? u.id}`}
                                                                    />
                                                                ) : null}
                                                            </TableCell>
                                                            <TableCell className="font-medium">
                                                                {u.email ?? "—"}
                                                            </TableCell>
                                                            <TableCell>
                                                                {u.profile?.displayName ?? ([u.firstName, u.lastName].filter(Boolean).join(" ") || "—")}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="text-[10px] font-black px-2 py-1 rounded-full bg-muted uppercase">
                                                                    {u.role}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                {u.disabledAt ? (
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
                                                                {editingTierFor === u.id ? (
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
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
