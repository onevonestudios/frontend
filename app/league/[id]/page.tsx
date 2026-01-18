"use client";

import Link from "next/link";
import {
    Share2, Trophy, Users, Calendar, ChevronRight, ChevronLeft,
    Monitor, Gamepad2, Search, Bell, Clock, Info, MoreHorizontal
} from "lucide-react";
import Navbar from "@/components/Navbar";

const participants = [
    { rank: 1, name: "ShadowStriker", team: "Team Liquid", p: 12, wdl: "10/1/1", gd: "+15", pts: 31, status: "LIVE ON TWITCH", platform: "pc" },
    { rank: 2, name: "CyberKnight", team: "G2 Esports", p: 12, wdl: "9/2/1", gd: "+12", pts: 29, status: "OFFLINE", platform: "ps5" },
    { rank: 3, name: "ApexPredator", team: "FaZe Clan", p: 12, wdl: "8/3/1", gd: "+8", pts: 27, status: "OFFLINE", platform: "xbox" },
    { rank: 4, name: "Vortex", team: "Cloud9", p: 12, wdl: "7/2/3", gd: "+5", pts: 23, status: "OFFLINE", platform: "pc" },
    { rank: 18, name: "SilentEcho", team: "Navi", p: 12, wdl: "2/2/8", gd: "-10", pts: 8, status: "LIVE ON TWITCH", platform: "ps5" },
    { rank: 19, name: "RogueOne", team: "Fnatic", p: 12, wdl: "1/3/8", gd: "-12", pts: 6, status: "AWAY", platform: "pc" },
    { rank: 20, name: "ZeroGravity", team: "Gen.G", p: 12, wdl: "0/2/10", gd: "-18", pts: 2, status: "OFFLINE", platform: "xbox" },
];

const fixtures = [
    { time: "TODAY • 19:00 UTC", matchday: "MATCHDAY 13", p1: "ShadowStriker", p2: "CyberKnight", p1Logo: "SS", p2Logo: "CK" },
    { time: "TODAY • 21:30 UTC", matchday: "MATCHDAY 13", p1: "ApexPredator", p2: "Vortex", p1Logo: "AP", p2Logo: "VX" },
    { time: "TOMORROW • 18:00 UTC", matchday: "MATCHDAY 14", p1: "SilentEcho", p2: "RogueOne", p1Logo: "SE", p2Logo: "RO" },
    { time: "TOMORROW • 20:00 UTC", matchday: "MATCHDAY 14", p1: "ZeroGravity", p2: "ApexPredator", p1Logo: "ZG", p2Logo: "AP" },
];

const LeagueDetails = () => {
    return (
        <div className="min-h-screen bg-[#f8fafb] text-slate-900 font-sans selection:bg-primary selection:text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-12">
                {/* League Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <h1 className="text-5xl font-bold tracking-tight text-slate-900 font-heading uppercase">League 5 - Pro Tier</h1>
                            <span className="bg-primary/10 text-primary text-[10px] font-black px-4 py-1.5 rounded-full border border-primary/20 uppercase tracking-widest shadow-sm font-heading">
                                Active Season
                            </span>
                        </div>
                        <p className="text-slate-500 font-bold text-lg font-display">Region: North America • Cross-Platform Allowed</p>
                    </div>
                    <div className="flex gap-4">
                        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl font-black text-sm shadow-sm hover:bg-slate-50 transition-all active:scale-95 font-heading uppercase tracking-wider">
                            <Share2 className="size-4" /> Share League
                        </button>
                        <button className="btn-primary px-8 py-3 rounded-2xl text-sm skew-btn">
                            <span>Join Next Season</span>
                        </button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-heading">Participants</p>
                        <div className="flex items-end justify-between">
                            <h3 className="text-3xl font-bold font-heading">20/20</h3>
                            <span className="text-primary text-sm font-black font-heading">Full</span>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-heading">Entry Fee</p>
                        <div className="flex items-end justify-between">
                            <h3 className="text-3xl font-bold font-heading">$50</h3>
                            <div className="size-8 bg-primary/10 rounded-xl flex items-center justify-center">
                                <Info className="size-4 text-primary" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-heading">Prize Pool</p>
                        <div className="flex items-end justify-between">
                            <h3 className="text-3xl font-bold font-heading">$1,000</h3>
                            <span className="text-emerald-500 text-sm font-black font-heading">+15% vs S4</span>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm border-l-[6px] border-l-primary relative overflow-hidden group">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-heading">Days Remaining</p>
                        <div className="flex flex-col gap-3">
                            <h3 className="text-3xl font-bold font-heading">12 Days</h3>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-primary h-full w-[65%] rounded-full shadow-sm" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Live Standings */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Live Standings</h2>
                            <button className="text-[10px] font-black uppercase tracking-[0.2em] bg-slate-100 text-slate-600 px-6 py-2.5 rounded-full hover:bg-slate-200 transition-all active:scale-95 font-heading">
                                View Full History
                            </button>
                        </div>
                        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 font-heading">
                                        <th className="px-10 py-6">Rank</th>
                                        <th className="px-4 py-6">Player</th>
                                        <th className="px-4 py-6 text-center">P</th>
                                        <th className="px-4 py-6 text-center">W/D/L</th>
                                        <th className="px-4 py-6 text-center">GD</th>
                                        <th className="px-10 py-6 text-right">Points</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {participants.map((player) => (
                                        <tr key={player.rank} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                                            <td className="px-10 py-6">
                                                <span className={`text-xl font-bold font-heading ${player.rank === 1 ? 'text-amber-500' : player.rank === 2 ? 'text-slate-400' : player.rank === 3 ? 'text-amber-700' : 'text-slate-300'}`}>
                                                    {player.rank}
                                                </span>
                                            </td>
                                            <td className="px-4 py-6">
                                                <div className="flex items-center gap-5">
                                                    <div className="size-12 rounded-2xl bg-slate-100 overflow-hidden ring-4 ring-white shadow-sm group-hover:scale-110 transition-transform">
                                                        <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-base leading-none mb-1.5 font-display">{player.name}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-heading">{player.team}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-6 text-center font-bold text-slate-600 font-display">{player.p}</td>
                                            <td className="px-4 py-6 text-center font-bold text-slate-600 font-display">{player.wdl}</td>
                                            <td className={`px-4 py-6 text-center font-bold font-heading ${player.gd.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {player.gd}
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <span className="inline-block bg-primary/10 text-primary px-5 py-2 rounded-2xl font-bold text-sm shadow-sm font-heading">
                                                    {player.pts} pts
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Player Roster */}
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-8 font-heading uppercase">Player Roster</h2>
                        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8">
                            <div className="flex flex-col gap-8">
                                {participants.slice(0, 6).map((player, i) => (
                                    <div key={i} className="flex items-center justify-between group cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <div className="size-12 rounded-2xl bg-slate-100 overflow-hidden group-hover:scale-105 transition-transform">
                                                    <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300" />
                                                </div>
                                                <div className={`absolute -bottom-1 -right-1 size-4 rounded-full border-[3px] border-white ${player.status.includes('LIVE') ? 'bg-rose-500 animate-pulse' : player.status === 'AWAY' ? 'bg-amber-500' : 'bg-slate-300'
                                                    }`} />
                                            </div>
                                            <div>
                                                <p className="font-black text-base leading-none mb-1.5 font-display">{player.name}</p>
                                                <p className={`text-[10px] font-black uppercase tracking-[0.15em] font-heading ${player.status.includes('LIVE') ? 'text-rose-500' : 'text-slate-400'
                                                    }`}>
                                                    {player.status}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-slate-300 group-hover:text-primary transition-colors">
                                            {player.platform === 'pc' ? <Monitor className="size-5" /> :
                                                player.platform === 'ps5' ? <Gamepad2 className="size-5" /> :
                                                    <Gamepad2 className="size-5 rotate-90" />}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button className="w-full mt-10 py-4 text-[11px] font-black text-primary uppercase tracking-[0.2em] hover:bg-primary/5 rounded-2xl transition-all active:scale-95 font-heading">
                                View All 20 Participants
                            </button>
                        </div>
                    </div>
                </div>

                {/* Upcoming Fixtures */}
                <div className="mt-20">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Upcoming Fixtures</h2>
                        <div className="flex gap-3">
                            <button className="size-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm active:scale-90">
                                <ChevronLeft className="size-6" />
                            </button>
                            <button className="size-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm active:scale-90">
                                <ChevronRight className="size-6" />
                            </button>
                        </div>
                    </div>
                    <div className="flex gap-8 overflow-x-auto pb-8 no-scrollbar -mx-2 px-2">
                        {fixtures.map((fixture, i) => (
                            <div key={i} className="min-w-[340px] bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 hover:border-primary/30 transition-all group cursor-pointer hover:shadow-xl hover:shadow-primary/5">
                                <div className="flex justify-between items-center mb-8">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-heading">{fixture.time}</p>
                                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] font-heading">{fixture.matchday}</p>
                                </div>
                                <div className="flex items-center justify-between gap-6 mb-10">
                                    <div className="flex flex-col items-center gap-3 flex-1">
                                        <div className="size-16 rounded-[24px] bg-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl group-hover:scale-110 transition-transform font-heading">
                                            {fixture.p1Logo}
                                        </div>
                                        <p className="text-sm font-black text-center truncate w-full font-display">{fixture.p1}</p>
                                    </div>
                                    <span className="text-xs font-black text-slate-200 italic tracking-widest font-heading">VS</span>
                                    <div className="flex flex-col items-center gap-3 flex-1">
                                        <div className="size-16 rounded-[24px] bg-slate-100 flex items-center justify-center text-slate-900 font-black text-sm border border-slate-200 group-hover:scale-110 transition-transform font-heading">
                                            {fixture.p2Logo}
                                        </div>
                                        <p className="text-sm font-black text-center truncate w-full font-display">{fixture.p2}</p>
                                    </div>
                                </div>
                                <button className="w-full py-4 bg-slate-50 text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-100 transition-all active:scale-95 font-heading">
                                    Remind Me
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <footer className="mt-20 py-12 border-t border-slate-100 text-center">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] font-heading">
                    © 2024 oneVone Play. All rights reserved. Professional Esports Infrastructure.
                </p>
            </footer>
        </div>
    );
};

export default LeagueDetails;
