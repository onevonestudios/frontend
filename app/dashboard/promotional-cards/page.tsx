"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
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
import { Store, Loader2, Filter, Sparkles, ArrowRight, Search } from "lucide-react";
import { toast } from "sonner";
import {
    isDummyDataEnabled,
    DUMMY_MY_PROMOTIONAL_CARDS,
} from "@/lib/dummy/promotional-cards";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";
import { cn } from "@/lib/utils";

type FilterTab = "ALL" | "AVAILABLE" | "LISTED" | "USED" | "SOLD";

const CARDS_PER_PAGE = 6;
const LISTING_WINDOW_PRESETS_HOURS = [24, 72, 168, 720, 2160] as const;

export default function PromotionalCardsDashboardPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    const useDummyCards = isDummyDataEnabled();
    const { data: apiCards = [], isLoading: isCardsLoading } = useGetMyPromotionalCardsQuery(undefined, {
        skip: !user || useDummyCards,
    });

    const myCardsRaw = useMemo(
        () => (useDummyCards ? DUMMY_MY_PROMOTIONAL_CARDS : apiCards),
        [useDummyCards, apiCards],
    );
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
        valueCentsForDummy?: number;
        priceDollars?: number;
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
        if (useDummyCards && listDialog?.valueCentsForDummy != null) {
            const ref = listDialog.valueCentsForDummy;
            return {
                cardInstanceId: listDialog.cardId,
                catalogLabel: "",
                referencePriceCents: ref,
                listingMarginBps: 1000,
                minPriceCents: Math.max(1, Math.ceil((ref * 9000) / 10000)),
                maxPriceCents: Math.floor((ref * 11000) / 10000),
                minPriceDollars: Math.max(0.01, Math.ceil((ref * 9000) / 10000) / 100),
                maxPriceDollars: Math.floor((ref * 11000) / 10000) / 100,
                maxListingWindowHours: 720,
            };
        }
        return null;
    }, [listingQuoteApi, listDialog, useDummyCards]);

    const filteredCards = useMemo(() => {
        let filtered = myCardsRaw;

        // Apply Tab Filter
        if (activeTab === "AVAILABLE") {
            filtered = filtered.filter(c => c.status === "OWNED" || c.status === "RESERVED");
        } else if (activeTab === "LISTED") {
            filtered = filtered.filter(c => c.status === "LISTED");
        } else if (activeTab === "USED") {
            filtered = filtered.filter(c => c.status === "CONSUMED");
        } else if (activeTab === "SOLD") {
            // Note: API currently removes sold cards from 'myCards' as ownership transfers.
            filtered = [];
        }

        // Apply Search Filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(c => 
                c.skillTier.toLowerCase().includes(query) ||
                c.tierType.toLowerCase().includes(query) ||
                (c.catalog?.label && c.catalog.label.toLowerCase().includes(query))
            );
        }

        return filtered;
    }, [myCardsRaw, activeTab, searchQuery]);

    const visibleCards = filteredCards.slice(0, visibleCount);
    const hasMore = visibleCount < filteredCards.length;

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + CARDS_PER_PAGE);
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard/promotional-cards"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

                    <div className="p-6 lg:p-10 flex-1 space-y-10 max-w-[1600px] mx-auto w-full">
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                                    <Sparkles className="size-4" />
                                    Your Assets
                                </div>
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                                    My Inventory
                                </h1>
                                <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-2xl leading-relaxed">
                                    Manage your VIP promotional passes. Use them to offset entry fees for premium leagues or list them on the community marketplace for profit.
                                </p>
                            </div>
                            
                            <Button asChild size="lg" className="rounded-2xl h-14 px-8 font-bold tracking-wide shadow-xl shadow-primary/20 hover:scale-105 transition-all w-full md:w-auto">
                                <Link href="/store">
                                    <Store className="size-5 mr-2" />
                                    Browse Marketplace
                                </Link>
                            </Button>
                        </div>

                        {/* Controls Section */}
                        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-y border-border/50 py-4 -mx-6 px-6 lg:-mx-10 lg:px-10 flex flex-col xl:flex-row justify-between gap-4 xl:items-center">
                            {/* Tabs */}
                            <div className="flex overflow-x-auto pb-2 xl:pb-0 hide-scrollbar gap-2">
                                {([
                                    { id: "ALL", label: "All Assets" },
                                    { id: "AVAILABLE", label: "Available" },
                                    { id: "LISTED", label: "Listed" },
                                    { id: "USED", label: "Used" },
                                    { id: "SOLD", label: "Sold" },
                                ] as const).map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => { setActiveTab(tab.id as FilterTab); setVisibleCount(CARDS_PER_PAGE); }}
                                        className={cn(
                                            "px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap",
                                            activeTab === tab.id 
                                                ? "bg-foreground text-background shadow-md" 
                                                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <div className="relative w-full xl:w-80 shrink-0">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Search by tier, division..." 
                                    className="pl-10 rounded-xl bg-card border-border/50 h-11 focus-visible:ring-primary/20"
                                    value={searchQuery}
                                    onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(CARDS_PER_PAGE); }}
                                />
                            </div>
                        </div>

                        {/* Grid Section */}
                        <div className="min-h-[400px]">
                            {showCardsLoading ? (
                                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                    <Loader2 className="size-10 animate-spin text-primary/50" />
                                    <p className="text-muted-foreground font-medium animate-pulse">Decrypting your vault...</p>
                                </div>
                            ) : visibleCards.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 border-2 border-dashed border-border/50 rounded-[2rem] bg-card/30">
                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center">
                                        <Filter className="size-8 text-muted-foreground opacity-50" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">No assets found</h3>
                                        <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1">
                                            {activeTab !== "ALL" || searchQuery 
                                                ? "Try adjusting your filters or search query." 
                                                : "Your vault is empty. Play in leagues or visit the store to acquire VIP passes."}
                                        </p>
                                    </div>
                                    {activeTab !== "ALL" && (
                                        <Button variant="outline" size="sm" className="rounded-xl mt-2" onClick={() => setActiveTab("ALL")}>
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-10">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                                        {visibleCards.map((c, index) => (
                                            <div 
                                                key={c.id} 
                                                className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
                                                style={{ animationDelay: index * 100 + "ms" }}
                                            >
                                                <PromotionalCardVIP
                                                    skillTier={c.skillTier}
                                                    tierType={c.tierType}
                                                    valueCents={c.valueCents}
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
                                                                        valueCentsForDummy: useDummyCards ? c.valueCents : undefined,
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
                                                Load More Assets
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
                    <DialogContent className="sm:max-w-md rounded-[2rem] p-0 overflow-hidden border-border/50">
                        <div className="p-8 bg-card relative z-0">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none -z-10" />
                            
                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-black font-heading">List VIP Pass</DialogTitle>
                                <p className="text-muted-foreground text-sm">
                                    {listDialog?.step === 2
                                        ? "Enter the 6-digit code sent to your email to confirm this listing."
                                        : "Price must stay within the admin rate card for this pass type (±margin). Optionally set a listing window — the pass returns to you if it does not sell in time."}
                                </p>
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
                                    <Label htmlFor="price" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Asking price (USD)</Label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
                                        <Input
                                            id="price"
                                            type="number"
                                            step="0.01"
                                            min={listingQuote.minPriceDollars}
                                            max={listingQuote.maxPriceDollars}
                                            value={listPrice}
                                            onChange={(e) => setListPrice(e.target.value)}
                                            className="pl-8 h-14 rounded-2xl text-lg font-bold bg-background border-border/50 focus-visible:ring-primary/20"
                                            placeholder={listingQuote.minPriceDollars.toFixed(2)}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Allowed range:{" "}
                                        <span className="font-bold text-foreground">
                                            ${listingQuote.minPriceDollars.toFixed(2)} – ${listingQuote.maxPriceDollars.toFixed(2)}
                                        </span>
                                        {" "}(±{listingQuote.listingMarginBps / 100}% of ${(listingQuote.referencePriceCents / 100).toFixed(2)} reference)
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
                                    className="w-full rounded-2xl h-14 font-black tracking-wide text-base shadow-xl shadow-primary/20"
                                    disabled={sendingListingOtp}
                                    onClick={async () => {
                                        if (!listDialog || !listingQuote) return;
                                        if (dummyGuard()) return;
                                        const priceDollars = parseFloat(listPrice);
                                        if (Number.isNaN(priceDollars) || priceDollars < listingQuote.minPriceDollars || priceDollars > listingQuote.maxPriceDollars) {
                                            toast.error(`Price must be between $${listingQuote.minPriceDollars.toFixed(2)} and $${listingQuote.maxPriceDollars.toFixed(2)}`);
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
                                                priceDollars,
                                                listingWindowHours,
                                            }).unwrap();
                                            setListDialog({
                                                ...listDialog,
                                                step: 2,
                                                priceDollars,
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
                                    className="w-full rounded-2xl h-14 font-black tracking-wide text-base shadow-xl shadow-primary/20"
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
                                    className="w-full text-sm text-primary font-semibold hover:underline disabled:opacity-50"
                                    disabled={sendingListingOtp || listDialog.priceDollars == null}
                                    onClick={async () => {
                                        if (!listDialog || listDialog.priceDollars == null) return;
                                        if (dummyGuard()) return;
                                        try {
                                            await sendListingOtp({
                                                cardInstanceId: listDialog.cardId,
                                                priceDollars: listDialog.priceDollars,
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
                    <DialogContent className="sm:max-w-md rounded-[2rem] p-0 overflow-hidden border-border/50">
                        <div className="p-8 bg-card relative z-0">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[80px] rounded-full pointer-events-none -z-10" />

                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-black font-heading">Cancel Marketplace Listing</DialogTitle>
                                <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
                                    This will remove your VIP pass from the marketplace and return it to your available inventory.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="rounded-2xl border border-border/50 bg-background/60 px-5 py-4 mb-6">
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
