"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Bell, Settings, Fingerprint, CheckCircle2, Link2,
    History, Video, Gamepad2, Play, BarChart3, User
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

const Profile = () => {
    // Fetch current user data
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();

    // Determine if user is new based on profile completeness
    const isNewUser = !user?.profile?.bio;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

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
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/profile"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="flex flex-col max-w-[1200px] flex-1">
                            {/* Page Heading */}
                            <div className="flex flex-wrap justify-between gap-3 p-4 mb-6">
                                <div className="flex min-w-72 flex-col gap-1">
                                    <h1 className="text-4xl font-black leading-tight tracking-tight font-heading">Profile Settings</h1>
                                    <p className="text-muted-foreground text-base font-normal leading-normal">Manage your competitive identity, linked accounts, and global ranking presence.</p>
                                </div>
                                <div className="flex items-center">
                                    <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 uppercase tracking-wider">
                                        Save All Changes
                                    </button>
                                </div>
                            </div>

                            {/* Main Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                {/* Left Column: Identity */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <Fingerprint className="w-5 h-5 text-primary" />
                                            Identity
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Permanent Call Sign</label>
                                                <input
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                                    type="text"
                                                    defaultValue={user?.profile?.displayName || "StrikerElite_99"}
                                                />
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Cannot be changed after lock-in</p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Player Title</label>
                                                <select className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium appearance-none">
                                                    <option>The Finisher</option>
                                                    <option>Midfield Maestro</option>
                                                    <option>Clean Sheet King</option>
                                                    <option>Dead Ball Specialist</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-border/50">
                                            <div className="flex items-center gap-2 mb-2">
                                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Rank Identity Verified</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Your identity is synced across all competitive tiers.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Center Column: Avatar Canvas */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-8 rounded-2xl flex flex-col items-center text-center gap-6 h-full justify-center shadow-sm">
                                        <div className="relative group">
                                            <div className="size-48 rounded-3xl border-4 border-primary/20 p-2 bg-muted/30 shadow-2xl overflow-hidden relative group-hover:border-primary/50 transition-all">
                                                {user?.profile?.avatarUrl ? (
                                                    <img
                                                        src={user.profile.avatarUrl}
                                                        alt="Profile"
                                                        className="w-full h-full object-cover rounded-2xl"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                                        <User className="size-16 text-primary/40" />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer rounded-2xl backdrop-blur-[2px]">
                                                    <span className="text-white text-xs font-bold uppercase tracking-widest">Change Avatar</span>
                                                </div>
                                            </div>
                                            <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-xl text-[10px] font-black shadow-lg uppercase tracking-widest border-2 border-card">
                                                LVL 42
                                            </div>
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold mb-1 font-heading">Team Crest</h2>
                                            <p className="text-xs opacity-60 max-w-xs mx-auto">SVG, PNG or JPG. Recommended size 512x512px.</p>
                                        </div>
                                        <div className="w-full bg-muted/30 p-4 rounded-2xl border border-border/50 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="size-2 rounded-full bg-primary animate-pulse"></div>
                                                <div className="text-left">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider">Moderation Status</p>
                                                    <p className="text-xs font-medium text-primary">Verified & Live</p>
                                                </div>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-primary" />
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Linked Accounts */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <Link2 className="w-5 h-5 text-primary" />
                                            Linked Accounts
                                        </h3>
                                        <div className="space-y-4">
                                            {linkedAccounts.map((account, i) => (
                                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30 hover:bg-muted/50 transition-colors">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`size-10 ${account.color} rounded-xl flex items-center justify-center text-white shadow-sm`}>
                                                            <account.icon className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold">{account.name}</p>
                                                            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-tighter">{account.desc}</p>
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
                                                            <div className="w-10 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-card after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-card after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            ))}
                                        </div>
                                        <button className="w-full py-3 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">
                                            + Link Discord
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Career Summary Section */}
                            <div className="mt-12">
                                <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-sm">
                                    <div className="bg-primary/5 px-8 py-5 border-b border-border/50 flex justify-between items-center">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <BarChart3 className="w-5 h-5 text-primary" />
                                            FC 25 Career Summary
                                        </h3>
                                        <div className="flex gap-4">
                                            <div className="flex items-center gap-1.5 bg-primary/20 px-3 py-1 rounded-full border border-primary/20">
                                                <span className="size-1.5 rounded-full bg-primary"></span>
                                                <span className="text-[10px] font-black uppercase tracking-wider">Pro Division</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border/50">
                                        {careerStats.map((stat, i) => (
                                            <div key={i} className="p-10 text-center hover:bg-muted/10 transition-colors">
                                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">{stat.label}</p>
                                                <div className="flex items-baseline justify-center gap-1 mb-2">
                                                    <p className={`text-5xl font-black font-heading ${i === 0 ? 'text-primary' : ''}`}>{stat.value}</p>
                                                    {stat.suffix && <p className="text-2xl font-bold opacity-30">{stat.suffix}</p>}
                                                </div>
                                                {stat.sub && (
                                                    <p className={cn(
                                                        "text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg inline-block",
                                                        stat.subColor.includes("green") ? "bg-green-500/10" : i === 2 ? "bg-primary/10" : "bg-muted"
                                                    )}>
                                                        {stat.sub}
                                                    </p>
                                                )}
                                                {stat.progress && (
                                                    <div className="w-full h-2 bg-muted rounded-full mt-6 overflow-hidden">
                                                        <div className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" style={{ width: `${stat.progress}%` }}></div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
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

export default Profile;
