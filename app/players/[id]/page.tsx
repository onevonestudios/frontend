"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Award, ExternalLink, Trophy, Users, Gamepad2, Activity, CalendarDays, Target } from "lucide-react";
import Navbar from "@/components/Navbar";
import { AchievementBadgeIcons } from "@/components/achievements/AchievementBadgeIcons";
import { AchievementGrid } from "@/components/achievements/AchievementGrid";
import { FollowActionButton } from "@/components/social/FollowActionButton";
import { Badge } from "@/components/ui/badge";
import { useGetUserAchievementsQuery } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { useGetMyFollowingQuery } from "@/lib/redux/features/follows/followsApiSlice";
import {
    useGetPlayerCombinedStatisticsQuery,
    useGetPlayerMatchHistoryQuery,
    useGetPlayerStatisticsQuery,
} from "@/lib/redux/features/statistics/statisticsApiSlice";
import { useGetMeQuery, useGetPublicUserProfileQuery } from "@/lib/redux/features/users/usersApiSlice";
import { useAuth } from "@/lib/hooks/useAuth";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { getLeaguePath, PLATFORM_LABELS, SKILL_TIER_CONFIG } from "@/types/league";

const OAUTH_PROVIDER_PUBLIC_LABELS: Record<string, string> = {
    TWITCH: "Twitch",
    YOUTUBE: "YouTube",
    DISCORD: "Discord",
    EA: "EA",
    PSN: "PlayStation",
    STEAM: "Steam",
};

function oauthProviderSubtitle(o: {
    username: string | null;
    displayName: string | null;
}): string | null {
    const u = o.username?.trim();
    if (u) return u.startsWith("@") ? u : `@${u}`;
    const d = o.displayName?.trim();
    return d || null;
}

export default function PublicPlayerPage() {
    const params = useParams();
    const router = useRouter();
    const playerId = params.id as string;
    const { isAuthenticated } = useAuth();
    const isAuth = isAuthenticated();
    const { data: currentUser } = useGetMeQuery(undefined, { skip: !isAuth });
    const { data: publicProfile, isLoading, error } = useGetPublicUserProfileQuery(playerId, {
        skip: !playerId,
    });
    const { data: achievements = [] } = useGetUserAchievementsQuery(playerId, {
        skip: !playerId,
    });
    const { data: stats = [] } = useGetPlayerStatisticsQuery(
        { userId: playerId },
        { skip: !playerId },
    );
    const { data: combinedStats } = useGetPlayerCombinedStatisticsQuery(playerId, {
        skip: !playerId,
    });
    const { data: matchHistory = [] } = useGetPlayerMatchHistoryQuery(
        { userId: playerId, limit: 5 },
        { skip: !playerId },
    );
    const { data: following } = useGetMyFollowingQuery(undefined, { skip: !isAuth });

    const isFollowing = following?.followedPlayerIds.includes(playerId) ?? false;
    const isOwnProfile = currentUser?.id === playerId;
    const isStaffUser =
        currentUser?.role === "ADMIN" || currentUser?.role === "SUPER_ADMIN";

    const statSummary = useMemo(() => {
        return stats.reduce(
            (acc, stat) => {
                acc.matchesPlayed += stat.matchesPlayed;
                acc.wins += stat.wins;
                acc.draws += stat.draws;
                acc.losses += stat.losses;
                acc.goalsFor += stat.goalsFor;
                acc.goalsAgainst += stat.goalsAgainst;
                acc.points += stat.points;
                return acc;
            },
            {
                matchesPlayed: 0,
                wins: 0,
                draws: 0,
                losses: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0,
            },
        );
    }, [stats]);

    const recentForm = useMemo(() => {
        return matchHistory
            .slice(0, 5)
            .map((entry) => (entry.result === "win" ? "W" : entry.result === "loss" ? "L" : "D"));
    }, [matchHistory]);

    if (isLoading) {
        return (
            <>
                <Navbar />
                <main className="min-h-screen bg-slate-100 px-6 py-10">
                    <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-10 text-center text-slate-500">
                        Loading player profile...
                    </div>
                </main>
            </>
        );
    }

    if (error || !publicProfile) {
        return (
            <>
                <Navbar />
                <main className="min-h-screen bg-slate-100 px-6 py-10">
                    <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-10 text-center">
                        <h1 className="text-2xl font-black text-slate-900">Player not found</h1>
                        <p className="mt-3 text-sm text-slate-500">
                            This profile is unavailable right now.
                        </p>
                    </div>
                </main>
            </>
        );
    }

    const tier = (publicProfile.skillTier ?? "BEGINNER") as keyof typeof SKILL_TIER_CONFIG;
    const tierConfig = SKILL_TIER_CONFIG[tier];
    const displayName = publicProfile.profile?.displayName || "Unknown Player";

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-slate-100 pb-20">
                <div className="mx-auto max-w-6xl px-6 py-10">
                    <button
                        type="button"
                        onClick={() => {
                            if (typeof window !== "undefined" && window.history.length > 1) {
                                router.back();
                            } else {
                                router.push("/scores");
                            }
                        }}
                        className="mb-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-card border border-border/50 px-4 text-sm font-bold text-foreground transition-all hover:bg-muted hover:border-primary/30"
                    >
                        <ArrowLeft className="size-4" />
                        Back
                    </button>

                    <section className="relative overflow-hidden rounded-[2.5rem] bg-card border border-border/50 p-8 md:p-12 shadow-sm">
                        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5 pointer-events-none" />
                        <div className={cn("absolute -top-24 -right-24 w-96 h-96 blur-[100px] rounded-full pointer-events-none opacity-20", tierConfig.bgColor.replace('bg-', 'bg-'))} />
                        
                        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
                                <div className="size-24 md:size-32 shrink-0 rounded-full overflow-hidden shadow-xl ring-4 ring-background">
                                    <ProfileAvatar
                                        avatarUrl={publicProfile.profile?.avatarUrl}
                                        label={displayName}
                                        className="size-full rounded-full"
                                        fallbackClassName={cn(
                                            "size-full rounded-full text-4xl md:text-5xl",
                                            tierConfig.bgColor,
                                            tierConfig.labelColor,
                                        )}
                                        alt={displayName}
                                    />
                                </div>
                                <div className="space-y-4 pt-2">
                                    <div className="flex flex-col md:flex-row items-center gap-3">
                                        <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">{displayName}</h1>
                                        <AchievementBadgeIcons badges={achievements.slice(0, 3)} />
                                    </div>
                                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-2">
                                        <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                            {tierConfig.label}
                                        </Badge>
                                        <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-border/50">
                                            {publicProfile.followersCount} followers
                                        </Badge>
                                        <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-border/50">
                                            {publicProfile.followingPlayersCount} following
                                        </Badge>
                                        <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-primary border-primary/20 bg-primary/5">
                                            {publicProfile.rankPoints.toLocaleString()} RP
                                        </Badge>
                                    </div>
                                    {publicProfile.profile?.bio && (
                                        <p className="max-w-2xl text-sm font-medium text-muted-foreground">
                                            {publicProfile.profile.bio}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {!isOwnProfile && !isStaffUser ? (
                                <div className="flex flex-col w-full md:w-auto gap-3 shrink-0">
                                    <FollowActionButton
                                        entityType="player"
                                        entityId={playerId}
                                        isFollowing={isFollowing}
                                        className="h-12 px-8 rounded-2xl w-full md:w-auto"
                                    />
                                </div>
                            ) : null}
                        </div>
                    </section>

                    <section className="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4">
                        {[
                            { label: "Matches", value: combinedStats?.matchesPlayed ?? statSummary.matchesPlayed, icon: CalendarDays, color: "text-blue-500", bg: "bg-blue-500/10" },
                            { label: "Wins", value: combinedStats?.wins ?? statSummary.wins, icon: Trophy, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                            { label: "Goals", value: combinedStats?.goalsFor ?? statSummary.goalsFor, icon: Target, color: "text-amber-500", bg: "bg-amber-500/10" },
                            { label: "Win Rate", value: `${combinedStats?.winRate ?? 0}%`, icon: Activity, color: "text-primary", bg: "bg-primary/10" },
                        ].map((item) => (
                            <div key={item.label} className="rounded-[2rem] border border-border/50 bg-card p-6 flex flex-col items-center justify-center text-center transition-all hover:border-primary/30 hover:bg-card/60">
                                <div className={cn("mb-3 rounded-2xl p-3", item.bg, item.color)}>
                                    <item.icon className="size-5" />
                                </div>
                                <p className="text-2xl md:text-3xl font-black font-heading text-foreground">
                                    {item.value}
                                </p>
                                <p className="mt-1 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                    {item.label}
                                </p>
                            </div>
                        ))}
                    </section>

                    <section className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="space-y-8">
                            <div className="rounded-[2.5rem] border border-border/50 bg-card p-8">
                                <div className="mb-6 flex items-center justify-between">
                                    <h2 className="text-2xl font-black font-heading text-foreground">Achievements</h2>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                        {achievements.length} unlocked
                                    </span>
                                </div>
                                <AchievementGrid achievements={achievements} />
                            </div>

                            <div className="rounded-[2.5rem] border border-border/50 bg-card p-8">
                                <h2 className="text-2xl font-black font-heading text-foreground mb-6">Platforms</h2>
                                <div className="flex flex-wrap gap-3">
                                    {(() => {
                                        const gameLinks = publicProfile.gamingPlatformLinks ?? [];
                                        const oauth = publicProfile.linkedOAuthProviders ?? [];
                                        const hasAny = gameLinks.length > 0 || oauth.length > 0;
                                        if (!hasAny) {
                                            return (
                                                <p className="text-sm font-medium text-muted-foreground">
                                                    No linked gaming platforms or connected accounts yet.
                                                </p>
                                            );
                                        }
                                        return (
                                            <>
                                                {gameLinks.map((link) => (
                                                    <Badge
                                                        key={`game-${link.platform}-${link.gameVersion}`}
                                                        variant="secondary"
                                                        className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-muted/50 hover:bg-muted/80 border-border/50"
                                                    >
                                                        <Gamepad2 className="mr-2 size-4 text-primary" />
                                                        {PLATFORM_LABELS[link.platform]} {link.gameVersion}
                                                    </Badge>
                                                ))}
                                                {oauth.map((o) => {
                                                    const label =
                                                        OAUTH_PROVIDER_PUBLIC_LABELS[o.provider] ?? o.provider;
                                                    const sub = oauthProviderSubtitle(o);
                                                    return (
                                                        <Badge
                                                            key={`oauth-${o.provider}`}
                                                            variant="secondary"
                                                            className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-muted/50 hover:bg-muted/80 border-border/50"
                                                        >
                                                            <Gamepad2 className="mr-2 size-4 text-primary" />
                                                            {label}
                                                            {sub ? (
                                                                <span className="ml-1.5 font-mono font-bold normal-case tracking-normal text-muted-foreground">
                                                                    {sub}
                                                                </span>
                                                            ) : null}
                                                        </Badge>
                                                    );
                                                })}
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="rounded-[2.5rem] border border-border/50 bg-card p-8">
                                <div className="flex items-center justify-between gap-4 mb-6">
                                    <h2 className="text-2xl font-black font-heading text-foreground">Recent Form</h2>
                                </div>
                                <div className="flex gap-2">
                                    {recentForm.length > 0 ? (
                                        recentForm.map((result, index) => (
                                            <div
                                                key={`${result}-${index}`}
                                                className={cn(
                                                    "flex-1 h-14 flex items-center justify-center rounded-2xl text-sm font-black transition-transform hover:scale-105",
                                                    result === "W"
                                                        ? "bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border border-emerald-500/50 shadow-sm shadow-emerald-500/20"
                                                        : result === "L"
                                                          ? "bg-gradient-to-b from-red-400 to-red-600 text-white border border-red-500/50 shadow-sm shadow-red-500/20"
                                                          : "bg-gradient-to-b from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-300 border border-border"
                                                )}
                                            >
                                                {result}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm font-medium text-muted-foreground w-full text-center py-4">No recent matches yet.</p>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-[2.5rem] border border-border/50 bg-card p-8">
                                <h2 className="mb-6 text-2xl font-black font-heading text-foreground">Recent Results</h2>
                                <div className="space-y-4">
                                    {matchHistory.length === 0 ? (
                                        <p className="text-sm font-medium text-muted-foreground text-center py-8">
                                            No recent results yet.
                                        </p>
                                    ) : (
                                        matchHistory.map((entry) => {
                                            const league = entry.match?.league;
                                            return (
                                                <div
                                                    key={entry.id}
                                                    className="group rounded-2xl border border-border/50 bg-muted/30 p-5 transition-all hover:bg-muted/50 hover:border-primary/30"
                                                >
                                                    <div className="flex items-center justify-between gap-4">
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-bold text-foreground truncate">
                                                                {league?.name || "Competition"}
                                                            </p>
                                                            <p className="mt-1 text-xs font-medium text-muted-foreground">
                                                                {new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                            </p>
                                                        </div>
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                "px-3 py-1 text-[10px] font-black uppercase tracking-widest border-none shrink-0",
                                                                entry.result === "win"
                                                                    ? "bg-emerald-500/10 text-emerald-500"
                                                                    : entry.result === "loss"
                                                                    ? "bg-red-500/10 text-red-500"
                                                                    : "bg-muted text-muted-foreground",
                                                            )}
                                                        >
                                                            {entry.result}
                                                        </Badge>
                                                    </div>
                                                    <div className="mt-4 flex items-center justify-between">
                                                        <p className="text-lg font-black font-heading text-foreground">
                                                            {entry.score || "-"}
                                                        </p>
                                                        {league?.id && (
                                                            <Link
                                                                href={getLeaguePath(league.id, {})}
                                                                className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                View league
                                                                <ExternalLink className="size-3" />
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
