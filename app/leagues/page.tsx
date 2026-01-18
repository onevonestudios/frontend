"use client";

import Link from "next/link";
import {
    Gamepad2, Search, Bell, Layers, Trophy, Award, Filter, RefreshCw, ChevronDown
} from "lucide-react";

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
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-border/50 bg-card/80 backdrop-blur-md px-10 py-4 sticky top-0 z-50">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="size-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                            <Gamepad2 className="size-5 text-primary-foreground" />
                        </div>
                        <h2 className="text-xl font-bold leading-tight tracking-tight">oneVone Play</h2>
                    </Link>
                    <div className="flex items-center gap-9">
                        <span className="text-primary text-sm font-semibold border-b-2 border-primary pb-1">Discover</span>
                        <Link href="/dashboard" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors cursor-pointer">My Entries</Link>
                        <Link href="/tournament-bracket" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors cursor-pointer">Rankings</Link>
                        <Link href="/rules" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors cursor-pointer">Support</Link>
                    </div>
                </div>
                <div className="flex flex-1 justify-end gap-6 items-center">
                    <div className="flex w-full max-w-64 items-stretch rounded-xl h-10 border border-border/50 bg-muted overflow-hidden">
                        <div className="text-muted-foreground flex items-center justify-center pl-4">
                            <Search className="size-5" />
                        </div>
                        <input
                            className="w-full border-none bg-transparent h-full placeholder:text-muted-foreground px-4 pl-2 text-sm focus:ring-0 focus:outline-none"
                            placeholder="Search leagues..."
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="flex items-center justify-center rounded-xl size-10 bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all border border-border/50">
                            <Bell className="size-5" />
                        </button>
                    </div>
                    <div className="flex items-center gap-3 pl-4 border-l border-border/50">
                        <div className="flex flex-col items-end">
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Pro Player</p>
                            <p className="text-sm font-bold">Alex_FC25</p>
                        </div>
                        <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent border border-primary/30 shadow-sm" />
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex min-h-screen">
                {/* Sidebar Filters */}
                <aside className="w-72 border-r border-border/50 bg-card p-8 flex flex-col gap-8 sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-lg font-bold">Filters</h1>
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

                    <button className="mt-auto bg-foreground hover:bg-foreground/90 text-background text-sm font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg">
                        <Filter className="size-4" />
                        Apply Filters
                    </button>
                </aside>

                {/* Leagues Grid */}
                <section className="flex-1 p-10 overflow-y-auto">
                    <div className="max-w-6xl mx-auto">
                        <div className="flex items-end justify-between mb-10">
                            <div>
                                <h2 className="text-3xl font-bold mb-2 font-heading">League Discovery</h2>
                                <p className="text-muted-foreground font-medium">Discover 20 active tournaments on oneVone Play</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Sort by:</span>
                                <div className="flex bg-card border border-border/50 rounded-xl p-1 shadow-sm">
                                    <button className="px-5 py-2 text-xs font-bold rounded-lg bg-primary/10 text-primary">Prize Pool</button>
                                    <button className="px-5 py-2 text-xs font-bold rounded-lg text-muted-foreground hover:text-foreground transition-colors">Start Date</button>
                                </div>
                            </div>
                        </div>

                        {/* League Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                                            <span className={`bg-card/80 backdrop-blur-sm ${league.labelColor} text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider`}>
                                                {league.tier}
                                            </span>
                                        </div>
                                        {league.live && (
                                            <div className="absolute top-5 right-5">
                                                <span className="bg-accent/10 text-accent text-[9px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                                                    📹 LIVE
                                                </span>
                                            </div>
                                        )}
                                        <p className={`text-[10px] font-bold ${league.labelColor} uppercase tracking-[0.3em] mb-1`}>oneVone Play</p>
                                        <h3 className={`text-5xl font-black ${league.titleColor} leading-none`}>{league.title}</h3>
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
                                            <button className={`w-full font-bold py-4 rounded-2xl transition-all active:scale-[0.98] ${league.buttonStyle}`}>
                                                {league.buttonText}
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Load More */}
                        <div className="flex justify-center mt-16 mb-12">
                            <button className="px-10 py-4 bg-card hover:bg-muted text-foreground font-bold rounded-2xl border border-border/50 transition-all flex items-center gap-3 shadow-sm hover:shadow-md">
                                <RefreshCw className="size-5" />
                                Load More Leagues
                            </button>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default LeagueDiscovery;
