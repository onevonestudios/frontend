"use client";

import { useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard, Trophy, Layers, Wallet, BarChart3,
    ArrowUpRight, Target, Gamepad2, UserCheck, Swords, Award
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { MatchdayHeading } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";

const FEATURES = [
    {
        icon: LayoutDashboard,
        title: "Dashboard",
        description: "Your command center. Next matches, live standings, and announcements.",
        href: "/dashboard",
    },
    {
        icon: Trophy,
        title: "My Leagues",
        description: "Track your active campaigns, upcoming fixtures, and opponents.",
        href: "/my-leagues",
    },
    {
        icon: Layers,
        title: "Discover Leagues",
        description: "Find the perfect division for your skill level in FC25 or FC26.",
        href: "/leagues",
    },
    {
        icon: Gamepad2,
        title: "Champions League",
        description: "The ultimate knockout tournament for elite finishers.",
        href: "/champions-league",
    },
    {
        icon: Wallet,
        title: "Wallet",
        description: "Manage your funds securely for paid entry leagues and prizes.",
        href: "/wallet",
    },
    {
        icon: BarChart3,
        title: "My Stats",
        description: "Deep dive into your win rates, history, and rivalries.",
        href: "/stats",
    },
];

const STEPS = [
    {
        icon: UserCheck,
        title: "Set up your profile",
        details: [
            "Complete your Profile and link your PSN, Xbox, EA, or Steam accounts.",
            "Submit your Skill Verification to get placed in the right tier (Beginner to Elite).",
            "Add funds to your Wallet if you plan to enter premium prize-pool leagues."
        ]
    },
    {
        icon: Target,
        title: "Choose a league",
        details: [
            "Browse active leagues by FC25 or FC26 in the Discover section.",
            "Choose a league that matches your verified skill tier.",
            "Join one league per season and lock in your participation."
        ]
    },
    {
        icon: Swords,
        title: "Report your score",
        details: [
            "Check your fixtures in My Leagues and arrange match times with opponents.",
            "Play the match and submit the final score. Your opponent must confirm it.",
            "Earn 3 points for a win, 1 for a draw. File disputes if scores don't match."
        ]
    },
    {
        icon: Award,
        title: "Move up the ranks",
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
            <div className="flex h-dvh overflow-hidden bg-white font-display selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/getting-started"
                />

                <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className={s.page}>
                        <MatchdayHeading label="Player manual" title="Getting started">
                            From setting up your profile to reporting your first score, here’s how league play works.
                        </MatchdayHeading>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/leagues" className={s.primary}>Find a league <ArrowUpRight size={16} /></Link>
                            <Link href="/profile" className={s.secondary}>Set up profile</Link>
                        </div>
                        <h2>Your first season<span>.</span></h2>
                        <ol className={s.grid}>
                            {STEPS.map((step, index) => (
                                <li key={step.title} className={s.ticket}>
                                    <div className={s.body}>
                                        <span className={s.crest}><step.icon /></span>
                                        <div>
                                            <p className={s.label}>Step 0{index + 1}</p>
                                            <h3>{step.title}</h3>
                                        </div>
                                    </div>
                                    <div className={s.stub}>
                                        <ul className="list-disc space-y-2 pl-4 font-normal leading-relaxed">
                                            {step.details.map(detail => <li key={detail}>{detail}</li>)}
                                        </ul>
                                    </div>
                                </li>
                            ))}
                        </ol>
                        <h2>Explore the arena<span>.</span></h2>
                        <div className={s.grid}>
                            {FEATURES.map(feature => (
                                <Link key={feature.href} href={feature.href} className={`${s.panel} hover:bg-slate-50`}>
                                    <div className="flex items-center gap-3">
                                        <feature.icon size={20} />
                                        <h3>{feature.title}</h3>
                                        <ArrowUpRight className="ml-auto" size={18} />
                                    </div>
                                    <p className="mt-3 text-sm text-slate-600">{feature.description}</p>
                                </Link>
                            ))}
                        </div>
                        <div className={s.actions}>
                            <h2>Ready for kick-off<span>?</span></h2>
                            <Link href="/leagues" className={s.primary}>Start your journey <ArrowUpRight size={16} /></Link>
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
