"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ClipboardList, Eye } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetAuditLogsQuery, getAuditActorName } from "@/lib/redux/features/audit/auditApiSlice";
import type { AuditLogItem } from "@/lib/redux/features/audit/auditApiSlice";
import { cn } from "@/lib/utils";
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
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";

const AUDIT_ACTIONS = [
    "USER_DISABLED",
    "USER_ENABLED",
    "USER_SKILL_TIER_SET",
    "LEAGUE_STATUS_CHANGED",
    "LEAGUE_BULK_STATUS",
    "LEAGUE_BULK_UPDATE",
    "DISPUTE_RESOLVED",
    "DISPUTE_DISMISSED",
    "SKILL_VERIFICATION_APPROVED",
    "SKILL_VERIFICATION_REJECTED",
    "SEASON_CREATED",
    "SEASON_UPDATED",
    "SEASON_DELETED",
    "ANNOUNCEMENT_CREATED",
    "ANNOUNCEMENT_UPDATED",
    "ANNOUNCEMENT_DELETED",
    "WALLET_ADJUSTMENT",
];

export default function AdminAuditPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [actionFilter, setActionFilter] = useState<string>("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [page, setPage] = useState(0);
    const limit = 30;
    const [detailsLog, setDetailsLog] = useState<AuditLogItem | null>(null);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const { data, isLoading } = useGetAuditLogsQuery({
        action: actionFilter || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        limit,
        offset: page * limit,
    });

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    const logs = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / limit);

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_AUDIT_LOG"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/audit"
                />
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 space-y-6">
                        <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                            <ClipboardList className="size-7 text-primary" />
                            Audit log
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Admin actions are recorded here for compliance and debugging.
                        </p>

                        <div className="flex flex-wrap items-end gap-4">
                            <div>
                                <Label className="text-xs">Action</Label>
                                <Select value={actionFilter || "all"} onValueChange={(v) => { setActionFilter(v === "all" ? "" : v); setPage(0); }}>
                                    <SelectTrigger className="w-[12rem] mt-1">
                                        <SelectValue placeholder="All" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        {AUDIT_ACTIONS.map((a) => (
                                            <SelectItem key={a} value={a}>{a}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-xs">From</Label>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => { setDateFrom(e.target.value); setPage(0); }}
                                    className="w-[10rem] mt-1"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">To</Label>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => { setDateTo(e.target.value); setPage(0); }}
                                    className="w-[10rem] mt-1"
                                />
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
                                No audit entries match your filters.
                            </div>
                        ) : (
                            <>
                                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-border bg-muted/30">
                                                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Time</th>
                                                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">User</th>
                                                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Action</th>
                                                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Entity</th>
                                                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider">Details</th>
                                                    <th className="text-right p-4 text-xs font-bold uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {logs.map((log) => (
                                                    <tr key={log.id} className="border-b border-border/50 hover:bg-muted/20">
                                                        <td className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                                                            {format(new Date(log.createdAt), "yyyy-MM-dd HH:mm:ss")}
                                                        </td>
                                                        <td className="p-4 text-sm">
                                                            {getAuditActorName(log)}
                                                        </td>
                                                        <td className="p-4 text-sm font-medium">{log.action}</td>
                                                        <td className="p-4 text-sm text-muted-foreground">
                                                            {log.entityType && log.entityId ? `${log.entityType} ${log.entityId.slice(0, 8)}…` : "—"}
                                                        </td>
                                                        <td className="p-4 text-xs text-muted-foreground max-w-[12rem] truncate">
                                                            {log.details ? JSON.stringify(log.details) : "—"}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-primary hover:text-primary/90"
                                                                onClick={() => setDetailsLog(log)}
                                                            >
                                                                <Eye className="size-4 mr-1" />
                                                                View
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Page {page + 1} of {totalPages} ({total} total)
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setPage((p) => Math.max(0, p - 1))}
                                                disabled={page === 0}
                                                className="px-3 py-1 rounded border border-border text-sm disabled:opacity-50"
                                            >
                                                Previous
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                                                disabled={page >= totalPages - 1}
                                                className="px-3 py-1 rounded border border-border text-sm disabled:opacity-50"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </main>
            </div>

            <Dialog open={!!detailsLog} onOpenChange={(open) => !open && setDetailsLog(null)}>
                <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Audit log details</DialogTitle>
                    </DialogHeader>
                    {detailsLog && (
                        <div className="space-y-4 overflow-y-auto pr-2">
                            <div className="grid grid-cols-[6rem_1fr] gap-2 text-sm">
                                <span className="text-muted-foreground font-medium">Time</span>
                                <span>{format(new Date(detailsLog.createdAt), "yyyy-MM-dd HH:mm:ss")}</span>
                                <span className="text-muted-foreground font-medium">User</span>
                                <span>{getAuditActorName(detailsLog)}</span>
                                <span className="text-muted-foreground font-medium">Action</span>
                                <span className="font-medium">{detailsLog.action}</span>
                                <span className="text-muted-foreground font-medium">Entity</span>
                                <span>
                                    {detailsLog.entityType && detailsLog.entityId
                                        ? `${detailsLog.entityType} · ${detailsLog.entityId}`
                                        : "—"}
                                </span>
                            </div>
                            {detailsLog.details && Object.keys(detailsLog.details).length > 0 && (
                                <div>
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Details</p>
                                    <pre className="rounded-lg border border-border bg-muted/30 p-4 text-xs overflow-x-auto whitespace-pre-wrap break-words">
                                        {JSON.stringify(detailsLog.details, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}
