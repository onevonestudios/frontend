"use client";

import { useState } from "react";
import Link from "next/link";
import { 
    ShoppingBag, 
    ArrowLeft, 
    Rocket, 
    CreditCard, 
    Shirt, 
    Gem,
    Star,
    Sparkles,
    Lock
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function StorePage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/store"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div>
                                <h1 className="text-3xl font-black font-heading tracking-tight flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <ShoppingBag className="size-6" />
                                    </div>
                                    Store
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Unlock premium features, exclusive merchandise, and more.
                                </p>
                            </div>
                        </div>

                        {/* Coming Soon Hero */}
                        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-8 md:p-16 text-white shadow-2xl shadow-indigo-500/20 group min-h-[500px] flex flex-col items-center justify-center text-center">
                            {/* Animated Background */}
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20 pointer-events-none" />
                            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/10 blur-[120px] rounded-full pointer-events-none group-hover:bg-white/15 transition-colors duration-1000" />
                            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-black/20 blur-[100px] rounded-full pointer-events-none" />
                            
                            {/* Floating Icons Animation */}
                            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                                <Gem className="absolute top-20 left-20 size-12 text-white animate-bounce duration-[3000ms]" />
                                <Shirt className="absolute bottom-32 right-32 size-16 text-white animate-bounce duration-[4000ms] delay-500" />
                                <Star className="absolute top-40 right-1/4 size-8 text-yellow-300 animate-pulse" />
                            </div>

                            <div className="relative z-10 max-w-2xl mx-auto space-y-8">
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-sm font-bold uppercase tracking-[0.2em] shadow-lg animate-fade-in">
                                    <Rocket className="size-4" />
                                    Launching Soon
                                </div>
                                
                                <h2 className="text-5xl md:text-7xl font-black font-heading tracking-tighter leading-none drop-shadow-2xl">
                                    Something <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60">Epic</span> is Coming
                                </h2>
                                
                                <p className="text-lg md:text-xl text-indigo-100 font-medium leading-relaxed max-w-lg mx-auto">
                                    We're building a marketplace for exclusive gear, digital collectibles, and premium memberships. Get ready to level up.
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/20 transition-all group/item cursor-default">
                                        <div className="size-12 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover/item:scale-110 transition-transform">
                                            <Gem className="size-6 text-white" />
                                        </div>
                                        <h3 className="font-bold text-white mb-1">Premium</h3>
                                        <p className="text-xs text-indigo-200">Exclusive perks & badges</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/20 transition-all group/item cursor-default">
                                        <div className="size-12 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover/item:scale-110 transition-transform">
                                            <Shirt className="size-6 text-white" />
                                        </div>
                                        <h3 className="font-bold text-white mb-1">Merch</h3>
                                        <p className="text-xs text-indigo-200">Official apparel & gear</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/20 transition-all group/item cursor-default">
                                        <div className="size-12 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover/item:scale-110 transition-transform">
                                            <Sparkles className="size-6 text-white" />
                                        </div>
                                        <h3 className="font-bold text-white mb-1">Boosts</h3>
                                        <p className="text-xs text-indigo-200">Profile customization</p>
                                    </div>
                                </div>

                                <div className="pt-8">
                                    <Button 
                                        asChild 
                                        size="lg" 
                                        className="h-14 px-8 rounded-2xl bg-white text-indigo-600 hover:bg-indigo-50 font-black tracking-wide shadow-xl shadow-black/20 hover:scale-105 transition-all text-base border-none"
                                    >
                                        <Link href="/dashboard">
                                            <ArrowLeft className="mr-2 size-5" />
                                            Return to Arena
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Sneak Peek / Teaser Grid (Optional: for when store has categories but items are locked) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 pointer-events-none select-none grayscale-[0.5]">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="rounded-[2rem] border border-border/50 bg-card/50 p-6 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="size-16 rounded-2xl bg-muted animate-pulse" />
                                        <div className="space-y-2">
                                            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                                            <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                                        </div>
                                    </div>
                                    <Lock className="size-5 text-muted-foreground" />
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
