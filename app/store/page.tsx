"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { cn } from "@/lib/utils";

export default function StorePage() {
    const { data: user } = useGetMeQuery();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const isNewUser = !user?.profile?.displayName;

    return (
        <RouteGuard requireAuth>
            <div className="flex min-h-screen bg-background">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/store"
                />
                <main className={cn("flex-1 flex flex-col", isLeftCollapsed ? "ml-20" : "ml-64")}>
                    <DashboardHeader
                        user={user}
                        isUserLoading={false}
                        isNewUser={isNewUser}
                    />
                    <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
                        <div className="size-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                            <ShoppingBag className="size-10 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold mb-2">Store</h1>
                        <p className="text-muted-foreground mb-6 max-w-sm">
                            Merchandise and premium options are coming soon. Check back later.
                        </p>
                        <Link
                            href="/dashboard"
                            className={cn(
                                "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium",
                                "bg-primary text-primary-foreground hover:bg-primary/90"
                            )}
                        >
                            <ArrowLeft className="size-4" />
                            Back to Dashboard
                        </Link>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
