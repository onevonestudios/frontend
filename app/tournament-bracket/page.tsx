"use client";

import Link from "next/link";
import { Share2, Trophy } from "lucide-react";
import Navbar from "@/components/Navbar";

const TournamentBracket = () => {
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
        <div className="min-h-screen bg-[hsl(160,10%,97%)] text-foreground">
           
            <Navbar />

            {/* Page Heading */}
            <main className="flex-1 flex flex-col items-center py-10">
                <div className="max-w-[1200px] w-full px-4">
                    <div className="flex flex-wrap justify-between items-end gap-3 p-4">
                        <div className="flex min-w-72 flex-col gap-3">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-[hsl(165,85%,50%)]/20 text-[hsl(165,85%,50%)] text-[10px] font-bold uppercase tracking-wider">Elite Series</span>
                                <span className="flex items-center gap-1 text-[hsl(165,30%,40%)] text-xs font-semibold">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(165,85%,50%)] opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(165,85%,50%)]"></span>
                                    </span>
                                    LIVE NOW
                                </span>
                            </div>
                            <p className="text-4xl font-black leading-tight tracking-tight">Champions League Bracket</p>
                            <p className="text-[hsl(165,30%,40%)] text-base font-normal leading-normal max-w-2xl">Elite 100% sponsor-backed FC tournament for the top 16 players. Progression is tracked live.</p>
                        </div>
                        <div className="flex gap-3">
                            <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-lg h-10 px-4 bg-[hsl(160,30%,92%)] text-foreground text-sm font-bold leading-normal gap-2">
                                <Share2 className="w-4 h-4" /> Share
                            </button>
                            <Link href="/rules" className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-lg h-10 px-4 bg-[hsl(160,30%,92%)] text-foreground text-sm font-bold leading-normal">
                                View Rules
                            </Link>
                        </div>
                    </div>

                    {/* Stage Toggle */}
                    <div className="flex px-4 py-8 justify-center">
                        <div className="flex h-12 w-full max-w-md items-center justify-center rounded-xl bg-[hsl(160,30%,92%)] p-1.5">
                            <button className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-4 text-[hsl(165,30%,40%)] text-sm font-bold leading-normal transition-all hover:bg-white/50">
                                Group Stage
                            </button>
                            <button className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-4 bg-white shadow-md text-[hsl(165,85%,50%)] text-sm font-bold leading-normal transition-all">
                                Knockout Stage
                            </button>
                        </div>
                    </div>

                    {/* Tabs for Knockout Rounds */}
                    <div className="pb-8">
                        <div className="flex border-b border-[hsl(160,30%,85%)] px-4 gap-8 justify-center">
                            <a className="flex flex-col items-center justify-center border-b-[3px] border-b-transparent text-[hsl(165,30%,40%)] pb-[13px] pt-4" href="#">
                                <p className="text-sm font-bold leading-normal tracking-wide">Round of 16</p>
                            </a>
                            <a className="flex flex-col items-center justify-center border-b-[3px] border-b-[hsl(165,85%,50%)] text-foreground pb-[13px] pt-4" href="#">
                                <p className="text-sm font-bold leading-normal tracking-wide">Quarter-finals</p>
                            </a>
                            <a className="flex flex-col items-center justify-center border-b-[3px] border-b-transparent text-[hsl(165,30%,40%)] pb-[13px] pt-4" href="#">
                                <p className="text-sm font-bold leading-normal tracking-wide">Semi-finals</p>
                            </a>
                            <a className="flex flex-col items-center justify-center border-b-[3px] border-b-transparent text-[hsl(165,30%,40%)] pb-[13px] pt-4" href="#">
                                <p className="text-sm font-bold leading-normal tracking-wide">Final</p>
                            </a>
                        </div>
                    </div>

                    {/* Tournament Tree Visualization */}
                    <div className="relative w-full overflow-x-auto pb-10">
                        <div className="flex justify-between items-center min-w-[1000px] gap-8 px-4">
                            {/* Quarter Finals */}
                            <div className="flex flex-col gap-12 flex-1">
                                <div className="text-xs font-bold text-[hsl(165,30%,40%)] uppercase tracking-widest mb-2 text-center">Quarter Final 1</div>

                                {/* Match 1 */}
                                <div className="bg-white/70 backdrop-blur-md border border-white/50 shadow-sm rounded-xl overflow-hidden border-l-4 border-l-[hsl(165,85%,50%)]">
                                    <div className="flex items-center justify-between p-3 border-b border-black/5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-6 rounded-full bg-[hsl(165,85%,50%)]/20 flex items-center justify-center text-[10px] font-bold">MV</div>
                                            <span className="font-bold text-sm">Maverick</span>
                                        </div>
                                        <span className="text-sm font-black text-[hsl(165,85%,50%)]">3</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 opacity-60">
                                        <div className="flex items-center gap-3">
                                            <div className="size-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold">ST</div>
                                            <span className="font-bold text-sm">Striker</span>
                                        </div>
                                        <span className="text-sm font-black">1</span>
                                    </div>
                                </div>

                                {/* Match 2 */}
                                <div className="bg-white/70 backdrop-blur-md border border-white/50 shadow-sm rounded-xl overflow-hidden">
                                    <div className="flex items-center justify-between p-3 border-b border-black/5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-6 rounded-full bg-[hsl(165,85%,50%)]/20 flex items-center justify-center text-[10px] font-bold">PH</div>
                                            <span className="font-bold text-sm">Phantom</span>
                                        </div>
                                        <span className="text-sm font-black text-[hsl(165,85%,50%)]">2</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 opacity-60">
                                        <div className="flex items-center gap-3">
                                            <div className="size-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold">AZ</div>
                                            <span className="font-bold text-sm">Azure</span>
                                        </div>
                                        <span className="text-sm font-black">0</span>
                                    </div>
                                </div>
                            </div>

                            {/* Connectors */}
                            <div className="hidden lg:flex flex-col h-full justify-around py-20">
                                <div className="w-12 h-px bg-[hsl(165,85%,50%)]/30"></div>
                                <div className="w-12 h-px bg-[hsl(165,85%,50%)]/30"></div>
                            </div>

                            {/* Semi Finals */}
                            <div className="flex flex-col gap-24 flex-1">
                                <div className="text-xs font-bold text-[hsl(165,30%,40%)] uppercase tracking-widest mb-2 text-center">Semi Final</div>

                                <div className="bg-white/70 backdrop-blur-md border-2 border-[hsl(165,85%,50%)]/20 shadow-xl rounded-xl overflow-hidden scale-110">
                                    <div className="flex items-center justify-between p-4 border-b border-black/5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-[hsl(165,85%,50%)] flex items-center justify-center text-xs font-bold text-[hsl(165,50%,10%)]">MV</div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-sm">Maverick</span>
                                                <span className="text-[10px] text-[hsl(165,30%,40%)] uppercase font-bold tracking-tighter">Winner Match 1</span>
                                            </div>
                                        </div>
                                        <span className="text-lg font-black text-[hsl(165,85%,50%)]">—</span>
                                    </div>
                                    <div className="flex items-center justify-between p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-[hsl(165,85%,50%)]/20 flex items-center justify-center text-xs font-bold">PH</div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-sm">Phantom</span>
                                                <span className="text-[10px] text-[hsl(165,30%,40%)] uppercase font-bold tracking-tighter">Winner Match 2</span>
                                            </div>
                                        </div>
                                        <span className="text-lg font-black">—</span>
                                    </div>
                                    <div className="bg-[hsl(165,85%,50%)]/10 px-4 py-2 text-[10px] font-bold text-center text-[hsl(165,85%,50%)] uppercase">Starting in 2h 15m</div>
                                </div>
                            </div>

                            {/* Connectors */}
                            <div className="hidden lg:flex flex-col h-full justify-around py-20">
                                <div className="w-12 h-px bg-[hsl(165,85%,50%)]/30"></div>
                            </div>

                            {/* Grand Final */}
                            <div className="flex flex-col gap-12 flex-1 items-center">
                                <div className="text-xs font-bold text-[hsl(165,30%,40%)] uppercase tracking-widest mb-4 text-center">The Grand Final</div>
                                <div className="relative p-1 rounded-2xl bg-gradient-to-tr from-[hsl(165,85%,50%)] via-transparent to-[hsl(165,85%,50%)]">
                                    <div className="bg-white/70 backdrop-blur-md rounded-xl p-8 flex flex-col items-center min-w-[300px] shadow-2xl">
                                        <div className="size-20 bg-[hsl(165,85%,50%)]/10 rounded-full flex items-center justify-center mb-4 border-4 border-[hsl(165,85%,50%)]/20">
                                            <Trophy className="w-10 h-10 text-[hsl(165,85%,50%)]" />
                                        </div>
                                        <h3 className="text-xl font-black mb-1">Season Finale</h3>
                                        <p className="text-sm text-[hsl(165,30%,40%)] mb-6">Sunday, Oct 24 • 19:00 UTC</p>
                                        <div className="flex gap-4 w-full">
                                            <div className="flex-1 text-center p-3 rounded-lg bg-black/5 border border-dashed border-[hsl(165,30%,40%)]/30">
                                                <span className="text-[10px] font-bold text-[hsl(165,30%,40%)] uppercase block mb-1">Finalist A</span>
                                                <span className="text-sm font-bold">TBD</span>
                                            </div>
                                            <div className="flex items-center text-[hsl(165,85%,50%)] font-black">VS</div>
                                            <div className="flex-1 text-center p-3 rounded-lg bg-black/5 border border-dashed border-[hsl(165,30%,40%)]/30">
                                                <span className="text-[10px] font-bold text-[hsl(165,30%,40%)] uppercase block mb-1">Finalist B</span>
                                                <span className="text-sm font-bold">TBD</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Group Stage View */}
                    <div className="mt-20 px-4">
                        <h2 className="text-[22px] font-bold leading-tight tracking-tight pb-6">Group Standings Highlights</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Group A */}
                            <div className="bg-white/70 backdrop-blur-md border border-white/50 shadow-sm rounded-xl p-5 overflow-hidden">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-black text-lg">Group A</h3>
                                    <span className="text-[10px] font-bold text-[hsl(165,85%,50%)] uppercase">Completed</span>
                                </div>
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="text-[hsl(165,30%,40%)] border-b border-black/5">
                                            <th className="py-2 font-medium">Pos</th>
                                            <th className="py-2 font-medium">Player</th>
                                            <th className="py-2 font-medium text-right">Pts</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {groupA.map((player, i) => (
                                            <tr key={i} className={`border-b border-black/5 ${i === 2 ? 'opacity-50' : ''}`}>
                                                <td className="py-2 font-bold">{player.pos}</td>
                                                <td className="py-2 font-medium">{player.name}</td>
                                                <td className="py-2 text-right font-black">{player.pts}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Group B */}
                            <div className="bg-white/70 backdrop-blur-md border border-white/50 shadow-sm rounded-xl p-5 overflow-hidden">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-black text-lg">Group B</h3>
                                    <span className="text-[10px] font-bold text-[hsl(165,85%,50%)] uppercase">Completed</span>
                                </div>
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="text-[hsl(165,30%,40%)] border-b border-black/5">
                                            <th className="py-2 font-medium">Pos</th>
                                            <th className="py-2 font-medium">Player</th>
                                            <th className="py-2 font-medium text-right">Pts</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {groupB.map((player, i) => (
                                            <tr key={i} className={`border-b border-black/5 ${i === 2 ? 'opacity-50' : ''}`}>
                                                <td className="py-2 font-bold">{player.pos}</td>
                                                <td className="py-2 font-medium">{player.name}</td>
                                                <td className="py-2 text-right font-black">{player.pts}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Group C Placeholder */}
                            <div className="bg-transparent rounded-xl p-5 overflow-hidden border border-dashed border-[hsl(165,30%,40%)]/20 flex flex-col justify-center items-center text-center">
                                <h3 className="font-black text-lg mb-2">Group C</h3>
                                <p className="text-xs text-[hsl(165,30%,40%)]">View full standings for detail</p>
                            </div>

                            {/* Group D Placeholder */}
                            <div className="bg-transparent rounded-xl p-5 overflow-hidden border border-dashed border-[hsl(165,30%,40%)]/20 flex flex-col justify-center items-center text-center">
                                <h3 className="font-black text-lg mb-2">Group D</h3>
                                <p className="text-xs text-[hsl(165,30%,40%)]">View full standings for detail</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer / Status bar */}
                    <div className="mt-20 border-t border-[hsl(160,30%,92%)] py-8 flex flex-wrap gap-10 items-center justify-between px-4">
                        <div className="flex items-center gap-6">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[hsl(165,30%,40%)] uppercase">Total Prize Pool</span>
                                <span className="text-xl font-black text-[hsl(165,85%,50%)]">$25,000 USD</span>
                            </div>
                            <div className="h-10 w-px bg-[hsl(160,30%,92%)]"></div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[hsl(165,30%,40%)] uppercase">Participants</span>
                                <span className="text-xl font-black">16 Elite Players</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-medium">Sponsored by</span>
                            <div className="flex gap-4">
                                <div className="h-8 w-24 bg-gray-200 rounded flex items-center justify-center text-[10px] font-bold opacity-60">SPONSOR A</div>
                                <div className="h-8 w-24 bg-gray-200 rounded flex items-center justify-center text-[10px] font-bold opacity-60">SPONSOR B</div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TournamentBracket;
