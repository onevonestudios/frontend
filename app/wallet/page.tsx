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
import { useGetWalletQuery, useGetWalletTransactionsQuery, useGetWithdrawalRequestsQuery, useAddFundsMutation, useSendWithdrawalOtpMutation, useConfirmWithdrawalMutation } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { isDummyDataEnabled, getDummyWallet, getDummyWalletTransactions } from "@/lib/dummy/wallet";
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
import { trackEvent } from "@/lib/analytics/track";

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
            <div className="rounded-[1rem] bg-emerald-500/10 border border-emerald-500/20 p-5 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Deposit Amount</span>
                <span className="text-3xl font-black font-heading text-emerald-500 drop-shadow-sm">{formatCents(amountCents)}</span>
            </div>
            
            <div className="min-h-[200px] p-2 bg-card rounded-xl border border-border/50 shadow-sm">
                <PaymentElement options={{ layout: "tabs" }} />
            </div>
            
            <div className="flex gap-3 justify-end pt-4 flex-col sm:flex-row">
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting} className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted">
                    Cancel
                </Button>
                <Button type="submit" disabled={!stripe || isSubmitting} className="flex-1 h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-wider text-sm shadow-xl shadow-emerald-500/20">
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 size-5 animate-spin" />
                            Processing...
                        </>
                    ) : (
                        "Pay Now"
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
    const { data: withdrawalRequests = [], isLoading: withdrawalRequestsLoading } = useGetWithdrawalRequestsQuery(undefined, {
        pollingInterval: 15_000,
    });
    const [addFunds, { isLoading: addFundsLoading }] = useAddFundsMutation();
    const [sendWithdrawalOtp, { isLoading: sendOtpLoading }] = useSendWithdrawalOtpMutation();
    const [confirmWithdrawal, { isLoading: confirmWithdrawalLoading }] = useConfirmWithdrawalMutation();

    const [addFundsOpen, setAddFundsOpen] = useState(false);
    const [addFundsAmount, setAddFundsAmount] = useState("10");
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [addFundsAmountCents, setAddFundsAmountCents] = useState(0);
    
    const [withdrawOpen, setWithdrawOpen] = useState(false);
    const [withdrawStep, setWithdrawStep] = useState<'form' | 'summary' | 'otp'>('form');
    const [withdrawAmount, setWithdrawAmount] = useState("");
    const [withdrawMethod, setWithdrawMethod] = useState("paypal");
    const [withdrawEmail, setWithdrawEmail] = useState("");
    const [withdrawOtp, setWithdrawOtp] = useState("");
    const [resendTimer, setResendTimer] = useState(0);
    const [canResend, setCanResend] = useState(false);

    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const hasHandledSuccessRef = useRef(false);

    const isNewUser = !user?.profile?.displayName;

    const useDummy = isDummyDataEnabled();
    const displayWallet = useDummy ? getDummyWallet() : (wallet ?? { balanceCents: 0 });
    const displayTransactions = useDummy ? getDummyWalletTransactions(50, 0) : (transactions ?? { items: [], total: 0 });
    const displayWithdrawalRequests = useDummy ? [] : withdrawalRequests;
    const showBalanceLoading = walletLoading && !useDummy;
    const showTxLoading = txLoading && !useDummy;
    const showWithdrawalRequestsLoading = withdrawalRequestsLoading && !useDummy;

    useEffect(() => {
        if (hasHandledSuccessRef.current || searchParams.get("success") !== "true") {
            return;
        }
        hasHandledSuccessRef.current = true;
        dispatch(apiSlice.util.invalidateTags(["Wallet"]));
        toast.success("Funds added successfully");
        window.history.replaceState({}, "", "/wallet");
    }, [searchParams, dispatch]);

    useEffect(() => {
        if (withdrawStep !== "otp" || resendTimer <= 0) {
            if (resendTimer <= 0 && withdrawStep === "otp") setCanResend(true);
            return;
        }
        const t = setTimeout(() => {
            setResendTimer((prev) => (prev <= 1 ? 0 : prev - 1));
            if (resendTimer <= 1) setCanResend(true);
        }, 1000);
        return () => clearTimeout(t);
    }, [withdrawStep, resendTimer]);

    const addFundsIdempotencyKeyRef = useRef<string | null>(null);

    useEffect(() => {
        trackEvent("Wallet Viewed");
    }, []);

    const handleOpenAddFunds = () => {
        setClientSecret(null);
        setAddFundsAmount("10");
        setAddFundsOpen(true);
        addFundsIdempotencyKeyRef.current = crypto.randomUUID?.() ?? `add-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        trackEvent("Add Funds Started", { amount_dollars: 10 });
    };

    const handleRequestAddFunds = async () => {
        const amount = parseFloat(addFundsAmount);
        if (isNaN(amount) || amount < 1) {
            toast.error("Enter at least $1");
            return;
        }
        const amountCents = Math.round(amount * 100);
        const idempotencyKey = addFundsIdempotencyKeyRef.current ?? crypto.randomUUID?.() ?? `add-${Date.now()}`;
        try {
            const result = await addFunds({ amountCents, idempotencyKey }).unwrap();
            setClientSecret(result.clientSecret);
            setAddFundsAmountCents(result.amountCents);
        } catch (err: unknown) {
            const e = err as { status?: number; data?: { message?: string }; error?: string };
            const msg =
                e?.data?.message ||
                e?.error ||
                (e?.status === 0 ? "Network error (check backend is running)" : "Failed to create payment");
            toast.error(msg);
        }
    };

    const handleAddFundsSuccess = () => {
        setAddFundsOpen(false);
        setClientSecret(null);
        dispatch(apiSlice.util.invalidateTags(["Wallet"]));
        toast.success("Funds added successfully");
    };

    const validateWithdrawForm = (): number | null => {
        const amount = parseFloat(withdrawAmount);
        if (isNaN(amount) || amount <= 0) {
            toast.error("Please enter a valid amount");
            return null;
        }
        const amountCents = Math.round(amount * 100);
        if (amountCents > displayWallet.balanceCents) {
            toast.error("Insufficient funds");
            return null;
        }
        if (!withdrawEmail || !withdrawEmail.includes("@")) {
            toast.error("Please enter a valid email address");
            return null;
        }
        return amountCents;
    };

    const handleWithdrawReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateWithdrawForm() != null) {
            setWithdrawStep("summary");
        }
    };

    const handleSendOtp = async () => {
        const amountCents = validateWithdrawForm();
        if (amountCents == null) return;
        try {
            await sendWithdrawalOtp({
                amountCents,
                method: withdrawMethod,
                email: withdrawEmail,
            }).unwrap();
            toast.success("Verification code sent to your email");
            setWithdrawStep("otp");
            setWithdrawOtp("");
            setResendTimer(60);
            setCanResend(false);
        } catch (err: unknown) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to send code";
            toast.error(msg);
        }
    };

    const handleResendOtp = async () => {
        if (!canResend) return;
        const amountCents = validateWithdrawForm();
        if (amountCents == null) return;
        setCanResend(false);
        setResendTimer(60);
        try {
            await sendWithdrawalOtp({
                amountCents,
                method: withdrawMethod,
                email: withdrawEmail,
            }).unwrap();
            toast.success("New code sent to your email");
        } catch (err: unknown) {
            setCanResend(true);
            const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to resend code";
            toast.error(msg);
        }
    };

    const handleWithdrawConfirm = async () => {
        if (withdrawOtp.length !== 6) {
            toast.error("Enter the 6-digit code");
            return;
        }
        try {
            await confirmWithdrawal({ otp: withdrawOtp }).unwrap();
            toast.success("Withdrawal request submitted successfully");
            setWithdrawOpen(false);
            setWithdrawStep("form");
            setWithdrawOtp("");
            setWithdrawAmount("");
            setWithdrawEmail("");
        } catch (err: unknown) {
            const msg = (err as { data?: { message?: string } })?.data?.message || "Invalid or expired code";
            toast.error(msg);
        }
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
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-10 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />
                            
                            <div className="flex flex-col gap-4 relative z-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-black uppercase tracking-widest w-fit">
                                    <WalletIcon className="size-4" />
                                    Treasury
                                </div>
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tighter">
                                    My Wallet
                                </h1>
                                <p className="text-muted-foreground font-medium text-base max-w-xl">
                                    Manage your funds, add balance for paid leagues, and track your transactions.
                                </p>
                            </div>
                            
                            <div className="flex gap-3 relative z-10">
                                <Button 
                                    onClick={handleOpenAddFunds} 
                                    disabled={!stripePromise}
                                    className="h-14 px-8 rounded-[1rem] bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 font-black uppercase tracking-wider text-xs hover:scale-105 transition-all"
                                >
                                    <Plus className="mr-2 size-5" />
                                    Deposit Funds
                                </Button>
                                <Button 
                                    onClick={() => setWithdrawOpen(true)}
                                    variant="outline"
                                    className="h-14 px-8 rounded-[1rem] border-border/50 hover:bg-muted font-black uppercase tracking-wider text-xs hover:scale-105 transition-all bg-card/50"
                                >
                                    <ArrowUpRight className="mr-2 size-5" />
                                    Withdraw
                                </Button>
                            </div>
                        </div>

                        {/* Balance & Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-black p-8 md:p-10 shadow-2xl border border-slate-800 flex flex-col justify-between min-h-[280px] group">
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 pointer-events-none mix-blend-overlay" />
                                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-colors duration-700" />
                                
                                <div className="relative z-10 space-y-4">
                                    <div className="flex items-center gap-3 text-sm font-black text-emerald-400 uppercase tracking-[0.2em]">
                                        <ShieldCheck className="size-5" />
                                        Available Balance
                                    </div>
                                    {showBalanceLoading ? (
                                        <div className="h-16 w-48 bg-white/5 animate-pulse rounded-2xl" />
                                    ) : (
                                        <div className="text-6xl md:text-8xl font-black font-heading tracking-tighter text-white drop-shadow-md">
                                            {formatCents(displayWallet.balanceCents)}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="relative z-10 mt-10 pt-6 border-t border-slate-800 flex flex-wrap gap-6 text-sm text-slate-400 font-medium">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-400">
                                            <ArrowDownLeft className="size-4" />
                                        </div>
                                        <span>Instant Deposits</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 rounded-full bg-blue-500/10 text-blue-400">
                                            <ShieldCheck className="size-4" />
                                        </div>
                                        <span>Stripe Secure</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 rounded-full bg-amber-500/10 text-amber-400">
                                            <DollarSign className="size-4" />
                                        </div>
                                        <span>USD Currency</span>
                                    </div>
                                </div>
                            </div>

                            <div className="relative overflow-hidden rounded-[2.5rem] bg-card border border-border/50 p-8 flex flex-col justify-center gap-6 min-h-[280px] group hover:border-primary/30 transition-colors">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-emerald-500 opacity-50" />
                                <div className="p-4 rounded-2xl bg-muted/50 w-fit text-foreground group-hover:scale-110 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                    <CreditCard className="size-8" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="font-black font-heading text-2xl tracking-tight">Payment Methods</h3>
                                    <p className="text-muted-foreground font-medium leading-relaxed">
                                        Secure payments powered by Stripe. We support major credit and debit cards.
                                    </p>
                                </div>
                                <Button variant="outline" className="w-full justify-start h-12 rounded-xl font-bold border-border/50 text-muted-foreground hover:text-foreground mt-auto" disabled>
                                    <Plus className="mr-2 size-4" />
                                    Manage Methods (Soon)
                                </Button>
                            </div>
                        </div>

                        {/* Withdrawal Requests */}
                        <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-[2.5rem] overflow-hidden">
                            <div className="p-6 md:p-8 flex items-center justify-between border-b border-border/50 bg-muted/10">
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 rounded-xl bg-card border border-border/50 text-foreground shadow-sm">
                                        <ArrowUpRight className="size-5" />
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black font-heading tracking-tight">
                                        Withdrawal Requests
                                    </h2>
                                </div>
                            </div>
                            <div className="p-0">
                                {showWithdrawalRequestsLoading ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                                        <Loader2 className="size-10 animate-spin mb-4 text-primary" />
                                        <p className="font-bold text-sm uppercase tracking-wider">Loading...</p>
                                    </div>
                                ) : !displayWithdrawalRequests.length ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                                        <p className="text-muted-foreground font-medium">No withdrawal requests</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table className="w-full">
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent border-border/50 bg-muted/5">
                                                    <TableHead className="pl-8 h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Date</TableHead>
                                                    <TableHead className="h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Amount</TableHead>
                                                    <TableHead className="h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Method</TableHead>
                                                    <TableHead className="text-right pr-8 h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {displayWithdrawalRequests.map((req) => (
                                                    <TableRow key={req.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                        <TableCell className="pl-8 py-5 whitespace-nowrap">
                                                            <div className="font-bold text-foreground">{format(new Date(req.createdAt), "MMM d, yyyy")}</div>
                                                            <div className="text-xs text-muted-foreground mt-0.5 font-medium">{format(new Date(req.createdAt), "HH:mm")}</div>
                                                        </TableCell>
                                                        <TableCell className="py-5 font-black font-heading">{formatCents(req.amountCents)}</TableCell>
                                                        <TableCell className="py-5 font-medium capitalize">{req.method}</TableCell>
                                                        <TableCell className="text-right pr-8 py-5">
                                                            <div className="flex flex-col items-end gap-1">
                                                                <Badge variant="outline" className={cn(
                                                                    "font-black text-[10px] uppercase tracking-wider py-1.5 px-3 border",
                                                                    req.status === "COMPLETED" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                                                                    req.status === "REJECTED" && "bg-destructive/10 text-destructive border-destructive/20",
                                                                    req.status === "PROCESSING" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                                                                    req.status === "PENDING" && "bg-muted text-muted-foreground border-border/50"
                                                                )}>
                                                                    {req.status}
                                                                </Badge>
                                                                {req.status === "REJECTED" && req.rejectionReason && (
                                                                    <span className="text-xs text-muted-foreground text-right max-w-[200px]" title={req.rejectionReason}>
                                                                        {req.rejectionReason}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Transactions Table */}
                        <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-[2.5rem] overflow-hidden">
                            <div className="p-6 md:p-8 flex items-center justify-between border-b border-border/50 bg-muted/10">
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 rounded-xl bg-card border border-border/50 text-foreground shadow-sm">
                                        <History className="size-5" />
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black font-heading tracking-tight">
                                        Transaction History
                                    </h2>
                                </div>
                            </div>
                            
                            <div className="p-0">
                                {showTxLoading ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                                        <Loader2 className="size-10 animate-spin mb-4 text-primary" />
                                        <p className="font-bold text-sm uppercase tracking-wider">Loading Ledgers...</p>
                                    </div>
                                ) : !displayTransactions.items?.length ? (
                                    <div className="flex flex-col items-center justify-center py-32 text-center px-4">
                                        <div className="size-20 rounded-[2rem] bg-muted/50 flex items-center justify-center mb-6 ring-1 ring-border/50">
                                            <History className="size-10 text-muted-foreground/40" />
                                        </div>
                                        <h3 className="text-2xl font-black font-heading mb-2">No transactions yet</h3>
                                        <p className="text-muted-foreground font-medium max-w-sm text-lg">
                                            Your activity will appear here once you make a deposit or enter a league.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table className="w-full">
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent border-border/50 bg-muted/5">
                                                    <TableHead className="pl-8 h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Date</TableHead>
                                                    <TableHead className="h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Type</TableHead>
                                                    <TableHead className="h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Description</TableHead>
                                                    <TableHead className="text-right h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Amount</TableHead>
                                                    <TableHead className="text-right pr-8 h-14 font-black text-[10px] uppercase tracking-widest text-muted-foreground">Balance</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {displayTransactions.items.map((tx) => (
                                                    <TableRow key={tx.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                                                        <TableCell className="pl-8 py-5 whitespace-nowrap">
                                                            <div className="font-bold text-foreground">{format(new Date(tx.createdAt), "MMM d, yyyy")}</div>
                                                            <div className="text-xs text-muted-foreground mt-0.5 font-medium">{format(new Date(tx.createdAt), "HH:mm")}</div>
                                                        </TableCell>
                                                        <TableCell className="py-5">
                                                            <Badge variant="outline" className={cn(
                                                                "font-black text-[10px] uppercase tracking-wider py-1.5 px-3 border border-border/50 gap-2",
                                                                tx.amountCents >= 0 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" : "bg-card text-foreground"
                                                            )}>
                                                                {getTxIcon(tx.type)}
                                                                {txTypeLabel[tx.type] ?? tx.type}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="py-5">
                                                            <span className="font-medium text-muted-foreground max-w-[300px] block truncate" title={tx.metadata?.description ?? undefined}>
                                                                {tx.metadata?.description ?? "—"}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className={cn(
                                                            "text-right py-5 font-black font-heading text-lg tracking-tight", 
                                                            tx.amountCents >= 0 ? "text-emerald-500" : "text-foreground"
                                                        )}>
                                                            {tx.amountCents >= 0 ? "+" : "-"}{formatCents(Math.abs(tx.amountCents))}
                                                        </TableCell>
                                                        <TableCell className="text-right pr-8 py-5 font-bold font-mono text-muted-foreground">
                                                            {tx.balanceCentsAfter != null ? formatCents(tx.balanceCentsAfter) : "—"}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Add Funds Modal */}
            <Dialog open={addFundsOpen} onOpenChange={(open) => { if (!open) setClientSecret(null); setAddFundsOpen(open); }}>
                <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-emerald-500/20 shadow-2xl shadow-emerald-500/10 rounded-[2rem] max-h-[90vh] overflow-y-auto p-0">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-600" />
                    
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="size-16 rounded-[1.5rem] bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-6 mx-auto ring-1 ring-emerald-500/20">
                                <Plus className="size-8" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading text-center tracking-tight">
                                Add Funds
                            </DialogTitle>
                            <DialogDescription className="text-center font-medium">
                                Securely top up your wallet balance via Stripe.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="py-2">
                            {!clientSecret ? (
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="amount" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Amount (USD)</Label>
                                        <div className="relative group/input">
                                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl group-focus-within/input:text-emerald-500 transition-colors">$</span>
                                            <Input
                                                id="amount"
                                                type="number"
                                                min={1}
                                                step={1}
                                                value={addFundsAmount}
                                                onChange={(e) => setAddFundsAmount(e.target.value)}
                                                placeholder="10"
                                                className="pl-10 h-16 text-2xl font-black bg-background border-border/50 rounded-2xl focus-visible:ring-emerald-500/30 focus-visible:border-emerald-500/50 transition-all placeholder:text-muted-foreground/30"
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 ml-1">
                                            <AlertCircle className="size-3.5 opacity-50" />
                                            Minimum deposit amount is $1.00
                                        </p>
                                    </div>
                                    
                                    <div className="grid grid-cols-3 gap-3">
                                        {['10', '25', '50'].map((amount) => (
                                            <button
                                                key={amount}
                                                type="button"
                                                onClick={() => setAddFundsAmount(amount)}
                                                className={cn(
                                                    "py-3 rounded-[1rem] border-2 text-lg font-black transition-all hover:-translate-y-0.5",
                                                    addFundsAmount === amount 
                                                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-lg shadow-emerald-500/10" 
                                                        : "bg-card border-border/50 text-muted-foreground hover:bg-muted hover:border-border hover:text-foreground"
                                                )}
                                            >
                                                ${amount}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex gap-3 justify-end pt-4 flex-col sm:flex-row">
                                        <Button variant="outline" onClick={() => setAddFundsOpen(false)} className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted">
                                            Cancel
                                        </Button>
                                        <Button onClick={handleRequestAddFunds} disabled={addFundsLoading} className="flex-1 h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-wider text-sm shadow-xl shadow-emerald-500/20">
                                            {addFundsLoading ? (
                                                <>
                                                    <Loader2 className="mr-2 size-5 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                "Continue to Pay"
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            ) : stripePromise ? (
                                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'night', variables: { colorPrimary: '#10b981', borderRadius: '12px' } } }}>
                                    <AddFundsForm
                                        clientSecret={clientSecret}
                                        amountCents={addFundsAmountCents}
                                        onSuccess={handleAddFundsSuccess}
                                        onCancel={() => { setClientSecret(null); setAddFundsOpen(false); }}
                                    />
                                </Elements>
                            ) : (
                                <div className="py-12 text-center text-muted-foreground bg-muted/20 rounded-[1.5rem] border border-border/50 border-dashed">
                                    <AlertCircle className="size-10 mx-auto mb-3 opacity-30 text-amber-500" />
                                    <p className="font-bold">Payment system unavailable</p>
                                    <p className="text-sm mt-1">Please try again later.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Withdraw Funds Modal */}
            <Dialog
                open={withdrawOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        setWithdrawStep("form");
                        setWithdrawOtp("");
                    }
                    setWithdrawOpen(open);
                }}
            >
                <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl rounded-[2rem] max-h-[90vh] overflow-y-auto p-0">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-muted-foreground/50 to-muted-foreground" />

                    <div className="p-8">
                        <DialogHeader className="mb-6 space-y-3">
                            <div className="size-16 rounded-[1.5rem] bg-muted/50 text-foreground flex items-center justify-center mb-6 mx-auto ring-1 ring-border/50">
                                <ArrowUpRight className="size-8" />
                            </div>
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-center">
                                {withdrawStep === "form" && "Withdraw Funds"}
                                {withdrawStep === "summary" && "Confirm Withdrawal"}
                                {withdrawStep === "otp" && "Enter verification code"}
                            </DialogTitle>
                            <DialogDescription className="text-center font-medium">
                                {withdrawStep === "form" && "Request a withdrawal to your PayPal or Venmo account. Withdrawals are processed within 1-3 business days."}
                                {withdrawStep === "summary" && "Review your details, then we'll send a 6-digit code to your account email."}
                                {withdrawStep === "otp" && "Enter the 6-digit code sent to your email to confirm the withdrawal."}
                            </DialogDescription>
                        </DialogHeader>

                        {withdrawStep === "summary" ? (
                            <div className="space-y-6">
                                <div className="rounded-[1rem] bg-muted/30 border border-border/50 p-5 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Amount</span>
                                        <span className="font-bold">{formatCents(Math.round(parseFloat(withdrawAmount) * 100))}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Method</span>
                                        <span className="font-bold capitalize">{withdrawMethod}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Payout email</span>
                                        <span className="font-bold truncate max-w-[12rem]" title={withdrawEmail}>{withdrawEmail}</span>
                                    </div>
                                </div>
                                <div className="flex gap-3 flex-col sm:flex-row">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setWithdrawStep("form")}
                                        disabled={sendOtpLoading}
                                        className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                                    >
                                        Back
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleSendOtp}
                                        disabled={sendOtpLoading || !withdrawAmount || !withdrawEmail}
                                        className="flex-1 h-14 rounded-2xl font-black uppercase tracking-wider text-sm shadow-xl shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                        {sendOtpLoading ? (
                                            <>
                                                <Loader2 className="mr-2 size-5 animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            "Send verification code"
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ) : withdrawStep === "otp" ? (
                            <div className="space-y-6">
                                <div className="flex justify-center gap-2 sm:gap-3">
                                    {[0, 1, 2, 3, 4, 5].map((index) => (
                                        <input
                                            key={index}
                                            id={`withdraw-otp-${index}`}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            className="w-11 h-14 sm:w-12 sm:h-14 rounded-2xl border-2 border-border/50 bg-background text-center text-xl font-black font-heading text-foreground focus:border-primary focus:ring-0 transition-all outline-none"
                                            value={withdrawOtp[index] ?? ""}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                                                const newOtp = withdrawOtp.split("");
                                                newOtp[index] = val;
                                                setWithdrawOtp(newOtp.join("").slice(0, 6));
                                                if (val && index < 5) document.getElementById(`withdraw-otp-${index + 1}`)?.focus();
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "Backspace" && !withdrawOtp[index] && index > 0) {
                                                    document.getElementById(`withdraw-otp-${index - 1}`)?.focus();
                                                    setWithdrawOtp(withdrawOtp.slice(0, index - 1));
                                                }
                                            }}
                                        />
                                    ))}
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleResendOtp}
                                        disabled={!canResend || sendOtpLoading}
                                        className="flex-1 h-12 rounded-xl font-bold border-border/50 text-muted-foreground hover:text-foreground"
                                    >
                                        {canResend ? "Resend code" : `Resend in ${String(Math.floor(resendTimer / 60)).padStart(2, "0")}:${String(resendTimer % 60).padStart(2, "0")}`}
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleWithdrawConfirm}
                                        disabled={confirmWithdrawalLoading || withdrawOtp.length !== 6}
                                        className="flex-1 h-14 rounded-2xl font-black uppercase tracking-wider text-sm shadow-xl shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                        {confirmWithdrawalLoading ? (
                                            <>
                                                <Loader2 className="mr-2 size-5 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Confirm & submit"
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                        <form onSubmit={handleWithdrawReview} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Amount to Withdraw</Label>
                                    <div className="relative group/input">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl group-focus-within/input:text-primary transition-colors">$</span>
                                        <Input
                                            type="number"
                                            value={withdrawAmount}
                                            onChange={(e) => setWithdrawAmount(e.target.value)}
                                            placeholder="0.00"
                                            min="1"
                                            step="0.01"
                                            max={displayWallet.balanceCents / 100}
                                            required
                                            className="pl-10 h-16 text-2xl font-black bg-background border-border/50 rounded-2xl focus-visible:ring-primary/30 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs text-muted-foreground font-medium ml-1">
                                        <span>Available: {formatCents(displayWallet.balanceCents)}</span>
                                        <span>Min: $1.00</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Withdrawal Method</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Button
                                            type="button"
                                            variant={withdrawMethod === "paypal" ? "default" : "outline"}
                                            onClick={() => setWithdrawMethod("paypal")}
                                            className={cn(
                                                "h-14 rounded-2xl font-bold border-border/50 text-lg transition-all",
                                                withdrawMethod === "paypal" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-muted/50 hover:text-foreground"
                                            )}
                                        >
                                            PayPal
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={withdrawMethod === "venmo" ? "default" : "outline"}
                                            onClick={() => setWithdrawMethod("venmo")}
                                            className={cn(
                                                "h-14 rounded-2xl font-bold border-border/50 text-lg transition-all",
                                                withdrawMethod === "venmo" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-muted/50 hover:text-foreground"
                                            )}
                                        >
                                            Venmo
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Account Email</Label>
                                    <Input
                                        type="email"
                                        value={withdrawEmail}
                                        onChange={(e) => setWithdrawEmail(e.target.value)}
                                        placeholder={`Your ${withdrawMethod === 'paypal' ? 'PayPal' : 'Venmo'} email`}
                                        required
                                        className="h-14 rounded-2xl bg-background border-border/50 font-medium focus-visible:ring-primary/30 focus-visible:border-primary/50"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2 flex-col sm:flex-row">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => { setWithdrawStep("form"); setWithdrawOpen(false); }}
                                    disabled={sendOtpLoading}
                                    className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={!withdrawAmount || !withdrawEmail} 
                                    className="flex-1 h-14 rounded-2xl font-black uppercase tracking-wider text-sm shadow-xl shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    Submit Withdrawal
                                </Button>
                            </div>
                        </form>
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
