"use client";

import { useState, useMemo, useEffect } from "react";
import shell from "@/components/dashboard/console.module.css";
import { filterPasses, InventoryHeader, type FilterTab } from "./Inventory";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    useGetMyPromotionalCardsQuery,
    useGetListingQuoteQuery,
    useSendListingOtpMutation,
    useConfirmListingMutation,
    useCancelMarketplaceListingMutation,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2, Filter, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import {
    isDummyDataEnabled,
    DUMMY_MY_PROMOTIONAL_CARDS,
} from "@/lib/dummy/promotional-cards";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";

const CARDS_PER_PAGE = 6;
const LISTING_WINDOW_PRESETS_HOURS = [24, 72, 168, 720, 2160] as const;

export default function PromotionalCardsDashboardPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    const useDummyCards = isDummyDataEnabled();
    const { data: apiCards = [], isLoading: isCardsLoading, isError: cardsFailed } = useGetMyPromotionalCardsQuery(undefined, {
        skip: !user || useDummyCards,
    });

    const myCardsRaw = useDummyCards ? DUMMY_MY_PROMOTIONAL_CARDS : apiCards;
    const showCardsLoading = !useDummyCards && isCardsLoading;

    const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [visibleCount, setVisibleCount] = useState(CARDS_PER_PAGE);

    const dummyGuard = () => {
        if (useDummyCards) {
            toast.message("Dummy preview: actions are disabled");
            return true;
        }
        return false;
    };

    const [sendListingOtp, { isLoading: sendingListingOtp }] = useSendListingOtpMutation();
    const [confirmListing, { isLoading: confirmingListing }] = useConfirmListingMutation();
    const [cancelListing, { isLoading: isCancellingListing }] = useCancelMarketplaceListingMutation();

    const [listDialog, setListDialog] = useState<{
        cardId: string;
        step: 1 | 2;
        /** Dummy mode: approximate value for synthetic bounds */
        valueCoinsForDummy?: number;
        priceCoins?: number;
        listingWindowHours?: number | null;
        otpExpiresAt?: number;
    } | null>(null);
    const [cancelDialog, setCancelDialog] = useState<{ listingId: string; label: string } | null>(null);
    const [listPrice, setListPrice] = useState("");
    const [listingWindowChoice, setListingWindowChoice] = useState<string>("none");
    const [listOtp, setListOtp] = useState("");
    const [nowTick, setNowTick] = useState(() => Date.now());

    useEffect(() => {
        if (!listDialog?.otpExpiresAt) return;
        const id = setInterval(() => setNowTick(Date.now()), 1000);
        return () => clearInterval(id);
    }, [listDialog?.otpExpiresAt]);

    const listingOtpSecondsLeft = listDialog?.otpExpiresAt
        ? Math.max(0, Math.floor((listDialog.otpExpiresAt - nowTick) / 1000))
        : 0;
    const listingOtpCountdown = `${String(Math.floor(listingOtpSecondsLeft / 60)).padStart(2, "0")}:${String(listingOtpSecondsLeft % 60).padStart(2, "0")}`;

    const { data: listingQuoteApi, isLoading: listingQuoteLoading } = useGetListingQuoteQuery(
        listDialog?.cardId ?? "",
        {
            skip: !listDialog?.cardId || listDialog.step !== 1 || useDummyCards,
        },
    );

    const listingQuote = useMemo(() => {
        if (listingQuoteApi) return listingQuoteApi;
        if (useDummyCards && listDialog?.valueCoinsForDummy != null) {
            const ref = listDialog.valueCoinsForDummy;
            return {
                cardInstanceId: listDialog.cardId,
                catalogLabel: "",
                referencePriceCoins: ref,
                listingMarginBps: 1000,
                minPriceCents: Math.max(1, Math.ceil((ref * 9000) / 10000)),
                maxPriceCents: Math.floor((ref * 11000) / 10000),
                minPriceDollars: Math.max(1, Math.ceil((ref * 9000) / 10000)),
                maxPriceDollars: Math.floor((ref * 11000) / 10000),
                maxListingWindowHours: 720,
            };
        }
        return null;
    }, [listingQuoteApi, listDialog, useDummyCards]);

    const filteredCards = filterPasses(myCardsRaw, activeTab, searchQuery);
    const showError = !useDummyCards && cardsFailed;
    const visibleCards = filteredCards.slice(0, visibleCount);
    const hasMore = visibleCount < filteredCards.length;

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + CARDS_PER_PAGE);
    };

    return (
        <RouteGuard requireAuth>
            <div className={shell.page}>
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard/promotional-cards"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className={shell.body}>
                        <InventoryHeader
                            tab={activeTab}
                            search={searchQuery}
                            count={showCardsLoading || showError ? undefined : filteredCards.length}
                            onTab={tab => { setActiveTab(tab); setVisibleCount(CARDS_PER_PAGE); }}
                            onSearch={value => { setSearchQuery(value); setVisibleCount(CARDS_PER_PAGE); }}
                        />
                        <div className="min-h-[400px]">
                            {showError ? (
                                <p role="alert" className="rounded-2xl bg-rose-50 p-8 text-center text-rose-800">
                                    Could not load your passes. Please try again later.
                                </p>
                            ) : showCardsLoading ? (
                                <div role="status" className="flex flex-col items-center justify-center h-64 space-y-4">
                                    <Loader2 className="size-10 animate-spin text-primary/50" />
                                    <p className="text-muted-foreground font-medium animate-pulse">Loading your passes…</p>
                                </div>
                            ) : visibleCards.length === 0 ? (
                                <div className="flex flex-col items-center justify-center min-h-64 p-6 text-center space-y-4 rounded-3xl bg-[#f3f0ff]">
                                    <div className="size-16 rounded-full bg-white flex items-center justify-center">
                                        <Filter className="size-8 text-muted-foreground opacity-50" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">No passes found</h3>
                                        <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1">
                                            {activeTab !== "ALL" || searchQuery
                                                ? "Try adjusting your filters or search query."
                                                : "Your vault is empty. Play in leagues or visit the store to acquire VIP passes."}
                                        </p>
                                    </div>
                                    {(activeTab !== "ALL" || searchQuery) && (
                                        <Button variant="outline" size="sm" className="rounded-xl mt-2" onClick={() => { setActiveTab("ALL"); setSearchQuery(""); setVisibleCount(CARDS_PER_PAGE); }}>
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-10">
                                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,266px),1fr))] gap-8">
                                        {visibleCards.map(c => (
                                            <div key={c.id} className="mx-auto w-full max-w-xs">
                                                <PromotionalCardVIP
                                                    skillTier={c.skillTier}
                                                    tierType={c.tierType}
                                                    valueCoins={c.valueCoins}
                                                    currency={c.currency}
                                                    status={c.status}
                                                    verificationCode={c.verificationCode}
                                                    label={c.catalog?.label ?? undefined}
                                                    actionButton={
                                                        c.status === "OWNED" ? (
                                                            <Button
                                                                size="sm"
                                                                className="rounded-xl font-bold uppercase tracking-widest text-xs h-10 px-6 hover:scale-105 transition-transform bg-black/50 text-white hover:bg-black backdrop-blur-md border border-white/10"
                                                                onClick={() => {
                                                                    setListPrice("");
                                                                    setListOtp("");
                                                                    setListingWindowChoice("none");
                                                                    setListDialog({
                                                                        cardId: c.id,
                                                                        step: 1,
                                                                        valueCoinsForDummy: useDummyCards ? c.valueCoins : undefined,
                                                                    });
                                                                }}
                                                            >
                                                                Sell Pass
                                                            </Button>
                                                        ) : c.status === "LISTED" ? (
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                className="rounded-xl font-bold uppercase tracking-widest text-xs h-10 px-6 hover:scale-105 transition-transform backdrop-blur-md bg-red-500/80 hover:bg-red-600 text-white border border-red-400/50"
                                                                onClick={() => {
                                                                    if (dummyGuard()) return;
                                                                    const listingId = c.marketplaceListing?.id;
                                                                    if (!listingId) {
                                                                        toast.error("Listing not found");
                                                                        return;
                                                                    }
                                                                    setCancelDialog({
                                                                        listingId,
                                                                        label: c.catalog?.label ?? `${c.skillTier} ${c.tierType}`,
                                                                    });
                                                                }}
                                                            >
                                                                Cancel Listing
                                                            </Button>
                                                        ) : undefined
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    {hasMore && (
                                        <div className="flex justify-center pt-4 pb-12">
                                            <Button
                                                onClick={handleLoadMore}
                                                variant="outline"
                                                size="lg"
                                                className="rounded-full px-8 h-12 border-border/50 bg-background/50 backdrop-blur-md hover:bg-muted font-bold group"
                                            >
                                                Load more passes
                                                <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                <Dialog
                    open={!!listDialog}
                    onOpenChange={(o) => {
                        if (!o) {
                            setListDialog(null);
                            setListPrice("");
                            setListOtp("");
                            setListingWindowChoice("none");
                        }
                    }}
                >
                    <DialogContent className="sm:max-w-md rounded-3xl p-0 max-h-[90dvh] overflow-y-auto bg-white text-[#101d30]">
                        <div className="p-6 sm:p-8">

                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-extrabold tracking-tight">List VIP pass<span className="text-primary">.</span></DialogTitle>
                                <DialogDescription className="text-muted-foreground text-sm">
                                    {listDialog?.step === 2
                                        ? "Enter the 6-digit code sent to your email to confirm this listing."
                                        : "Choose a price within the allowed range and decide how long to list your pass."}
                                </DialogDescription>
                            </DialogHeader>
                            {listDialog?.step === 1 && (
                            <div className="space-y-6">
                                {!listingQuote && (listingQuoteLoading || !useDummyCards) ? (
                                    <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
                                        <Loader2 className="size-6 animate-spin" />
                                        Loading allowed prices…
                                    </div>
                                ) : listingQuote ? (
                                <>
                                <div className="space-y-3">
                                    <Label htmlFor="price" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Asking price (coins)</Label>
                                    <div className="relative">
                                        <Input
                                            id="price"
                                            type="number"
                                            step="1"
                                            min={listingQuote.minPriceDollars}
                                            max={listingQuote.maxPriceDollars}
                                            value={listPrice}
                                            onChange={(e) => setListPrice(e.target.value)}
                                            className="px-4 h-12 rounded-xl text-lg font-bold bg-background border-border/50 focus-visible:ring-primary/20"
                                            placeholder={String(listingQuote.minPriceDollars)}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Allowed range:{" "}
                                        <span className="font-bold text-foreground">
                                            {listingQuote.minPriceDollars} – {listingQuote.maxPriceDollars} coins
                                        </span>
                                        {" "}(±{listingQuote.listingMarginBps / 100}% of {listingQuote.referencePriceCoins} coins reference)
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Listing window</Label>
                                    <p className="text-xs text-muted-foreground">
                                        If unsold when the window ends, the pass returns to your vault. Leave open-ended to keep until you cancel.
                                    </p>
                                    <Select value={listingWindowChoice} onValueChange={setListingWindowChoice}>
                                        <SelectTrigger className="rounded-2xl h-12">
                                            <SelectValue placeholder="Choose window" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Open-ended (until I cancel)</SelectItem>
                                            {LISTING_WINDOW_PRESETS_HOURS.filter(
                                                (h) => listingQuote.maxListingWindowHours == null || h <= listingQuote.maxListingWindowHours,
                                            ).map((h) => (
                                                <SelectItem key={h} value={String(h)}>
                                                    {h < 48 ? `${h} hours` : h % 24 === 0 ? `${h / 24} days` : `${h} hours`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {listingQuote.maxListingWindowHours != null && (
                                        <p className="text-[11px] text-muted-foreground">
                                            Max window for this pass type: {listingQuote.maxListingWindowHours}h
                                        </p>
                                    )}
                                </div>
                                <Button
                                    size="lg"
                                    className="w-full rounded-full h-12 font-bold text-[#101d30]"
                                    disabled={sendingListingOtp}
                                    onClick={async () => {
                                        if (!listDialog || !listingQuote) return;
                                        if (dummyGuard()) return;
                                        const priceCoins = Math.round(parseFloat(listPrice));
                                        if (Number.isNaN(priceCoins) || priceCoins < listingQuote.minPriceDollars || priceCoins > listingQuote.maxPriceDollars) {
                                            toast.error(`Price must be between ${listingQuote.minPriceDollars} and ${listingQuote.maxPriceDollars} coins`);
                                            return;
                                        }
                                        const listingWindowHours =
                                            listingWindowChoice === "none" ? null : Number(listingWindowChoice);
                                        if (listingWindowHours != null) {
                                            if (listingQuote.maxListingWindowHours != null && listingWindowHours > listingQuote.maxListingWindowHours) {
                                                toast.error("Listing window exceeds the maximum for this pass type");
                                                return;
                                            }
                                        }
                                        try {
                                            await sendListingOtp({
                                                cardInstanceId: listDialog.cardId,
                                                priceCoins,
                                                listingWindowHours,
                                            }).unwrap();
                                            setListDialog({
                                                ...listDialog,
                                                step: 2,
                                                priceCoins,
                                                listingWindowHours,
                                                otpExpiresAt: Date.now() + 15 * 60 * 1000,
                                            });
                                            setListOtp("");
                                            toast.success("Verification code sent to your email");
                                        } catch {
                                            toast.error("Failed to send verification code");
                                        }
                                    }}
                                >
                                    {sendingListingOtp ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 className="size-5 animate-spin" />
                                            Sending…
                                        </span>
                                    ) : (
                                        "Send Verification Code"
                                    )}
                                </Button>
                                </>
                                ) : null}
                            </div>
                            )}
                            {listDialog?.step === 2 && (
                            <div className="space-y-6">
                                <p className="text-sm text-muted-foreground">
                                    Code sent to your email. Expires in{" "}
                                    <span className="font-mono font-bold text-foreground">{listingOtpCountdown}</span>
                                </p>
                                <div className="space-y-3">
                                    <Label htmlFor="otp" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">6-digit code</Label>
                                    <Input
                                        id="otp"
                                        inputMode="numeric"
                                        maxLength={6}
                                        autoComplete="one-time-code"
                                        value={listOtp}
                                        onChange={(e) => setListOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                        className="h-14 rounded-2xl text-2xl font-mono tracking-[0.4em] text-center bg-background border-border/50 focus-visible:ring-primary/20"
                                        placeholder="••••••"
                                    />
                                </div>
                                <Button
                                    size="lg"
                                    className="w-full rounded-full h-12 font-bold text-[#101d30]"
                                    disabled={confirmingListing || listOtp.length !== 6}
                                    onClick={async () => {
                                        if (!listDialog || listDialog.step !== 2) return;
                                        if (dummyGuard()) return;
                                        try {
                                            await confirmListing({ otp: listOtp }).unwrap();
                                            toast.success("Pass successfully listed on marketplace");
                                            setListDialog(null);
                                            setListPrice("");
                                            setListOtp("");
                                            setListingWindowChoice("none");
                                        } catch {
                                            toast.error("Invalid or expired code");
                                        }
                                    }}
                                >
                                    {confirmingListing ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 className="size-5 animate-spin" />
                                            Confirming…
                                        </span>
                                    ) : (
                                        "Confirm Listing"
                                    )}
                                </Button>
                                <button
                                    type="button"
                                    className="w-full text-sm text-emerald-800 font-semibold hover:underline disabled:opacity-50"
                                    disabled={sendingListingOtp || listDialog.priceCoins == null}
                                    onClick={async () => {
                                        if (!listDialog || listDialog.priceCoins == null) return;
                                        if (dummyGuard()) return;
                                        try {
                                            await sendListingOtp({
                                                cardInstanceId: listDialog.cardId,
                                                priceCoins: listDialog.priceCoins,
                                                listingWindowHours: listDialog.listingWindowHours,
                                            }).unwrap();
                                            setListDialog({
                                                ...listDialog,
                                                otpExpiresAt: Date.now() + 15 * 60 * 1000,
                                            });
                                            toast.success("New code sent");
                                        } catch {
                                            toast.error("Failed to resend code");
                                        }
                                    }}
                                >
                                    Resend code
                                </button>
                            </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                <Dialog
                    open={!!cancelDialog}
                    onOpenChange={(o) => {
                        if (!o) {
                            setCancelDialog(null);
                        }
                    }}
                >
                    <DialogContent className="sm:max-w-md rounded-3xl p-0 max-h-[90dvh] overflow-y-auto bg-white text-[#101d30]">
                        <div className="p-6 sm:p-8">

                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-extrabold tracking-tight">Cancel listing<span className="text-primary">.</span></DialogTitle>
                                <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
                                    This will remove your VIP pass from the marketplace and return it to your available inventory.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="rounded-2xl bg-[#e8e2ff] px-5 py-4 mb-6">
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Listing</p>
                                <p className="text-base font-bold text-foreground">{cancelDialog?.label ?? "VIP Pass"}</p>
                            </div>

                            <DialogFooter className="flex-col sm:flex-row gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full sm:w-auto rounded-2xl h-12"
                                    onClick={() => setCancelDialog(null)}
                                    disabled={isCancellingListing}
                                >
                                    Keep Listed
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    className="w-full sm:w-auto rounded-2xl h-12 font-black"
                                    disabled={!cancelDialog || isCancellingListing}
                                    onClick={async () => {
                                        if (!cancelDialog) return;
                                        try {
                                            await cancelListing(cancelDialog.listingId).unwrap();
                                            toast.success("Listing cancelled successfully");
                                            setCancelDialog(null);
                                        } catch {
                                            toast.error("Failed to cancel listing");
                                        }
                                    }}
                                >
                                    {isCancellingListing ? <Loader2 className="size-4 animate-spin" /> : "Confirm Cancel"}
                                </Button>
                            </DialogFooter>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </RouteGuard>
    );
}
