"use client";

import { useState } from "react";
import Link from "next/link";
import { 
    Search, 
    Handshake, 
    WifiOff, 
    Gavel, 
    Timer, 
    TimerOff, 
    History, 
    Hourglass, 
    Shield, 
    Server, 
    Video, 
    CheckCircle2, 
    XCircle, 
    AlertTriangle, 
    Info, 
    Download, 
    ArrowRight,
    Scale,
    AlertOctagon,
    FileText,
    MonitorPlay
} from "lucide-react";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function RulesPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const penalties = [
        { level: 1, label: "Level 1", color: "text-yellow-600 bg-yellow-500/10 border-yellow-500/20", action: "First Offense", consequence: "Formal Warning Issued" },
        { level: 2, label: "Level 2", color: "text-orange-600 bg-orange-500/10 border-orange-500/20", action: "Repeat Infraction", consequence: "Point Deduction (-150 pts)" },
        { level: 3, label: "Level 3", color: "text-red-600 bg-red-500/10 border-red-500/20", action: "Cheating / Abuse", consequence: "Seasonal Ban (Current Season)" },
        { level: 4, label: "Level 4", color: "text-white bg-black border-black/20 dark:bg-white dark:text-black", action: "Severe Violation", consequence: "Lifetime Platform Ban", highlight: true },
    ];

    const streamRequirements = [
        { icon: CheckCircle2, title: "Bitrate & Quality", desc: "Min: 720p60fps at 4500kbps", positive: true },
        { icon: CheckCircle2, title: "Overlays", desc: "Must show controller input overlay", positive: true },
        { icon: CheckCircle2, title: "VOD Retention", desc: "VODs must be public for 14 days", positive: true },
        { icon: XCircle, title: "No Private Streams", desc: "Streams must be public and linkable", positive: false },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-muted/10">
            <DashboardSidebar
                isCollapsed={isLeftCollapsed}
                setIsCollapsed={setIsLeftCollapsed}
                isNewUser={isNewUser}
                activePath="/rules"
            />
            <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                
                <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Scale className="size-6" />
                                    </div>
                                    Rules & Regulations
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Official competitive standards, fair play policies, and conduct guidelines.
                                </p>
                            </div>
                        </div>

                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600 p-8 md:p-12 text-white shadow-xl shadow-emerald-500/20 group">
                            {/* Animated Background */}
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10" />
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-white/15 transition-colors duration-700" />
                            
                            <div className="relative z-10 max-w-3xl space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                                    <Gavel className="size-3" />
                                    Fair Play Center
                                </div>
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight leading-tight drop-shadow-sm">
                                    Competitive Integrity First
                                </h1>
                                <p className="text-lg md:text-xl text-emerald-50 max-w-xl leading-relaxed font-medium">
                                    We are committed to ensuring fair competition for everyone. Review our standards regarding lag, disconnects, and anti-cheat protocols.
                                </p>
                                
                                {/* Search Bar */}
                                <div className="relative max-w-xl mt-8">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-emerald-600">
                                        <Search className="size-5" />
                                    </div>
                                    <Input 
                                        type="text"
                                        placeholder="Search rules (e.g. 'disconnection', 'bitrate', 'ban appeal')..."
                                        className="h-14 pl-12 pr-4 rounded-xl bg-white text-emerald-950 placeholder:text-emerald-950/40 border-0 shadow-lg focus-visible:ring-2 focus-visible:ring-white/50 text-base font-medium"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            {/* Decorative Elements */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-full w-1/3 opacity-20 pointer-events-none hidden lg:block">
                                <Shield className="absolute right-20 top-20 size-64 rotate-12 text-white drop-shadow-2xl" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            {/* Left Column: Main Rules Content (8 cols) */}
                            <div className="lg:col-span-8 flex flex-col gap-8">
                                {/* Match Conduct Section */}
                                <section id="rules" className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-1 bg-primary rounded-full" />
                                        <h2 className="text-xl font-bold font-heading">Match Conduct Protocols</h2>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Disconnection Card */}
                                        <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all group">
                                            <div className="h-32 bg-gradient-to-br from-red-500/10 to-orange-500/10 relative flex items-center justify-center border-b border-border/50">
                                                <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                    <WifiOff className="size-12 text-red-500/50" />
                                                </div>
                                            </div>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <WifiOff className="size-5 text-red-500" />
                                                    Disconnection
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                    <Timer className="size-5 text-emerald-500 shrink-0 mt-0.5" />
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold">Under 5 Minutes</p>
                                                        <p className="text-xs text-muted-foreground">Immediate rematch required. Scores reset to 0-0.</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                    <TimerOff className="size-5 text-red-500 shrink-0 mt-0.5" />
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold">Over 75 Minutes</p>
                                                        <p className="text-xs text-muted-foreground">Current match score stands as final result.</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Disputes Card */}
                                        <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all group">
                                            <div className="h-32 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 relative flex items-center justify-center border-b border-border/50">
                                                <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                    <Gavel className="size-12 text-blue-500/50" />
                                                </div>
                                            </div>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <FileText className="size-5 text-blue-500" />
                                                    Reporting Disputes
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                    <History className="size-5 text-blue-500 shrink-0 mt-0.5" />
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold">Filing Window</p>
                                                        <p className="text-xs text-muted-foreground">Disputes must be filed within <span className="font-bold text-foreground">15 minutes</span> of match end.</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                    <Hourglass className="size-5 text-orange-500 shrink-0 mt-0.5" />
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold">Resolution Time</p>
                                                        <p className="text-xs text-muted-foreground">Standard admin review time is <span className="font-bold text-foreground">max 48 hours</span>.</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </section>

                                {/* Anti-Cheat Section */}
                                <section id="anticheat" className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-1 bg-primary rounded-full" />
                                            <h2 className="text-xl font-bold font-heading">Anti-Cheat Verification</h2>
                                        </div>
                                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Powered by EA Servers</Badge>
                                    </div>

                                    <Card className="border-border/50 shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none" />
                                        <CardContent className="p-8">
                                            <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-8 z-0">
                                                {/* Connector Line (Desktop) */}
                                                <div className="hidden md:block absolute top-[28px] left-0 w-full h-1 bg-muted -z-10 rounded-full">
                                                    <div className="w-full h-full bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />
                                                </div>

                                                {[
                                                    { icon: Server, title: "Server Check", desc: "Automatic verification" },
                                                    { icon: Video, title: "VOD Review", desc: "Manual footage analysis" },
                                                    { icon: CheckCircle2, title: "Validation", desc: "Result confirmation" },
                                                ].map((step, i) => (
                                                    <div key={i} className="flex flex-row md:flex-col items-center gap-4 bg-card md:bg-transparent p-2 w-full md:w-auto z-10">
                                                        <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center border-4 border-card shadow-sm shrink-0 text-primary ring-1 ring-primary/20">
                                                            <step.icon className="size-6" />
                                                        </div>
                                                        <div className="text-left md:text-center">
                                                            <h4 className="font-bold text-foreground">{step.title}</h4>
                                                            <p className="text-xs text-muted-foreground mt-1">{step.desc}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-8 bg-muted/30 border border-border/50 p-4 rounded-xl flex gap-3">
                                                <Info className="size-5 text-primary shrink-0 mt-0.5" />
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    Our system cross-references server logs with mandatory player VODs to detect aim-assist anomalies, macro usage, and connection tampering.
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </section>

                                {/* Penalty Ladder */}
                                <section id="penalties" className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-1 bg-destructive rounded-full" />
                                        <h2 className="text-xl font-bold font-heading">Penalty Ladder</h2>
                                    </div>
                                    
                                    <Card className="border-border/50 shadow-sm overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-muted/50 border-b border-border/50">
                                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground w-1/4">Severity</th>
                                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground w-1/3">Action</th>
                                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Consequence</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-border/50">
                                                    {penalties.map((penalty) => (
                                                        <tr key={penalty.level} className={cn("hover:bg-muted/30 transition-colors", penalty.highlight && "bg-destructive/5")}>
                                                            <td className="p-4">
                                                                <Badge variant="outline" className={cn("font-mono border", penalty.color)}>
                                                                    {penalty.label}
                                                                </Badge>
                                                            </td>
                                                            <td className={cn("p-4 text-sm font-medium", penalty.highlight && "font-bold text-foreground")}>{penalty.action}</td>
                                                            <td className={cn("p-4 text-sm text-muted-foreground", penalty.highlight && "text-destructive font-bold")}>{penalty.consequence}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </Card>
                                </section>
                            </div>

                            {/* Right Column: Sidebar (4 cols) */}
                            <aside className="lg:col-span-4 space-y-6" id="streaming">
                                {/* Streaming Requirements Widget */}
                                <Card className="bg-slate-950 text-white border-slate-800 shadow-xl overflow-hidden sticky top-6">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[50px] rounded-full pointer-events-none" />
                                    <CardHeader className="border-b border-white/10 pb-4 relative z-10">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <MonitorPlay className="size-5 text-primary" />
                                            Stream Requirements
                                        </CardTitle>
                                        <CardDescription className="text-slate-400">
                                            Mandatory settings for competitive play integrity.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6 pt-6 relative z-10">
                                        <div className="space-y-4">
                                            {streamRequirements.map((req, i) => (
                                                <div key={i} className={cn("flex items-start gap-3", !req.positive && "pt-2")}>
                                                    <req.icon className={cn("size-5 shrink-0 mt-0.5", req.positive ? "text-primary" : "text-red-500")} />
                                                    <div className="space-y-0.5">
                                                        <span className={cn("block text-sm font-bold", req.positive ? "text-white" : "text-red-400")}>{req.title}</span>
                                                        <span className="text-xs text-slate-400 block leading-snug">{req.desc}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        
                                        <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 group">
                                            <Download className="mr-2 size-4 group-hover:-translate-y-0.5 transition-transform" />
                                            Download OBS Preset
                                        </Button>
                                    </CardContent>
                                </Card>

                                {/* Quick Contact */}
                                <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Need Clarification?</CardTitle>
                                        <CardDescription>
                                            Not sure if your setup is compliant? Contact support for a pre-check.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardFooter>
                                        <Button variant="outline" className="w-full justify-between group" asChild>
                                            <Link href="/support">
                                                Open Support Ticket
                                                <ArrowRight className="size-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>

                                <div className="rounded-xl bg-muted/30 p-4 border border-border/50 text-xs text-muted-foreground text-center">
                                    Last updated: <span className="font-mono font-medium text-foreground">March 10, 2026</span>
                                </div>
                            </aside>
                        </div>
            </div>
        </main>
    </div>
);
}