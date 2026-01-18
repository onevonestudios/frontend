"use client";

import Link from "next/link";
import { Bell, Settings, Fingerprint, CheckCircle2, Link2, History, Video, Gamepad2, Play, BarChart3 } from "lucide-react";

const Profile = () => {
    const linkedAccounts = [
        { name: "Twitch", desc: "Sync Stream Status", icon: Video, color: "bg-[#9146FF]", connected: true, toggle: true },
        { name: "EA ID", desc: "Game Data Fetching", icon: Gamepad2, color: "bg-[#ff4747]", connected: true, verified: true },
        { name: "YouTube", desc: "Auto-upload VODs", icon: Play, color: "bg-[#FF0000]", connected: false, toggle: true },
    ];

    const careerStats = [
        { label: "Lifetime Wins", value: "1,284", sub: "+12 this week", subColor: "text-green-500" },
        { label: "Total Goals", value: "4,592", sub: "3.2 Goals / Game", subColor: "text-muted-foreground" },
        { label: "Promotions", value: "18", sub: "Elite Tier Reached", subColor: "text-primary" },
        { label: "Win Rate", value: "74.2", suffix: "%", progress: 74 },
    ];

    return (
        <div className="min-h-screen bg-[hsl(150,10%,97%)] text-foreground">
            <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
                <div className="layout-container flex h-full grow flex-col">
                    {/* Top Navigation */}
                    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-primary/10 px-10 py-3 bg-white/50 backdrop-blur-md sticky top-0 z-50">
                        <Link href="/" className="flex items-center gap-4 text-foreground">
                            <div className="size-6 text-primary">
                                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor"></path>
                                </svg>
                            </div>
                            <h2 className="text-lg font-bold leading-tight tracking-tight">oneVone Play</h2>
                        </Link>
                        <div className="flex flex-1 justify-end gap-8">
                            <nav className="flex items-center gap-9">
                                <Link href="/dashboard" className="text-sm font-medium leading-normal hover:text-primary transition-colors">Dashboard</Link>
                                <Link href="/leagues" className="text-sm font-medium leading-normal hover:text-primary transition-colors">Leagues</Link>
                                <Link href="/champions-league" className="text-sm font-medium leading-normal hover:text-primary transition-colors">Tournaments</Link>
                                <a className="text-sm font-medium leading-normal hover:text-primary transition-colors" href="#">Rankings</a>
                            </nav>
                            <div className="flex gap-2">
                                <button className="flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 hover:bg-primary/20 text-foreground transition-all">
                                    <Bell className="w-5 h-5" />
                                </button>
                                <button className="flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 hover:bg-primary/20 text-foreground transition-all">
                                    <Settings className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="w-10 h-10 rounded-full border-2 border-primary bg-gradient-to-br from-primary/20 to-primary/40"></div>
                        </div>
                    </header>

                    <main className="px-10 md:px-20 lg:px-40 flex flex-1 justify-center py-8">
                        <div className="layout-content-container flex flex-col max-w-[1200px] flex-1">
                            {/* Page Heading */}
                            <div className="flex flex-wrap justify-between gap-3 p-4 mb-6">
                                <div className="flex min-w-72 flex-col gap-1">
                                    <h1 className="text-4xl font-black leading-tight tracking-tight">Profile Settings</h1>
                                    <p className="text-primary/70 text-base font-normal leading-normal">Manage your competitive identity, linked accounts, and global ranking presence.</p>
                                </div>
                                <div className="flex items-center">
                                    <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20">
                                        Save All Changes
                                    </button>
                                </div>
                            </div>

                            {/* Main Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Left Column: Identity */}
                                <div className="lg:col-span-3 space-y-6">
                                    <div className="bg-white/70 backdrop-blur-md border border-white/30 p-6 rounded-xl flex flex-col gap-6">
                                        <h3 className="text-lg font-bold flex items-center gap-2">
                                            <Fingerprint className="w-5 h-5 text-primary" />
                                            Identity
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-sm font-semibold opacity-70">Permanent Call Sign</label>
                                                <input
                                                    className="w-full rounded-xl border border-primary/20 bg-white/50 p-3 focus:ring-primary focus:border-primary"
                                                    type="text"
                                                    defaultValue="StrikerElite_99"
                                                />
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Cannot be changed after lock-in</p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-sm font-semibold opacity-70">Player Title</label>
                                                <select className="w-full rounded-xl border border-primary/20 bg-white/50 p-3 focus:ring-primary focus:border-primary">
                                                    <option>The Finisher</option>
                                                    <option>Midfield Maestro</option>
                                                    <option>Clean Sheet King</option>
                                                    <option>Dead Ball Specialist</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-primary/10">
                                            <div className="flex items-center gap-2 mb-2">
                                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                                <span className="text-xs font-medium">Rank Identity Verified</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Your identity is synced across all FC 25 competitive tiers.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Center Column: Avatar Canvas */}
                                <div className="lg:col-span-6 space-y-6">
                                    <div className="bg-white/70 backdrop-blur-md border border-white/30 p-8 rounded-xl flex flex-col items-center text-center gap-6 h-full justify-center">
                                        <div className="relative group">
                                            <div className="size-48 rounded-full border-4 border-primary p-1 bg-white shadow-2xl overflow-hidden relative">
                                                <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                                                    <div className="w-12 h-12 border-2 border-primary/50 rounded-lg flex items-center justify-center">
                                                        <div className="w-6 h-6 bg-primary/30 rounded"></div>
                                                    </div>
                                                </div>
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer rounded-full">
                                                    <span className="text-white text-sm font-bold">Upload</span>
                                                </div>
                                            </div>
                                            <div className="absolute -bottom-2 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-bold shadow-md">
                                                LVL 42
                                            </div>
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black mb-1">Upload Team Crest</h2>
                                            <p className="text-sm opacity-60 max-w-xs mx-auto">SVG, PNG or JPG. Recommended size 512x512px.</p>
                                        </div>
                                        <div className="w-full max-w-sm bg-white/30 p-4 rounded-xl border border-primary/10 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="size-3 rounded-full bg-primary animate-pulse"></div>
                                                <div className="text-left">
                                                    <p className="text-sm font-bold">AI Moderation Status</p>
                                                    <p className="text-xs opacity-60">Verified & Live</p>
                                                </div>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-primary" />
                                        </div>
                                        <button className="flex items-center gap-2 text-sm font-bold text-primary hover:underline">
                                            <History className="w-4 h-4" />
                                            View Logo History
                                        </button>
                                    </div>
                                </div>

                                {/* Right Column: Linked Accounts */}
                                <div className="lg:col-span-3 space-y-6">
                                    <div className="bg-white/70 backdrop-blur-md border border-white/30 p-6 rounded-xl flex flex-col gap-6">
                                        <h3 className="text-lg font-bold flex items-center gap-2">
                                            <Link2 className="w-5 h-5 text-primary" />
                                            Linked Accounts
                                        </h3>
                                        <div className="space-y-4">
                                            {linkedAccounts.map((account, i) => (
                                                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/40 border border-primary/5">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`size-8 ${account.color} rounded flex items-center justify-center text-white`}>
                                                            <account.icon className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-bold">{account.name}</p>
                                                            <p className="text-[10px] opacity-60">{account.desc}</p>
                                                        </div>
                                                    </div>
                                                    {account.verified ? (
                                                        <CheckCircle2 className="w-5 h-5 text-primary" />
                                                    ) : account.toggle ? (
                                                        <div className="relative inline-flex items-center cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                className="sr-only peer"
                                                                defaultChecked={account.connected}
                                                            />
                                                            <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            ))}
                                        </div>
                                        <button className="w-full py-2 border-2 border-dashed border-primary/30 rounded-lg text-xs font-bold opacity-70 hover:opacity-100 transition-opacity">
                                            + Link Discord
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Career Summary Section */}
                            <div className="mt-8">
                                <div className="bg-white/70 backdrop-blur-md border border-white/30 rounded-2xl overflow-hidden shadow-xl">
                                    <div className="bg-primary/10 px-8 py-4 border-b border-primary/20 flex justify-between items-center">
                                        <h3 className="text-lg font-bold flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-primary" />
                                            FC 25 Career Summary
                                        </h3>
                                        <div className="flex gap-4">
                                            <div className="flex items-center gap-1">
                                                <span className="size-2 rounded-full bg-primary"></span>
                                                <span className="text-[10px] font-bold uppercase">Pro Division</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-primary/10">
                                        {careerStats.map((stat, i) => (
                                            <div key={i} className="p-8 text-center">
                                                <p className="text-xs font-bold opacity-60 uppercase tracking-widest mb-1">{stat.label}</p>
                                                <div className="flex items-baseline justify-center gap-1">
                                                    <p className={`text-4xl font-black ${i === 0 ? 'text-primary' : ''}`}>{stat.value}</p>
                                                    {stat.suffix && <p className="text-xl font-bold opacity-40">{stat.suffix}</p>}
                                                </div>
                                                {stat.sub && <p className={`text-[10px] mt-1 font-bold ${stat.subColor}`}>{stat.sub}</p>}
                                                {stat.progress && (
                                                    <div className="w-full h-1.5 bg-gray-200 rounded-full mt-3 overflow-hidden">
                                                        <div className="h-full bg-primary" style={{ width: `${stat.progress}%` }}></div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Action Bar (Mobile/Sticky) */}
                            <div className="mt-8 flex justify-center lg:hidden">
                                <button className="bg-primary text-primary-foreground w-full max-w-md py-4 rounded-xl font-bold shadow-xl">
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </main>

                    {/* Footer */}
                    <footer className="px-10 py-6 text-center border-t border-primary/5 opacity-40">
                        <p className="text-xs">© 2024 oneVone Play. All rights reserved. Competitive FC League Licensing.</p>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default Profile;
