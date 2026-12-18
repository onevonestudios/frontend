"use client";

import { ConsoleHeading } from "@/components/dashboard/ConsoleHeading";
import s from "@/components/dashboard/console.module.css";
import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { Loader2, Plus, ArrowUpRight, AlertCircle } from "lucide-react";
import { WalletSummary, Transactions, Withdrawals, formatCoins } from "./WalletBoard";
import styles from "./wallet.module.css";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { useGetWalletQuery, useGetWalletTransactionsQuery, useGetWithdrawalRequestsQuery, useAddFundsMutation, useSendWithdrawalOtpMutation, useConfirmWithdrawalMutation } from "@/lib/redux/features/wallet/walletApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { isDummyDataEnabled, getDummyWallet, getDummyWalletTransactions } from "@/lib/dummy/wallet";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { trackEvent } from "@/lib/analytics/track";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

function AddFundsForm({
    amountNaira,
    onSuccess,
    onCancel,
}: {
    amountNaira: number;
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
        } catch {
            toast.error("Payment failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="rounded-[1rem] bg-emerald-500/10 border border-emerald-500/20 p-5 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Deposit Amount</span>
                <span className="text-3xl font-black font-heading text-emerald-500 drop-shadow-sm">₦{amountNaira.toLocaleString("en-US")}</span>
            </div>
            
            <div className="min-h-[200px] p-2 bg-card rounded-xl border border-border/50 shadow-sm">
                <PaymentElement options={{ layout: "tabs" }} />
            </div>
            
            <div className="flex gap-3 justify-end pt-4 flex-col sm:flex-row">
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting} className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted">
                    Cancel
                </Button>
                <Button type="submit" disabled={!stripe || isSubmitting} className="flex-1 h-12 rounded-full bg-primary hover:bg-primary/90 text-slate-950 font-bold text-sm">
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
    const { data: wallet, isLoading: walletLoading, isError: walletError } = useGetWalletQuery();
    const { data: transactions, isLoading: txLoading, isError: txError } = useGetWalletTransactionsQuery({ limit: 50, offset: 0 });
    const { data: withdrawalRequests = [], isLoading: withdrawalRequestsLoading, isError: withdrawalError } = useGetWithdrawalRequestsQuery(undefined, {
        pollingInterval: 15_000,
    });
    const [addFunds, { isLoading: addFundsLoading }] = useAddFundsMutation();
    const [sendWithdrawalOtp, { isLoading: sendOtpLoading }] = useSendWithdrawalOtpMutation();
    const [confirmWithdrawal, { isLoading: confirmWithdrawalLoading }] = useConfirmWithdrawalMutation();

    const [addFundsOpen, setAddFundsOpen] = useState(false);
    const [addFundsAmount, setAddFundsAmount] = useState("10");
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [addFundsAmountNaira, setAddFundsAmountNaira] = useState(0);
    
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
    const displayWallet = useDummy ? getDummyWallet() : (wallet ?? { balanceCoins: 0 });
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
        toast.success("Coins added successfully");
        window.history.replaceState({}, "", "/wallet");
    }, [searchParams, dispatch]);

    useEffect(() => {
        if (withdrawStep !== "otp" || resendTimer <= 0) {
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
        trackEvent("Add Funds Started", { amount_naira: 10 });
    };

    const handleRequestAddFunds = async () => {
        const amount = parseFloat(addFundsAmount);
        if (isNaN(amount) || amount < 1) {
            toast.error("Enter at least ₦1");
            return;
        }
        const amountNaira = Math.round(amount);
        const idempotencyKey = addFundsIdempotencyKeyRef.current ?? crypto.randomUUID?.() ?? `add-${Date.now()}`;
        try {
            const result = await addFunds({ amountNaira, idempotencyKey }).unwrap();
            setClientSecret(result.clientSecret);
            setAddFundsAmountNaira(result.amountNaira ?? amountNaira);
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
        toast.success("Coins added successfully");
    };

    const validateWithdrawForm = (): number | null => {
        const amount = parseFloat(withdrawAmount);
        if (isNaN(amount) || amount <= 0) {
            toast.error("Please enter a valid amount");
            return null;
        }
        const amountCoins = Math.round(amount);
        if (amountCoins > displayWallet.balanceCoins) {
            toast.error("Insufficient coins");
            return null;
        }
        if (!withdrawEmail || !withdrawEmail.includes("@")) {
            toast.error("Please enter a valid email address");
            return null;
        }
        return amountCoins;
    };

    const handleWithdrawReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateWithdrawForm() != null) {
            setWithdrawStep("summary");
        }
    };

    const handleSendOtp = async () => {
        const amountCoins = validateWithdrawForm();
        if (amountCoins == null) return;
        try {
            await sendWithdrawalOtp({
                amountCoins,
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
        const amountCoins = validateWithdrawForm();
        if (amountCoins == null) return;
        setCanResend(false);
        setResendTimer(60);
        try {
            await sendWithdrawalOtp({
                amountCoins,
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

    return (
        <RouteGuard requireAuth>
            <div className={s.page}>
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/wallet"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className={`${s.body} space-y-8`}>
                        <ConsoleHeading page="wallet" />
                        <WalletSummary
                            balance={displayWallet.balanceCoins}
                            loading={showBalanceLoading}
                            failed={!useDummy && walletError && !wallet}
                            canBuy={!!stripePromise}
                            buy={handleOpenAddFunds}
                            withdraw={() => setWithdrawOpen(true)}
                        />
                        <div className={styles.ledger}>
                            <Transactions items={displayTransactions.items ?? []} loading={showTxLoading} failed={!useDummy && txError && !transactions} />
                            <Withdrawals items={displayWithdrawalRequests} loading={showWithdrawalRequestsLoading} failed={!useDummy && withdrawalError && !withdrawalRequests.length} />
                        </div>
                    </div>
                </main>
            </div>

            {/* Add Funds Modal */}
            <Dialog open={addFundsOpen} onOpenChange={(open) => { if (!open) setClientSecret(null); setAddFundsOpen(open); }}>
                <DialogContent className="sm:max-w-md p-0">
                    <div className="p-5 sm:p-8">
                        <DialogHeader className="mb-6">
                            <div className="mb-4 grid size-12 place-items-center rounded-full bg-primary/15 text-teal-800">
                                <Plus className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-bold text-left tracking-tight">
                                Add Funds
                            </DialogTitle>
                            <DialogDescription className="text-left leading-relaxed">
                                Securely top up your wallet balance via Stripe.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="py-2">
                            {!clientSecret ? (
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="amount" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Amount (₦)</Label>
                                        <div className="relative group/input">
                                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl group-focus-within/input:text-emerald-500 transition-colors">₦</span>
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
                                            Minimum is ₦1. Confirmed payment mints coins at ₦1 = 1 coin.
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
                                                ₦{amount}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex gap-3 justify-end pt-4 flex-col sm:flex-row">
                                        <Button variant="outline" onClick={() => setAddFundsOpen(false)} className="flex-1 h-14 rounded-2xl font-bold border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted">
                                            Cancel
                                        </Button>
                                        <Button onClick={handleRequestAddFunds} disabled={addFundsLoading} className="flex-1 h-12 rounded-full bg-primary hover:bg-primary/90 text-slate-950 font-bold text-sm">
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
                                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#10b981', borderRadius: '12px' } } }}>
                                    <AddFundsForm
                                        amountNaira={addFundsAmountNaira}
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
                <DialogContent className="sm:max-w-md p-0">
                    <div className="p-5 sm:p-8">
                        <DialogHeader className="mb-6 space-y-3">
                            <div className="mb-4 grid size-12 place-items-center rounded-full bg-primary/15 text-teal-800">
                                <ArrowUpRight className="size-6" />
                            </div>
                            <DialogTitle className="text-2xl font-bold text-left">
                                {withdrawStep === "form" && "Convert coins"}
                                {withdrawStep === "summary" && "Confirm Withdrawal"}
                                {withdrawStep === "otp" && "Enter verification code"}
                            </DialogTitle>
                            <DialogDescription className="text-left leading-relaxed">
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
                                        <span className="font-bold">{formatCoins(Math.round(parseFloat(withdrawAmount) || 0))}</span>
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
                                            aria-label={`Verification digit ${index + 1}`}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            className="w-full min-w-0 max-w-12 h-12 rounded-2xl border-2 border-border/50 bg-background text-center text-xl font-black font-heading text-foreground focus:border-primary focus:ring-0 transition-all outline-none"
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
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl group-focus-within/input:text-primary transition-colors">c</span>
                                        <Input
                                            type="number"
                                            value={withdrawAmount}
                                            onChange={(e) => setWithdrawAmount(e.target.value)}
                                            placeholder="0"
                                            min="1"
                                            step="1"
                                            max={displayWallet.balanceCoins}
                                            required
                                            className="pl-10 h-16 text-2xl font-black bg-background border-border/50 rounded-2xl focus-visible:ring-primary/30 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs text-muted-foreground font-medium ml-1">
                                        <span>Available: {formatCoins(displayWallet.balanceCoins)}</span>
                                        <span>Min: 1 coin</span>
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
                                    Review withdrawal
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
