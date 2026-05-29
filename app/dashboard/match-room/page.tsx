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
import { Loader2, Swords, AlertTriangle, Clock, RefreshCw } from "lucide-react";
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
    <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
      <DashboardSidebar
        isCollapsed={isLeftCollapsed}
        setIsCollapsed={setIsLeftCollapsed}
        isNewUser={isNewUser}
        activePath="/dashboard/match-room"
      />
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth scroll-pt-20">
        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
        
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="p-6 lg:p-10 flex-1 space-y-10 max-w-[1600px] mx-auto w-full">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                <Swords className="size-4" />
                Live Match
              </div>
              <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                Match Room
              </h1>
              <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-2xl leading-relaxed">
                Connect with your opponent, report scores, and submit proof.
              </p>
            </div>
          </div>

          <div className={`mx-auto w-full ${activeRoomCode && userId ? "max-w-[1400px]" : "max-w-2xl"}`}>
            {matchIdFromUrl && !codeFromUrl && isLoadingRoom ? (
              <div className="flex flex-col items-center justify-center py-32 text-center rounded-[2.5rem] border border-border/50 bg-gradient-to-br from-card to-card/50">
                <Loader2 className="size-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground font-medium text-lg">Looking up match room...</p>
              </div>
            ) : matchIdFromUrl &&
              !codeFromUrl &&
              !isLoadingRoom &&
              roomByMatch == null ? (
              <div className="relative overflow-hidden flex flex-col items-center justify-center py-24 text-center rounded-[2.5rem] border border-primary/20 bg-card/40 backdrop-blur-xl px-8 shadow-2xl shadow-primary/5">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
                
                <div className="relative z-10 size-20 rounded-[1.5rem] bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-inner">
                  <div className="relative flex items-center justify-center">
                    <Loader2 className="size-10 animate-spin text-primary opacity-30 absolute" />
                    <Clock className="size-5 text-primary animate-pulse" />
                  </div>
                </div>
                
                <h3 className="relative z-10 text-2xl md:text-3xl font-black font-heading tracking-tight text-foreground mb-3">
                  Preparing Match Room
                </h3>
                <p className="relative z-10 text-muted-foreground text-sm md:text-base max-w-md leading-relaxed font-medium">
                  Match rooms open <span className="font-black text-foreground">20 minutes</span> before kickoff. 
                  <br className="hidden sm:block" />
                  This page refreshes automatically.
                </p>
                
                <div className="relative z-10 mt-8 flex items-center gap-2 px-4 py-2 rounded-full bg-background/50 border border-border/50 text-xs font-bold text-muted-foreground uppercase tracking-widest shadow-sm">
                  <RefreshCw className="size-3 animate-[spin_3s_linear_infinite] text-primary" />
                  Polling for updates...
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
              <div className="relative overflow-hidden flex flex-col items-center justify-center py-20 text-center rounded-[2.5rem] border border-destructive/30 bg-destructive/5 backdrop-blur-xl px-8 shadow-2xl shadow-destructive/5">
                <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-destructive/10 blur-[80px] rounded-full pointer-events-none" />
                
                <div className="relative z-10 size-20 rounded-[1.5rem] bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-6 shadow-inner">
                  <AlertTriangle className="size-10 text-destructive" />
                </div>
                
                <h3 className="relative z-10 text-2xl md:text-3xl font-black font-heading tracking-tight text-foreground mb-3">
                  Room Expired
                </h3>
                <p className="relative z-10 text-muted-foreground text-sm md:text-base max-w-md leading-relaxed font-medium">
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
            <div className="flex h-screen items-center justify-center bg-muted/10 font-display">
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
