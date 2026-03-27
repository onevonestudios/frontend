"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    useGetMyPromotionalCardsQuery,
    useCreateMarketplaceListingMutation,
    useCancelMarketplaceListingMutation,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

    const [createListing] = useCreateMarketplaceListingMutation();
    const [cancelListing] = useCancelMarketplaceListingMutation();

    const [listDialog, setListDialog] = useState<{ cardId: string; minCents: number } | null>(null);
    const [listPrice, setListPrice] = useState("");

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
                                                    skillTier={c.skillTier as any}
                                                    tierType={c.tierType as any}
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
                                                                onClick={() =>
                                                                    setListDialog({
                                                                        cardId: c.id,
                                                                        minCents: Math.ceil((c.valueCents * 105) / 100),
                                                                    })
                                                                }
                                                            >
                                                                Sell Pass
                                                            </Button>
                                                        ) : c.status === "LISTED" ? (
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                className="rounded-xl font-bold uppercase tracking-widest text-xs h-10 px-6 hover:scale-105 transition-transform backdrop-blur-md bg-red-500/80 hover:bg-red-600 text-white border border-red-400/50"
                                                                onClick={async () => {
                                                                    if (dummyGuard()) return;
                                                                    try {
                                                                        await cancelListing(c.id).unwrap();
                                                                        toast.success("Listing cancelled successfully");
                                                                    } catch {
                                                                        toast.error("Failed to cancel listing");
                                                                    }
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
                        if (!o) setListDialog(null);
                    }}
                >
                    <DialogContent className="sm:max-w-md rounded-[2rem] p-0 overflow-hidden border-border/50">
                        <div className="p-8 bg-card relative z-0">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none -z-10" />
                            
                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-black font-heading">List VIP Pass</DialogTitle>
                                <p className="text-muted-foreground text-sm">
                                    Set your price for the community marketplace. The minimum price includes platform fees to prevent loss.
                                </p>
                            </DialogHeader>
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <Label htmlFor="price" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Asking Price (Cents)</Label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
                                        <Input
                                            id="price"
                                            type="number"
                                            min={listDialog?.minCents ?? 0}
                                            value={listPrice}
                                            onChange={(e) => setListPrice(e.target.value)}
                                            className="pl-8 h-14 rounded-2xl text-lg font-bold bg-background border-border/50 focus-visible:ring-primary/20"
                                            placeholder={"Min " + (listDialog?.minCents ?? 0)}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground text-right">
                                        Minimum allowed: <span className="font-bold text-foreground">{listDialog?.minCents}</span>¢
                                    </p>
                                </div>
                                <Button
                                    size="lg"
                                    className="w-full rounded-2xl h-14 font-black tracking-wide text-base shadow-xl shadow-primary/20"
                                    onClick={async () => {
                                        if (!listDialog) return;
                                        if (dummyGuard()) return;
                                        const cents = parseInt(listPrice, 10);
                                        if (Number.isNaN(cents) || cents < listDialog.minCents) {
                                            toast.error("Minimum price is " + listDialog.minCents + " cents");
                                            return;
                                        }
                                        try {
                                            await createListing({
                                                cardInstanceId: listDialog.cardId,
                                                priceCents: cents,
                                            }).unwrap();
                                            toast.success("Pass successfully listed on marketplace");
                                            setListDialog(null);
                                            setListPrice("");
                                        } catch {
                                            toast.error("Failed to process listing");
                                        }
                                    }}
                                >
                                    Confirm Listing
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </RouteGuard>
    );
}
