"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import arena from "@/components/dashboard/arena.module.css";
import { SupportChatPanel } from "@/components/support/SupportChatPanel";

export default function SupportPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/support");
        }
    }, [user?.role, router]);

    return (
        <RouteGuard requireAuth>
            <div className={arena.shell}>
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/support"
                />

                <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className={arena.content}>
                        <div className="grid gap-6 py-8 xl:grid-cols-[2fr_3fr] xl:gap-12 xl:py-14">
                            <header className={`${arena.headline} xl:self-center`}>
                                <p className={arena.label}>Player help desk</p>
                                <h1>Support<span>.</span></h1>
                                <p className={arena.detail}>Tell us what happened. For match or payment issues, include the match ID or transaction reference.</p>
                                <p className="mt-5 rounded-2xl border-l-4 border-[#aa8eff] bg-[#f3efff] p-4 text-sm">
                                    Never share passwords, PINs or verification codes in chat.
                                </p>
                            </header>
                            <SupportChatPanel className="h-[clamp(24rem,64dvh,44rem)] min-w-0 rounded-[20px] border-[#dfe5ec] bg-white shadow-none [&>div:first-child]:border-dashed [&>div:first-child]:bg-[#baf4e8] [&>div:first-child]:bg-none [&>div:first-child_p]:text-[#087462] [&_input]:min-w-0 [&_input]:rounded-full [&_button]:rounded-full [&_button]:shadow-none" />
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
