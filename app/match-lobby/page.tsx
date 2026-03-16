"use client";

import Link from "next/link";
import {
    Gamepad2, Bell, Link2, Layers, Gauge, CheckCircle, Play, Send,
    Smile, Flag, ChevronRight
} from "lucide-react";

const chatMessages = [
    { user: "Elite_Striker_99", time: "14:02", message: "Ready when you are. Using London server?", isMe: true },
    { user: "Nightmare_FC", time: "14:03", message: "Yeah, London is fine. Just finishing my bitrate test.", isMe: false },
    { user: "Elite_Striker_99", time: "14:05", message: "Perfect. GLHF!", isMe: true },
];

const streamingChecklist = [
    { icon: Link2, label: "Twitch Integrated", status: "complete" },
    { icon: Layers, label: "Overlay Stats Active", status: "complete" },
    { icon: Gauge, label: "Bitrate & Latency Test", status: "pending" },
];

const regulations = [
    { label: "Match Settings", content: "6 Min Halves, Tactical Defending, Competitive Preset Only." },
    { label: "Auto-Dispute", content: "Detection of network tampering triggers instant automated review." },
    { label: "Recording", content: "Local clip backup mandatory for prize payouts over $100." },
];

const MatchLobby = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/10">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-border/30 px-10 py-4 bg-card/40 backdrop-blur-xl sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center size-10 rounded-xl bg-gradient-to-tr from-primary to-accent text-primary-foreground shadow-sm">
                        <Gamepad2 className="size-5" />
                    </div>
                    <div className="flex flex-col">
                        <Link href="/" className="text-foreground text-xl font-extrabold leading-tight tracking-tight">
                            oneVone <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Studios</span>
                        </Link>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground">Match Lobby</span>
                    </div>
                </div>
                <div className="flex flex-1 justify-end gap-8">
                    <div className="flex items-center gap-9">
                        <Link href="/leagues" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors">Leagues</Link>
                        <span className="text-primary text-sm font-semibold border-b-2 border-primary">My Lobby</span>
                        <Link href="/leaderboards" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors">Leaderboards</Link>
                        <span className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors cursor-pointer">Earnings</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-card/60 shadow-sm text-muted-foreground hover:text-primary transition-colors border border-border/30">
                            <Bell className="size-5" />
                        </button>
                        <div className="flex items-center gap-3 pl-4 border-l border-border">
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-bold">Elite_Striker_99</span>
                                <span className="text-[10px] font-bold text-accent">$1,240.50</span>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-accent ring-4 ring-card shadow-sm" />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-[1400px] mx-auto w-full px-6 py-10">
                {/* Breadcrumb & Status */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex flex-wrap gap-2 items-center">
                        <Link href="/leagues" className="text-muted-foreground text-sm font-medium hover:text-primary">FC 25 Paid League</Link>
                        <ChevronRight className="size-4 text-muted-foreground" />
                        <span className="text-foreground text-sm font-medium">Lobby ID #992-001X</span>
                        <span className="ml-4 px-3 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/30">
                            Synchronized
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-border/30">
                            <span className="size-2 rounded-full bg-accent animate-pulse" />
                            <span className="text-xs font-bold">Streaming: LIVE</span>
                        </div>
                        <div className="text-muted-foreground text-sm font-mono bg-card/50 px-3 py-1 rounded-full border border-border/30">
                            ENTRY: $25.00
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Main Column */}
                    <div className="col-span-12 lg:col-span-9 flex flex-col gap-8">
                        {/* Match Header Card */}
                        <div className="bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl p-10 flex flex-col items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10 pointer-events-none bg-gradient-to-tr from-primary via-accent/50 to-accent" />
                            <h1 className="text-foreground tracking-tight text-4xl font-extrabold leading-tight mb-2 z-10 font-heading">
                                Tier 1 Elite Matchup
                            </h1>
                            <p className="text-muted-foreground mb-8 z-10 font-medium">
                                Grand Prize: <span className="text-foreground font-bold">$1,200.00 USD</span> • Automated Verification
                            </p>

                            {/* Countdown */}
                            <div className="flex gap-6 z-10">
                                {[
                                    { value: "00", label: "Hours", highlight: false },
                                    { value: "12", label: "Minutes", highlight: true },
                                    { value: "45", label: "Seconds", highlight: false },
                                ].map((item) => (
                                    <div key={item.label} className="flex flex-col items-center gap-3">
                                        <div className={`flex h-20 w-20 items-center justify-center rounded-2xl shadow-md ${item.highlight ? "bg-primary" : "bg-card border border-border/50"
                                            }`}>
                                            <p className={`text-3xl font-bold ${item.highlight ? "text-primary-foreground" : "text-foreground"}`}>
                                                {item.value}
                                            </p>
                                        </div>
                                        <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-[0.2em]">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Players VS Section */}
                        <div className="flex items-center justify-between gap-6 py-4 px-2 relative">
                            {/* Player 1 */}
                            <div className="flex-1 bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl p-8 flex flex-col items-center relative">
                                <div className="absolute top-6 right-6 flex items-center gap-2">
                                    <span className="size-2.5 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.8)]" />
                                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Ready</span>
                                </div>
                                <div className="size-28 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 ring-8 ring-primary/10 mb-6 shadow-inner flex items-center justify-center">
                                    <div className="size-24 rounded-full bg-gradient-to-br from-primary to-accent" />
                                </div>
                                <h3 className="text-2xl font-bold mb-1">Elite_Striker_99</h3>
                                <p className="text-muted-foreground text-xs mb-6 font-medium">Rank: #14 | Level 88</p>
                                <div className="flex items-center gap-3 bg-card/40 px-4 py-3 rounded-xl w-full justify-center border border-border/30">
                                    <div className="size-10 bg-primary/20 rounded-lg" />
                                    <span className="text-sm font-bold uppercase tracking-wide">Real Madrid CF</span>
                                </div>
                            </div>

                            {/* VS Badge */}
                            <div className="z-20 -mx-8 size-20 rounded-full bg-card flex items-center justify-center border-8 border-muted shadow-xl">
                                <span className="text-2xl font-black italic tracking-tighter text-primary">VS</span>
                            </div>

                            {/* Player 2 */}
                            <div className="flex-1 bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl p-8 flex flex-col items-center relative">
                                <div className="absolute top-6 left-6 flex items-center gap-2">
                                    <span className="size-2.5 rounded-full bg-orange-300" />
                                    <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">Awaiting</span>
                                </div>
                                <div className="size-28 rounded-full bg-muted ring-8 ring-muted/50 mb-6 flex items-center justify-center">
                                    <div className="size-24 rounded-full bg-gradient-to-br from-muted-foreground/30 to-muted-foreground/50" />
                                </div>
                                <h3 className="text-2xl font-bold mb-1">Nightmare_FC</h3>
                                <p className="text-muted-foreground text-xs mb-6 font-medium">Rank: #29 | Level 74</p>
                                <div className="flex items-center gap-3 bg-card/40 px-4 py-3 rounded-xl w-full justify-center border border-border/30">
                                    <div className="size-10 bg-accent/20 rounded-lg" />
                                    <span className="text-sm font-bold uppercase tracking-wide">Paris SG</span>
                                </div>
                            </div>
                        </div>

                        {/* Streaming Checklist & Start Match */}
                        <div className="grid grid-cols-2 gap-8">
                            <div className="bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl p-8">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-2">
                                    <Layers className="size-4" />
                                    Streaming Checklist
                                </h4>
                                <div className="space-y-4">
                                    {streamingChecklist.map((item) => (
                                        <div key={item.label} className="flex items-center justify-between p-4 rounded-xl bg-card/40 border border-border/30">
                                            <div className="flex items-center gap-3">
                                                <item.icon className="size-5 text-primary" />
                                                <span className="text-sm font-semibold">{item.label}</span>
                                            </div>
                                            {item.status === "complete" ? (
                                                <CheckCircle className="size-6 text-primary" />
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-muted-foreground font-bold uppercase">Pending</span>
                                                    <span className="size-2 rounded-full bg-orange-300" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col justify-center gap-6">
                                <button className="w-full py-8 rounded-2xl bg-accent text-accent-foreground font-extrabold text-2xl uppercase tracking-[0.15em] shadow-lg shadow-accent/30 hover:shadow-accent/50 transition-all transform hover:-translate-y-1 opacity-60 cursor-not-allowed flex flex-col items-center justify-center">
                                    <div className="flex items-center gap-3">
                                        <Play className="size-8" />
                                        Start Match
                                    </div>
                                    <span className="text-[10px] mt-2 font-bold opacity-80">Awaiting Nightmare_FC</span>
                                </button>
                                <p className="text-center text-xs text-muted-foreground font-medium px-8 leading-relaxed">
                                    Results are <span className="text-primary font-bold uppercase tracking-wider">automatically recorded</span> from the stream via oneVoneStudios proprietary API.
                                </p>
                            </div>
                        </div>

                        {/* League Regulations */}
                        <div className="bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl p-8">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-2">
                                <Flag className="size-4" />
                                League Regulations
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {regulations.map((reg) => (
                                    <div key={reg.label} className="p-5 rounded-xl bg-card/30 border border-border/30">
                                        <p className="text-primary text-[10px] font-black mb-2 uppercase tracking-tighter">{reg.label}</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed font-medium">{reg.content}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chat Sidebar */}
                    <div className="col-span-12 lg:col-span-3 flex flex-col h-[850px] bg-card/60 backdrop-blur-md border border-border/30 shadow-lg rounded-2xl overflow-hidden">
                        <div className="p-5 border-b border-border/30 flex items-center justify-between bg-card/40">
                            <h4 className="text-xs font-bold uppercase tracking-widest">Lobby Chat</h4>
                            <span className="text-[10px] bg-primary/10 px-2 py-0.5 rounded-full text-primary font-bold">2 Connected</span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 space-y-5">
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex flex-col gap-1.5 ${msg.isMe ? "" : "items-end"}`}>
                                    <div className="flex items-center gap-2">
                                        {msg.isMe && <span className="text-[10px] font-bold text-primary">{msg.user}</span>}
                                        <span className="text-[10px] text-muted-foreground font-medium">{msg.time}</span>
                                        {!msg.isMe && <span className="text-[10px] font-bold text-muted-foreground">{msg.user}</span>}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-sm shadow-sm border ${msg.isMe
                                        ? "bg-card rounded-tl-none border-border/30"
                                        : "bg-primary/10 rounded-tr-none border-primary/20 font-medium"
                                        }`}>
                                        {msg.message}
                                    </div>
                                </div>
                            ))}
                            <div className="flex justify-center pt-4">
                                <span className="text-[10px] uppercase font-bold tracking-tighter text-muted-foreground px-4 py-1.5 border border-border/30 rounded-full bg-card/40">
                                    oneVone Bot Monitoring Active
                                </span>
                            </div>
                        </div>

                        <div className="p-5 bg-card/40 border-t border-border/30">
                            <div className="relative">
                                <input
                                    className="w-full bg-card border border-border/50 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-12 placeholder:text-muted-foreground"
                                    placeholder="Send a message..."
                                    type="text"
                                />
                                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:text-primary/70 transition-colors">
                                    <Send className="size-5" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between mt-4 px-1">
                                <button className="text-muted-foreground hover:text-primary transition-colors">
                                    <Smile className="size-5" />
                                </button>
                                <button className="text-[10px] font-bold text-muted-foreground uppercase hover:text-foreground transition-colors flex items-center gap-1.5">
                                    <Flag className="size-4" />
                                    Call Admin
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="mt-auto border-t border-border/30 py-10 px-10 flex flex-col items-center justify-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-10">
                    <a className="text-xs font-semibold hover:text-primary transition-colors" href="#">Payment Safety</a>
                    <a className="text-xs font-semibold hover:text-primary transition-colors" href="#">Platform Rules</a>
                    <a className="text-xs font-semibold hover:text-primary transition-colors" href="#">Privacy Policy</a>
                    <a className="text-xs font-semibold hover:text-primary transition-colors" href="#">Support</a>
                </div>
                <p className="text-[10px] tracking-[0.2em] font-bold uppercase opacity-50">
                    © 2024 oneVoneStudios | Competitive Gaming Infrastructure v4.2.0
                </p>
            </footer>
        </div>
    );
};

export default MatchLobby;
