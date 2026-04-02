"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SocketProvider } from "@/lib/socket/SocketProvider";
import { MatchRoomJoin } from "@/components/match-room/MatchRoomJoin";
import { MatchRoomActive } from "@/components/match-room/MatchRoomActive";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetRoomByMatchIdQuery } from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Loader2, Swords, AlertTriangle } from "lucide-react";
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

  const { data: roomByMatch, isLoading: isLoadingRoom } = useGetRoomByMatchIdQuery(
    matchIdFromUrl!,
    {
      skip: !matchIdFromUrl || !!codeFromUrl,
      // Room is created on a cron up to ~10m before kickoff; poll until it exists.
      // Do not reference `roomByMatch` here — it is this hook's return value (TS circular init).
      pollingInterval: matchIdFromUrl && !codeFromUrl ? 5000 : 0,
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
      <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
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
              <div className="flex flex-col items-center justify-center py-24 text-center rounded-[2.5rem] border border-border/50 bg-gradient-to-br from-card to-card/50 px-8">
                <Loader2 className="size-10 animate-spin text-primary mb-4" />
                <p className="text-foreground font-bold text-lg font-heading">Setting up match room</p>
                <p className="text-muted-foreground text-sm max-w-md mt-2 leading-relaxed">
                  Match rooms open <span className="font-semibold text-foreground">10 minutes</span> before kickoff. This page refreshes automatically—keep it open or try again shortly.
                </p>
              </div>
            ) : roomByMatch && roomByMatch.status === "EXPIRED" && roomByMatch.match?.status !== "PENDING_PROOF" && !(
              roomByMatch.matchStartedAt && !roomByMatch.matchEndedAt &&
              new Date(roomByMatch.expiresAt).getTime() + 10 * 60 * 1000 > Date.now()
            ) && !(
              roomByMatch.review?.decision === "INFO_REQUESTED" &&
              roomByMatch.review?.additionalProofDeadline &&
              new Date(roomByMatch.review.additionalProofDeadline) > new Date()
            ) ? (
              <div className="flex flex-col items-center gap-4 p-8 rounded-[2rem] border border-destructive/30 bg-destructive/5 backdrop-blur-xl shadow-sm">
                <div className="size-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="size-8 text-destructive" />
                </div>
                <h3 className="text-xl font-black font-heading tracking-tight">Room Expired</h3>
                <p className="text-muted-foreground text-sm font-medium text-center max-w-xs">
                  The match room for this match has expired. A new room will be created if needed.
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
