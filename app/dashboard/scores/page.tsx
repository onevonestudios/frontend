"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { ScoresHub } from "@/components/scores/ScoresHub";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

function DashboardScoresFallback() {
    return (
        <div className="flex min-h-[40vh] items-center justify-center text-sm font-medium text-muted-foreground">
            Loading scores…
        </div>
    );
}

export default function DashboardScoresPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [user?.role, router]);

    return (
        <RouteGuard requireAuth>
            <div className="flex h-dvh overflow-hidden bg-white font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/dashboard/scores"
                />

                <main className="relative z-0 flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <Suspense fallback={<DashboardScoresFallback />}>
                        <ScoresHub basePath="/dashboard/scores" />
                    </Suspense>
                </main>
            </div>
        </RouteGuard>
    );
}
