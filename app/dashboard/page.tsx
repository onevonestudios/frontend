"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trophy, Gamepad2, Target, Heart, ArrowUpRight, Megaphone, Clock } from "lucide-react";
import { ArenaWelcome, FormStrip, MatchTicket } from "@/components/dashboard/Arena";
import s from "@/components/dashboard/arena.module.css";
import { useGetAnnouncementsForDashboardQuery, type Announcement } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyLeaguesQuery } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMyChampionsLeaguesQuery } from "@/lib/redux/features/championsLeague/championsLeagueApiSlice";
import { useGetMyPendingMatchActionsQuery } from "@/lib/redux/features/matches/matchesApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMyEligibilityQuery } from "@/lib/redux/features/promotionRelegation/promotionRelegationApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import { LeaguePasses, LeagueStandings } from "@/components/dashboard/LeagueBoard";
import {
  isDummyDataEnabled,
  DUMMY_NEXT_MATCH,
  DUMMY_ELIGIBILITY,
  DUMMY_RECENT_FORM,
  DUMMY_PERSONAL_STATS,
} from "@/lib/dummy/dashboard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { CurrentMatchPrompt } from "@/components/dashboard/CurrentMatchPrompt";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlayerProfileQuickActions } from "@/components/social/PlayerProfileQuickActions";

import { getDisplayableLiveMatches } from "@/components/my-leagues/leagueLiveMatches";

type DashboardFixture = {
  match: {
    id: string;
    scheduledDate: string;
    opponent?: { id?: string; profile?: { displayName?: string | null } | null } | null;
  };
  leagueName: string;
  leagueId: string;
  isLive: boolean;
  isChampionsLeague?: boolean;
  championsLeagueId?: string;
};

const Dashboard = () => {
  const router = useRouter();
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const { data: following } = useGetMyFollowingQuery(undefined, { skip: !user });
  const { data: myLeagues, isLoading: isLeaguesLoading, isError: leaguesFailed, fulfilledTimeStamp: leaguesUpdated } = useGetMyLeaguesQuery(undefined, { pollingInterval: 30_000 });
  const { data: myChampionsLeagues, isLoading: loadingChampions, fulfilledTimeStamp: championsUpdated } = useGetMyChampionsLeaguesQuery(undefined, { pollingInterval: 30_000, skip: !user });

  // Redirect admins
  useEffect(() => {
    if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
      router.replace("/admin/dashboard");
    }
  }, [user?.role, router]);

  const [socialFollowed, setSocialFollowed] = useState(
    () => typeof window !== "undefined" && window.localStorage.getItem("social_followed") === "true",
  );
  const [leagueVisited, setLeagueVisited] = useState(
    () => typeof window !== "undefined" && window.localStorage.getItem("league_skipped") === "true",
  );

  const handleSocialFollow = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("social_followed", "true");
      setSocialFollowed(true);
    }
  }, []);

  const handleLeagueVisited = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("league_skipped", "true");
      setLeagueVisited(true);
    }
  }, []);

  const checklist = useMemo(() => {
    if (!user) return [];
    return [
      {
        id: "skill",
        title: "Skill Rating",
        description: "Request a review to get placed in the right division.",
        isCompleted: !!user.skillTier,
        action: "Request Review",
        href: "/profile#skill-verification",
        icon: Target,
      },
      {
        id: "game",
        title: "Game Version",
        description: "Select your preferred version in your profile.",
        isCompleted: !!user.profile?.preferredGameVersion,
        action: "Update Profile",
        href: "/profile#game-version",
        icon: Gamepad2,
      },
      {
        id: "social",
        title: "Join Our Community",
        description: "Connect with other players on Discord.",
        isCompleted: socialFollowed,
        action: "Join Community",
        href: "/community",
        onClick: handleSocialFollow,
        icon: Heart,
      },
      {
        id: "league",
        title: "Join a League",
        description: "Find a league and start competing.",
        isCompleted: (myLeagues?.length ?? 0) > 0 || leagueVisited,
        action: "Browse Leagues",
        href: "/leagues",
        onClick: handleLeagueVisited,
        icon: Trophy,
      },
    ];
  }, [user, myLeagues, socialFollowed, leagueVisited, handleSocialFollow, handleLeagueVisited]);

  const completedChecklistCount = checklist.filter((c) => c.isCompleted).length;
  const showChecklist =
    !isUserLoading &&
    !isLeaguesLoading &&
    !!user &&
    user.role !== "ADMIN" &&
    user.role !== "SUPER_ADMIN" &&
    completedChecklistCount < checklist.length;

  // The time-sensitive `CurrentMatchPrompt` modal must take precedence over
  // the (intentionally non-dismissible) onboarding checklist Dialog: two
  // Radix modal Dialogs mounted at once let the later-mounted one win focus
  // but visually stack their overlays, which players reported as the match
  // popup "not showing". We track the popup's visibility here and suspend
  // the checklist while it's on screen, then restore it on dismiss.
  const [isMatchPromptOpen, setIsMatchPromptOpen] = useState(false);

  // Re-evaluate at fixture refresh, not on every countdown tick.
  const [openedAt] = useState(() => Date.now());
  const snapshotAt = Math.max(openedAt, leaguesUpdated ?? 0, championsUpdated ?? 0);
  const nextMatch = useMemo<DashboardFixture | null>(() => {
    const list: DashboardFixture[] = [];
    (myLeagues ?? []).forEach((entry) => {
      const displayableLive = getDisplayableLiveMatches(entry.liveMatches ?? []);
      displayableLive.forEach((m) =>
        list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: true }),
      );
      (entry.upcomingMatches ?? []).forEach((m) =>
        list.push({ match: m, leagueName: entry.league.name, leagueId: entry.league.id, isLive: false }),
      );
    });
    (myChampionsLeagues ?? []).forEach((entry) => {
      if (entry.nextMatch?.scheduledDate) {
        list.push({
          match: { ...entry.nextMatch, scheduledDate: entry.nextMatch.scheduledDate },
          leagueName: entry.championsLeague.name,
          leagueId: entry.championsLeague.id,
          isLive: entry.nextMatch.status === 'IN_PLAY',
          isChampionsLeague: true,
          championsLeagueId: entry.championsLeague.id
        });
      }
    });
    const future = list.filter((x) => new Date(x.match.scheduledDate).getTime() >= snapshotAt || x.isLive);
    const realNextMatch = future.sort((a, b) => {
      if (a.isLive && !b.isLive) return -1;
      if (!a.isLive && b.isLive) return 1;
      return new Date(a.match.scheduledDate).getTime() - new Date(b.match.scheduledDate).getTime();
    })[0] ?? null;

    return realNextMatch ?? (isDummyDataEnabled() ? DUMMY_NEXT_MATCH : null);
  }, [myLeagues, myChampionsLeagues, snapshotAt]);

  const [countdownNow, setCountdownNow] = useState(() => Date.now());
  useEffect(() => {
    if (!nextMatch) return;
    const t = setInterval(() => setCountdownNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [nextMatch]);

  const countdown = useMemo(() => {
    if (!nextMatch?.match?.scheduledDate) return null;
    const end = new Date(nextMatch.match.scheduledDate).getTime();
    const diff = Math.max(0, end - countdownNow);
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hrs: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      min: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      sec: Math.floor((diff % (1000 * 60)) / 1000),
      isLive: diff <= 0
    };
  }, [nextMatch, countdownNow]);

  const isNewUser = !isUserLoading && !!user && !user.profile?.displayName;
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(true);

  const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !!isNewUser });
  const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !!isNewUser });
  const { data: myEligibility } = useGetMyEligibilityQuery(undefined);
  const { isLoading: loadingActions, data: pendingActions = { toSubmit: [], pendingApproval: [], toConfirm: [] } } = useGetMyPendingMatchActionsQuery(undefined, { skip: !user, refetchOnMountOrArgChange: true });

  // Find the league with the most pending submissions to prioritize navigation
  const leagueToSubmitTo = useMemo(() => {
    if (!pendingActions.toSubmit || pendingActions.toSubmit.length === 0) return null;

    // Group matches by leagueId and count
    const leagueCounts = new Map<string, { count: number; firstMatch: typeof pendingActions.toSubmit[0] }>();

    for (const match of pendingActions.toSubmit) {
      const existing = leagueCounts.get(match.leagueId);
      if (existing) {
        existing.count++;
      } else {
        leagueCounts.set(match.leagueId, { count: 1, firstMatch: match });
      }
    }

    // Find league with most pending submissions, or first one if tied
    let maxCount = 0;
    let bestLeague: typeof pendingActions.toSubmit[0] | null = null;

    for (const data of leagueCounts.values()) {
      if (data.count > maxCount) {
        maxCount = data.count;
        bestLeague = data.firstMatch;
      }
    }

    return bestLeague || pendingActions.toSubmit[0];
  }, [pendingActions]);
  const { data: dashboardAnnouncements = [] } = useGetAnnouncementsForDashboardQuery(undefined, { skip: !user });

  const recentForm = useMemo(() => {
    if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) {
      return isDummyDataEnabled() ? DUMMY_RECENT_FORM : [];
    }
    return myMatchHistory.slice(0, 5).map((h) => h.result === "win" ? "W" : h.result === "loss" ? "L" : "D");
  }, [myMatchHistory]);

  const personalStats = useMemo(
    () => combinedStats ? { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate } : (isDummyDataEnabled() ? DUMMY_PERSONAL_STATS : null),
    [combinedStats]
  );

  const displayEligibility = myEligibility ?? (isDummyDataEnabled() ? DUMMY_ELIGIBILITY : null);

  const liveMatchHubHref = nextMatch?.match?.id
    ? `/dashboard/match-room?matchId=${encodeURIComponent(String(nextMatch.match.id))}`
    : "/dashboard/match-room";

  const memberships = {
    entries: myLeagues ?? [],
    loading: isLeaguesLoading,
    failed: leaguesFailed && !myLeagues,
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const kickoff = nextMatch?.match.scheduledDate ? new Date(nextMatch.match.scheduledDate) : null;
  const fixture = nextMatch ? {
    live: nextMatch.isLive,
    league: nextMatch.leagueName,
    opponent: nextMatch.match.opponent?.profile?.displayName ?? undefined,
    kickoff: kickoff && Number.isFinite(kickoff.getTime()) ? format(kickoff, "MMM d, h:mm a") : undefined,
    href: nextMatch.isLive ? liveMatchHubHref : nextMatch.isChampionsLeague
      ? `/champions-league/bracket?championsLeagueId=${nextMatch.championsLeagueId}`
      : `/league/${nextMatch.leagueId}`,
  } : undefined;

  return (
    <RouteGuard requireAuth>
      <div className={s.shell}>
        <DashboardSidebar isCollapsed={isLeftCollapsed} setIsCollapsed={setIsLeftCollapsed} isNewUser={isNewUser} activePath="/dashboard" />

        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col">
          <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

          <div className={s.content}>
            <MatchTicket
              greeting={`${getTimeGreeting()}, ${user?.profile?.displayName || "Player"}`}
              fixture={fixture}
              loading={!fixture?.live && (isLeaguesLoading || loadingChampions || loadingActions)}
              submit={leagueToSubmitTo ? { leagueId: leagueToSubmitTo.leagueId, count: pendingActions.toSubmit.length } : undefined}
              confirm={pendingActions.toConfirm.length ? { leagueId: pendingActions.toConfirm[0].leagueId, count: pendingActions.toConfirm.length } : undefined}
            >
              {!fixture?.live && fixture?.kickoff && countdown && (
                <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
                  <Clock size={16} /> {countdown.days}d {countdown.hrs}h {countdown.min}m
                </span>
              )}
              {nextMatch?.match.opponent?.id && (
                <PlayerProfileQuickActions
                  playerId={nextMatch.match.opponent.id}
                  playerName={fixture?.opponent}
                  isFollowing={following?.followedPlayerIds.includes(nextMatch.match.opponent.id) ?? false}
                  showFollow={nextMatch.match.opponent.id !== user?.id}
                />
              )}
            </MatchTicket>
            <FormStrip stats={personalStats} results={recentForm} />
            <div className={s.columns}>
              <div className="space-y-6">
                <LeaguePasses {...memberships} />
                {dashboardAnnouncements.length > 0 && (
                  <section className={s.panel}>
                    <h2 className="flex items-center gap-2 p-5"><Megaphone size={18} /> Latest news</h2>
                    {dashboardAnnouncements.slice(0, 2).map(a => (
                      <button key={a.id} onClick={() => setSelectedAnnouncement(a)}
                        className="flex w-full items-center justify-between gap-3 border-t border-slate-100 p-5 text-left text-sm hover:bg-slate-50">
                        <span className="truncate font-semibold">{a.title}</span>
                        <span className="shrink-0 text-xs text-slate-500">{format(new Date(a.createdAt), "MMM d")}</span>
                      </button>
                    ))}
                  </section>
                )}
              </div>
              <LeagueStandings {...memberships} preferredId={nextMatch?.leagueId} viewer={user} />
            </div>
            <nav className={s.links} aria-label="Quick links">
              <Link href="/community">Community <ArrowUpRight size={16} /></Link>
              <Link href="/champions-league">Tournaments <ArrowUpRight size={16} /></Link>
              <Link href="/watch">Streams <ArrowUpRight size={16} /></Link>
              <Link href="/support">Support <ArrowUpRight size={16} /></Link>
            </nav>
          </div>
        </main>

        <DashboardRightSidebar
          isCollapsed={isRightCollapsed}
          setIsCollapsed={setIsRightCollapsed}
          isNewUser={isNewUser}
          recentForm={recentForm}
          personalStats={personalStats}
          nextSeasonEligibility={displayEligibility?.label ?? null}
          nextSeasonEligibilitySummary={displayEligibility?.summary ?? null}
          eligibilitySeasonName={displayEligibility?.seasonName ?? null}
          eligibilityRankKey={
            displayEligibility?.restricted && displayEligibility.skillTier
              ? displayEligibility.skillTier
              : user?.skillTier ?? null
          }
        />
      </div>

      {/* Current match prompt — appears 15 min before kickoff or once the room/match is live.
          Sessions remember dismissals per matchId + phase so the popup re-shows when the state
          escalates (e.g. user dismissed at T-10, popup reappears once the match goes live).

          Always rendered when there's a fixture to consider — the prompt's internal logic
          handles phase + per-session dismissals. The `onVisibilityChange` callback lets
          this page step the onboarding checklist Dialog out of the way while the prompt
          is on screen so it never gets stuck behind the checklist's overlay. */}
      {(nextMatch?.match?.id &&
        (nextMatch?.isLive || !!nextMatch?.match?.scheduledDate)) && (
        <CurrentMatchPrompt
          match={{
            matchId: String(nextMatch.match.id),
            scheduledDate: nextMatch.match.scheduledDate ?? null,
            isLive: !!nextMatch.isLive,
            opponentName: nextMatch.match.opponent?.profile?.displayName ?? null,
            leagueName: nextMatch.leagueName ?? null,
            selfUserId: user?.id ?? null,
            opponentUserId: nextMatch.match.opponent?.id ?? null,
          }}
          onVisibilityChange={setIsMatchPromptOpen}
        />
      )}

      {/* Announcement Modal */}
      <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
        <DialogContent className="max-w-2xl bg-card border-border/50 rounded-[2.5rem] p-0 overflow-hidden outline-none shadow-2xl">
          {selectedAnnouncement && (
            <div className="relative flex flex-col flex-1 overflow-hidden">
              <div className="relative p-8 sm:p-10 pb-8 border-b border-border/50 bg-orange-500/5 shrink-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />
                
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold uppercase tracking-wider w-fit">
                    <Megaphone className="size-4" />
                    Announcement
                  </div>
                  <DialogTitle className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-foreground">
                    {selectedAnnouncement.title}
                  </DialogTitle>
                  <DialogDescription className="text-orange-600/80 dark:text-orange-400/80 font-bold uppercase tracking-widest text-xs">
                    {format(new Date(selectedAnnouncement.createdAt), "MMMM do, yyyy")}
                  </DialogDescription>
                </div>
              </div>

              <div className="p-8 sm:p-10 bg-background/50 relative z-10">
                <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{selectedAnnouncement.body}</p>
                </div>
                
                <div className="mt-10 flex justify-end">
                  <Button 
                    onClick={() => setSelectedAnnouncement(null)} 
                    className="rounded-xl font-bold px-8 h-12 bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20 transition-all hover:scale-[1.02]"
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Onboarding checklist — non-dismissible by design, but yields to the
          time-sensitive `CurrentMatchPrompt` so it doesn't trap focus behind
          its own overlay. The checklist re-opens automatically the moment the
          match popup is dismissed or its phase no longer qualifies. */}
      <Dialog open={showChecklist && !isMatchPromptOpen}>
        <DialogContent className="block max-h-[92dvh] overflow-y-auto rounded-3xl border-0 p-0 text-slate-900 sm:max-w-[min(92vw,850px)] sm:rounded-3xl [&>button]:hidden">
          <ArenaWelcome steps={checklist} />
        </DialogContent>
      </Dialog>
    </RouteGuard>
  );
};

export default Dashboard;
