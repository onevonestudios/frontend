"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wallet, ArrowUpRight, Download, MoreHorizontal } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetAdminWithdrawalRequestsQuery,
    useUpdateWithdrawalStatusMutation,
    type AdminWithdrawalRequest,
    type WithdrawalStatus,
} from "@/lib/redux/features/wallet/walletApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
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
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const LIMIT = 30;
const STATUS_OPTIONS: { value: string; label: string }[] = [
    { value: "", label: "All statuses" },
    { value: "PENDING", label: "Pending" },
    { value: "PROCESSING", label: "Processing" },
    { value: "COMPLETED", label: "Completed" },
    { value: "REJECTED", label: "Rejected" },
];

function formatCents(cents: number): string {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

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

function escapeCsvCell(v: string | number): string {
    const s = String(v);
    if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function getUserDisplay(row: AdminWithdrawalRequest): string {
    const u = row.user;
    if (!u) return row.userId.slice(0, 8) + "…";
    const name = u.profile?.displayName?.trim();
    if (name) return name;
    if (u.email) return maskEmail(u.email);
    return u.id.slice(0, 8) + "…";
}

function StatusBadge({ status }: { status: WithdrawalStatus }) {
    return (
        <Badge
            variant="outline"
            className={cn(
                "font-bold text-[10px] uppercase tracking-wider",
                status === "COMPLETED" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                status === "REJECTED" && "bg-destructive/10 text-destructive border-destructive/20",
                status === "PROCESSING" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                status === "PENDING" && "bg-muted text-muted-foreground border-border/50"
            )}
        >
            {status}
        </Badge>
    );
}

export default function AdminWithdrawalsPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [filterStatus, setFilterStatus] = useState("");
    const [filterUserId, setFilterUserId] = useState("");
    const [debouncedUserFilter, setDebouncedUserFilter] = useState("");
    const [page, setPage] = useState(0);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [pendingAction, setPendingAction] = useState<{
        id: string;
        status: "PROCESSING" | "COMPLETED" | "REJECTED";
        row: AdminWithdrawalRequest;
    } | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedUserFilter(filterUserId);
        }, 400);
        return () => clearTimeout(t);
    }, [filterUserId]);

    const { data, isLoading } = useGetAdminWithdrawalRequestsQuery(
        {
            status: filterStatus || undefined,
            userId: debouncedUserFilter.trim() || undefined,
            limit: LIMIT,
            offset: page * LIMIT,
        },
        { pollingInterval: 15_000 }
    );
    const [updateStatus] = useUpdateWithdrawalStatusMutation();

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        setPage(0);
    }, [debouncedUserFilter, filterStatus]);

    const items = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / LIMIT);

    const handleExportCsv = () => {
        const rows: string[][] = [
            ["Created", "User", "Amount (cents)", "Amount", "Method", "Payout Email", "Status", "Rejection Reason", "Processed At"],
        ];
        items.forEach((row) => {
            rows.push([
                row.createdAt ? format(new Date(row.createdAt), "yyyy-MM-dd HH:mm:ss") : "",
                getUserDisplay(row),
                String(row.amountCents),
                formatCents(row.amountCents),
                row.method,
                row.payoutEmail,
                row.status,
                row.rejectionReason ?? "",
                row.processedAt ? format(new Date(row.processedAt), "yyyy-MM-dd HH:mm:ss") : "",
            ]);
        });
        const header = rows[0];
        const body = rows.slice(1);
        const lines = [header.map(escapeCsvCell).join(","), ...body.map((r) => r.map(escapeCsvCell).join(","))];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `withdrawal-requests-${format(new Date(), "yyyy-MM-dd")}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleUpdateStatus = async (
        id: string,
        status: "PROCESSING" | "COMPLETED" | "REJECTED",
        reason?: string,
    ) => {
        setPendingAction(null);
        setRejectionReason("");
        setUpdatingId(id);
        try {
            await updateStatus({
                id,
                status,
                ...(status === "REJECTED" && reason?.trim() ? { rejectionReason: reason.trim() } : {}),
            }).unwrap();
            toast.success(`Status updated to ${status}`);
        } catch (err: unknown) {
            const msg = (err as { data?: { message?: string } })?.data?.message ?? "Failed to update status";
            toast.error(msg);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleConfirmAction = (e: React.MouseEvent) => {
        if (!pendingAction) return;
        if (pendingAction.status === "REJECTED" && !rejectionReason.trim()) {
            e.preventDefault();
            toast.error("Please provide a reason for rejection");
            return;
        }
        handleUpdateStatus(
            pendingAction.id,
            pendingAction.status,
            pendingAction.status === "REJECTED" ? rejectionReason : undefined,
        );
    };

    const confirmationMessages: Record<"PROCESSING" | "COMPLETED" | "REJECTED", { title: string; description: string }> = {
        PROCESSING: {
            title: "Mark as processing?",
            description: "This indicates you are working on this withdrawal request.",
        },
        COMPLETED: {
            title: "Mark as completed?",
            description: "Confirm that the payout has been sent to the user. This action cannot be undone.",
        },
        REJECTED: {
            title: "Reject withdrawal request?",
            description: "The amount will be credited back to the user's wallet. This action cannot be undone.",
        },
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_FINANCIALS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isCollapsed}
                    setIsCollapsed={setIsCollapsed}
                    isNewUser={false}
                    activePath="/admin/wallet/withdrawals"
                />
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 space-y-6">
                        <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                            <ArrowUpRight className="size-7 text-primary" />
                            Withdrawal requests
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Review and update withdrawal request status. Rejecting will credit the amount back to the user&apos;s wallet.
                        </p>

                        <div className="flex flex-wrap items-end gap-4">
                            <div>
                                <Label className="text-xs">User</Label>
                                <Input
                                    placeholder="ID, email, or display name"
                                    value={filterUserId}
                                    onChange={(e) => setFilterUserId(e.target.value)}
                                    className="w-[14rem] mt-1"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Status</Label>
                                <Select
                                    value={filterStatus}
                                    onValueChange={(value) => setFilterStatus(value === "all" ? "" : value)}
                                >
                                    <SelectTrigger className="w-[11rem] mt-1">
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATUS_OPTIONS.map((o) => (
                                            <SelectItem key={o.value || "all"} value={o.value || "all"}>
                                                {o.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExportCsv}
                                disabled={items.length === 0}
                                className="gap-2"
                            >
                                <Download className="size-4" />
                                Export CSV
                            </Button>
                        </div>

                        {isLoading ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : items.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
                                No withdrawal requests match your filters.
                            </div>
                        ) : (
                            <>
                                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-b border-border bg-muted/30">
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Created</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">User</TableHead>
                                                    <TableHead className="text-right p-4 text-xs font-bold uppercase tracking-wider">Amount</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Method</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Payout email</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Status</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Rejection Reason</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Processed</TableHead>
                                                    <TableHead className="text-right p-4 text-xs font-bold uppercase tracking-wider">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.map((row) => (
                                                    <TableRow key={row.id} className="border-b border-border/50 hover:bg-muted/20">
                                                        <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                                                            {format(new Date(row.createdAt), "yyyy-MM-dd HH:mm")}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm font-medium">
                                                            {getUserDisplay(row)}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-right font-medium">
                                                            {formatCents(row.amountCents)}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm capitalize">
                                                            {row.method}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-muted-foreground">
                                                            {maskEmail(row.payoutEmail)}
                                                        </TableCell>
                                                        <TableCell className="p-4">
                                                            <StatusBadge status={row.status} />
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-muted-foreground max-w-[14rem] truncate" title={row.rejectionReason ?? undefined}>
                                                            {row.status === "REJECTED" && row.rejectionReason ? row.rejectionReason : "—"}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                                                            {row.processedAt
                                                                ? format(new Date(row.processedAt), "yyyy-MM-dd HH:mm")
                                                                : "—"}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-right">
                                                            {(row.status === "PENDING" || row.status === "PROCESSING") && (
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                                            <span className="sr-only">Open menu</span>
                                                                            <MoreHorizontal className="h-4 w-4" />
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end">
                                                                        {row.status === "PENDING" && (
                                                                            <DropdownMenuItem
                                                                                onClick={() => setPendingAction({ id: row.id, status: "PROCESSING", row })}
                                                                            >
                                                                                Mark Processing
                                                                            </DropdownMenuItem>
                                                                        )}
                                                                        <DropdownMenuItem
                                                                            onClick={() => setPendingAction({ id: row.id, status: "COMPLETED", row })}
                                                                            className="text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-950/20"
                                                                        >
                                                                            Complete
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onClick={() => setPendingAction({ id: row.id, status: "REJECTED", row })}
                                                                            className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                        >
                                                                            Reject
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Page {page + 1} of {totalPages} ({total} total)
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage((p) => Math.max(0, p - 1))}
                                                disabled={page === 0}
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                                                disabled={page >= totalPages - 1}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </main>
            </div>

            <AlertDialog
                open={!!pendingAction}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingAction(null);
                        setRejectionReason("");
                    }
                }}
            >
                <AlertDialogContent className="bg-background/95 backdrop-blur-xl border-border/50">
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {pendingAction ? confirmationMessages[pendingAction.status].title : ""}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {pendingAction && (
                                <>
                                    {confirmationMessages[pendingAction.status].description}
                                    <span className="block mt-2 font-medium text-foreground">
                                        {getUserDisplay(pendingAction.row)} — {formatCents(pendingAction.row.amountCents)}
                                    </span>
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    {pendingAction?.status === "REJECTED" && (
                        <div className="space-y-2 py-2">
                            <Label htmlFor="rejection-reason" className="text-sm font-medium">
                                Reason for rejection (required)
                            </Label>
                            <Textarea
                                id="rejection-reason"
                                placeholder="e.g. Invalid payout email, suspicious activity..."
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                className="min-h-[4rem] resize-y"
                                maxLength={500}
                            />
                            <p className="text-xs text-muted-foreground">
                                This will be shown to the user and included in the notification.
                            </p>
                        </div>
                    )}
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => handleConfirmAction(e as unknown as React.MouseEvent)}
                            className={
                                pendingAction?.status === "REJECTED"
                                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    : pendingAction?.status === "COMPLETED"
                                      ? "bg-emerald-600 hover:bg-emerald-700"
                                      : ""
                            }
                        >
                            {updatingId && pendingAction ? (
                                <>
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                pendingAction
                                    ? pendingAction.status === "PROCESSING"
                                        ? "Mark Processing"
                                        : pendingAction.status === "COMPLETED"
                                          ? "Complete"
                                          : "Reject"
                                    : "Confirm"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </RouteGuard>
    );
}
