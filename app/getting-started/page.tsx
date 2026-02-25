"use client";

import { useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard, Trophy, Layers, Calendar, Wallet, Settings, BarChart3,
    ChevronRight, BookOpen, Target
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";

const FEATURES = [
    {
        icon: LayoutDashboard,
        title: "Dashboard",
        description: "Your home base. See your next match, announcements, and quick links.",
        href: "/dashboard",
    },
    {
        icon: Trophy,
        title: "My Leagues",
        description: "Leagues you've joined, your schedule, and match list.",
        href: "/my-leagues",
    },
    {
        icon: Calendar,
        title: "Match Schedule",
        description: "View and manage upcoming matches.",
        href: "/champions-league",
    },
    {
        icon: Wallet,
        title: "Wallet",
        description: "Your balance. Entry fees for paid leagues are taken from here.",
        href: "/wallet",
    },
    {
        icon: Settings,
        title: "Profile",
        description: "Display name, connections, and game accounts.",
        href: "/profile",
    },
    {
        icon: BarChart3,
        title: "Leaderboards",
        description: "Standings and rankings across the platform.",
        href: "/champions-league/bracket",
    },
];

export default function GettingStartedPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20">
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

                    <div className="p-6 md:p-8 lg:p-10 flex-1">
                        <div className="max-w-3xl mx-auto space-y-10">
                            {/* Welcome */}
                            <section className="text-center pb-4">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
                                    <BookOpen className="size-4" />
                                    Getting Started
                                </div>
                                <h1 className="text-3xl md:text-4xl font-black tracking-tight font-heading mb-3">
                                    Welcome to <span className="text-primary">oneVone Play</span>
                                </h1>
                                <p className="text-muted-foreground text-lg">
                                    Here&apos;s how to get into your first league and use the platform.
                                </p>
                            </section>

                            {/* How league entry works */}
                            <section className="bg-card border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm">
                                <h2 className="text-xl font-bold font-heading flex items-center gap-2 mb-4">
                                    <Target className="size-5 text-primary" />
                                    How league entry works
                                </h2>
                                <ul className="space-y-3 text-muted-foreground">
                                    <li className="flex gap-3">
                                        <span className="text-primary font-bold shrink-0">1.</span>
                                        <span>Go to <Link href="/leagues" className="text-foreground font-medium hover:text-primary underline">Discover Leagues</Link> to browse all leagues.</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="text-primary font-bold shrink-0">2.</span>
                                        <span>Filter by game version (FC25 / FC26). Each league shows registration window, spots left, and entry requirements (skill tier).</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="text-primary font-bold shrink-0">3.</span>
                                        <span>You can join <strong className="text-foreground">up to 2 leagues</strong> at a time.</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="text-primary font-bold shrink-0">4.</span>
                                        <span>Click <strong className="text-foreground">Join</strong> and confirm. If the league has an entry fee, it&apos;s taken from your <Link href="/wallet" className="text-foreground font-medium hover:text-primary underline">Wallet</Link>.</span>
                                    </li>
                                </ul>
                                <div className="mt-6">
                                    <Button asChild size="lg" className="font-bold">
                                        <Link href="/leagues" className="inline-flex items-center gap-2">
                                            <Layers className="size-5" />
                                            Browse leagues
                                        </Link>
                                    </Button>
                                </div>
                            </section>

                            {/* Key features */}
                            <section>
                                <h2 className="text-xl font-bold font-heading mb-4">Key features</h2>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {FEATURES.map((f) => (
                                        <Link
                                            key={f.href}
                                            href={f.href}
                                            className="flex items-start gap-4 p-4 rounded-xl border border-border/50 bg-card hover:bg-muted/50 hover:border-primary/30 transition-all group"
                                        >
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <f.icon className="size-5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{f.title}</h3>
                                                <p className="text-sm text-muted-foreground mt-0.5">{f.description}</p>
                                            </div>
                                            <ChevronRight className="size-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                                        </Link>
                                    ))}
                                </div>
                            </section>

                            {/* Next step CTA */}
                            <section className="text-center pt-4">
                                <Button asChild size="lg" variant="default" className="font-bold uppercase tracking-wider">
                                    <Link href="/leagues">
                                        Browse leagues
                                    </Link>
                                </Button>
                            </section>
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
