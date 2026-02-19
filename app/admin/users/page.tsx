"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2, AlertCircle, RefreshCw, ShieldCheck, Users, CheckCircle
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAllUsersQuery,
    useSetUserSkillTierMutation,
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
import { toast } from "sonner";

const SKILL_TIERS = ["ELITE", "ADVANCED", "INTERMEDIATE", "BEGINNER"] as const;
const ITEMS_PER_PAGE = 20;

export default function AdminUsersPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [currentPage, setCurrentPage] = useState(1);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [editingTierFor, setEditingTierFor] = useState<string | null>(null);
    const [selectedTier, setSelectedTier] = useState<Record<string, string>>({});

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const { data: usersResponse, isLoading: isUsersLoading, isFetching, error: usersError, refetch } = useGetAllUsersQuery({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
    });
    const [setUserSkillTier, { isLoading: isSettingTier }] = useSetUserSkillTierMutation();

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    const users = usersResponse?.data ?? [];
    const meta = usersResponse?.meta;
    const totalPages = meta?.totalPages ?? 1;
    const total = meta?.total ?? 0;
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
                            <div className="max-w-6xl mx-auto flex flex-col gap-4">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-sm font-bold uppercase tracking-wider w-fit">
                                    <ShieldCheck className="size-4" />
                                    Admin
                                </span>
                            </div>
                        </div>

                        <section className="p-8 md:p-12 lg:p-16">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col gap-2 mb-12">
                                    <h2 className="text-4xl font-black font-heading tracking-tight">Manage Users</h2>
                                    <p className="text-muted-foreground font-medium text-lg">
                                        View all users and set skill tier (Elite, Advanced, Intermediate, Beginner).
                                    </p>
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
                                        <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Email</TableHead>
                                                        <TableHead>Name</TableHead>
                                                        <TableHead>Role</TableHead>
                                                        <TableHead>Skill tier</TableHead>
                                                        <TableHead className="text-right">Set tier</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {users.map((u: AdminUserListItem) => (
                                                        <TableRow key={u.id}>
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
                                                                {u.skillTier ?? (
                                                                    <span className="text-muted-foreground">—</span>
                                                                )}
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
