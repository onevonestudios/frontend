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

const players = [
    { name: "Elite_Striker_99", initials: "ES", status: "Ready", rank: 14, level: 88, team: "Real Madrid CF", tint: "bg-[#baf4e8]" },
    { name: "Nightmare_FC", initials: "NF", status: "Awaiting", rank: 29, level: 74, team: "Paris SG", tint: "bg-[#e3d8ff]" },
];

const MatchLobby = () => {
    return (
        <div className="min-h-screen bg-white text-[#101d30]">
            {/* Header */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-4 py-4 sm:px-8">
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center size-10 rounded-xl bg-[#101d30] text-[#baf4e8]">
                        <Gamepad2 className="size-5" />
                    </div>
                    <div className="flex flex-col">
                        <Link href="/" className="text-foreground text-xl font-extrabold leading-tight tracking-tight">
                            oneVone <span className="text-teal-700">Studios</span>
                        </Link>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground">Match Lobby</span>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 lg:gap-8">
                    <div className="flex flex-wrap items-center gap-3 sm:gap-7">
                        <Link href="/leagues" className="text-muted-foreground hover:text-teal-800 text-sm font-medium transition-colors">Leagues</Link>
                        <span className="text-teal-800 text-sm font-semibold border-b-2 border-primary">My Lobby</span>
                        <Link href="/leaderboards" className="text-muted-foreground hover:text-teal-800 text-sm font-medium transition-colors">Leaderboards</Link>
                        <span className="text-muted-foreground hover:text-teal-800 text-sm font-medium transition-colors cursor-pointer">Earnings</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button aria-label="Notifications" className="flex items-center justify-center rounded-lg h-10 w-10 bg-card/60 shadow-sm text-muted-foreground hover:text-teal-800 transition-colors border border-border/30">
                            <Bell className="size-5" />
                        </button>
                        <div className="flex items-center gap-3 pl-4 border-l border-border">
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-bold">Elite_Striker_99</span>
                                <span className="text-[10px] font-bold text-teal-800">$1,240.50</span>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-[#baf4e8]" />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8">
                {/* Breadcrumb & Status */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2 items-center">
                        <Link href="/leagues" className="text-muted-foreground text-sm font-medium hover:text-teal-800">FC 25 Paid League</Link>
                        <ChevronRight className="size-4 text-muted-foreground" />
                        <span className="text-foreground text-sm font-medium">Lobby ID #992-001X</span>
                        <span className="px-3 py-1 rounded-full bg-[#baf4e8] text-teal-900 text-[10px] font-bold uppercase tracking-widest border border-primary/30">
                            Synchronized
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-border/30">
                            <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                            <span className="text-xs font-bold">Streaming: LIVE</span>
                        </div>
                        <div className="text-muted-foreground text-xs font-bold bg-[#e3d8ff] px-3 py-1 rounded-full border border-border/30">
                            ENTRY: $25.00
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    {/* Main Column */}
                    <div className="flex min-w-0 flex-col gap-5">
                        {/* Match Header Card */}
                        <section className="rounded-[22px] bg-[#101d30] px-4 py-7 text-center text-white sm:p-9">
                            <h1 className="text-3xl font-extrabold normal-case leading-tight tracking-[-.065em] sm:text-5xl">
                                Tier 1 Elite Matchup<span className="text-primary">.</span>
                            </h1>
                            <p className="mt-2 text-sm text-slate-300">
                                Grand Prize: <strong className="text-white">$1,200.00 USD</strong> • Automated Verification
                            </p>
                            <dl className="mt-6 flex justify-center gap-3 sm:gap-6">
                                {[
                                    { value: "00", label: "Hours" },
                                    { value: "12", label: "Minutes" },
                                    { value: "45", label: "Seconds" },
                                ].map(({ value, label }) => (
                                    <div key={label} className="flex flex-col-reverse items-center gap-2">
                                        <dt className="text-[10px] font-bold uppercase tracking-widest text-slate-300">{label}</dt>
                                        <dd className="grid size-16 place-items-center rounded-2xl bg-white/10 text-3xl font-extrabold tabular-nums text-[#baf4e8] sm:size-20 sm:text-4xl">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>

                        <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {players.map((player) => (
                                <section key={player.name} className={`overflow-hidden rounded-[20px] text-center ${player.tint}`}>
                                    <div className="bg-[repeating-linear-gradient(115deg,transparent_0_14px,#ffffff40_14px_24px)] bg-[length:28%_100%] bg-no-repeat p-5">
                                        <div className="mx-auto grid h-16 w-14 place-items-center bg-[#101d30] text-xl font-bold text-white [clip-path:polygon(50%_0,100%_14%,94%_68%,80%_84%,50%_100%,20%_84%,6%_68%,0_14%)]">
                                            {player.initials}
                                        </div>
                                        <h2 className="mt-2 text-xl font-extrabold normal-case tracking-[-.045em]">{player.name}</h2>
                                        <p className="text-xs font-medium">Rank: #{player.rank} | Level {player.level}</p>
                                    </div>
                                    <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#101d30]/40 bg-white/40 px-6 py-4 text-sm font-bold before:absolute before:-left-2 before:-top-2 before:size-4 before:rounded-full before:bg-white after:absolute after:-right-2 after:-top-2 after:size-4 after:rounded-full after:bg-white">
                                        {player.team}
                                        <span className="rounded-full bg-white px-3 py-1 text-[10px] uppercase tracking-widest">{player.status}</span>
                                    </div>
                                </section>
                            ))}
                            <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-[#101d30] text-sm font-bold italic text-white">VS</span>
                        </div>

                        {/* Streaming Checklist & Start Match */}
                        <div className="grid gap-5 xl:grid-cols-2">
                            <div className="rounded-[20px] border border-slate-200 p-4 sm:p-6">
                                <h4 className="mb-5 flex items-center gap-2 text-xl font-extrabold normal-case tracking-[-.045em]">
                                    <Layers className="size-4" />
                                    Streaming Checklist
                                </h4>
                                <div className="space-y-4">
                                    {streamingChecklist.map((item) => (
                                        <div key={item.label} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
                                            <div className="flex items-center gap-3">
                                                <item.icon className="size-5 text-teal-800" />
                                                <span className="text-sm font-semibold">{item.label}</span>
                                            </div>
                                            {item.status === "complete" ? (
                                                <CheckCircle className="size-6 text-teal-800" />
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
                                <button disabled className="flex w-full cursor-not-allowed flex-col items-center justify-center rounded-[20px] bg-[#101d30] py-7 text-2xl font-bold text-white opacity-70">
                                    <div className="flex items-center gap-3">
                                        <Play className="size-8" />
                                        Start Match
                                    </div>
                                    <span className="text-[10px] mt-2 font-bold opacity-80">Awaiting Nightmare_FC</span>
                                </button>
                                <p className="text-center text-xs text-muted-foreground font-medium px-8 leading-relaxed">
                                    Results are <span className="text-teal-800 font-bold uppercase tracking-wider">automatically recorded</span> from the stream via oneVoneStudios proprietary API.
                                </p>
                            </div>
                        </div>

                        {/* League Regulations */}
                        <div className="rounded-[20px] border border-slate-200 p-4 sm:p-6">
                            <h4 className="mb-5 flex items-center gap-2 text-xl font-extrabold normal-case tracking-[-.045em]">
                                <Flag className="size-4" />
                                League Regulations
                            </h4>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                {regulations.map((reg) => (
                                    <div key={reg.label} className="rounded-xl bg-slate-50 p-4">
                                        <p className="text-teal-800 text-[10px] font-black mb-2 uppercase tracking-tighter">{reg.label}</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed font-medium">{reg.content}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chat Sidebar */}
                    <div className="flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-slate-200 lg:sticky lg:top-5 lg:max-h-[90vh] lg:self-start">
                        <div className="flex items-center justify-between bg-[#101d30] p-5 text-white">
                            <h4 className="text-xl font-extrabold normal-case tracking-[-.045em]">Lobby Chat</h4>
                            <span className="text-[10px] bg-[#baf4e8] px-2 py-1 rounded-full text-[#101d30] font-bold">2 Connected</span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 space-y-5">
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex flex-col gap-1.5 ${msg.isMe ? "" : "items-end"}`}>
                                    <div className="flex items-center gap-2">
                                        {msg.isMe && <span className="text-[10px] font-bold text-teal-800">{msg.user}</span>}
                                        <span className="text-[10px] text-muted-foreground font-medium">{msg.time}</span>
                                        {!msg.isMe && <span className="text-[10px] font-bold text-muted-foreground">{msg.user}</span>}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-sm shadow-sm border ${msg.isMe
                                        ? "bg-[#baf4e8] rounded-tl-none border-transparent"
                                        : "bg-[#e3d8ff] rounded-tr-none border-transparent"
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
                                <button aria-label="Send message" className="absolute right-3 top-1/2 -translate-y-1/2 text-teal-800 hover:text-primary/70 transition-colors">
                                    <Send className="size-5" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between mt-4 px-1">
                                <button aria-label="Choose emoji" className="text-muted-foreground hover:text-teal-800 transition-colors">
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
                <div className="flex flex-wrap items-center justify-center gap-5">
                    <a className="text-xs font-semibold hover:text-teal-800 transition-colors" href="#">Payment Safety</a>
                    <a className="text-xs font-semibold hover:text-teal-800 transition-colors" href="#">Platform Rules</a>
                    <a className="text-xs font-semibold hover:text-teal-800 transition-colors" href="#">Privacy Policy</a>
                    <a className="text-xs font-semibold hover:text-teal-800 transition-colors" href="#">Support</a>
                </div>
                <p className="text-[10px] tracking-[0.2em] font-bold uppercase opacity-50">
                    © 2024 oneVoneStudios | Competitive Gaming Infrastructure v4.2.0
                </p>
            </footer>
        </div>
    );
};

export default MatchLobby;
