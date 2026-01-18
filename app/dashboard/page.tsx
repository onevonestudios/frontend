"use client";

import Link from "next/link";
import {
    Gamepad2, LayoutDashboard, Trophy, Calendar, Settings, BarChart3,
    ShoppingBag, Search, Wallet, Bell, Video, Eye
} from "lucide-react";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true, href: "/dashboard" },
    { icon: Trophy, label: "My Leagues", active: false, href: "/leagues" },
    { icon: Calendar, label: "Match Schedule", active: false, href: "/champions-league" },
    { icon: Settings, label: "Stream Settings", active: false, href: "/profile" },
    { icon: BarChart3, label: "Leaderboards", active: false, href: "/tournament-bracket" },
    { icon: ShoppingBag, label: "Store", active: false, href: "#" },
];

const leagues = [
    {
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop",
        title: "oneVone Champions",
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
        title: "oneVone Pro Elite",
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
    return (
        <div className="flex h-screen overflow-hidden bg-muted/30">
            {/* Sidebar */}
            <aside className="w-64 flex flex-col border-r border-border/50 bg-card/80 backdrop-blur-md">
                {/* Logo */}
                <div className="p-6 flex items-center gap-3">
                    <div className="size-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-md">
                        <Gamepad2 className="size-5" />
                    </div>
                    <h2 className="text-xl font-bold tracking-tight">
                        <span className="italic">oneVone</span> <span className="font-light">Play</span>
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
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Current Rank</p>
                        <p className="text-lg font-bold text-foreground mb-2">Elite Tier #42</p>
                        <div className="w-full bg-background/50 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full w-[75%] rounded-full" />
                        </div>
                    </div>
                    <button className="w-full py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-bold text-sm transition-all shadow-md">
                        Upgrade Pro
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {/* Header */}
                <header className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 bg-card/60 backdrop-blur-lg border-b border-border/30">
                    <div className="flex items-center gap-6">
                        <h1 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">oneVone Play Dashboard</h1>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                            <input
                                className="bg-card border border-border/50 rounded-xl py-2 pl-10 pr-4 text-sm w-72 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                placeholder="Search leagues, players..."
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
                                <p className="text-sm font-bold">ProPlayer_01</p>
                                <p className="text-[10px] text-primary font-extrabold uppercase tracking-wider">Online</p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent border-2 border-primary shadow-md" />
                        </div>
                    </div>
                </header>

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
                                    <span className="text-muted-foreground text-xs font-semibold">oneVone Elite Division</span>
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
            </main>

            {/* Right Sidebar */}
            <aside className="w-80 border-l border-border/50 bg-card/60 backdrop-blur-md p-6 overflow-y-auto flex flex-col gap-8">
                {/* Personal Stats */}
                <section>
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Personal Stats</h3>
                    <div className="bg-card rounded-2xl p-5 border border-border/30 shadow-sm space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-muted-foreground">Total Matches</span>
                            <span className="text-sm font-bold">1,248</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-muted-foreground">Win Rate</span>
                            <span className="text-sm font-bold text-primary">68.4%</span>
                        </div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold mb-3">Recent Form</p>
                            <div className="flex gap-2">
                                {recentForm.map((result, i) => (
                                    <div
                                        key={i}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${result === "W"
                                            ? "bg-primary/20 text-primary"
                                            : "bg-accent/20 text-accent"
                                            }`}
                                    >
                                        {result}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Community Live */}
                <section className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Community Live</h3>
                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                            <span className="text-[9px] font-extrabold text-accent uppercase">124 Live</span>
                        </span>
                    </div>
                    <div className="space-y-6">
                        {liveStreams.map((stream) => (
                            <div key={stream.title} className="group cursor-pointer">
                                <div className="relative aspect-video rounded-2xl overflow-hidden mb-3 shadow-md">
                                    <img
                                        alt="Stream preview"
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        src={stream.image}
                                    />
                                    <div className="absolute top-3 left-3 bg-accent text-[8px] font-bold px-2 py-0.5 rounded-full text-accent-foreground uppercase">
                                        Live
                                    </div>
                                    <div className="absolute bottom-3 left-3 bg-card/80 backdrop-blur-sm text-[9px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                                        <Eye className="size-3" /> {stream.viewers}
                                    </div>
                                </div>
                                <p className="text-xs font-bold line-clamp-1 group-hover:text-accent transition-colors">
                                    {stream.title}
                                </p>
                                <p className="text-[10px] text-muted-foreground mt-1 font-medium">{stream.channel}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </aside>
        </div>
    );
};

export default Dashboard;
