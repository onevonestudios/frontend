"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import {
    Loader2,
    Ticket,
    ShoppingBag,
    ArrowLeft,
    Search,
    Store,
    Sparkles,
    ShieldCheck,
    TrendingUp,
    Users,
    Activity,
    CreditCard,
    Lock,
    Globe
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    useGetPromotionalCardCatalogQuery,
    useGetPromotionalMarketplaceQuery,
    useCheckoutPromotionalCardSkuMutation,
    useCheckoutMarketplaceListingMutation,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { toast } from "sonner";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

function StoreCardPaymentForm({
    clientSecret,
    amountLabel,
    onDone,
}: {
    clientSecret: string;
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
            <div className="bg-muted/30 p-4 rounded-2xl border border-border/50 flex justify-between items-center">
                <span className="text-sm font-bold text-muted-foreground">Total Amount</span>
                <span className="text-xl font-black text-foreground">{amountLabel}</span>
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

    const { data: promoCatalog = [], isLoading: isCatalogLoading } = useGetPromotionalCardCatalogQuery(undefined, { skip: !user });
    const { data: marketplaceListings = [], isLoading: isMarketLoading } = useGetPromotionalMarketplaceQuery(undefined, { skip: !user });

    const [checkoutSku] = useCheckoutPromotionalCardSkuMutation();
    const [checkoutListing] = useCheckoutMarketplaceListingMutation();

    const [activeTab, setActiveTab] = useState<TabType>("OFFICIAL");
    const [search, setSearch] = useState("");
    const [checkout, setCheckout] = useState<{ clientSecret: string; cents: number; type: "SKU" | "LISTING", cardData?: any } | null>(null);
    const [isProcessing, setIsProcessing] = useState<string | null>(null);

    const filteredCatalog = useMemo(() => {
        if (!search.trim()) return promoCatalog;
        const q = search.toLowerCase();
        return promoCatalog.filter(c => 
            c.skillTier.toLowerCase().includes(q) || 
            c.tierType.toLowerCase().includes(q)
        );
    }, [promoCatalog, search]);

    const filteredMarketplace = useMemo(() => {
        if (!search.trim()) return marketplaceListings;
        const q = search.toLowerCase();
        return marketplaceListings.filter(l => 
            l.cardInstance.skillTier.toLowerCase().includes(q) || 
            l.cardInstance.tierType.toLowerCase().includes(q)
        );
    }, [marketplaceListings, search]);

    const handleBuySku = async (skuId: string, cents: number, cardData: any) => {
        try {
            setIsProcessing(skuId);
            const res = await checkoutSku({ skuId }).unwrap();
            setCheckout({ clientSecret: res.clientSecret, cents, type: "SKU", cardData });
        } catch (e: any) {
            toast.error(e?.data?.message || "Failed to initiate checkout");
        } finally {
            setIsProcessing(null);
        }
    };

    const handleBuyListing = async (listingId: string, cents: number, cardData: any) => {
        try {
            setIsProcessing(listingId);
            const res = await checkoutListing({ listingId }).unwrap();
            setCheckout({ clientSecret: res.clientSecret, cents, type: "LISTING", cardData });
        } catch (e: any) {
            toast.error(e?.data?.message || "Failed to initiate checkout");
        } finally {
            setIsProcessing(null);
        }
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-[#0A0A0A] font-display selection:bg-primary/30">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/store"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0 scroll-smooth">
                    {/* Immersive Background Effects */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-gradient-to-b from-indigo-500/20 via-purple-500/5 to-transparent blur-[120px] pointer-events-none -z-10" />
                    <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none -z-10" />

                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />
                    
                    <div className="p-4 md:p-8 lg:p-12 flex-1 w-full max-w-[1920px] mx-auto space-y-12">
                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-zinc-900 via-[#111] to-black border border-white/10 p-10 md:p-16 lg:p-20 text-center shadow-2xl flex flex-col items-center justify-center group">
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10 mix-blend-overlay pointer-events-none" />
                            <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none group-hover:bg-indigo-500/20 transition-colors duration-1000" />
                            
                            <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-xs font-bold uppercase tracking-[0.3em] text-white/80 shadow-lg">
                                    <Globe className="size-4" />
                                    The Global Exchange
                                </div>
                                
                                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black font-heading tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/50 drop-shadow-2xl">
                                    The Emporium
                                </h1>
                                
                                <p className="text-lg md:text-xl text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto">
                                    Acquire verified VIP passes directly from the source, or trade on the open community market.
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
                                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/5 hover:bg-white/10 transition-all text-left">
                                        <ShieldCheck className="size-6 text-indigo-400 mb-4" />
                                        <h3 className="font-bold text-white mb-1 text-lg">Verified Assets</h3>
                                        <p className="text-sm text-zinc-400">100% cryptographic proof of authenticity.</p>
                                    </div>
                                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/5 hover:bg-white/10 transition-all text-left">
                                        <TrendingUp className="size-6 text-emerald-400 mb-4" />
                                        <h3 className="font-bold text-white mb-1 text-lg">Live Market</h3>
                                        <p className="text-sm text-zinc-400">Dynamic pricing driven by the community.</p>
                                    </div>
                                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/5 hover:bg-white/10 transition-all text-left">
                                        <Users className="size-6 text-purple-400 mb-4" />
                                        <h3 className="font-bold text-white mb-1 text-lg">P2P Trading</h3>
                                        <p className="text-sm text-zinc-400">Buy directly from top-tier players.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation & Filters */}
                        <div className="sticky top-0 z-30 bg-[#0A0A0A]/80 backdrop-blur-2xl py-6 -mx-4 px-4 md:-mx-8 md:px-8 lg:-mx-12 lg:px-12 flex flex-col md:flex-row gap-6 items-center justify-between border-b border-white/10">
                            <div className="flex bg-white/5 p-1.5 rounded-full border border-white/10 w-full md:w-auto">
                                <button
                                    onClick={() => setActiveTab("OFFICIAL")}
                                    className={cn(
                                        "flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-full text-sm font-bold transition-all whitespace-nowrap",
                                        activeTab === "OFFICIAL" 
                                            ? "bg-white text-black shadow-lg" 
                                            : "text-zinc-400 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    <Store className="size-4" />
                                    Official Drops
                                </button>
                                <button
                                    onClick={() => setActiveTab("MARKETPLACE")}
                                    className={cn(
                                        "flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-full text-sm font-bold transition-all whitespace-nowrap",
                                        activeTab === "MARKETPLACE" 
                                            ? "bg-white text-black shadow-lg" 
                                            : "text-zinc-400 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    <Activity className="size-4" />
                                    Community Market
                                </button>
                            </div>

                            <div className="relative w-full md:w-96 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-zinc-500 group-focus-within:text-white transition-colors" />
                                <Input 
                                    placeholder="Search tier or division..." 
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-12 h-14 rounded-full bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-white/20 focus-visible:bg-white/10 transition-all font-medium text-base"
                                />
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="min-h-[500px]">
                            {/* OFFICIAL DROPS */}
                            {activeTab === "OFFICIAL" && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/20">
                                            <Sparkles className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-white font-heading tracking-tight">First Edition Mints</h2>
                                            <p className="text-zinc-400 text-sm mt-1">Directly from the treasury. Fixed price, guaranteed authenticity.</p>
                                        </div>
                                    </div>
                                    
                                    {isCatalogLoading ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i} className="h-[360px] rounded-3xl bg-white/5 animate-pulse border border-white/10" />
                                            ))}
                                        </div>
                                    ) : filteredCatalog.length === 0 ? (
                                        <div className="text-center py-24 bg-white/5 rounded-[3rem] border border-white/10 border-dashed">
                                            <Store className="size-12 text-zinc-600 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-white mb-2">No drops available</h3>
                                            <p className="text-zinc-400">Check back later for new inventory.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {filteredCatalog.map((item, index) => {
                                                const sku = item.storeSkus.find(s => s.isActive) || item.storeSkus[0];
                                                if (!sku) return null;
                                                return (
                                                <div key={item.id} className="animate-fade-in-up group/card" style={{ animationDelay: (index * 100) + "ms" }}>
                                                    <PromotionalCardVIP
                                                        skillTier={item.skillTier as any}
                                                        tierType={item.tierType as any}
                                                        status="OWNED"
                                                        valueCents={sku.priceCents}
                                                        currency={sku.currency}
                                                        verificationCode="NEW_MINT"
                                                        actionButton={
                                                            <Button
                                                                size="sm"
                                                                onClick={() => handleBuySku(sku.id, sku.priceCents, item)}
                                                                disabled={isProcessing === sku.id}
                                                                className="rounded-xl h-10 px-5 font-black bg-white text-black hover:bg-zinc-200 shadow-xl shadow-white/10 hover:scale-105 transition-all w-full md:w-auto"
                                                            >
                                                                {isProcessing === sku.id ? (
                                                                    <Loader2 className="size-4 animate-spin" />
                                                                ) : (
                                                                    <>
                                                                        <CreditCard className="mr-2 size-4" />
                                                                        Acquire Pass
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

                            {/* COMMUNITY MARKET */}
                            {activeTab === "MARKETPLACE" && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">
                                            <Activity className="size-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-white font-heading tracking-tight">Live Listings</h2>
                                            <p className="text-zinc-400 text-sm mt-1">Player-to-player trading. Prices set by the community.</p>
                                        </div>
                                    </div>
                                    
                                    {isMarketLoading ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i} className="h-[360px] rounded-3xl bg-white/5 animate-pulse border border-white/10" />
                                            ))}
                                        </div>
                                    ) : filteredMarketplace.length === 0 ? (
                                        <div className="text-center py-24 bg-white/5 rounded-[3rem] border border-white/10 border-dashed">
                                            <Users className="size-12 text-zinc-600 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-white mb-2">Market is quiet</h3>
                                            <p className="text-zinc-400">No players have listed their passes yet.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                            {filteredMarketplace.map((l, index) => (
                                                <div key={l.id} className="animate-fade-in-up" style={{ animationDelay: (index * 100) + "ms" }}>
                                                    <PromotionalCardVIP
                                                        skillTier={l.cardInstance.skillTier as any}
                                                        tierType={l.cardInstance.tierType as any}
                                                        status="LISTED"
                                                        valueCents={l.priceCents}
                                                        currency={l.currency}
                                                        verificationCode={l.cardInstance.verificationCode}
                                                        actionButton={
                                                            <Button
                                                                size="sm"
                                                                onClick={() => handleBuyListing(l.id, l.priceCents, l.cardInstance)}
                                                                disabled={isProcessing === l.id}
                                                                className="rounded-xl h-10 px-5 font-black bg-emerald-500 text-black hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all w-full md:w-auto"
                                                            >
                                                                {isProcessing === l.id ? (
                                                                    <Loader2 className="size-4 animate-spin" />
                                                                ) : (
                                                                    <>
                                                                        <ShoppingCart className="mr-2 size-4" />
                                                                        Buy from Player
                                                                    </>
                                                                )}
                                                            </Button>
                                                        }
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* Checkout Modal */}
                <Dialog open={!!checkout} onOpenChange={(o) => !o && setCheckout(null)}>
                    <DialogContent className="max-w-4xl p-0 rounded-[2.5rem] overflow-hidden bg-[#111] border-white/10 shadow-2xl">
                        <div className="flex flex-col md:flex-row h-full">
                            {/* Left Side: Asset Preview */}
                            <div className="md:w-5/12 bg-black/50 p-8 md:p-12 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-white/10 relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5 pointer-events-none mix-blend-overlay" />
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
                                
                                <div className="relative z-10 w-full max-w-[280px] mb-8 animate-float">
                                    {checkout?.cardData && (
                                        <PromotionalCardVIP
                                            skillTier={checkout.cardData.skillTier as any}
                                            tierType={checkout.cardData.tierType as any}
                                            status="OWNED"
                                            valueCents={checkout.cents}
                                            currency={checkout.cardData.currency || "USD"}
                                            verificationCode={checkout.cardData.verificationCode || "SECURE_MINT"}
                                        />
                                    )}
                                </div>
                                <div className="relative z-10 text-center space-y-2">
                                    <h3 className="font-bold text-white flex items-center justify-center gap-2">
                                        <ShieldCheck className="size-4 text-indigo-400" />
                                        Secure Transaction
                                    </h3>
                                    <p className="text-xs text-zinc-400 max-w-[200px] mx-auto">
                                        Asset will be transferred instantly to your Vault upon payment completion.
                                    </p>
                                </div>
                            </div>

                            {/* Right Side: Payment Form */}
                            <div className="md:w-7/12 p-8 md:p-12 flex flex-col bg-[#111]">
                                <DialogHeader className="mb-8 text-left">
                                    <DialogTitle className="text-3xl font-black font-heading tracking-tight text-white flex items-center gap-3">
                                        <Lock className="size-6 text-indigo-400" />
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
                                                appearance: { theme: 'night' } 
                                            }}
                                        >
                                            <StoreCardPaymentForm
                                                clientSecret={checkout.clientSecret}
                                                amountLabel={`$${(checkout.cents / 100).toFixed(2)}`}
                                                onDone={() => setCheckout(null)}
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

// Ensure ShoppingCart is imported
import { ShoppingCart } from "lucide-react";
