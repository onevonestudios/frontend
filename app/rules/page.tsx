"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Handshake, WifiOff, Gavel, Timer, TimerOff, History, Hourglass, Shield, Server, Video, CheckCircle2, XCircle, AlertTriangle, Info, Download, ArrowRight, LogIn, Menu, Gamepad2, LayoutDashboard, User } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";

const Rules = () => {
    const { isAuthenticated } = useAuth();
    const [showLoggedIn, setShowLoggedIn] = useState(false);

    useEffect(() => {
        setShowLoggedIn(isAuthenticated());
    }, [isAuthenticated]);
    const penalties = [
        { level: 1, label: "Level 1", labelBg: "bg-yellow-100 text-yellow-800", action: "First Offense", consequence: "Formal Warning Issued" },
        { level: 2, label: "Level 2", labelBg: "bg-orange-100 text-orange-800", action: "Repeat Infraction", consequence: "Point Deduction (-150 pts)" },
        { level: 3, label: "Level 3", labelBg: "bg-red-100 text-red-800", action: "Cheating / Abuse", consequence: "Seasonal Ban (Current Season)" },
        { level: 4, label: "Level 4", labelBg: "bg-black text-white", action: "Severe Violation", consequence: "Lifetime Platform Ban", highlight: true },
    ];

    const streamRequirements = [
        { icon: CheckCircle2, title: "Bitrate & Quality", desc: "Min: 720p60fps at 4500kbps", positive: true },
        { icon: CheckCircle2, title: "Overlays", desc: "Must show controller input overlay", positive: true },
        { icon: CheckCircle2, title: "VOD Retention", desc: "VODs must be public for 14 days", positive: true },
        { icon: XCircle, title: "No Private Streams", desc: "Streams must be public and linkable", positive: false },
    ];

    return (
        <div className="min-h-screen bg-[hsl(155,25%,97%)] text-[hsl(155,30%,10%)] flex flex-col overflow-x-hidden">
            {/* Top Navbar */}
            <header className="sticky top-0 z-50 w-full bg-[hsl(155,25%,97%)]/95 backdrop-blur border-b border-[hsl(155,30%,90%)]">
                <div className="px-4 md:px-10 py-3 flex items-center justify-between max-w-[1440px] mx-auto w-full">
                    <Link href="/" className="flex items-center gap-4 text-[hsl(155,30%,10%)]">
                        <div className="size-8 flex items-center justify-center bg-[hsl(155,70%,50%)] rounded text-white">
                            <Gamepad2 className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold leading-tight tracking-tight">oneVone Play</h2>
                    </Link>
                    <div className="hidden md:flex flex-1 justify-end gap-8 items-center">
                        <nav className="flex items-center gap-6">
                            <a className="text-[hsl(155,30%,10%)] hover:text-[hsl(155,70%,50%)] transition-colors text-sm font-medium" href="#rules">Rules</a>
                            <a className="text-[hsl(155,30%,10%)] hover:text-[hsl(155,70%,50%)] transition-colors text-sm font-medium" href="#anticheat">Anti-Cheat</a>
                            <a className="text-[hsl(155,30%,10%)] hover:text-[hsl(155,70%,50%)] transition-colors text-sm font-medium" href="#penalties">Penalties</a>
                            <a className="text-[hsl(155,30%,10%)] hover:text-[hsl(155,70%,50%)] transition-colors text-sm font-medium" href="#streaming">Streaming</a>
                        </nav>
                        {showLoggedIn ? (
                            <div className="flex items-center gap-3">
                                <Link href="/profile" className="text-[hsl(155,30%,10%)] hover:text-[hsl(155,70%,50%)] transition-colors p-2 rounded-lg border border-[hsl(155,30%,90%)] hover:border-[hsl(155,70%,50%)]/50 flex items-center gap-2 text-sm font-bold" aria-label="Profile">
                                    <User className="w-4 h-4" />
                                    Profile
                                </Link>
                                <Link href="/dashboard" className="bg-[hsl(155,70%,50%)] hover:bg-[hsl(155,70%,45%)] transition-colors text-[hsl(155,30%,10%)] px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                    <LayoutDashboard className="w-4 h-4" />
                                    Dashboard
                                </Link>
                            </div>
                        ) : (
                            <Link href="/signin" className="bg-[hsl(155,70%,50%)] hover:bg-[hsl(155,70%,45%)] transition-colors text-[hsl(155,30%,10%)] px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <LogIn className="w-4 h-4" />
                                Log In
                            </Link>
                        )}
                    </div>
                    <div className="md:hidden flex items-center gap-2">
                        {showLoggedIn ? (
                            <>
                                <Link href="/profile" className="p-2 text-[hsl(155,30%,10%)] rounded-lg" aria-label="Profile">
                                    <User className="w-5 h-5" />
                                </Link>
                                <Link href="/dashboard" className="bg-[hsl(155,70%,50%)] hover:bg-[hsl(155,70%,45%)] text-[hsl(155,30%,10%)] px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1">
                                    <LayoutDashboard className="w-4 h-4" />
                                    Dashboard
                                </Link>
                            </>
                        ) : (
                            <Link href="/signin" className="bg-[hsl(155,70%,50%)] hover:bg-[hsl(155,70%,45%)] text-[hsl(155,30%,10%)] px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1">
                                <LogIn className="w-4 h-4" />
                                Log In
                            </Link>
                        )}
                        <button className="p-2 text-[hsl(155,30%,10%)]" aria-label="Menu">
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Layout */}
            <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-10 py-8">
                {/* Hero Section */}
                <section className="flex flex-col items-center justify-center text-center py-10 md:py-16 gap-6 relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-[hsl(155,70%,50%)]/5 to-transparent -z-10 rounded-3xl"></div>
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[hsl(155,70%,50%)]/20 text-[hsl(155,50%,25%)] text-xs font-bold uppercase tracking-wider">
                            <Gavel className="w-4 h-4" />
                            Fair Play Center
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[hsl(155,30%,10%)]">Integrity First</h1>
                        <p className="text-[hsl(155,30%,45%)] text-lg md:text-xl font-normal leading-relaxed">
                            Ensuring fair competition for everyone. Search our database for specific rules regarding lag, disconnects, and fair play standards.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="w-full max-w-xl mt-4 relative">
                        <div className="relative flex items-center w-full h-14 rounded-xl shadow-sm bg-white border border-[hsl(155,30%,90%)] overflow-hidden focus-within:ring-2 focus-within:ring-[hsl(155,70%,50%)]/50 transition-all">
                            <div className="grid place-items-center h-full w-12 text-[hsl(155,30%,45%)]">
                                <Search className="w-5 h-5" />
                            </div>
                            <input
                                className="peer h-full w-full outline-none text-sm text-gray-700 pr-4 bg-transparent placeholder-[hsl(155,30%,45%)]"
                                placeholder="Search rules (e.g. 'disconnection', 'stream bitrate', 'ban appeal')..."
                                type="text"
                            />
                        </div>
                    </div>
                </section>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-12">
                    {/* Left Column: Main Rules Content (8 cols) */}
                    <div className="lg:col-span-8 flex flex-col gap-12">
                        {/* Match Conduct Section */}
                        <section id="rules">
                            <div className="flex items-center gap-3 mb-6">
                                <Handshake className="w-8 h-8 text-[hsl(155,70%,50%)]" />
                                <h2 className="text-2xl font-bold text-[hsl(155,30%,10%)]">Match Conduct Protocols</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Card 1: Disconnection */}
                                <div className="group bg-white rounded-xl shadow-sm border border-[hsl(155,30%,90%)] overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer">
                                    <div className="h-40 w-full bg-gradient-to-br from-gray-100 to-gray-200 relative flex items-center justify-center">
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-all">
                                            <WifiOff className="w-12 h-12 text-white opacity-80" />
                                        </div>
                                    </div>
                                    <div className="p-5 flex flex-col gap-3">
                                        <h3 className="text-lg font-bold text-[hsl(155,30%,10%)]">Disconnection Protocols</h3>
                                        <div className="space-y-2">
                                            <div className="flex items-start gap-2 text-sm text-[hsl(155,30%,45%)]">
                                                <Timer className="w-4 h-4 text-[hsl(155,70%,50%)] shrink-0 mt-0.5" />
                                                <p><span className="font-bold text-[hsl(155,30%,10%)]">&lt; 5 Minutes:</span> Immediate Rematch required. Scores reset.</p>
                                            </div>
                                            <div className="flex items-start gap-2 text-sm text-[hsl(155,30%,45%)]">
                                                <TimerOff className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                                <p><span className="font-bold text-[hsl(155,30%,10%)]">&gt; 75 Minutes:</span> Match score stands as final result.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2: Disputes */}
                                <div className="group bg-white rounded-xl shadow-sm border border-[hsl(155,30%,90%)] overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer">
                                    <div className="h-40 w-full bg-gradient-to-br from-gray-100 to-gray-200 relative flex items-center justify-center">
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-all">
                                            <Gavel className="w-12 h-12 text-white opacity-80" />
                                        </div>
                                    </div>
                                    <div className="p-5 flex flex-col gap-3">
                                        <h3 className="text-lg font-bold text-[hsl(155,30%,10%)]">Reporting Disputes</h3>
                                        <div className="space-y-2">
                                            <div className="flex items-start gap-2 text-sm text-[hsl(155,30%,45%)]">
                                                <History className="w-4 h-4 text-[hsl(155,70%,50%)] shrink-0 mt-0.5" />
                                                <p>Disputes must be filed within <span className="font-bold text-[hsl(155,30%,10%)]">15 minutes</span> of match end.</p>
                                            </div>
                                            <div className="flex items-start gap-2 text-sm text-[hsl(155,30%,45%)]">
                                                <Hourglass className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                                                <p>Standard resolution time: <span className="font-bold text-[hsl(155,30%,10%)]">Max 48 hours</span>.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Anti-Cheat Infographic */}
                        <section id="anticheat" className="bg-white rounded-xl p-6 md:p-8 border border-[hsl(155,30%,90%)] shadow-sm">
                            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                                <div className="flex items-center gap-3">
                                    <Shield className="w-8 h-8 text-[hsl(155,70%,50%)]" />
                                    <h2 className="text-2xl font-bold text-[hsl(155,30%,10%)]">Anti-Cheat Verification</h2>
                                </div>
                                <span className="bg-[hsl(155,70%,50%)]/10 text-[hsl(155,50%,25%)] text-xs font-bold px-3 py-1 rounded-full uppercase">Powered by EA Servers</span>
                            </div>
                            <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 z-0">
                                {/* Connector Line (Desktop) */}
                                <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-[hsl(155,30%,90%)] -z-10 -translate-y-1/2 rounded-full"></div>

                                {/* Step 1 */}
                                <div className="flex flex-row md:flex-col items-center gap-4 bg-white p-2 w-full md:w-auto z-10">
                                    <div className="size-14 rounded-full bg-[hsl(155,70%,50%)]/20 flex items-center justify-center border-4 border-white shadow-sm shrink-0">
                                        <Server className="w-6 h-6 text-[hsl(155,70%,50%)]" />
                                    </div>
                                    <div className="text-left md:text-center">
                                        <h4 className="font-bold text-[hsl(155,30%,10%)]">Server Check</h4>
                                        <p className="text-xs text-[hsl(155,30%,45%)] mt-1">Automatic verification</p>
                                    </div>
                                </div>

                                {/* Step 2 */}
                                <div className="flex flex-row md:flex-col items-center gap-4 bg-white p-2 w-full md:w-auto z-10">
                                    <div className="size-14 rounded-full bg-[hsl(155,70%,50%)]/20 flex items-center justify-center border-4 border-white shadow-sm shrink-0">
                                        <Video className="w-6 h-6 text-[hsl(155,70%,50%)]" />
                                    </div>
                                    <div className="text-left md:text-center">
                                        <h4 className="font-bold text-[hsl(155,30%,10%)]">VOD Review</h4>
                                        <p className="text-xs text-[hsl(155,30%,45%)] mt-1">Manual footage analysis</p>
                                    </div>
                                </div>

                                {/* Step 3 */}
                                <div className="flex flex-row md:flex-col items-center gap-4 bg-white p-2 w-full md:w-auto z-10">
                                    <div className="size-14 rounded-full bg-[hsl(155,70%,50%)]/20 flex items-center justify-center border-4 border-white shadow-sm shrink-0">
                                        <CheckCircle2 className="w-6 h-6 text-[hsl(155,70%,50%)]" />
                                    </div>
                                    <div className="text-left md:text-center">
                                        <h4 className="font-bold text-[hsl(155,30%,10%)]">Validation</h4>
                                        <p className="text-xs text-[hsl(155,30%,45%)] mt-1">Result confirmation</p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-8 bg-[hsl(155,25%,97%)] p-4 rounded-lg flex gap-3">
                                <Info className="w-5 h-5 text-[hsl(155,30%,45%)] shrink-0" />
                                <p className="text-sm text-[hsl(155,30%,45%)]">Our system cross-references server logs with mandatory player VODs to detect aim-assist anomalies and connection tampering.</p>
                            </div>
                        </section>

                        {/* Penalty Ladder */}
                        <section id="penalties">
                            <div className="flex items-center gap-3 mb-6">
                                <AlertTriangle className="w-8 h-8 text-[hsl(155,70%,50%)]" />
                                <h2 className="text-2xl font-bold text-[hsl(155,30%,10%)]">Penalty Ladder</h2>
                            </div>
                            <div className="overflow-hidden rounded-xl border border-[hsl(155,30%,90%)] shadow-sm bg-white">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-[hsl(155,25%,97%)] border-b border-[hsl(155,30%,90%)]">
                                            <th className="p-4 text-sm font-bold text-[hsl(155,30%,10%)] w-1/4">Severity</th>
                                            <th className="p-4 text-sm font-bold text-[hsl(155,30%,10%)] w-1/3">Action</th>
                                            <th className="p-4 text-sm font-bold text-[hsl(155,30%,10%)]">Consequence</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[hsl(155,30%,90%)]">
                                        {penalties.map((penalty) => (
                                            <tr key={penalty.level} className={`hover:bg-[hsl(155,70%,50%)]/5 transition-colors ${penalty.highlight ? 'bg-red-50/20' : ''}`}>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${penalty.labelBg}`}>
                                                        {penalty.label}
                                                    </span>
                                                </td>
                                                <td className={`p-4 text-sm text-[hsl(155,30%,10%)] ${penalty.highlight ? 'font-bold' : 'font-medium'}`}>{penalty.action}</td>
                                                <td className={`p-4 text-sm ${penalty.highlight ? 'text-red-500 font-bold' : 'text-[hsl(155,30%,45%)]'}`}>{penalty.consequence}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Sidebar (4 cols) */}
                    <aside className="lg:col-span-4 space-y-8" id="streaming">
                        {/* Streaming Requirements Widget */}
                        <div className="bg-[hsl(155,40%,12%)] rounded-xl p-6 text-white sticky top-24 shadow-xl">
                            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                                <Video className="w-6 h-6 text-[hsl(155,70%,50%)]" />
                                <h3 className="text-xl font-bold">Stream Requirements</h3>
                            </div>
                            <div className="space-y-4">
                                <p className="text-white/70 text-sm mb-4">
                                    All competitive matches must be streamed to verify integrity. Failure to meet these settings may result in forfeit.
                                </p>
                                <ul className="space-y-3">
                                    {streamRequirements.map((req, i) => (
                                        <li key={i} className={`flex items-start gap-3 ${!req.positive && i > 0 ? 'pt-2 border-t border-white/10 mt-2' : ''}`}>
                                            <req.icon className={`w-5 h-5 shrink-0 mt-0.5 ${req.positive ? 'text-[hsl(155,70%,50%)]' : 'text-red-500'}`} />
                                            <div>
                                                <span className={`block text-sm font-bold ${req.positive ? 'text-white' : 'text-red-500'}`}>{req.title}</span>
                                                <span className="text-xs text-white/60">{req.desc}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <button className="w-full mt-6 bg-[hsl(155,70%,50%)] text-[hsl(155,30%,10%)] py-3 rounded-lg font-bold text-sm hover:bg-white transition-colors flex items-center justify-center gap-2">
                                    Download OBS Preset
                                    <Download className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Quick Contact */}
                        <div className="bg-white rounded-xl p-6 border border-[hsl(155,30%,90%)] shadow-sm">
                            <h3 className="text-lg font-bold text-[hsl(155,30%,10%)] mb-2">Need Help?</h3>
                            <p className="text-sm text-[hsl(155,30%,45%)] mb-4">Not sure if your setup is compliant? Contact support for a pre-check.</p>
                            <Link className="text-[hsl(155,70%,50%)] font-bold text-sm flex items-center gap-1 hover:underline" href="/support">
                                Open Support Ticket
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </aside>
                </div>
            </main>

            {/* Simple Footer */}
            <footer className="border-t border-[hsl(155,30%,90%)] bg-white py-8 mt-12">
                <div className="max-w-[1280px] mx-auto px-4 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-[hsl(155,30%,45%)]">© 2026 oneVone Play. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link className="text-sm text-[hsl(155,30%,10%)] font-medium hover:text-[hsl(155,70%,50%)]" href="/privacy">Privacy Policy</Link>
                        <Link className="text-sm text-[hsl(155,30%,10%)] font-medium hover:text-[hsl(155,70%,50%)]" href="/terms">Terms of Service</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Rules;
