"use client";

import { RecentMatches } from "./RecentMatches";
import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Gamepad2 } from "lucide-react";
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
import { PLATFORM_LABELS, SKILL_TIER_CONFIG } from "@/types/league";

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

    if (isLoading) {
        return (
            <>
                <Navbar />
                <main className="min-h-screen bg-white text-[#101d30] px-6 py-10">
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
                <main className="min-h-screen bg-white text-[#101d30] px-6 py-10">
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
            <main className="min-h-screen bg-white text-[#101d30] pb-32">
                <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10">
                    <button
                        type="button"
                        onClick={() => {
                            if (typeof window !== "undefined" && window.history.length > 1) {
                                router.back();
                            } else {
                                router.push("/scores");
                            }
                        }}
                        className="mb-6 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#cfd8df] px-4 text-sm font-bold hover:bg-[#eff8f6]"
                    >
                        <ArrowLeft className="size-4" />
                        Back
                    </button>

                    <section className="flex flex-col items-start justify-between gap-6 rounded-[20px] bg-[#baf4e8] p-5 sm:p-8 lg:flex-row lg:items-center">
                        <div className="flex min-w-0 max-w-full flex-col gap-5 sm:flex-row sm:items-center">
                            <div className="size-20 shrink-0 overflow-hidden rounded-full ring-4 ring-white md:size-28">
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
                            <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-4xl font-extrabold leading-none tracking-[-.07em] sm:text-6xl">{displayName}<span className="text-[#087462]">.</span></h1>
                                    <AchievementBadgeIcons badges={achievements.slice(0, 3)} />
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge className={cn("border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest", tierConfig.bgColor, tierConfig.labelColor)}>
                                        {tierConfig.label}
                                    </Badge>
                                    <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#101d30] border-[#101d30]/20">
                                        {publicProfile.followersCount} followers
                                    </Badge>
                                    <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#101d30] border-[#101d30]/20">
                                        {publicProfile.followingPlayersCount} following
                                    </Badge>
                                    <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#101d30] border-transparent bg-[#e3d8ff]">
                                        {publicProfile.rankPoints.toLocaleString()} RP
                                    </Badge>
                                </div>
                                {publicProfile.profile?.bio && (
                                    <p className="max-w-2xl text-sm font-medium text-[#506072]">
                                        {publicProfile.profile.bio}
                                    </p>
                                )}
                            </div>
                        </div>
                        {!isOwnProfile && !isStaffUser ? (
                            <div className="flex flex-col w-full lg:w-auto gap-3 shrink-0">
                                <FollowActionButton
                                    entityType="player"
                                    entityId={playerId}
                                    isFollowing={isFollowing}
                                    className="h-12 px-8 rounded-full w-full lg:w-auto"
                                />
                            </div>
                        ) : null}
                    </section>

                    <dl className="mt-5 grid grid-cols-2 gap-y-6 rounded-[20px] bg-[#101d30] py-6 text-white sm:grid-cols-4">
                        {[
                            { label: "Matches", value: combinedStats?.matchesPlayed ?? statSummary.matchesPlayed },
                            { label: "Wins", value: combinedStats?.wins ?? statSummary.wins },
                            { label: "Goals", value: combinedStats?.goalsFor ?? statSummary.goalsFor },
                            { label: "Win Rate", value: `${combinedStats?.winRate ?? 0}%` },
                        ].map((item) => (
                            <div key={item.label} className="border-white/20 px-5 even:border-l sm:border-l sm:first:border-none sm:px-8">
                                <dt className="text-[10px] font-bold uppercase tracking-[.12em] text-[#cad5e3]">{item.label}</dt>
                                <dd className="mt-1 text-3xl font-extrabold tracking-[-.055em] sm:text-4xl">{item.value}</dd>
                            </div>
                        ))}
                    </dl>

                    <section className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="min-w-0 space-y-6">
                            <div className="rounded-[20px] border border-[#dfe5ec] p-4 sm:p-6">
                                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                                    <h2 className="text-2xl font-extrabold tracking-[-.055em]">Achievements<span className="text-primary">.</span></h2>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#506072]">
                                        {achievements.length} unlocked
                                    </span>
                                </div>
                                <AchievementGrid achievements={achievements} />
                            </div>

                            <div className="rounded-[20px] border border-[#dfe5ec] p-4 sm:p-6">
                                <h2 className="text-2xl font-extrabold tracking-[-.055em] mb-6">Platforms<span className="text-primary">.</span></h2>
                                <div className="flex flex-wrap gap-3">
                                    {(() => {
                                        const gameLinks = publicProfile.gamingPlatformLinks ?? [];
                                        const oauth = publicProfile.linkedOAuthProviders ?? [];
                                        const hasAny = gameLinks.length > 0 || oauth.length > 0;
                                        if (!hasAny) {
                                            return (
                                                <p className="text-sm font-medium text-[#506072]">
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
                                                        className="px-4 py-2 text-xs font-black uppercase tracking-widest max-w-full whitespace-normal [overflow-wrap:anywhere] bg-[#f1ecff] text-[#101d30] border-transparent"
                                                    >
                                                        <Gamepad2 className="mr-2 size-4 text-[#087462]" />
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
                                                            className="px-4 py-2 text-xs font-black uppercase tracking-widest max-w-full whitespace-normal [overflow-wrap:anywhere] bg-[#f1ecff] text-[#101d30] border-transparent"
                                                        >
                                                            <Gamepad2 className="mr-2 size-4 text-[#087462]" />
                                                            {label}
                                                            {sub ? (
                                                                <span className="ml-1.5 font-mono font-bold normal-case tracking-normal text-[#506072]">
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

                        <RecentMatches matchHistory={matchHistory} />
                    </section>
                </div>
            </main>
        </>
    );
}
