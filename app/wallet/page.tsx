"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { Loader2, Wallet as WalletIcon, PlusCircle, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { useGetWalletQuery, useGetWalletTransactionsQuery, useAddFundsMutation } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

function formatCents(cents: number): string {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function AddFundsForm({
    clientSecret,
    amountCents,
    onSuccess,
    onCancel,
}: {
    clientSecret: string;
    amountCents: number;
    onSuccess: () => void;
    onCancel: () => void;
}) {
    const stripe = useStripe();
    const elements = useElements();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;
        setIsSubmitting(true);
        try {
            const { error } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: typeof window !== "undefined" ? `${window.location.origin}/wallet?success=true` : "/wallet",
                    payment_method_data: {},
                },
            });
            if (error) {
                toast.error(error.message || "Payment failed");
            } else {
                onSuccess();
            }
        } catch (err: unknown) {
            toast.error("Payment failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Amount: {formatCents(amountCents)}
            </p>
            <PaymentElement />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" disabled={!stripe || isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            Processing…
                        </>
                    ) : (
                        "Pay"
                    )}
                </Button>
            </DialogFooter>
        </form>
    );
}

function WalletContent() {
    const dispatch = useDispatch();
    const searchParams = useSearchParams();
    const { data: user } = useGetMeQuery();
    const { data: wallet, isLoading: walletLoading } = useGetWalletQuery();
    const { data: transactions, isLoading: txLoading } = useGetWalletTransactionsQuery({ limit: 50, offset: 0 });
    const [addFunds, { isLoading: addFundsLoading }] = useAddFundsMutation();

    const [addFundsOpen, setAddFundsOpen] = useState(false);
    const [addFundsAmount, setAddFundsAmount] = useState("10");
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [addFundsAmountCents, setAddFundsAmountCents] = useState(0);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const hasHandledSuccessRef = useRef(false);

    useEffect(() => {
        if (hasHandledSuccessRef.current || searchParams.get("success") !== "true") {
            return;
        }
        hasHandledSuccessRef.current = true;
        dispatch(apiSlice.util.invalidateTags(["Wallet"]));
        toast.success("Funds added successfully");
        window.history.replaceState({}, "", "/wallet");
    }, [searchParams, dispatch]);

    const handleOpenAddFunds = () => {
        setClientSecret(null);
        setAddFundsAmount("10");
        setAddFundsOpen(true);
    };

    const handleRequestAddFunds = async () => {
        const amount = parseFloat(addFundsAmount);
        if (isNaN(amount) || amount < 1) {
            toast.error("Enter at least $1");
            return;
        }
        const amountCents = Math.round(amount * 100);
        try {
            const result = await addFunds({ amountCents }).unwrap();
            setClientSecret(result.clientSecret);
            setAddFundsAmountCents(result.amountCents);
        } catch (err: unknown) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to create payment";
            toast.error(msg);
        }
    };

    const handleAddFundsSuccess = () => {
        setAddFundsOpen(false);
        setClientSecret(null);
        dispatch(apiSlice.util.invalidateTags(["Wallet"]));
        toast.success("Funds added successfully");
    };

    const txTypeLabel: Record<string, string> = {
        LEAGUE_ENTRY: "League entry",
        DEPOSIT: "Deposit",
        PAYOUT: "Payout",
        WITHDRAWAL: "Withdrawal",
        REFUND: "Refund",
        ADJUSTMENT: "Adjustment",
    };

    return (
        <RouteGuard>
            <div className="flex min-h-screen bg-background">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={!user?.profile?.displayName}
                    activePath="/wallet"
                />
                <main className="flex-1 flex flex-col ml-4">
                    <DashboardHeader
                        title="Wallet"
                        subtitle="Balance and transaction history"
                    />
                    <div className="p-6 space-y-6">
                        {walletLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                                    <div className="flex items-center gap-4 p-4 rounded-xl border bg-card">
                                        <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
                                            <WalletIcon className="size-6 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Balance</p>
                                            <p className="text-2xl font-bold">{formatCents(wallet?.balanceCents ?? 0)}</p>
                                        </div>
                                    </div>
                                    <Button onClick={handleOpenAddFunds} disabled={!stripePromise}>
                                        <PlusCircle className="mr-2 size-4" />
                                        Add funds
                                    </Button>
                                </div>

                                <div>
                                    <h2 className="text-lg font-semibold mb-3">Recent transactions</h2>
                                    {txLoading ? (
                                        <div className="flex justify-center py-8">
                                            <Loader2 className="size-6 animate-spin text-muted-foreground" />
                                        </div>
                                    ) : !transactions?.items?.length ? (
                                        <p className="text-muted-foreground py-8">No transactions yet.</p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Description</TableHead>
                                                    <TableHead className="text-right">Amount</TableHead>
                                                    <TableHead className="text-right">Balance after</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {transactions.items.map((tx) => (
                                                    <TableRow key={tx.id}>
                                                        <TableCell>{format(new Date(tx.createdAt), "MMM d, yyyy HH:mm")}</TableCell>
                                                        <TableCell>{txTypeLabel[tx.type] ?? tx.type}</TableCell>
                                                        <TableCell className="max-w-[200px] truncate text-muted-foreground" title={tx.metadata?.description ?? undefined}>
                                                            {tx.metadata?.description ?? "—"}
                                                        </TableCell>
                                                        <TableCell className={cn("text-right", tx.amountCents >= 0 ? "text-green-600" : "text-red-600")}>
                                                            {tx.amountCents >= 0 ? "+" : "-"}{formatCents(Math.abs(tx.amountCents))}
                                                        </TableCell>
                                                        <TableCell className="text-right text-muted-foreground">
                                                            {tx.balanceCentsAfter != null ? formatCents(tx.balanceCentsAfter) : "—"}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </main>
            </div>

            <Dialog open={addFundsOpen} onOpenChange={(open) => { if (!open) setClientSecret(null); setAddFundsOpen(open); }}>
                <DialogContent className="max-h-[90vh] flex flex-col overflow-hidden">
                    <DialogHeader className="shrink-0">
                        <DialogTitle>Add funds</DialogTitle>
                        <DialogDescription>
                            Add money to your wallet to pay for league entry fees.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="min-h-0 overflow-y-auto flex-1 pr-1">
                        {!clientSecret ? (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount (USD)</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min={1}
                                        step={1}
                                        value={addFundsAmount}
                                        onChange={(e) => setAddFundsAmount(e.target.value)}
                                        placeholder="10"
                                    />
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setAddFundsOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleRequestAddFunds} disabled={addFundsLoading}>
                                        {addFundsLoading ? (
                                            <>
                                                <Loader2 className="mr-2 size-4 animate-spin" />
                                                Loading…
                                            </>
                                        ) : (
                                            "Continue to payment"
                                        )}
                                    </Button>
                                </DialogFooter>
                            </>
                        ) : stripePromise ? (
                            <Elements stripe={stripePromise} options={{ clientSecret }}>
                                <AddFundsForm
                                    clientSecret={clientSecret}
                                    amountCents={addFundsAmountCents}
                                    onSuccess={handleAddFundsSuccess}
                                    onCancel={() => { setClientSecret(null); setAddFundsOpen(false); }}
                                />
                            </Elements>
                        ) : (
                            <p className="text-muted-foreground">Payment is not configured.</p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}

export default function WalletPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
            <WalletContent />
        </Suspense>
    );
}
