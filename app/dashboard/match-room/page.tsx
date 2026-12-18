"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SocketProvider } from "@/lib/socket/SocketProvider";
import { MatchRoomJoin } from "@/components/match-room/MatchRoomJoin";
import { MatchRoomActive } from "@/components/match-room/MatchRoomActive";
import { MatchRoomChat } from "@/components/match-room/MatchRoomChat";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetRoomByMatchIdQuery } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Loader2, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import styles from "@/components/match-room/room.module.css";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

function MatchRoomContent() {
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get("code") || undefined;
  const matchIdFromUrl = searchParams.get("matchId") || undefined;
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);

  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const isNewUser = !user?.profile?.displayName;
  const userId = user?.id;

  // GET endpoint now auto-creates the room when within the join window,
  // so polling alone is sufficient — no separate "ensure" call needed.
  const { data: roomByMatch, isLoading: isLoadingRoom } = useGetRoomByMatchIdQuery(
    matchIdFromUrl!,
    {
      skip: !matchIdFromUrl || !!codeFromUrl,
      pollingInterval: matchIdFromUrl && !codeFromUrl ? 3000 : 0,
    }
  );

  const resolvedCode = codeFromUrl || roomByMatch?.roomCode || undefined;

  return (
    <div className="flex h-dvh overflow-hidden bg-white font-display selection:bg-primary/20">
      <DashboardSidebar
        isCollapsed={isLeftCollapsed}
        setIsCollapsed={setIsLeftCollapsed}
        isNewUser={isNewUser}
        activePath="/dashboard/match-room"
      />
      <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth scroll-pt-20">
        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
        
        <div className={styles.content}>
          <header className={styles.heading}>
            <p>Matchday</p>
            <h1>Match room<span>.</span></h1>
          </header>

          <div>
            {matchIdFromUrl && !codeFromUrl && isLoadingRoom ? (
              <div className={styles.notice} role="status">
                <Loader2 className="size-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground font-medium text-lg">Looking up match room...</p>
              </div>
            ) : matchIdFromUrl &&
              !codeFromUrl &&
              !isLoadingRoom &&
              roomByMatch == null ? (
              <div className={styles.notice} role="status">
                <div className="relative z-10 size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                  <div className="relative flex items-center justify-center">
                    <Loader2 className="size-8 animate-spin text-primary opacity-30 absolute" />
                    <Clock className="size-4 text-primary animate-pulse" />
                  </div>
                </div>
                
                <h3 className="relative z-10 text-xl md:text-2xl font-black font-heading tracking-tight text-foreground mb-2">
                  Waiting for kickoff
                </h3>
                <p className="relative z-10 text-muted-foreground text-sm max-w-md">
                  Match rooms open <span className="font-bold text-foreground">10 minutes</span> before kickoff.
                </p>
                
                <div className="relative z-10 mt-6 flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <RefreshCw className="size-3 animate-[spin_3s_linear_infinite] text-primary" />
                  Checking automatically
                </div>
              </div>
            ) : roomByMatch && roomByMatch.status === "EXPIRED" && roomByMatch.match?.status !== "COMPLETED" && roomByMatch.match?.status !== "PENDING_PROOF" && !(
              roomByMatch.matchStartedAt && !roomByMatch.matchEndedAt &&
              new Date(roomByMatch.expiresAt).getTime() + 10 * 60 * 1000 > Date.now()
            ) && !(
              roomByMatch.review?.decision === "INFO_REQUESTED" &&
              roomByMatch.review?.additionalProofDeadline &&
              new Date(roomByMatch.review.additionalProofDeadline) > new Date()
            ) ? (
              <div className="relative overflow-hidden flex flex-col items-center justify-center py-16 text-center rounded-[2rem] border border-destructive/20 bg-destructive/5 px-8 shadow-sm">
                <div className="relative z-10 size-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-5">
                  <AlertTriangle className="size-8 text-destructive" />
                </div>
                
                <h3 className="relative z-10 text-xl md:text-2xl font-black font-heading tracking-tight text-foreground mb-2">
                  Room Expired
                </h3>
                <p className="relative z-10 text-muted-foreground text-sm max-w-md">
                  The match room for this fixture has expired. If the match is still scheduled or ongoing, a new room will be created automatically.
                </p>
              </div>
            ) : !activeRoomCode ? (
              <MatchRoomJoin
                roomCode={resolvedCode}
                onBothReady={(code) => setActiveRoomCode(code)}
              />
            ) : userId ? (
              <MatchRoomActive roomCode={activeRoomCode} userId={userId} />
            ) : null}
          </div>
        </div>
      </main>

      {resolvedCode && userId ? (
        <MatchRoomChat roomCode={resolvedCode} currentUserId={userId} />
      ) : null}
    </div>
  );
}

export default function MatchRoomPage() {
  return (
    <RouteGuard requireAuth>
      <SocketProvider>
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center bg-background font-display">
              <div className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card px-6 py-4 shadow-sm">
                <Loader2 className="size-5 animate-spin text-primary" />
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest font-heading">
                  Loading match room
                </span>
              </div>
            </div>
          }
        >
          <MatchRoomContent />
        </Suspense>
      </SocketProvider>
    </RouteGuard>
  );
}
