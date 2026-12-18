"use client";

import { useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
  useGetMyReputationQuery,
  useGetMyReputationHistoryQuery,
} from "@/lib/redux/features/reputation/reputationApiSlice";
import arena from "@/components/dashboard/arena.module.css";
import { TrustActivity, TrustPass } from "./TrustPass";
import s from "./trust.module.css";

export default function TrustDashboardPage() {
  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const isNewUser = !user?.profile?.displayName;

  const reputation = useGetMyReputationQuery(undefined, { skip: !user });
  const history = useGetMyReputationHistoryQuery({ limit: 30 }, { skip: !user });

  return (
    <RouteGuard requireAuth>
      <div className={arena.shell}>
        <DashboardSidebar
          isCollapsed={isLeftCollapsed}
          setIsCollapsed={setIsLeftCollapsed}
          isNewUser={isNewUser}
          activePath="/dashboard/trust"
        />
        <main className="relative z-0 flex min-w-0 flex-1 flex-col overflow-y-auto">
          <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
          <div className={arena.content}>
            <header className={s.heading}>
              <p>Fair play</p>
              <h1>Trust score<span>.</span></h1>
            </header>
            {reputation.data ? (
              <>
                <TrustPass reputation={reputation.data} />
                <TrustActivity items={history.data?.history} loading={history.isLoading}
                  retry={history.isError ? history.refetch : undefined} />
              </>
            ) : reputation.isError ? (
              <p role="alert">Couldn’t load your trust score. <button className="underline" onClick={() => reputation.refetch()}>Try again</button></p>
            ) : isUserLoading || reputation.isLoading ? (
              <p role="status">Loading trust score…</p>
            ) : <p>Play verified matches to start building your trust score.</p>}
          </div>
        </main>
      </div>
    </RouteGuard>
  );
}
