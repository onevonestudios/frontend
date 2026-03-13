"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Heart, Download } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetAdminSupportDonationsQuery, type AdminSupportDonation } from "@/lib/redux/features/wallet/walletApiSlice";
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
import { format } from "date-fns";

const LIMIT = 30;
const USER_FILTER_DEBOUNCE_MS = 400;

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

function getUserDisplay(d: AdminSupportDonation): string {
    const u = d.user;
    if (!u) return d.userId.slice(0, 8) + "…";
    const name = u.profile?.displayName?.trim();
    if (name) return name;
    if (u.email) return maskEmail(u.email);
    return u.id.slice(0, 8) + "…";
}

export default function AdminSupportDonationsPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [filterUserId, setFilterUserId] = useState("");
    const [debouncedUserFilter, setDebouncedUserFilter] = useState("");
    const [filterDateFrom, setFilterDateFrom] = useState("");
    const [filterDateTo, setFilterDateTo] = useState("");
    const [page, setPage] = useState(0);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedUserFilter(filterUserId);
        }, USER_FILTER_DEBOUNCE_MS);
        return () => clearTimeout(t);
    }, [filterUserId]);

    const { data, isLoading } = useGetAdminSupportDonationsQuery({
        userId: debouncedUserFilter.trim() || undefined,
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
    }, [debouncedUserFilter, filterDateFrom, filterDateTo]);

    const items = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalAmountCents = data?.totalAmountCents ?? 0;
    const totalPages = Math.ceil(total / LIMIT);

    const handleExportCsv = () => {
        const rows: string[][] = [
            ["Date", "User", "Amount (cents)", "Amount", "Currency", "Stripe Payment Intent ID"],
        ];
        items.forEach((d) => {
            rows.push([
                d.createdAt ? format(new Date(d.createdAt), "yyyy-MM-dd HH:mm:ss") : "",
                getUserDisplay(d),
                String(d.amountCents),
                formatCents(d.amountCents),
                d.currency,
                d.stripePaymentIntentId,
            ]);
        });
        const header = rows[0];
        const body = rows.slice(1);
        const lines = [header.map(escapeCsvCell).join(","), ...body.map((r) => r.map(escapeCsvCell).join(","))];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `support-donations-${format(new Date(), "yyyy-MM-dd")}.csv`;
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
                    activePath="/admin/wallet/donations"
                />
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 space-y-6">
                        <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                            <Heart className="size-7 text-primary" />
                            Support donations
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Donations made via “Support the Platform” on the community page. Filter by user or date range.
                        </p>

                        <div className="flex flex-wrap items-end gap-4">
                            <div>
                                <Label className="text-xs">User</Label>
                                <Input
                                    placeholder="User ID"
                                    value={filterUserId}
                                    onChange={(e) => setFilterUserId(e.target.value)}
                                    className="w-[14rem] mt-1"
                                />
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

                        {total > 0 && (
                            <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-4">
                                <span className="text-sm text-muted-foreground">Total in current filter:</span>
                                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                    {formatCents(totalAmountCents)}
                                </span>
                                <span className="text-sm text-muted-foreground">({total} donation{total !== 1 ? "s" : ""})</span>
                            </div>
                        )}

                        {isLoading ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : items.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
                                No support donations match your filters.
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
                                                    <TableHead className="text-right p-4 text-xs font-bold uppercase tracking-wider">Amount</TableHead>
                                                    <TableHead className="text-left p-4 text-xs font-bold uppercase tracking-wider">Stripe ID</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.map((d) => (
                                                    <TableRow key={d.id} className="border-b border-border/50 hover:bg-muted/20">
                                                        <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                                                            {format(new Date(d.createdAt), "yyyy-MM-dd HH:mm")}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm font-medium">
                                                            {getUserDisplay(d)}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-right font-medium text-emerald-600 dark:text-emerald-400">
                                                            {formatCents(d.amountCents)}
                                                        </TableCell>
                                                        <TableCell className="p-4 text-sm text-muted-foreground font-mono text-xs truncate max-w-[12rem]" title={d.stripePaymentIntentId}>
                                                            {d.stripePaymentIntentId}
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
        </RouteGuard>
    );
}
