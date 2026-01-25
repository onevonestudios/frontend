"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, Settings, BarChart3,
    ShoppingBag, Search, Wallet, Bell, Video, Eye, ChevronLeft, ChevronRight, User
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { cn } from "@/lib/utils";
import { WelcomeJourney } from "@/components/dashboard/WelcomeJourney";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

const leagues = [
    {
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop",
        title: "oneVone Play Champions",
        subtitle: "Season 12 • Global",
        rank: "4th / 20",
        prize: "$500.00",
    },
    {
        image: "https://images.unsplash.com/photo-1493711662062-fa541f7f3d24?w=400&h=200&fit=crop",
        title: "Weekend Cup #84",
        subtitle: "Time Limited • Entry: $10",
        rank: "12th / 64",
        prize: "$1,200.00",
    },
    {
        image: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=400&h=200&fit=crop",
        title: "oneVone Play Pro Elite",
        subtitle: "Season 12 • Europe",
        rank: "82nd / 500",
        prize: "$2,500.00",
    },
];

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

const Dashboard = () => {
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
                    activePath="/dashboard"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    {isNewUser ? (
                        <WelcomeJourney />
                    ) : (
                        <div className="p-8 space-y-8">
                            {/* Upcoming Match Card */}
                            <section>
                                <div className="relative overflow-hidden rounded-3xl bg-card border border-border/30 p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-lg group">
                                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary/20 blur-[80px] rounded-full" />
                                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-accent/10 blur-[80px] rounded-full" />

                                    <div className="relative z-10 flex-1">
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className="px-3 py-1 rounded-full bg-primary/20 text-foreground text-[10px] font-bold uppercase tracking-widest">
                                                Upcoming Match
                                            </span>
                                            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                                            <span className="text-muted-foreground text-xs font-semibold">oneVone Play Elite Division</span>
                                        </div>
                                        <h2 className="text-3xl font-bold mb-2 font-heading">Next Match vs. X-Slayer_99</h2>
                                        <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
                                            Battle for the top spot in the weekly qualifier. Winner takes 250 points and advances to Semi-Finals.
                                        </p>
                                        <div className="flex items-center gap-4">
                                            <button className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold flex items-center gap-2 transition-all shadow-md">
                                                <Video className="size-5" />
                                                Go Live
                                            </button>
                                            <button className="px-6 py-3 bg-card hover:bg-muted text-foreground rounded-xl font-bold border border-border/50 shadow-sm transition-all">
                                                Lobby Info
                                            </button>
                                        </div>
                                    </div>

                                    {/* Countdown */}
                                    <div className="relative z-10 bg-card/60 backdrop-blur-md p-8 rounded-3xl border border-border/50 w-full max-w-xs shadow-lg">
                                        <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">
                                            Match Begins In
                                        </p>
                                        <div className="flex gap-4 justify-center">
                                            {[
                                                { value: "00", label: "Hrs" },
                                                { value: "14", label: "Min" },
                                                { value: "05", label: "Sec" },
                                            ].map((item) => (
                                                <div key={item.label} className="flex flex-col items-center">
                                                    <div className="w-14 h-14 bg-card flex items-center justify-center rounded-2xl border border-border/50 shadow-sm">
                                                        <p className="text-2xl font-bold">{item.value}</p>
                                                    </div>
                                                    <p className="text-[10px] mt-2 text-muted-foreground font-bold uppercase">{item.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Active Leagues */}
                            <section>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold flex items-center gap-2 font-heading">
                                        <Trophy className="size-5 text-accent" />
                                        Active Leagues
                                    </h3>
                                    <Link className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors" href="/leagues">
                                        View All
                                    </Link>
                                </div>
                                <div className="flex gap-6 overflow-x-auto pb-6">
                                    {leagues.map((league) => (
                                        <div
                                            key={league.title}
                                            className="flex-none w-72 bg-card rounded-3xl border border-border/30 overflow-hidden group hover:-translate-y-1 transition-all shadow-md"
                                        >
                                            <div
                                                className="h-32 w-full bg-cover bg-center"
                                                style={{ backgroundImage: `url('${league.image}')` }}
                                            />
                                            <div className="p-5">
                                                <h4 className="font-bold mb-1">{league.title}</h4>
                                                <p className="text-xs text-muted-foreground mb-4">{league.subtitle}</p>
                                                <div className="flex justify-between items-center text-sm mb-4">
                                                    <div>
                                                        <p className="text-[10px] uppercase text-muted-foreground font-bold">Rank</p>
                                                        <p className="font-bold">{league.rank}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[10px] uppercase text-muted-foreground font-bold">Prize Pool</p>
                                                        <p className="font-bold text-primary">{league.prize}</p>
                                                    </div>
                                                </div>
                                                <Link href="/league/1" className="w-full">
                                                    <button className="w-full py-2.5 bg-muted hover:bg-primary/20 text-foreground text-xs font-bold rounded-xl transition-colors">
                                                        Enter Hub
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}
                </main>

                <DashboardRightSidebar
                    isCollapsed={isRightCollapsed}
                    setIsCollapsed={setIsRightCollapsed}
                    isNewUser={isNewUser}
                    liveStreams={liveStreams}
                    recentForm={recentForm}
                />
            </div>
        </RouteGuard>
    );
};

export default Dashboard;
