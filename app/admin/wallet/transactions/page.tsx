"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wallet, Download, FileText } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetAdminWalletTransactionsQuery, type AdminWalletTransaction } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetAuditLogByIdQuery, getAuditActorName } from "@/lib/redux/features/audit/auditApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";

const LIMIT = 30;
const USER_FILTER_DEBOUNCE_MS = 400;

const TX_TYPES = [
    { value: "", label: "All types" },
    { value: "LEAGUE_ENTRY", label: "League entry" },
    { value: "DEPOSIT", label: "Deposit" },
    { value: "PAYOUT", label: "Payout" },
    { value: "WITHDRAWAL", label: "Withdrawal" },
    { value: "REFUND", label: "Refund" },
    { value: "ADJUSTMENT", label: "Adjustment" },
] as const;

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

function formatCents(cents: number): string {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeCsvCell(v: string | number): string {
    const s = String(v);
    if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function getUserDisplay(tx: AdminWalletTransaction): string {
    const u = tx.user;
    if (!u) return tx.userId.slice(0, 8) + "…";
    const name = u.profile?.displayName?.trim();
    if (name) return name;
    if (u.email) return maskEmail(u.email);
    return u.id.slice(0, 8) + "…";
}

export default function AdminWalletTransactionsPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [filterUserId, setFilterUserId] = useState("");
    const [debouncedUserFilter, setDebouncedUserFilter] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterDateFrom, setFilterDateFrom] = useState("");
    const [filterDateTo, setFilterDateTo] = useState("");
    const [page, setPage] = useState(0);
    const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedUserFilter(filterUserId);
        }, USER_FILTER_DEBOUNCE_MS);
        return () => clearTimeout(t);
    }, [filterUserId]);

    const { data: auditLog, isLoading: isAuditLoading } = useGetAuditLogByIdQuery(selectedAuditId ?? "", {
        skip: !selectedAuditId,
    });

    const { data, isLoading } = useGetAdminWalletTransactionsQuery({
        userId: debouncedUserFilter.trim() || undefined,
        type: filterType || undefined,
        dateFrom: filterDateFrom || undefined,
        dateTo: filterDateTo || undefined,
        limit: LIMIT,
        offset: page * LIMIT,
    });

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        setPage(0);
    }, [debouncedUserFilter, filterType, filterDateFrom, filterDateTo]);

    const items = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / LIMIT);

    const handleExportCsv = () => {
        const rows: string[][] = [
            ["Date", "User", "Type", "Amount (cents)", "Amount", "Balance after", "Reference type", "Reference ID", "Description"],
        ];
        items.forEach((tx) => {
            rows.push([
                tx.createdAt ? format(new Date(tx.createdAt), "yyyy-MM-dd HH:mm:ss") : "",
                getUserDisplay(tx),
                tx.type,
                String(tx.amountCents),
                formatCents(tx.amountCents),
                tx.balanceCentsAfter != null ? formatCents(tx.balanceCentsAfter) : "",
                tx.referenceType ?? "",
                tx.referenceId ?? "",
                (tx.metadata as { description?: string } | null)?.description ?? "",
            ]);
        });
        const header = rows[0];
        const body = rows.slice(1);
        const lines = [header.map(escapeCsvCell).join(","), ...body.map((r) => r.map(escapeCsvCell).join(","))];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `wallet-transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_FINANCIALS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isCollapsed}
                    setIsCollapsed={setIsCollapsed}
                    isNewUser={false}
                    activePath="/admin/wallet/transactions"
                />
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 space-y-6">
                        <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                            <Wallet className="size-7 text-primary" />
                            Wallet transactions
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            All wallet transactions across users. Filter by user, type, or date range.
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
                                <Label className="text-xs">Type</Label>
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    className="h-10 w-[11rem] mt-1 rounded-lg border border-border bg-background px-3 text-sm"
                                >
                                    {TX_TYPES.map((t) => (
                                        <option key={t.value || "all"} value={t.value}>
                                            {t.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label className="text-xs">From</Label>
                                <Input
                                    type="date"
                                    value={filterDateFrom}
                                    onChange={(e) => setFilterDateFrom(e.target.value)}
                                    className="w-[10rem] mt-1"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">To</Label>
                                <Input
                                    type="date"
                                    value={filterDateTo}
                                    onChange={(e) => setFilterDateTo(e.target.value)}
                                    className="w-[10rem] mt-1"
                                />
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
                                No wallet transactions match your filters.
                            </div>
                        ) : (
                            <>
                                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-b border-border bg-muted/30">
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Date</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">User</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Type</TableHead>
                                                    <TableHead className="text-right p-4 text-xs font-bold uppercase tracking-wider">Amount</TableHead>
                                                    <TableHead className="text-right p-4 text-xs font-bold uppercase tracking-wider">Balance after</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Reference</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Description</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.map((tx) => (
                                                    <TableRow key={tx.id} className="border-b border-border/50 hover:bg-muted/20">
                                                        <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                                                            {format(new Date(tx.createdAt), "yyyy-MM-dd HH:mm")}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm font-medium">
                                                            {getUserDisplay(tx)}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm">
                                                            {tx.type.replace(/_/g, " ")}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-right font-medium">
                                                            <span className={tx.amountCents >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}>
                                                                {tx.amountCents >= 0 ? "+" : ""}{formatCents(tx.amountCents)}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-right text-muted-foreground">
                                                            {tx.balanceCentsAfter != null ? formatCents(tx.balanceCentsAfter) : "—"}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm">
                                                            {tx.referenceType === "WALLET_ADJUSTMENT" && tx.referenceId ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSelectedAuditId(tx.referenceId!)}
                                                                    className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                                                                >
                                                                    {tx.referenceType} <FileText className="size-3" />
                                                                </button>
                                                            ) : tx.referenceType || tx.referenceId ? (
                                                                <span className="text-muted-foreground">
                                                                    {[tx.referenceType, tx.referenceId].filter(Boolean).join(" · ")}
                                                                </span>
                                                            ) : (
                                                                "—"
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-muted-foreground max-w-[14rem] truncate">
                                                            {tx.type === "REFUND" && (tx.metadata as { leagueName?: string } | null)?.leagueName
                                                                ? `League: ${(tx.metadata as { leagueName: string }).leagueName}`
                                                                : (tx.metadata as { description?: string } | null)?.description ?? "—"}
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

            <Dialog open={!!selectedAuditId} onOpenChange={(open) => !open && setSelectedAuditId(null)}>
                <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Audit log — WALLET_ADJUSTMENT</DialogTitle>
                    </DialogHeader>
                    {selectedAuditId && (
                        <>
                            {isAuditLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                </div>
                            ) : auditLog ? (
                                <div className="space-y-4 overflow-y-auto pr-2">
                                    <div className="grid grid-cols-[6rem_1fr] gap-2 text-sm">
                                        <span className="text-muted-foreground font-medium">Time</span>
                                        <span>{format(new Date(auditLog.createdAt), "yyyy-MM-dd HH:mm:ss")}</span>
                                        <span className="text-muted-foreground font-medium">Actor</span>
                                        <span>{getAuditActorName(auditLog)}</span>
                                        <span className="text-muted-foreground font-medium">Action</span>
                                        <span className="font-medium">{auditLog.action}</span>
                                        <span className="text-muted-foreground font-medium">Entity</span>
                                        <span>
                                            {auditLog.entityType && auditLog.entityId
                                                ? `${auditLog.entityType} · ${auditLog.entityId}`
                                                : "—"}
                                        </span>
                                    </div>
                                    {auditLog.details && Object.keys(auditLog.details).length > 0 && (
                                        <div>
                                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Details</p>
                                            <pre className="rounded-lg border border-border bg-muted/30 p-4 text-xs overflow-x-auto whitespace-pre-wrap break-words">
                                                {JSON.stringify(auditLog.details, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground py-4">Could not load audit log.</p>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
