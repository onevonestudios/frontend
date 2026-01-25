"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Gamepad2, Search, Bell, Layers, Trophy, Award, Filter, RefreshCw, ChevronDown
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

const liveStreams = [
    {
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=225&fit=crop",
        title: "Grand Finals: SniperElite vs DarkKnight",
        channel: "oneVone Elite League",
        viewers: "1.2k",
    },
    {
        image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=400&h=225&fit=crop",
        title: "FC 25 Meta Tactics Tutorial - Live",
        channel: "Coach_Zizou",
        viewers: "850",
    },
    {
        image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=225&fit=crop",
        title: "Global Qualifier: Group Stage A",
        channel: "oneVone Play Official",
        viewers: "3.4k",
    },
];

const recentForm = ["W", "W", "L", "W", "W"];

const tiers = [
    { icon: Layers, label: "All Leagues", count: 142, active: true },
    { icon: Trophy, label: "Elite Tier", active: false },
    { icon: Award, label: "Pro Tier", active: false },
];

const leagues = [
    {
        tier: "Elite Tier",
        tierColor: "bg-purple-100 text-purple-600",
        bgColor: "bg-purple-50",
        title: "ELITE",
        titleColor: "text-purple-400/30",
        labelColor: "text-purple-600",
        prize: "$2,500",
        entry: "$120",
        capacity: 18,
        total: 20,
        live: true,
        buttonStyle: "bg-foreground text-background hover:bg-foreground/90",
        buttonText: "Join Elite League",
    },
    {
        tier: "Pro Tier",
        tierColor: "bg-orange-100 text-orange-600",
        bgColor: "bg-orange-50",
        title: "PRO",
        titleColor: "text-orange-400/30",
        labelColor: "text-orange-600",
        prize: "$800",
        entry: "$45",
        capacity: 12,
        total: 20,
        buttonStyle: "bg-muted text-foreground hover:bg-muted/80 border border-border/50",
        buttonText: "Join Pro League",
    },
    {
        tier: "Entry Tier",
        tierColor: "bg-emerald-100 text-emerald-600",
        bgColor: "bg-emerald-50",
        title: "ENTRY",
        titleColor: "text-emerald-500/30",
        labelColor: "text-emerald-600",
        prize: "$150",
        entry: "FREE",
        entrySpecial: true,
        capacity: 19,
        total: 20,
        popular: true,
        subtitle: "Community Open",
        buttonStyle: "bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-100",
        buttonText: "Claim Free Spot",
        urgency: "Only 1 spot left!",
    },
    {
        tier: "Semi-Pro",
        tierColor: "bg-rose-100 text-rose-400",
        bgColor: "bg-rose-50",
        title: "SEMI",
        titleColor: "text-rose-400/30",
        labelColor: "text-rose-400",
        prize: "$350",
        entry: "$15",
        capacity: 6,
        total: 20,
        buttonStyle: "bg-muted text-foreground hover:bg-muted/80 border border-border/50",
        buttonText: "Join Semi-Pro",
    },
    {
        tier: "Junior Tier",
        tierColor: "bg-blue-100 text-blue-400",
        bgColor: "bg-blue-50",
        title: "JUNIOR",
        titleColor: "text-blue-400/30",
        labelColor: "text-blue-400",
        prize: "$200",
        entry: "$10",
        capacity: 14,
        total: 20,
        buttonStyle: "bg-muted text-foreground hover:bg-muted/80 border border-border/50",
        buttonText: "Join League",
    },
];

const LeagueDiscovery = () => {
    // Fetch current user data
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();

    // Determine if user is new based on profile completeness
    const isNewUser = !user?.profile?.bio;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/leagues"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    {/* Content Section */}
                    <div className="flex min-h-screen">
                        {/* Sidebar Filters */}
                        <aside className="w-72 border-r border-border/50 bg-card p-8 flex flex-col gap-8 sticky top-0 h-[calc(100vh-73px)] overflow-y-auto hidden xl:flex">
                            <div className="flex flex-col gap-1">
                                <h1 className="text-lg font-bold font-heading">Filters</h1>
                                <p className="text-muted-foreground text-xs font-medium">Refine your discovery</p>
                            </div>

                            {/* Skill Tiers */}
                            <div className="flex flex-col gap-3">
                                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">Skill Tiers</p>
                                <div className="flex flex-col gap-2">
                                    {tiers.map((tier) => (
                                        <div
                                            key={tier.label}
                                            className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ${tier.active
                                                ? "bg-primary/10 text-primary border border-primary/30"
                                                : "text-muted-foreground hover:bg-muted"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <tier.icon className="size-5" />
                                                <p className={`text-sm ${tier.active ? "font-semibold" : "font-medium"}`}>{tier.label}</p>
                                            </div>
                                            {tier.count && (
                                                <span className="text-[10px] font-bold bg-primary/20 px-2 py-0.5 rounded-full">{tier.count}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Platform Filter */}
                            <div className="flex flex-col gap-2">
                                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">Platform</p>
                                <div className="relative">
                                    <select className="w-full rounded-xl border border-border/50 bg-muted h-11 px-4 appearance-none text-sm font-medium focus:ring-0 focus:border-primary">
                                        <option>Cross-play Enabled</option>
                                        <option>PC Only</option>
                                        <option>PlayStation 5</option>
                                        <option>Xbox Series X|S</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3 size-5 text-muted-foreground pointer-events-none" />
                                </div>
                            </div>

                            {/* Entry Fee Range */}
                            <div className="flex flex-col gap-4">
                                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">Entry Fee</p>
                                <div className="px-2 pt-2">
                                    <div className="relative h-1.5 w-full rounded-full bg-muted">
                                        <div className="absolute left-[20%] right-[30%] h-full bg-primary rounded-full" />
                                        <div className="absolute left-[20%] -top-1.5 size-4 rounded-full bg-card border-2 border-primary shadow-sm cursor-pointer" />
                                        <div className="absolute right-[30%] -top-1.5 size-4 rounded-full bg-card border-2 border-primary shadow-sm cursor-pointer" />
                                    </div>
                                    <div className="flex justify-between mt-4">
                                        <span className="text-[11px] font-bold">$10</span>
                                        <span className="text-[11px] font-bold">$250</span>
                                    </div>
                                </div>
                            </div>

                            <button className="mt-auto bg-foreground hover:bg-foreground/90 text-background text-sm font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg uppercase tracking-wider">
                                <Filter className="size-4" />
                                Apply Filters
                            </button>
                        </aside>

                        {/* Leagues Grid */}
                        <section className="flex-1 p-10 overflow-y-auto">
                            <div className="max-w-6xl mx-auto">
                                <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-10">
                                    <div>
                                        <h2 className="text-3xl font-bold mb-2 font-heading tracking-tight">League Discovery</h2>
                                        <p className="text-muted-foreground font-medium">Discover 20 active tournaments on oneVone Play</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Sort by:</span>
                                        <div className="flex bg-card border border-border/50 rounded-xl p-1 shadow-sm">
                                            <button className="px-5 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-primary/10 text-primary">Prize Pool</button>
                                            <button className="px-5 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg text-muted-foreground hover:text-foreground transition-colors">Start Date</button>
                                        </div>
                                    </div>
                                </div>

                                {/* League Cards Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                                    {leagues.map((league) => (
                                        <div
                                            key={league.title}
                                            className={`bg-card border rounded-[2rem] overflow-hidden shadow-md hover:-translate-y-1 hover:shadow-xl transition-all duration-300 relative ${league.popular ? "border-2 border-primary/30" : "border-border/50"
                                                }`}
                                        >
                                            {league.popular && (
                                                <div className="absolute -top-1 -right-1 overflow-hidden size-24 z-10">
                                                    <div className="bg-primary text-primary-foreground text-[9px] font-black py-1.5 w-[150%] text-center rotate-45 translate-x-4 translate-y-3 shadow-sm uppercase tracking-widest">
                                                        Popular
                                                    </div>
                                                </div>
                                            )}

                                            <div className={`relative h-40 ${league.bgColor} flex flex-col items-center justify-center`}>
                                                <div className="absolute top-5 left-5">
                                                    <span className={`bg-card/80 backdrop-blur-sm ${league.labelColor} text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider text-[8px]`}>
                                                        {league.tier}
                                                    </span>
                                                </div>
                                                {league.live && (
                                                    <div className="absolute top-5 right-5">
                                                        <span className="bg-accent/10 text-accent text-[9px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-tighter">
                                                            📹 LIVE
                                                        </span>
                                                    </div>
                                                )}
                                                <p className={`text-[10px] font-bold ${league.labelColor} uppercase tracking-[0.3em] mb-1`}>oneVone Play</p>
                                                <h3 className={`text-5xl font-black ${league.titleColor} leading-none font-heading`}>{league.title}</h3>
                                                {league.subtitle && (
                                                    <div className="absolute bottom-4">
                                                        <span className={`${league.labelColor} text-[10px] font-bold uppercase tracking-[0.2em] bg-card/40 px-3 py-1 rounded-full`}>
                                                            {league.subtitle}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="p-8">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div>
                                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Grand Prize</p>
                                                        <p className="text-3xl font-black">{league.prize}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${league.entrySpecial ? "text-primary" : "text-muted-foreground"}`}>
                                                            {league.entrySpecial ? "Special" : "Entry"}
                                                        </p>
                                                        <p className={`text-xl font-bold ${league.entrySpecial ? "text-primary font-black" : ""}`}>{league.entry}</p>
                                                    </div>
                                                </div>

                                                <div className="space-y-2 mb-8">
                                                    <div className="flex justify-between text-[11px] font-bold">
                                                        <span className="text-muted-foreground uppercase tracking-widest">Capacity</span>
                                                        <span className="text-primary">{league.capacity} / {league.total} Players</span>
                                                    </div>
                                                    <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${league.popular ? "bg-primary" : "bg-primary/60"}`}
                                                            style={{ width: `${(league.capacity / league.total) * 100}%` }}
                                                        />
                                                    </div>
                                                    {league.urgency && (
                                                        <p className="text-center text-[10px] text-accent font-bold uppercase tracking-wider mt-2">{league.urgency}</p>
                                                    )}
                                                </div>

                                                <Link href="/league/1" className="w-full">
                                                    <button className={`w-full font-bold py-4 rounded-2xl transition-all active:scale-[0.98] ${league.buttonStyle} uppercase tracking-wider text-sm`}>
                                                        {league.buttonText}
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Load More */}
                                <div className="flex justify-center mt-16 mb-12">
                                    <button className="px-10 py-4 bg-card hover:bg-muted text-foreground font-bold rounded-2xl border border-border/50 transition-all flex items-center gap-3 shadow-sm hover:shadow-md uppercase tracking-wider text-xs">
                                        <RefreshCw className="size-5" />
                                        Load More Leagues
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>
                </main>
{/* 
                <DashboardRightSidebar
                    isCollapsed={isRightCollapsed}
                    setIsCollapsed={setIsRightCollapsed}
                    isNewUser={isNewUser}
                    liveStreams={liveStreams}
                    recentForm={recentForm}
                /> */}
            </div>
        </RouteGuard>
    );
};

export default LeagueDiscovery;
