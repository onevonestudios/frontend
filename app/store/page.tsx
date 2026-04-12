"use client";

import { useState, useMemo, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import {
    Loader2,
    ShoppingBag,
    Search,
    Sparkles,
    ShieldCheck,
    Users,
    Activity,
    CreditCard,
    Lock,
    Flame,
    Clock,
    Filter,
    ShoppingCart,
    Info,
    Trophy,
    Star,
    Ticket,
    Crown
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    // useGetPromotionalCardCatalogQuery,
    // useCheckoutPromotionalCardSkuMutation,
    useGetPromotionalMarketplaceQuery,
    useSendBuyOtpMutation,
    useConfirmBuyOtpMutation,
    type MarketplaceListingDto,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { toast } from "sonner";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";
import { shouldUseStoreDummyData } from "@/lib/dummy/dashboard";
import { getDummyMarketplaceListings } from "@/lib/dummy/store";
// import { getDummyPromoCatalog } from "@/lib/dummy/store";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

type CheckoutCardPreview = {
    skillTier: string;
    tierType: string;
    currency?: string | null;
    verificationCode?: string | null;
};

function getErrorMessage(error: unknown, fallback: string): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "data" in error &&
        typeof (error as { data?: { message?: unknown } }).data?.message === "string"
    ) {
        return (error as { data: { message: string } }).data.message;
    }

    return fallback;
}


/** Countdown for listings with a listing window; open-ended when `endsAt` is null. */
function ListingWindowEndsAtBadge({ endsAt }: { endsAt: string | null }) {
    const [tick, setTick] = useState(() => Date.now());
    useEffect(() => {
        if (!endsAt) return;
        const id = setInterval(() => setTick(Date.now()), 1000);
        return () => clearInterval(id);
    }, [endsAt]);
    if (!endsAt) {
        return (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                <Clock className="size-3 opacity-70" />
                Open-ended listing
            </div>
        );
    }
    const endMs = new Date(endsAt).getTime();
    const sec = Math.max(0, Math.floor((endMs - tick) / 1000));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const label =
        d > 0
            ? `${d}d ${h}h ${m}m`
            : h > 0
              ? `${h}h ${m}m ${s}s`
              : `${m}m ${s}s`;
    return (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <Clock className="size-3" />
            Offer ends in {label}
        </div>
    );
}

function StoreCardPaymentForm({
    amountLabel,
    onDone,
}: {
    amountLabel: string;
    onDone: () => void;
}) {
    const stripe = useStripe();
    const elements = useElements();
    const [busy, setBusy] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;
        setBusy(true);
        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: { return_url: window.location.href },
            redirect: "if_required",
        });
        setBusy(false);
        if (error) {
            toast.error(error.message ?? "Payment failed");
            return;
        }
        toast.success("Purchase complete — check your Vault!");
        onDone();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex justify-between items-center">
                <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Total Amount</span>
                <span className="text-3xl font-black text-white">{amountLabel}</span>
            </div>
            <div className="p-1 rounded-2xl border border-border/50 bg-background/50 backdrop-blur-sm">
                <PaymentElement
                    options={{
                        layout: "tabs"
                    }}
                />
            </div>

            <Button
                type="submit"
                disabled={!stripe || busy}
                size="lg"
                className="w-full h-14 rounded-2xl font-black tracking-wide text-base shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
            >
                {busy ? (
                    <span className="flex items-center gap-2">
                        <Loader2 className="size-5 animate-spin" />
                        Processing Securely...
                    </span>
                ) : (
                    <span className="flex items-center gap-2">
                        <Lock className="size-5" />
                        Confirm & Pay
                    </span>
                )}
            </Button>
            <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5 mt-4">
                <ShieldCheck className="size-3.5" />
                Payments processed securely by Stripe
            </p>
        </form>
    );
}

type TabType = "OFFICIAL" | "MARKETPLACE";

export default function StorePage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    /* Official catalog / first-party drops — disabled for now
    const {
        data: rawCatalog = [],
        isLoading: isCatalogLoading,
        isError: isCatalogError,
    } = useGetPromotionalCardCatalogQuery();
    const useDummyCatalog = shouldUseStoreDummyData(isCatalogLoading, isCatalogError, rawCatalog.length);
    const promoCatalog = useDummyCatalog ? getDummyPromoCatalog() : rawCatalog;
    const [checkoutSku] = useCheckoutPromotionalCardSkuMutation();
    */
    const {
        data: rawMarketplace = [],
        isLoading: isMarketLoading,
        isError: isMarketError,
    } = useGetPromotionalMarketplaceQuery();

    // Dev-only dummy: when API errors, returns no rows, or NEXT_PUBLIC_STORE_FORCE_DUMMY=true (see lib/dummy/dashboard.ts)
    const useDummyMarketplace = shouldUseStoreDummyData(isMarketLoading, isMarketError, rawMarketplace.length);
    const marketplaceListings = useDummyMarketplace ? getDummyMarketplaceListings() : rawMarketplace;

    const [sendBuyOtp, { isLoading: sendingBuyOtp }] = useSendBuyOtpMutation();
    const [confirmBuyOtp, { isLoading: confirmingBuyOtp }] = useConfirmBuyOtpMutation();

    const [activeTab, setActiveTab] = useState<TabType>("MARKETPLACE");
    const [search, setSearch] = useState("");
    const [showFilters, setShowFilters] = useState(false);
    const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
    const [selectedDivisions, setSelectedDivisions] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]); // $0 to $1000

    const [checkout, setCheckout] = useState<{
        clientSecret: string;
        cents: number;
        type: "SKU" | "LISTING";
        cardData?: CheckoutCardPreview;
    } | null>(null);
    const [marketplaceBuy, setMarketplaceBuy] = useState<null | {
        listing: MarketplaceListingDto;
        cents: number;
        cardData: MarketplaceListingDto["cardInstance"];
        step: "otp" | "pay";
        otp: string;
        otpExpiresAt: number;
        clientSecret?: string;
    }>(null);
    const [marketplaceNow, setMarketplaceNow] = useState(() => Date.now());
    const [isProcessing, setIsProcessing] = useState<string | null>(null);
    const [infoDialog, setInfoDialog] = useState<MarketplaceListingDto | null>(null);

    useEffect(() => {
        if (!marketplaceBuy?.otpExpiresAt || marketplaceBuy.step !== "otp") return;
        const id = setInterval(() => setMarketplaceNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [marketplaceBuy?.otpExpiresAt, marketplaceBuy?.step]);

    const marketplaceOtpSecondsLeft = marketplaceBuy?.otpExpiresAt
        ? Math.max(0, Math.floor((marketplaceBuy.otpExpiresAt - marketplaceNow) / 1000))
        : 0;
    const marketplaceOtpCountdown = `${String(Math.floor(marketplaceOtpSecondsLeft / 60)).padStart(2, "0")}:${String(marketplaceOtpSecondsLeft % 60).padStart(2, "0")}`;

    const toggleFilter = (setter: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
        setter(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]);
    };

    /* Official tab catalog filtering — disabled for now
    const filteredCatalog = useMemo(() => {
        let result = promoCatalog;
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(c =>
                c.skillTier.toLowerCase().includes(q) ||
                c.tierType.toLowerCase().includes(q)
            );
        }
        if (selectedTiers.length > 0) {
            result = result.filter(c => selectedTiers.includes(c.skillTier.toUpperCase()) || (selectedTiers.includes("CHAMPIONS") && c.tierType.toUpperCase() === "LEAGUE"));
        }
        if (selectedDivisions.length > 0) {
            result = result.filter(c => selectedDivisions.includes(c.tierType.toUpperCase()));
        }
        if (priceRange[0] > 0 || priceRange[1] < 1000) {
            result = result.filter(c => {
                const sku = c.storeSkus.find(s => s.isActive) || c.storeSkus[0];
                if (!sku) return false;
                const price = sku.priceCents / 100;
                return price >= priceRange[0] && price <= priceRange[1];
            });
        }
        return result;
    }, [promoCatalog, search, selectedTiers, selectedDivisions, priceRange]);
    */

    const filteredMarketplace = useMemo(() => {
        let result = marketplaceListings;
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(l =>
                l.cardInstance.skillTier.toLowerCase().includes(q) ||
                l.cardInstance.tierType.toLowerCase().includes(q)
            );
        }
        if (selectedTiers.length > 0) {
            result = result.filter(l => selectedTiers.includes(l.cardInstance.skillTier.toUpperCase()) || (selectedTiers.includes("CHAMPIONS") && l.cardInstance.tierType.toUpperCase() === "LEAGUE"));
        }
        if (selectedDivisions.length > 0) {
            result = result.filter(l => selectedDivisions.includes(l.cardInstance.tierType.toUpperCase()));
        }
        if (priceRange[0] > 0 || priceRange[1] < 1000) {
            result = result.filter(l => {
                const price = l.priceCents / 100;
                return price >= priceRange[0] && price <= priceRange[1];
            });
        }
        return result;
    }, [marketplaceListings, search, selectedTiers, selectedDivisions, priceRange]);

    /* Official SKU checkout — disabled for now
    const handleBuySku = async (skuId: string, cents: number, cardData: any) => {
        try {
            setIsProcessing(skuId);
            const res = await checkoutSku({ skuId }).unwrap();
            setCheckout({ clientSecret: res.clientSecret, cents, type: "SKU", cardData });
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Failed to initiate checkout"));
        } finally {
            setIsProcessing(null);
        }
    };
    */

    const handleBuyListingStart = async (listing: MarketplaceListingDto, cents: number, cardData: MarketplaceListingDto["cardInstance"]) => {
        if (user?.id && listing.seller.id === user.id) {
            return;
        }
        if (useDummyMarketplace) {
            toast.message("Dummy preview: checkout disabled");
            return;
        }
        try {
            setIsProcessing(listing.id);
            await sendBuyOtp({ listingId: listing.id }).unwrap();
            setMarketplaceBuy({
                listing,
                cents,
                cardData,
                step: "otp",
                otp: "",
                otpExpiresAt: Date.now() + 15 * 60 * 1000,
            });
            toast.success("A verification code has been sent to your email");
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Failed to send verification code"));
        } finally {
            setIsProcessing(null);
        }
    };

    const handleConfirmMarketplaceOtp = async () => {
        if (!marketplaceBuy || marketplaceBuy.step !== "otp") return;
        const digits = marketplaceBuy.otp.replace(/\D/g, "");
        if (digits.length !== 6) {
            toast.error("Enter the 6-digit code");
            return;
        }
        try {
            setIsProcessing(marketplaceBuy.listing.id);
            const res = await confirmBuyOtp({
                listingId: marketplaceBuy.listing.id,
                otp: digits,
            }).unwrap();
            setMarketplaceBuy({
                ...marketplaceBuy,
                step: "pay",
                clientSecret: res.clientSecret,
            });
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Invalid or expired code"));
        } finally {
            setIsProcessing(null);
        }
    };

    const closeCheckout = () => {
        setCheckout(null);
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground font-display selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/store"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0 scroll-smooth">
                    {/* Immersive Background Effects */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-gradient-to-b from-primary/5 via-transparent to-transparent blur-[120px] pointer-events-none -z-10" />

                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-4 md:p-8 lg:p-12 flex-1 w-full max-w-[1920px] mx-auto space-y-12">
                        {/* Compact Trust Header */}
                        <div className="relative overflow-hidden rounded-[2.5rem] bg-card border border-border/50 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5 pointer-events-none" />
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none transition-colors duration-1000" />

                            <div className="relative z-10 flex gap-5 items-center">
                                <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 shrink-0">
                                    <ShieldCheck className="size-8 text-primary" />
                                </div>
                                <div className="text-left">
                                    <h1 className="text-2xl md:text-3xl font-black font-heading tracking-tight text-foreground mb-1 flex items-center gap-2">
                                        Verified VIP Passes
                                    </h1>
                                    <p className="text-sm text-muted-foreground max-w-md">
                                        100% cryptographically guaranteed authentic. Securely acquire directly from the source or trade on the live community market.
                                    </p>
                                </div>
                            </div>

                            <div className="relative z-10 flex w-full md:w-auto gap-4">
                                <div className="flex-1 bg-muted/30 backdrop-blur-md rounded-2xl p-4 border border-border/50 text-center px-6">
                                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1 flex justify-center items-center gap-1">
                                        <Activity className="size-3 text-primary" /> Live
                                    </div>
                                    <div className="text-xl font-black text-foreground">{marketplaceListings.length}</div>
                                </div>
                                {/* Official drops count — disabled for now
                                <div className="flex-1 bg-muted/30 backdrop-blur-md rounded-2xl p-4 border border-border/50 text-center px-6">
                                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1 flex justify-center items-center gap-1">
                                        <ShoppingBag className="size-3 text-primary" /> Drops
                                    </div>
                                    <div className="text-xl font-black text-foreground">{promoCatalog.length}</div>
                                </div>
                                */}
                            </div>
                        </div>

                        {/* Navigation & Filters */}
                        <div className="sticky top-0 z-40 bg-background/90 backdrop-blur-2xl py-4 -mx-4 px-4 md:-mx-8 md:px-8 lg:-mx-12 lg:px-12 flex flex-col gap-4 border-b border-border/50 mt-6 shadow-sm">
                            <div className="flex flex-col md:flex-row gap-4 items-center justify-between pointer-events-auto">
                                <div className="flex bg-muted p-1 rounded-full border border-border w-full md:w-auto h-12">
                                    {/* Official tab — disabled for now
                                    <button
                                        onClick={() => setActiveTab("OFFICIAL")}
                                        className={cn(
                                            "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap h-full",
                                            activeTab === "OFFICIAL"
                                                ? "bg-background text-foreground shadow-sm border border-border/50"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                                        )}
                                    >
                                        <ShoppingBag className="size-4" />
                                        Official
                                    </button>
                                    */}
                                    <button
                                        onClick={() => setActiveTab("MARKETPLACE")}
                                        className={cn(
                                            "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap h-full",
                                            activeTab === "MARKETPLACE"
                                                ? "bg-background text-foreground shadow-sm border border-border/50"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                                        )}
                                    >
                                        <Activity className="size-4" />
                                        Marketplace
                                    </button>
                                </div>

                                <div className="flex w-full md:w-auto gap-3 h-12">
                                    <div className="relative flex-1 md:w-64 group h-full">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                                        <Input
                                            placeholder="Search pass..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full h-full pl-10 rounded-xl bg-card border-border/50 text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/20 transition-all font-medium text-sm"
                                        />
                                    </div>
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowFilters(!showFilters)}
                                        className={cn(
                                            "h-full rounded-xl border-border/50 bg-card hover:bg-card/80 text-foreground gap-2 font-bold px-4 transition-all",
                                            showFilters && "bg-muted/50 border-border"
                                        )}
                                    >
                                        <Filter className="size-4" />
                                        Filters
                                        {(selectedTiers.length > 0 || selectedDivisions.length > 0) && (
                                            <span className="ml-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full">{selectedTiers.length + selectedDivisions.length}</span>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {/* Expandable Filter Drawer */}
                            {showFilters && (
                                <div className="animate-in slide-in-from-top-4 fade-in duration-200 bg-card border border-border/50 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-8 shadow-sm">
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Skill Tier</label>
                                        <div className="flex flex-wrap gap-2">
                                            {["CHAMPIONS", "ELITE", "ADVANCED", "INTERMEDIATE"].map(tier => (
                                                <button
                                                    key={tier}
                                                    onClick={() => toggleFilter(setSelectedTiers, tier)}
                                                    className={cn(
                                                        "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                                                        selectedTiers.includes(tier)
                                                            ? "bg-primary/10 text-primary border-primary/20"
                                                            : "bg-muted/50 text-muted-foreground border-transparent hover:bg-muted"
                                                    )}
                                                >
                                                    {tier}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Division</label>
                                        <div className="flex flex-wrap gap-2">
                                            {["LEAGUE", "PREMIER", "CONFERENCE", "REGIONAL", "ACADEMY"].map(div => (
                                                <button
                                                    key={div}
                                                    onClick={() => toggleFilter(setSelectedDivisions, div)}
                                                    className={cn(
                                                        "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                                                        selectedDivisions.includes(div)
                                                            ? "bg-primary/5 text-primary border-primary/20"
                                                            : "bg-muted/50 text-muted-foreground border-transparent hover:bg-muted"
                                                    )}
                                                >
                                                    {div}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Max Price</label>
                                            <span className="text-sm font-bold text-foreground">${priceRange[1]}{priceRange[1] === 1000 ? "+" : ""}</span>
                                        </div>
                                        <Slider
                                            min={0}
                                            max={1000}
                                            step={10}
                                            value={[priceRange[1]]}
                                            onValueChange={(val) => setPriceRange([0, val[0]])}
                                            className="py-2 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Content Area */}
                        <div className="min-h-[500px]">
                            {/* OFFICIAL DROPS — disabled for now
                            {activeTab === "OFFICIAL" && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                            <Sparkles className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-foreground font-heading tracking-tight">First Edition Mints</h2>
                                            <p className="text-muted-foreground text-sm mt-1">Directly from the treasury. Fixed price, guaranteed authenticity.</p>
                                        </div>
                                    </div>

                                    {isCatalogLoading ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i} className="h-[360px] rounded-3xl bg-muted/20 animate-pulse border border-border/50" />
                                            ))}
                                        </div>
                                    ) : filteredCatalog.length === 0 ? (
                                        <div className="text-center py-24 bg-muted/20 rounded-[3rem] border border-border/50 border-dashed">
                                            <ShoppingBag className="size-12 text-muted-foreground/30 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-foreground mb-2">No drops available</h3>
                                            <p className="text-muted-foreground">Check back later for new inventory.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {filteredCatalog.map((item, index) => {
                                                const sku = item.storeSkus.find(s => s.isActive) || item.storeSkus[0];
                                                if (!sku) return null;
                                                return (
                                                    <div key={item.id} className="relative animate-fade-in-up group/card" style={{ animationDelay: (index * 100) + "ms" }}>
                                                        {index < 2 && (
                                                            <div className="absolute -top-3 -right-2 z-20 bg-primary text-primary-foreground text-xs font-black px-3 py-1 rounded-full border border-primary/20 shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)] flex items-center gap-1">
                                                                <Flame className="size-3" /> Trending
                                                            </div>
                                                        )}
                                                        <PromotionalCardVIP
                                                            skillTier={item.skillTier}
                                                            tierType={item.tierType}
                                                            status="AVAILABLE"
                                                            valueCents={sku.priceCents}
                                                            currency={sku.currency}
                                                            verificationCode="NEW_MINT"
                                                            actionButton={
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => handleBuySku(sku.id, sku.priceCents, item)}
                                                                    disabled={isProcessing === sku.id}
                                                                    className="rounded-xl h-11 px-5 font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 hover:scale-[1.03] active:scale-95 transition-all w-full"
                                                                >
                                                                    {isProcessing === sku.id ? (
                                                                        <Loader2 className="size-4 animate-spin" />
                                                                    ) : (
                                                                        <>
                                                                            <CreditCard className="mr-2 size-4" />
                                                                            Buy Now
                                                                        </>
                                                                    )}
                                                                </Button>
                                                            }
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                            */}

                            {/* COMMUNITY MARKET */}
                            {activeTab === "MARKETPLACE" && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                            <Activity className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-foreground font-heading tracking-tight">Live Listings</h2>
                                            <p className="text-muted-foreground text-sm mt-1">Player-to-player trading. Prices set by the community.</p>
                                        </div>
                                    </div>

                                    {isMarketLoading ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i} className="h-[360px] rounded-3xl bg-muted/20 animate-pulse border border-border/50" />
                                            ))}
                                        </div>
                                    ) : filteredMarketplace.length === 0 ? (
                                        <div className="text-center py-24 bg-muted/20 rounded-[3rem] border border-border/50 border-dashed">
                                            <Users className="size-12 text-muted-foreground/30 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-foreground mb-2">Market is quiet</h3>
                                            <p className="text-muted-foreground">No players have listed their passes yet.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {filteredMarketplace.map((l, index) => {
                                                const isOwnListing = !!user?.id && l.seller.id === user.id;
                                                return (
                                                <div
                                                    key={l.id}
                                                    className="relative animate-fade-in-up group/card"
                                                    style={{ animationDelay: index * 100 + "ms" }}
                                                >
                                                    {index < 2 && (
                                                        <div className="absolute -top-3 -right-2 z-20 bg-primary text-primary-foreground text-xs font-black px-3 py-1 rounded-full border border-primary/20 shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)] flex items-center gap-1">
                                                            <Flame className="size-3" /> Trending
                                                        </div>
                                                    )}
                                                    <PromotionalCardVIP
                                                        skillTier={l.cardInstance.skillTier}
                                                        tierType={l.cardInstance.tierType}
                                                        status="LISTED"
                                                        valueCents={l.priceCents}
                                                        currency={l.currency}
                                                        verificationCode={l.cardInstance.verificationCode}
                                                        onInfoClick={() => setInfoDialog(l)}
                                                        actionButton={
                                                            <Button
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleBuyListingStart(l, l.priceCents, l.cardInstance)
                                                                }
                                                                disabled={isOwnListing || isProcessing === l.id}
                                                                title={isOwnListing ? "This is your listing" : undefined}
                                                                className="rounded-xl h-11 px-5 font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 hover:scale-[1.03] active:scale-95 transition-all w-full disabled:opacity-50 disabled:grayscale disabled:hover:scale-100"
                                                            >
                                                                {isProcessing === l.id ? (
                                                                    <Loader2 className="size-4 animate-spin" />
                                                                ) : isOwnListing ? (
                                                                    "Your listing"
                                                                ) : (
                                                                    <>
                                                                        <ShoppingCart className="mr-2 size-4" />
                                                                        {isOwnListing ? "Your Listing" : "Buy Now"}
                                                                    </>
                                                                )}
                                                            </Button>
                                                        }
                                                    />
                                                </div>
                                            );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* Info Dialog */}
                <Dialog open={!!infoDialog} onOpenChange={(o) => { if (!o) setInfoDialog(null); }}>
                    <DialogContent className="max-w-md rounded-[2rem] border-border/50 p-0 overflow-hidden bg-card text-foreground shadow-2xl">
                        {infoDialog && (
                            <div className="flex flex-col">
                                {/* Header Banner */}
                                <div className="bg-muted/30 p-6 md:p-8 border-b border-border/50 flex flex-col items-center text-center space-y-4">
                                    <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 text-primary">
                                        <Ticket className="size-8" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black font-heading tracking-tight text-foreground">
                                            {infoDialog.cardInstance.catalog?.label ?? `${infoDialog.cardInstance.skillTier} · ${infoDialog.cardInstance.tierType}`}
                                        </h2>
                                        <p className="text-sm text-muted-foreground mt-1">Official Promotional Pass</p>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground">
                                            {infoDialog.cardInstance.skillTier}
                                        </span>
                                        <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-border bg-background text-foreground">
                                            {infoDialog.cardInstance.tierType}
                                        </span>
                                    </div>
                                </div>

                                {/* Details Section */}
                                <div className="p-6 md:p-8 space-y-6">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Seller</p>
                                            <div className="flex items-center gap-2">
                                                <ProfileAvatar
                                                    url={infoDialog.seller.profile?.avatarUrl}
                                                    name={infoDialog.seller.profile?.displayName || infoDialog.seller.email || "Unknown"}
                                                    size="sm"
                                                />
                                                <p className="font-bold text-sm text-foreground truncate">
                                                    {infoDialog.seller.profile?.displayName || infoDialog.seller.email || "Unknown Player"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Listed On</p>
                                            <p className="font-bold text-sm text-foreground">
                                                {new Date(infoDialog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </p>
                                        </div>
                                        <div className="space-y-2 col-span-2">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Listing Ends</p>
                                            <div>
                                                <ListingWindowEndsAtBadge endsAt={infoDialog.listingEndsAt} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="p-4 md:p-6 border-t border-border/50 bg-muted/10">
                                    <Button
                                        variant="outline"
                                        onClick={() => setInfoDialog(null)}
                                        className="w-full h-12 rounded-xl font-bold"
                                    >
                                        Close
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Marketplace OTP + pay */}
                <Dialog
                    open={!!marketplaceBuy}
                    onOpenChange={(o) => {
                        if (!o) setMarketplaceBuy(null);
                    }}
                >
                    <DialogContent className="max-w-lg rounded-[2rem] border-border/50 p-0 overflow-hidden">
                        <div className="p-8 space-y-6">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black font-heading">
                                    {marketplaceBuy?.step === "pay" ? "Complete payment" : "Verify purchase"}
                                </DialogTitle>
                                <p className="text-muted-foreground text-sm">
                                    {marketplaceBuy?.step === "otp"
                                        ? "A verification code has been sent to your email. Enter it below to continue to secure checkout."
                                        : "Pay with your card to receive this pass in your vault."}
                                </p>
                            </DialogHeader>
                            {marketplaceBuy && marketplaceBuy.step === "otp" && (
                                <>
                                    <div className="rounded-2xl border border-border/50 bg-muted/20 p-4 text-sm space-y-3">
                                        <div className="flex flex-wrap justify-end gap-2">
                                            <ListingWindowEndsAtBadge
                                                endsAt={marketplaceBuy.listing.listingEndsAt}
                                            />
                                        </div>
                                        <p className="font-bold text-foreground">
                                            {marketplaceBuy.cardData.catalog?.label ??
                                                `${marketplaceBuy.cardData.skillTier} · ${marketplaceBuy.cardData.tierType}`}
                                        </p>
                                        <p className="text-lg font-black tabular-nums">
                                            ${(marketplaceBuy.cents / 100).toFixed(2)}
                                        </p>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Expires in{" "}
                                        <span className="font-mono font-bold text-foreground">{marketplaceOtpCountdown}</span>
                                    </p>
                                    <Input
                                        inputMode="numeric"
                                        maxLength={6}
                                        autoComplete="one-time-code"
                                        placeholder="6-digit code"
                                        value={marketplaceBuy.otp}
                                        onChange={(e) =>
                                            setMarketplaceBuy({
                                                ...marketplaceBuy,
                                                otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                                            })
                                        }
                                        className="h-14 rounded-2xl text-2xl font-mono tracking-[0.3em] text-center"
                                    />
                                    <Button
                                        size="lg"
                                        className="w-full h-12 rounded-2xl font-black"
                                        disabled={
                                            confirmingBuyOtp ||
                                            marketplaceBuy.otp.replace(/\D/g, "").length !== 6 ||
                                            isProcessing === marketplaceBuy.listing.id
                                        }
                                        onClick={handleConfirmMarketplaceOtp}
                                    >
                                        {confirmingBuyOtp || isProcessing === marketplaceBuy.listing.id ? (
                                            <Loader2 className="size-5 animate-spin" />
                                        ) : (
                                            "Confirm Purchase"
                                        )}
                                    </Button>
                                    <button
                                        type="button"
                                        className="w-full text-sm text-primary font-semibold hover:underline disabled:opacity-50"
                                        disabled={sendingBuyOtp}
                                        onClick={async () => {
                                            if (!marketplaceBuy) return;
                                            try {
                                                await sendBuyOtp({ listingId: marketplaceBuy.listing.id }).unwrap();
                                                setMarketplaceBuy({
                                                    ...marketplaceBuy,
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
                                </>
                            )}
                            {marketplaceBuy?.step === "pay" && marketplaceBuy.clientSecret && stripePromise && (
                                <Elements
                                    stripe={stripePromise}
                                    options={{
                                        clientSecret: marketplaceBuy.clientSecret,
                                        appearance: { theme: "night" },
                                    }}
                                >
                                    <StoreCardPaymentForm
                                        amountLabel={`$${(marketplaceBuy.cents / 100).toFixed(2)}`}
                                        onDone={() => setMarketplaceBuy(null)}
                                    />
                                </Elements>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Checkout Modal */}
                <Dialog open={!!checkout} onOpenChange={(o) => { if (!o) { closeCheckout(); } }}>
                    <DialogContent className="max-w-[95vw] w-full md:max-w-6xl p-0 rounded-[2.5rem] overflow-hidden bg-[#111] border-white/10 shadow-2xl max-h-[90vh] flex flex-col">
                        <div className="flex flex-col md:flex-row h-full overflow-y-auto md:overflow-hidden">
                            {/* Left Side: Asset Preview */}
                            <div className="hidden md:flex md:w-5/12 bg-black/50 p-6 md:p-12 flex-col justify-center items-center border-b md:border-b-0 md:border-r border-white/10 relative overflow-hidden shrink-0">
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5 pointer-events-none mix-blend-overlay" />
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

                                <div className="relative z-10 w-full max-w-[280px] mb-8 animate-float">
                                    {checkout?.cardData && (
                                        <PromotionalCardVIP
                                            skillTier={checkout.cardData.skillTier}
                                            tierType={checkout.cardData.tierType}
                                            status="OWNED"
                                            valueCents={checkout.cents}
                                            currency={checkout.cardData.currency || "USD"}
                                            verificationCode={checkout.cardData.verificationCode || "SECURE_MINT"}
                                        />
                                    )}
                                </div>
                                <div className="relative z-10 text-center space-y-2">
                                    <h3 className="font-bold text-white flex items-center justify-center gap-2">
                                        <ShieldCheck className="size-4 text-primary" />
                                        Secure Transaction
                                    </h3>
                                    <p className="text-xs text-zinc-400 max-w-[200px] mx-auto">
                                        Asset will be transferred instantly to your Vault upon payment completion.
                                    </p>
                                </div>
                            </div>

                            {/* Right Side: Payment Form */}
                            <div className="md:w-7/12 p-6 md:p-12 flex flex-col bg-[#111] overflow-y-auto">
                                <DialogHeader className="mb-8 text-left">
                                    <DialogTitle className="text-3xl font-black font-heading tracking-tight text-white flex items-center gap-3">
                                        <Lock className="size-6 text-primary" />
                                        Checkout
                                    </DialogTitle>
                                    <p className="text-zinc-400 mt-2 text-sm">
                                        Complete your purchase to acquire this {checkout?.type === "SKU" ? "First Edition" : "Marketplace"} asset.
                                    </p>
                                </DialogHeader>

                                <div className="flex-1">
                                    {checkout && stripePromise && (
                                        <Elements
                                            stripe={stripePromise}
                                            options={{
                                                clientSecret: checkout.clientSecret,
                                                appearance: { 
                                                    theme: 'night',
                                                    variables: {
                                                        colorBackground: '#1a1a1a',
                                                        borderRadius: '12px',
                                                        colorPrimary: '#10b981',
                                                    }
                                                } 
                                            }}
                                        >
                                            <StoreCardPaymentForm
                                                amountLabel={`$${(checkout.cents / 100).toFixed(2)}`}
                                                onDone={closeCheckout}
                                            />
                                        </Elements>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </RouteGuard>
    );
}
