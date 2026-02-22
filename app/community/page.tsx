"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, ArrowLeft } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default function CommunityPage() {
    const { data: user } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    return (
        <RouteGuard>
            <div className="min-h-screen bg-background flex">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/community"
                />
                <main className="flex-1 overflow-auto">
                    <DashboardHeader user={user} isUserLoading={false} isNewUser={isNewUser} />
                    <div className="p-8 max-w-2xl">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
                        >
                            <ArrowLeft className="size-4" />
                            Back to dashboard
                        </Link>
                        <div className="flex flex-col items-center gap-6 py-12 text-center">
                            <div className="size-20 rounded-2xl bg-primary/10 flex items-center justify-center">
                                <Users className="size-10 text-primary" />
                            </div>
                            <h1 className="text-2xl font-bold font-heading">Join the Community</h1>
                            <p className="text-muted-foreground">
                                Connect with other players, get tips, and stay updated.
                            </p>
                            {process.env.NEXT_PUBLIC_COMMUNITY_URL ? (
                                <a
                                    href={process.env.NEXT_PUBLIC_COMMUNITY_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-colors"
                                >
                                    Join Community
                                </a>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    Community link not configured. Set <code className="bg-muted px-1 rounded">NEXT_PUBLIC_COMMUNITY_URL</code> to enable.
                                </p>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
