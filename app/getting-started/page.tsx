"use client";

import { useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard, Trophy, Layers, Wallet, Settings, BarChart3,
    ChevronRight, BookOpen, Target, Gamepad2, UserCheck, Swords, Award, Sparkles, Play, ShieldCheck, Zap
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
    {
        icon: LayoutDashboard,
        title: "Dashboard",
        description: "Your command center. Next matches, live standings, and announcements.",
        href: "/dashboard",
        color: "text-blue-500",
        bg: "bg-blue-500/10",
        border: "group-hover:border-blue-500/50"
    },
    {
        icon: Trophy,
        title: "My Leagues",
        description: "Track your active campaigns, upcoming fixtures, and opponents.",
        href: "/my-leagues",
        color: "text-amber-500",
        bg: "bg-amber-500/10",
        border: "group-hover:border-amber-500/50"
    },
    {
        icon: Layers,
        title: "Discover Leagues",
        description: "Find the perfect division for your skill level in FC25 or FC26.",
        href: "/leagues",
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        border: "group-hover:border-emerald-500/50"
    },
    {
        icon: Gamepad2,
        title: "Champions League",
        description: "The ultimate knockout tournament for elite finishers.",
        href: "/champions-league",
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        border: "group-hover:border-purple-500/50"
    },
    {
        icon: Wallet,
        title: "Wallet",
        description: "Manage your funds securely for paid entry leagues and prizes.",
        href: "/wallet",
        color: "text-green-500",
        bg: "bg-green-500/10",
        border: "group-hover:border-green-500/50"
    },
    {
        icon: BarChart3,
        title: "My Stats",
        description: "Deep dive into your win rates, history, and rivalries.",
        href: "/stats",
        color: "text-rose-500",
        bg: "bg-rose-500/10",
        border: "group-hover:border-rose-500/50"
    },
];

const STEPS = [
    {
        icon: UserCheck,
        title: "Prepare for Glory",
        description: "Set up your identity and prove your worth.",
        details: [
            "Complete your Profile and link your PSN, Xbox, EA, or Steam accounts.",
            "Submit your Skill Verification to get placed in the right tier (Beginner to Elite).",
            "Add funds to your Wallet if you plan to enter premium prize-pool leagues."
        ]
    },
    {
        icon: Target,
        title: "Draft Your Campaign",
        description: "Find your battlefield and secure your spot.",
        details: [
            "Browse active leagues by FC25 or FC26 in the Discover section.",
            "Choose a league that matches your verified skill tier.",
            "Join one league per season and lock in your participation."
        ]
    },
    {
        icon: Swords,
        title: "Battle & Report",
        description: "Settle it on the pitch and claim your points.",
        details: [
            "Check your fixtures in My Leagues and arrange match times with opponents.",
            "Play the match and submit the final score. Your opponent must confirm it.",
            "Earn 3 points for a win, 1 for a draw. File disputes if scores don't match."
        ]
    },
    {
        icon: Award,
        title: "Ascend the Ranks",
        description: "Survive relegation, earn promotion, and win it all.",
        details: [
            "Finish in the top 3 to secure promotion to a higher tier next season.",
            "Avoid the bottom 3 to escape relegation.",
            "Top performers qualify for the exclusive Champions League knockout bracket!"
        ]
    }
];

export default function GettingStartedPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/getting-started"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="relative w-full">
                        {/* Hero Section */}
                        <div className="relative overflow-hidden py-20 lg:py-32 px-6">
                            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background z-0" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0" />
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.03] pointer-events-none z-0" />
                            
                            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/10">
                                    <Sparkles className="size-4" />
                                    Player Manual
                                </div>
                                <h1 className="text-5xl md:text-7xl font-black tracking-tighter font-heading text-foreground drop-shadow-sm">
                                    Welcome to the <br/>
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">Next Level</span>
                                </h1>
                                <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
                                    Master the platform, climb the ranks, and forge your legacy. Here is your blueprint for domination.
                                </p>
                                <div className="pt-4 flex justify-center gap-4">
                                    <Button asChild size="lg" className="h-14 px-8 rounded-2xl font-black uppercase tracking-wider text-sm shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                                        <Link href="/leagues">
                                            <Play className="size-5 mr-2 fill-current" />
                                            Find a League
                                        </Link>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="h-14 px-8 rounded-2xl font-black uppercase tracking-wider text-sm border-border/50 hover:bg-muted/50 hover:scale-105 transition-transform">
                                        <Link href="/profile">
                                            <ShieldCheck className="size-5 mr-2" />
                                            Setup Profile
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="max-w-[1400px] mx-auto px-6 md:px-10 pb-32 relative z-10 space-y-32">
                            
                            {/* The Path to Pro (Timeline) */}
                            <section>
                                <div className="text-center mb-16 space-y-4">
                                    <h2 className="text-3xl md:text-5xl font-black font-heading tracking-tight flex items-center justify-center gap-4">
                                        <Zap className="size-8 md:size-10 text-primary" />
                                        The Path to Pro
                                    </h2>
                                    <p className="text-muted-foreground text-lg font-medium">Follow these steps to start your competitive journey.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {STEPS.map((step, index) => (
                                        <div key={index} className="relative group">
                                            {/* Connecting Line for LG screens */}
                                            {index < STEPS.length - 1 && (
                                                <div className="hidden lg:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent z-0" />
                                            )}
                                            
                                            <div className="bg-card/60 backdrop-blur-xl border border-border/50 hover:border-primary/50 rounded-[2rem] p-8 h-full flex flex-col relative z-10 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10 group-hover:bg-card">
                                                <div className="absolute -top-6 -right-6 text-9xl font-black text-muted/20 z-0 select-none group-hover:text-primary/5 transition-colors">
                                                    {index + 1}
                                                </div>
                                                <div className="size-16 rounded-[1.5rem] bg-primary/10 text-primary flex items-center justify-center mb-6 relative z-10 border border-primary/20 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                                                    <step.icon className="size-8" />
                                                </div>
                                                <h3 className="text-xl font-black font-heading mb-3 relative z-10">{step.title}</h3>
                                                <p className="text-primary font-bold text-sm mb-6 relative z-10">{step.description}</p>
                                                <ul className="space-y-4 text-sm text-muted-foreground font-medium relative z-10 flex-1">
                                                    {step.details.map((detail, idx) => (
                                                        <li key={idx} className="flex gap-3 items-start">
                                                            <div className="size-1.5 rounded-full bg-primary/50 mt-1.5 shrink-0" />
                                                            <span className="leading-relaxed">{detail}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Explore the Platform (Bento Grid) */}
                            <section>
                                <div className="text-center mb-16 space-y-4">
                                    <h2 className="text-3xl md:text-5xl font-black font-heading tracking-tight">
                                        Explore the Arena
                                    </h2>
                                    <p className="text-muted-foreground text-lg font-medium">Everything you need to manage your esports career.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {FEATURES.map((feature, idx) => (
                                        <Link
                                            key={idx}
                                            href={feature.href}
                                            className={cn(
                                                "group flex flex-col p-8 rounded-[2rem] bg-card/40 border border-border/50 backdrop-blur-sm transition-all duration-300 hover:bg-card hover:-translate-y-1 hover:shadow-xl",
                                                feature.border
                                            )}
                                        >
                                            <div className="flex items-center gap-5 mb-6">
                                                <div className={cn("size-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", feature.bg, feature.color)}>
                                                    <feature.icon className="size-7" />
                                                </div>
                                                <h3 className="text-xl font-black font-heading tracking-tight group-hover:text-foreground transition-colors">{feature.title}</h3>
                                            </div>
                                            <p className="text-muted-foreground font-medium leading-relaxed mb-6 flex-1">
                                                {feature.description}
                                            </p>
                                            <div className="flex items-center text-xs font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                                                Access <ChevronRight className="size-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>

                            {/* Final CTA */}
                            <section className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-indigo-950 via-slate-900 to-black p-10 md:p-20 text-center border border-indigo-500/20 shadow-2xl">
                                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />
                                
                                <div className="relative z-10 space-y-8 max-w-2xl mx-auto">
                                    <div className="size-20 bg-indigo-500/20 text-indigo-400 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-indigo-500/30">
                                        <Trophy className="size-10" />
                                    </div>
                                    <h2 className="text-4xl md:text-6xl font-black font-heading tracking-tight text-white">
                                        Ready to Dominate?
                                    </h2>
                                    <p className="text-lg md:text-xl text-indigo-200/80 font-medium leading-relaxed">
                                        Your legacy starts here. Jump into the matchmaking pool, climb the leaderboards, and claim your prize.
                                    </p>
                                    <Button asChild size="lg" className="h-16 px-10 rounded-[1.5rem] font-black uppercase tracking-widest text-sm bg-indigo-500 hover:bg-indigo-400 text-white shadow-xl shadow-indigo-500/25 hover:-translate-y-1 hover:scale-105 transition-all">
                                        <Link href="/leagues">
                                            Start Your Journey
                                        </Link>
                                    </Button>
                                </div>
                            </section>
                            
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
