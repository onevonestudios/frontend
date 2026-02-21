"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, Settings, BarChart3,
    ShoppingBag, Search, Wallet, Bell
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { WelcomeJourney } from "@/components/dashboard/WelcomeJourney";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true, href: "/dashboard" },
    { icon: Trophy, label: "My Leagues", active: false, href: "/leagues" },
    { icon: Calendar, label: "Match Schedule", active: false, href: "/champions-league" },
    { icon: Settings, label: "Stream Settings", active: false, href: "/profile" },
    { icon: BarChart3, label: "Leaderboards", active: false, href: "/tournament-bracket" },
    { icon: ShoppingBag, label: "Store", active: false, href: "/store" },
];

const DashboardWelcomePage = () => {
    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                {/* Sidebar */}
                <aside className="w-64 hidden lg:flex flex-col border-r border-border/50 bg-card/80 backdrop-blur-md">
                    {/* Logo */}
                    <div className="p-6 flex items-center gap-3">
                        <div className="size-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-md">
                            <Gamepad2 className="size-5" />
                        </div>
                        <h2 className="text-xl font-bold tracking-tight font-heading">
                            <span className="italic text-primary">oneVone</span> <span className="font-light">Play</span>
                        </h2>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 space-y-1 mt-4">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${item.active
                                    ? "bg-primary/20 text-foreground font-semibold shadow-sm"
                                    : "text-muted-foreground hover:text-foreground hover:bg-card"
                                    }`}
                            >
                                <item.icon className="size-5" />
                                <p className="text-sm">{item.label}</p>
                            </Link>
                        ))}
                    </nav>

                    {/* Rank Card & Upgrade */}
                    <div className="p-4 mt-auto border-t border-border/50">
                        <div className="bg-gradient-to-br from-primary/20 to-muted/50 p-4 rounded-2xl border border-border/30 mb-4 shadow-sm">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Onboarding Progress</p>
                            <p className="text-lg font-bold text-foreground mb-2">Getting Started</p>
                            <div className="w-full bg-background/50 h-2 rounded-full overflow-hidden">
                                <div className="bg-primary h-full w-[15%] rounded-full" />
                            </div>
                        </div>
                        <button className="w-full py-3 bg-primary text-white hover:bg-primary/90 rounded-xl font-bold text-sm transition-all shadow-md font-heading uppercase tracking-wider">
                            Join Discord
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    {/* Header */}
                    <header className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 bg-card/60 backdrop-blur-lg border-b border-border/30">
                        <div className="flex items-center gap-6">
                            <h1 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Player Onboarding</h1>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                                <input
                                    className="bg-card border border-border/50 rounded-xl py-2 pl-10 pr-4 text-sm w-72 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                    placeholder="Find players or help..."
                                    type="text"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 bg-card px-4 py-1.5 rounded-xl border border-border/50 shadow-sm">
                                <Wallet className="size-5 text-primary" />
                                <span className="text-sm font-bold">$1,250.00</span>
                            </div>
                            <button className="p-2 rounded-xl bg-card text-muted-foreground hover:text-foreground border border-border/50 shadow-sm transition-all">
                                <Bell className="size-5" />
                            </button>
                            <div className="h-8 w-px bg-border mx-2" />
                            <div className="flex items-center gap-3 pl-2">
                                <div className="text-right">
                                    <p className="text-sm font-bold">NewPlayer_01</p>
                                    <p className="text-[10px] text-primary font-extrabold uppercase tracking-wider">Starting Journey</p>
                                </div>
                                <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent-purple border-2 border-primary shadow-md" />
                            </div>
                        </div>
                    </header>

                    {/* Inner Component */}
                    <WelcomeJourney />
                </main>

                {/* Right Sidebar - Optional or simplified */}
                <aside className="w-80 hidden xl:flex border-l border-border/50 bg-card/60 backdrop-blur-md p-6 overflow-y-auto flex-col gap-8">
                    <section>
                        <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Support Hub</h3>
                        <div className="bg-card rounded-2xl p-5 border border-border/30 shadow-sm space-y-4">
                            <p className="text-sm text-muted-foreground">Welcome to oneVone Play! If you need any help getting started, our community is here for you.</p>
                            <div className="flex gap-2">
                                <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">FB</div>
                                <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">DC</div>
                                <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-primary font-bold text-[10px] cursor-pointer hover:bg-primary hover:text-white transition-all">TW</div>
                            </div>
                        </div>
                    </section>
                </aside>
            </div>
        </RouteGuard>
    );
};

export default DashboardWelcomePage;
