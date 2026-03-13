"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { 
    Loader2, 
    Wallet as WalletIcon, 
    Plus, 
    ArrowDownLeft, 
    ArrowUpRight, 
    CreditCard, 
    History,
    DollarSign,
    ShieldCheck,
    AlertCircle
} from "lucide-react";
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
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="rounded-xl bg-primary/5 border border-primary/10 p-4 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Amount to pay</span>
                <span className="text-xl font-black font-heading text-primary">{formatCents(amountCents)}</span>
            </div>
            
            <PaymentElement className="min-h-[200px]" options={{ layout: "tabs" }} />
            
            <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button type="submit" disabled={!stripe || isSubmitting} className="min-w-[120px] shadow-lg shadow-primary/20">
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            Processing
                        </>
                    ) : (
                        <>
                            Pay Now
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}

function WalletContent() {
    const dispatch = useDispatch();
    const searchParams = useSearchParams();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: wallet, isLoading: walletLoading } = useGetWalletQuery();
    const { data: transactions, isLoading: txLoading } = useGetWalletTransactionsQuery({ limit: 50, offset: 0 });
    const [addFunds, { isLoading: addFundsLoading }] = useAddFundsMutation();

    const [addFundsOpen, setAddFundsOpen] = useState(false);
    const [addFundsAmount, setAddFundsAmount] = useState("10");
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [addFundsAmountCents, setAddFundsAmountCents] = useState(0);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const hasHandledSuccessRef = useRef(false);

    const isNewUser = !user?.profile?.displayName;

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
        LEAGUE_ENTRY: "League Entry Fee",
        DEPOSIT: "Funds Deposit",
        PAYOUT: "Prize Payout",
        WITHDRAWAL: "Withdrawal",
        REFUND: "Refund",
        ADJUSTMENT: "Admin Adjustment",
    };

    const getTxIcon = (type: string) => {
        switch (type) {
            case 'DEPOSIT':
            case 'REFUND':
            case 'PAYOUT':
                return <ArrowDownLeft className="size-4 text-emerald-500" />;
            case 'WITHDRAWAL':
            case 'LEAGUE_ENTRY':
                return <ArrowUpRight className="size-4 text-destructive" />;
            default:
                return <History className="size-4 text-muted-foreground" />;
        }
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/wallet"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <WalletIcon className="size-6" />
                                    </div>
                                    My Wallet
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Manage your funds, view transaction history, and handle deposits/withdrawals.
                                </p>
                            </div>
                            <Button 
                                onClick={handleOpenAddFunds} 
                                disabled={!stripePromise}
                                className="h-12 px-6 rounded-xl shadow-lg shadow-primary/20 font-bold hover:scale-105 transition-all"
                            >
                                <Plus className="mr-2 size-4" />
                                Add Funds
                            </Button>
                        </div>

                        {/* Balance Card */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="md:col-span-2 border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card overflow-hidden relative group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
                                <CardContent className="p-8 relative z-10 flex flex-col justify-between h-full">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                            <ShieldCheck className="size-4 text-primary" />
                                            Available Balance
                                        </div>
                                        {walletLoading ? (
                                            <div className="h-12 w-32 bg-muted/50 animate-pulse rounded-lg" />
                                        ) : (
                                            <div className="text-5xl font-black font-heading tracking-tight text-foreground">
                                                {formatCents(wallet?.balanceCents ?? 0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-border/50 flex flex-wrap gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-full bg-emerald-500/10">
                                                <ArrowDownLeft className="size-3 text-emerald-500" />
                                            </div>
                                            <span>Instant deposits</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-full bg-primary/10">
                                                <ShieldCheck className="size-3 text-primary" />
                                            </div>
                                            <span>Secure transactions</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-full bg-amber-500/10">
                                                <DollarSign className="size-3 text-amber-500" />
                                            </div>
                                            <span>USD Currency</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-card/50 backdrop-blur-sm border-border/50 flex flex-col justify-center p-6 space-y-4">
                                <div className="p-3 rounded-xl bg-muted/50 w-fit">
                                    <CreditCard className="size-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Payment Methods</h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Secure payments powered by Stripe. We support major credit cards and debit cards.
                                    </p>
                                </div>
                                <Button variant="outline" className="w-full justify-start" disabled>
                                    <Plus className="mr-2 size-4" />
                                    Manage Methods (Coming Soon)
                                </Button>
                            </Card>
                        </div>

                        {/* Transactions */}
                        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50 bg-muted/20">
                                <div className="space-y-1">
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <History className="size-5 text-primary" />
                                        Transaction History
                                    </CardTitle>
                                    <CardDescription>
                                        Recent activity on your account
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                {txLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                                    </div>
                                ) : !transactions?.items?.length ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-center">
                                        <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                            <History className="size-8 text-muted-foreground/50" />
                                        </div>
                                        <h3 className="text-lg font-bold mb-1">No transactions yet</h3>
                                        <p className="text-muted-foreground max-w-sm">
                                            Your transaction history will appear here once you make a deposit or enter a league.
                                        </p>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent border-border/50">
                                                <TableHead className="pl-6 h-12">Date</TableHead>
                                                <TableHead className="h-12">Type</TableHead>
                                                <TableHead className="h-12">Description</TableHead>
                                                <TableHead className="text-right h-12">Amount</TableHead>
                                                <TableHead className="text-right pr-6 h-12">Balance</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {transactions.items.map((tx) => (
                                                <TableRow key={tx.id} className="hover:bg-muted/30 border-border/50">
                                                    <TableCell className="pl-6 py-4 font-medium text-sm text-muted-foreground">
                                                        {format(new Date(tx.createdAt), "MMM d, yyyy HH:mm")}
                                                    </TableCell>
                                                    <TableCell className="py-4">
                                                        <Badge variant="secondary" className="font-medium bg-background border-border/50 gap-1.5 pl-2 pr-3 py-1">
                                                            {getTxIcon(tx.type)}
                                                            {txTypeLabel[tx.type] ?? tx.type}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="py-4">
                                                        <span className="text-sm text-foreground max-w-[300px] block truncate" title={tx.metadata?.description ?? undefined}>
                                                            {tx.metadata?.description ?? "—"}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className={cn("text-right py-4 font-bold font-mono", tx.amountCents >= 0 ? "text-emerald-500" : "text-foreground")}>
                                                        {tx.amountCents >= 0 ? "+" : "-"}{formatCents(Math.abs(tx.amountCents))}
                                                    </TableCell>
                                                    <TableCell className="text-right pr-6 py-4 font-mono text-muted-foreground text-sm">
                                                        {tx.balanceCentsAfter != null ? formatCents(tx.balanceCentsAfter) : "—"}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>

            {/* Add Funds Modal */}
            <Dialog open={addFundsOpen} onOpenChange={(open) => { if (!open) setClientSecret(null); setAddFundsOpen(open); }}>
                <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50 overflow-hidden">
                    <DialogHeader className="pb-4 border-b border-border/50">
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                <Plus className="size-5" />
                            </div>
                            Add Funds
                        </DialogTitle>
                        <DialogDescription>
                            Securely add money to your wallet via Stripe.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="py-4">
                        {!clientSecret ? (
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <Label htmlFor="amount" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Amount (USD)</Label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">$</span>
                                        <Input
                                            id="amount"
                                            type="number"
                                            min={1}
                                            step={1}
                                            value={addFundsAmount}
                                            onChange={(e) => setAddFundsAmount(e.target.value)}
                                            placeholder="10"
                                            className="pl-8 h-12 text-lg font-bold bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <AlertCircle className="size-3" />
                                        Minimum deposit amount is $1.00
                                    </p>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-2">
                                    {['10', '25', '50'].map((amount) => (
                                        <button
                                            key={amount}
                                            type="button"
                                            onClick={() => setAddFundsAmount(amount)}
                                            className={cn(
                                                "py-2 rounded-lg border text-sm font-bold transition-all",
                                                addFundsAmount === amount 
                                                    ? "bg-primary/10 border-primary text-primary" 
                                                    : "bg-background border-border hover:bg-muted"
                                            )}
                                        >
                                            ${amount}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex gap-3 justify-end pt-2">
                                    <Button variant="ghost" onClick={() => setAddFundsOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleRequestAddFunds} disabled={addFundsLoading} className="min-w-[140px] shadow-lg shadow-primary/20 font-bold">
                                        {addFundsLoading ? (
                                            <>
                                                <Loader2 className="mr-2 size-4 animate-spin" />
                                                Loading...
                                            </>
                                        ) : (
                                            "Continue"
                                        )}
                                    </Button>
                                </div>
                            </div>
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
                            <div className="py-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-border/50 border-dashed">
                                <AlertCircle className="size-8 mx-auto mb-2 opacity-50" />
                                <p>Payment system is currently unavailable.</p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </RouteGuard>
    );
}

export default function WalletPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="size-8 animate-spin text-primary" /></div>}>
            <WalletContent />
        </Suspense>
    );
}
