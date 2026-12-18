"use client";

import { ConsoleHeading } from "@/components/dashboard/ConsoleHeading";
import s from "@/components/dashboard/console.module.css";
import { useState, useMemo } from "react";
import { CareerStrip, LeagueRecords, RivalRecord } from "./Performance";
import styles from "./performance.module.css";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
    useGetMeQuery,
} from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetMyStatisticsQuery,
    useGetMyCombinedStatisticsQuery,
    useGetMyMatchHistoryQuery,
    useGetHeadToHeadQuery,
    useGetMyCareerTotalsQuery,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyAchievementsQuery } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { AchievementGrid } from "@/components/achievements/AchievementGrid";

export default function StatsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myStats = [], isLoading: loadingStats, isError: statsFailed } = useGetMyStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const { data: careerTotals } = useGetMyCareerTotalsQuery(undefined, { pollingInterval: 30_000 });
    const { data: achievements = [] } = useGetMyAchievementsQuery();
    const { data: myMatchHistory = [] } = useGetMyMatchHistoryQuery({ limit: 50 });
    const [selectedOpponentId, setSelectedOpponentId] = useState<string>("");
    const { currentData: headToHead, isFetching: loadingRival, isError: rivalFailed } = useGetHeadToHeadQuery(selectedOpponentId, { skip: !selectedOpponentId });

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (!combinedStats) return null;
        return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
    }, [combinedStats]);

    return (
        <RouteGuard requireAuth>
            <div className={s.page}>
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/stats"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className={s.body}>
                        <ConsoleHeading page="stats" />
                        <CareerStrip stats={combinedStats} totals={careerTotals} />
                        <div className={styles.columns}>
                            <LeagueRecords records={myStats} loading={loadingStats} failed={statsFailed} />
                            <RivalRecord
                                history={myMatchHistory}
                                opponent={selectedOpponentId}
                                onSelect={setSelectedOpponentId}
                                record={headToHead}
                                loading={loadingRival}
                                failed={rivalFailed}
                            />
                        </div>
                        <section>
                            <div className={styles.awards}>
                                <h2 className={styles.title}>Achievements<span>.</span></h2>
                                <small>{achievements.length} unlocked</small>
                            </div>
                            <AchievementGrid achievements={achievements} className={styles.achievements} />
                        </section>
                    </div>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        recentForm={recentForm}
                        personalStats={personalStats}
                    />
                )}
            </div>
        </RouteGuard>
    );
}
