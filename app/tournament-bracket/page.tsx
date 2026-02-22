"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Share2, Trophy, User, Video, Eye, BarChart3 } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";

const TournamentBracket = () => {
    // Fetch current user data
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !user });
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (!myStats?.length) return null;
        const total = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const wins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        return { matchesPlayed: total, winRate };
    }, [myStats]);

    const groupA = [
        { pos: 1, name: "Maverick", pts: 9 },
        { pos: 2, name: "Striker", pts: 6 },
        { pos: 3, name: "Ghost", pts: 3 },
    ];

    const groupB = [
        { pos: 1, name: "Phantom", pts: 7 },
        { pos: 2, name: "Azure", pts: 7 },
        { pos: 3, name: "Titan", pts: 1 },
    ];

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/tournament-bracket"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="max-w-[1200px] w-full px-4">
                            <div className="flex flex-wrap justify-between items-end gap-3 p-4">
                                <div className="flex min-w-72 flex-col gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">Elite Series</span>
                                        <span className="flex items-center gap-1.5 text-accent text-xs font-black">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                                            </span>
                                            LIVE NOW
                                        </span>
                                    </div>
                                    <h1 className="text-5xl font-black leading-tight tracking-tight font-heading">Champions League Bracket</h1>
                                    <p className="text-muted-foreground text-base font-medium leading-normal max-w-2xl">Elite 100% sponsor-backed FC tournament for the top 16 players. Progression is tracked live.</p>
                                </div>
                                <div className="flex gap-4">
                                    <button className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-card border border-border/50 text-foreground text-sm font-bold shadow-sm hover:shadow-md transition-all gap-2">
                                        <Share2 className="w-4 h-4" /> Share
                                    </button>
                                    <Link href="/rules" className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-card border border-border/50 text-foreground text-sm font-bold shadow-sm hover:shadow-md transition-all">
                                        View Rules
                                    </Link>
                                </div>
                            </div>

                            {/* Stage Toggle */}
                            <div className="flex py-10 justify-center">
                                <div className="flex h-14 w-full max-w-md items-center justify-center rounded-2xl bg-card border border-border/30 p-1.5 shadow-sm">
                                    <button className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-xl px-4 text-muted-foreground text-sm font-bold transition-all hover:bg-muted/50">
                                        Group Stage
                                    </button>
                                    <button className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-xl px-4 bg-primary text-primary-foreground shadow-lg text-sm font-bold transition-all">
                                        Knockout Stage
                                    </button>
                                </div>
                            </div>

                            {/* Tabs for Knockout Rounds */}
                            <div className="pb-12">
                                <div className="flex border-b border-border/50 px-4 gap-12 justify-center">
                                    {["Round of 16", "Quarter-finals", "Semi-finals", "Final"].map((tab, i) => (
                                        <a
                                            key={tab}
                                            className={cn(
                                                "flex flex-col items-center justify-center border-b-[3px] pb-4 pt-4 transition-all",
                                                i === 1 ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                                            )}
                                            href="#"
                                        >
                                            <p className="text-sm font-bold uppercase tracking-widest">{tab}</p>
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {/* Tournament Tree Visualization */}
                            <div className="relative w-full overflow-x-auto pb-16 custom-scrollbar">
                                <div className="flex justify-between items-center min-w-[1000px] gap-12 px-4">
                                    {/* Quarter Finals */}
                                    <div className="flex flex-col gap-16 flex-1">
                                        <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 text-center">Quarter Final 1</div>

                                        {/* Match 1 */}
                                        <div className="bg-card border border-border/50 shadow-lg rounded-3xl overflow-hidden border-l-8 border-l-primary group hover:scale-[1.02] transition-transform">
                                            <div className="flex items-center justify-between p-5 border-b border-border/30 bg-primary/5">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-8 rounded-xl bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">MV</div>
                                                    <span className="font-bold text-base">Maverick</span>
                                                </div>
                                                <span className="text-xl font-black text-primary">3</span>
                                            </div>
                                            <div className="flex items-center justify-between p-5 opacity-40">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-8 rounded-xl bg-muted flex items-center justify-center text-xs font-bold">ST</div>
                                                    <span className="font-bold text-base">Striker</span>
                                                </div>
                                                <span className="text-xl font-black">1</span>
                                            </div>
                                        </div>

                                        {/* Match 2 */}
                                        <div className="bg-card border border-border/50 shadow-lg rounded-3xl overflow-hidden border-l-8 border-l-primary group hover:scale-[1.02] transition-transform">
                                            <div className="flex items-center justify-between p-5 border-b border-border/30 bg-primary/5">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-8 rounded-xl bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">PH</div>
                                                    <span className="font-bold text-base">Phantom</span>
                                                </div>
                                                <span className="text-xl font-black text-primary">2</span>
                                            </div>
                                            <div className="flex items-center justify-between p-5 opacity-40">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-8 rounded-xl bg-muted flex items-center justify-center text-xs font-bold">AZ</div>
                                                    <span className="font-bold text-base">Azure</span>
                                                </div>
                                                <span className="text-xl font-black">0</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Connectors */}
                                    <div className="hidden lg:flex flex-col h-64 justify-center items-center">
                                        <div className="w-16 h-px bg-primary/30"></div>
                                        <div className="h-48 w-px bg-primary/30"></div>
                                        <div className="w-16 h-px bg-primary/30"></div>
                                    </div>

                                    {/* Semi Finals */}
                                    <div className="flex flex-col gap-24 flex-1">
                                        <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 text-center">Semi Final</div>

                                        <div className="bg-card border-2 border-primary/20 shadow-2xl rounded-[2.5rem] overflow-hidden scale-110 relative z-10">
                                            <div className="flex items-center justify-between p-6 border-b border-border/30 bg-gradient-to-br from-primary/10 to-transparent">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-10 rounded-2xl bg-primary flex items-center justify-center text-sm font-black text-primary-foreground shadow-lg shadow-primary/20">MV</div>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-base">Maverick</span>
                                                        <span className="text-[9px] text-primary font-black uppercase tracking-widest">Winner Match 1</span>
                                                    </div>
                                                </div>
                                                <span className="text-2xl font-black text-primary">—</span>
                                            </div>
                                            <div className="flex items-center justify-between p-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-10 rounded-2xl bg-primary/20 flex items-center justify-center text-sm font-black text-primary">PH</div>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-base text-muted-foreground">Phantom</span>
                                                        <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Winner Match 2</span>
                                                    </div>
                                                </div>
                                                <span className="text-2xl font-black text-muted-foreground">—</span>
                                            </div>
                                            <div className="bg-primary px-6 py-2.5 text-[10px] font-black text-center text-primary-foreground uppercase tracking-[0.2em]">Starting in 2h 15m</div>
                                        </div>
                                    </div>

                                    {/* Connectors */}
                                    <div className="hidden lg:flex flex-col h-full justify-center">
                                        <div className="w-16 h-px bg-primary/30"></div>
                                    </div>

                                    {/* Grand Final */}
                                    <div className="flex flex-col gap-16 flex-1 items-center">
                                        <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 text-center">The Grand Final</div>
                                        <div className="relative p-1.5 rounded-[3rem] bg-gradient-to-tr from-primary via-accent to-primary shadow-2xl shadow-primary/20">
                                            <div className="bg-card rounded-[2.5rem] p-10 flex flex-col items-center min-w-[320px]">
                                                <div className="size-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 border-8 border-primary/5 shadow-inner">
                                                    <Trophy className="w-12 h-12 text-primary" />
                                                </div>
                                                <h3 className="text-3xl font-black mb-1 font-heading">Season Finale</h3>
                                                <p className="text-sm font-bold text-muted-foreground mb-8">Sunday, Oct 24 • 19:00 UTC</p>
                                                <div className="flex gap-6 w-full">
                                                    <div className="flex-1 text-center p-4 rounded-2xl bg-muted/30 border-2 border-dashed border-border/50">
                                                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Finalist A</span>
                                                        <span className="text-sm font-black">TBD</span>
                                                    </div>
                                                    <div className="flex items-center text-primary font-black text-xl italic">VS</div>
                                                    <div className="flex-1 text-center p-4 rounded-2xl bg-muted/30 border-2 border-dashed border-border/50">
                                                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Finalist B</span>
                                                        <span className="text-sm font-black">TBD</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Group Stage View */}
                            <div className="mt-20 px-4">
                                <h2 className="text-3xl font-black font-heading mb-8">Group Standings Highlights</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {/* Group A */}
                                    <div className="bg-card border border-border/50 shadow-md rounded-[2rem] p-8 overflow-hidden">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-black text-xl font-heading">Group A</h3>
                                            <span className="text-[9px] font-black bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest">Completed</span>
                                        </div>
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="text-muted-foreground border-b border-border/30">
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider">Pos</th>
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider">Player</th>
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider text-right">Pts</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {groupA.map((player, i) => (
                                                    <tr key={i} className={cn(
                                                        "border-b border-border/20 last:border-0",
                                                        i === 2 ? "opacity-30" : ""
                                                    )}>
                                                        <td className="py-4 font-black">{player.pos}</td>
                                                        <td className="py-4 font-bold">{player.name}</td>
                                                        <td className="py-4 text-right font-black text-primary">{player.pts}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Group B */}
                                    <div className="bg-card border border-border/50 shadow-md rounded-[2rem] p-8 overflow-hidden">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-black text-xl font-heading">Group B</h3>
                                            <span className="text-[9px] font-black bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest">Completed</span>
                                        </div>
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="text-muted-foreground border-b border-border/30">
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider">Pos</th>
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider">Player</th>
                                                    <th className="py-3 font-bold uppercase text-[10px] tracking-wider text-right">Pts</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {groupB.map((player, i) => (
                                                    <tr key={i} className={cn(
                                                        "border-b border-border/20 last:border-0",
                                                        i === 2 ? "opacity-30" : ""
                                                    )}>
                                                        <td className="py-4 font-black">{player.pos}</td>
                                                        <td className="py-4 font-bold">{player.name}</td>
                                                        <td className="py-4 text-right font-black text-primary">{player.pts}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Group C Placeholder */}
                                    <div className="bg-muted/10 rounded-[2rem] p-8 overflow-hidden border-2 border-dashed border-border flex flex-col justify-center items-center text-center group hover:border-primary/30 transition-colors">
                                        <div className="size-12 rounded-2xl bg-muted flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                                            <BarChart3 className="size-6 text-muted-foreground group-hover:text-primary transition-colors" />
                                        </div>
                                        <h3 className="font-black text-xl font-heading mb-2">Group C</h3>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">View full standings</p>
                                    </div>

                                    {/* Group D Placeholder */}
                                    <div className="bg-muted/10 rounded-[2rem] p-8 overflow-hidden border-2 border-dashed border-border flex flex-col justify-center items-center text-center group hover:border-primary/30 transition-colors">
                                        <div className="size-12 rounded-2xl bg-muted flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                                            <BarChart3 className="size-6 text-muted-foreground group-hover:text-primary transition-colors" />
                                        </div>
                                        <h3 className="font-black text-xl font-heading mb-2">Group D</h3>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">View full standings</p>
                                    </div>
                                </div>
                            </div>

                            {/* Footer / Status bar */}
                            <div className="mt-20 border-t border-border/50 py-12 flex flex-wrap gap-12 items-center justify-between px-4">
                                <div className="flex items-center gap-12">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Total Prize Pool</span>
                                        <span className="text-3xl font-black text-primary">$25,000 USD</span>
                                    </div>
                                    <div className="h-16 w-px bg-border/50"></div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Participants</span>
                                        <span className="text-3xl font-black">16 Elite Players</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Sponsored by</span>
                                    <div className="flex gap-4">
                                        <div className="h-10 w-28 bg-card border border-border/50 rounded-xl flex items-center justify-center text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:border-primary/30 transition-colors">SPONSOR A</div>
                                        <div className="h-10 w-28 bg-card border border-border/50 rounded-xl flex items-center justify-center text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:border-primary/30 transition-colors">SPONSOR B</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        recentForm={recentForm}
                        personalStats={personalStats}
                    />
                )}
            </div>
        </RouteGuard>
    );
};

export default TournamentBracket;
