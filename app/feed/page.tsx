"use client";

import arena from "@/components/dashboard/arena.module.css";
import { FeedTickets } from "./FeedTickets";
import Navbar from "@/components/Navbar";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetFeedQuery } from "@/lib/redux/features/feed/feedApiSlice";

export default function FeedPage() {
    const { data: feed = [], isLoading, isError, refetch } = useGetFeedQuery({ limit: 40 });

    return (
        <RouteGuard requireAuth>
            <>
                <Navbar />
                <main className="min-h-screen bg-white pb-32 text-[#101d30]">
                    <div className={arena.content}>
                        <header className={`${arena.headline} py-10 sm:py-14`}>
                            <p className={arena.label}>Following</p>
                            <h1>Personalized Feed<span>.</span></h1>
                            <p className={arena.detail}>Matches and updates from the players and leagues you follow.</p>
                        </header>
                        <FeedTickets items={feed} loading={isLoading} failed={isError} retry={refetch} />
                    </div>
                </main>
            </>
        </RouteGuard>
    );
}
