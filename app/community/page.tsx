"use client";

import { useState } from "react";
import { CommunityBoard } from "@/components/community/CommunityBoard";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DonationModal } from "@/components/community/DonationModal";

export default function CommunityPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [showDonationModal, setShowDonationModal] = useState(false);

    return (
        <RouteGuard>
            <div className="flex h-dvh overflow-hidden bg-white">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/community"
                />
                <main className="min-w-0 flex-1 overflow-y-auto">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    <CommunityBoard onDonate={() => setShowDonationModal(true)} />
                    <DonationModal open={showDonationModal} onOpenChange={setShowDonationModal} />
                </main>
            </div>
        </RouteGuard>
    );
}