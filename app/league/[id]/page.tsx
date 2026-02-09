"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    Share2, Trophy, Users, Calendar, ChevronRight, ChevronLeft,
    Monitor, Gamepad2, Bell, Clock, Info, Loader2, AlertCircle, ArrowLeft
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetLeagueByIdQuery, useRegisterForLeagueMutation } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { SKILL_TIER_CONFIG, PLATFORM_LABELS } from "@/types/league";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { SkillTier } from "@/types";

// Static pricing - can be moved to config or backend later
const TIER_PRICING: Record<SkillTier, { entryFee: string; grandPrize: string }> = {
    ELITE: { entryFee: "$120", grandPrize: "$2,500" },
    ADVANCED: { entryFee: "$60", grandPrize: "$1,200" },
    INTERMEDIATE: { entryFee: "$25", grandPrize: "$500" },
    BEGINNER: { entryFee: "FREE", grandPrize: "$150" },
};

const LeagueDetails = () => {
    const params = useParams();
    const router = useRouter();
    const leagueId = params.id as string;

    const { data: user } = useGetMeQuery();
    const { data: league, isLoading, error, refetch } = useGetLeagueByIdQuery(leagueId);
    const [registerForLeague, { isLoading: isRegistering }] = useRegisterForLeagueMutation();

    const [showAllParticipants, setShowAllParticipants] = useState(false);

    const handleRegister = async () => {
        try {
            await registerForLeague(leagueId).unwrap();
            toast.success("Registration Successful!", {
                description: "Your registration is pending admin approval. You'll be notified once approved.",
            });
            // Refetch league data to update registration status
            refetch();
        } catch (err: any) {
            const errorMessage = err?.data?.message || "Failed to register for league";
            toast.error("Registration Failed", {
                description: errorMessage,
            });
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: league?.name || "League Details",
                    text: `Check out this league on oneVone Play!`,
                    url,
                });
            } catch (err) {
                // User cancelled share
            }
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(url);
            toast.success("Link copied to clipboard!");
        }
    };

    // Loading state
    if (isLoading) {
        return (
            <RouteGuard requireAuth>
                <div className="min-h-screen bg-muted/30 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="size-12 animate-spin text-primary mx-auto mb-4" />
                        <p className="text-muted-foreground font-medium">Loading league details...</p>
                    </div>
                </div>
            </RouteGuard>
        );
    }

    // Error state
    if (error || !league) {
        return (
            <RouteGuard requireAuth>
                <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6">
                    <div className="text-center max-w-md">
                        <AlertCircle className="size-16 text-destructive mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">League Not Found</h2>
                        <p className="text-muted-foreground mb-6">
                            The league you're looking for doesn't exist or has been removed.
                        </p>
                        <Link
                            href="/leagues"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all"
                        >
                            <ArrowLeft className="size-5" />
                            Back to Leagues
                        </Link>
                    </div>
                </div>
            </RouteGuard>
        );
    }

    const primaryTier = league.tiers[0] || "INTERMEDIATE";
    const tierConfig = SKILL_TIER_CONFIG[primaryTier];
    const pricing = TIER_PRICING[primaryTier];

    const isRegistrationOpen = league.status === "REGISTRATION_OPEN";
    const isFull = league.spotsAvailable <= 0;
    const isUserRegistered = league.registrations?.some((reg: any) => reg.userId === user?.id);

    // Calculate days remaining
    const daysRemaining = league.seasonEndDate
        ? Math.ceil((new Date(league.seasonEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        : 0;
    const totalDays = league.seasonStartDate && league.seasonEndDate
        ? Math.ceil((new Date(league.seasonEndDate).getTime() - new Date(league.seasonStartDate).getTime()) / (1000 * 60 * 60 * 24))
        : 1;
    const progressPercent = Math.max(0, Math.min(100, ((totalDays - daysRemaining) / totalDays) * 100));

    const approvedRegistrations = league.registrations?.filter((reg: any) => reg.status === "APPROVED") || [];
    const displayedParticipants = showAllParticipants ? approvedRegistrations : approvedRegistrations.slice(0, 6);

    return (
        <RouteGuard requireAuth>
            <div className="min-h-screen bg-muted/30 text-foreground font-display">
                <main className="max-w-7xl mx-auto px-6 py-12">
                    {/* Back Button */}
                    <Link
                        href="/leagues"
                        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 font-medium"
                    >
                        <ArrowLeft className="size-5" />
                        Back to Leagues
                    </Link>

                    {/* League Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                            <div className="flex items-center gap-4 mb-2 flex-wrap">
                                <h1 className="text-4xl md:text-5xl font-black tracking-tight font-heading uppercase">
                                    {league.name}
                                </h1>
                                <span className={cn(
                                    "text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm",
                                    tierConfig.bgColor,
                                    tierConfig.labelColor
                                )}>
                                    {tierConfig.label}
                                </span>
                                {isRegistrationOpen && (
                                    <span className="bg-emerald-500/10 text-emerald-600 text-[10px] font-black px-4 py-1.5 rounded-full border border-emerald-500/20 uppercase tracking-widest shadow-sm">
                                        Registration Open
                                    </span>
                                )}
                            </div>
                            <p className="text-muted-foreground font-bold text-lg">
                                {league.division?.name} • {league.platform ? PLATFORM_LABELS[league.platform] : "Cross-Platform"}
                            </p>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={handleShare}
                                className="flex items-center gap-2 px-6 py-3 bg-card border border-border/50 rounded-2xl font-black text-sm shadow-sm hover:bg-muted transition-all active:scale-95 uppercase tracking-wider"
                            >
                                <Share2 className="size-4" /> Share
                            </button>
                            {isUserRegistered ? (
                                <button
                                    disabled
                                    className="px-8 py-3 rounded-2xl text-sm font-black bg-muted text-muted-foreground cursor-not-allowed uppercase tracking-wider"
                                >
                                    Already Registered
                                </button>
                            ) : (
                                <button
                                    onClick={handleRegister}
                                    disabled={!isRegistrationOpen || isFull || isRegistering}
                                    className={cn(
                                        "px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-wider transition-all active:scale-95 flex items-center gap-2",
                                        !isRegistrationOpen || isFull
                                            ? "bg-muted text-muted-foreground cursor-not-allowed"
                                            : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
                                    )}
                                >
                                    {isRegistering && <Loader2 className="size-4 animate-spin" />}
                                    {isFull ? "League Full" : isRegistrationOpen ? "Join League" : "Registration Closed"}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                        <div className="bg-card p-8 rounded-[32px] border border-border/50 shadow-sm relative overflow-hidden group">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Participants</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-bold font-heading">{league.currentPlayerCount}/{league.maxPlayers}</h3>
                                <span className={cn(
                                    "text-sm font-black",
                                    isFull ? "text-destructive" : "text-primary"
                                )}>
                                    {isFull ? "Full" : `${league.spotsAvailable} spots`}
                                </span>
                            </div>
                        </div>
                        <div className="bg-card p-8 rounded-[32px] border border-border/50 shadow-sm relative overflow-hidden group">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Entry Fee</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-bold font-heading">{pricing.entryFee}</h3>
                                <div className="size-8 bg-primary/10 rounded-xl flex items-center justify-center">
                                    <Info className="size-4 text-primary" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-card p-8 rounded-[32px] border border-border/50 shadow-sm relative overflow-hidden group">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Prize Pool</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-bold font-heading">{pricing.grandPrize}</h3>
                            </div>
                        </div>
                        <div className="bg-card p-8 rounded-[32px] border border-border/50 shadow-sm border-l-[6px] border-l-primary relative overflow-hidden group">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">
                                {daysRemaining > 0 ? "Days Remaining" : "Season Status"}
                            </p>
                            <div className="flex flex-col gap-3">
                                <h3 className="text-3xl font-bold font-heading">
                                    {daysRemaining > 0 ? `${daysRemaining} Days` : "Ended"}
                                </h3>
                                <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-primary h-full rounded-full shadow-sm transition-all"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Player Roster */}
                    <div className="mb-16">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Player Roster</h2>
                            <span className="text-sm text-muted-foreground font-medium">
                                {approvedRegistrations.length} {approvedRegistrations.length === 1 ? "Player" : "Players"}
                            </span>
                        </div>

                        {approvedRegistrations.length === 0 ? (
                            <div className="bg-card rounded-[40px] border border-border/50 shadow-sm p-12 text-center">
                                <Users className="size-16 text-muted-foreground/50 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">No Players Yet</h3>
                                <p className="text-muted-foreground">
                                    Be the first to join this league!
                                </p>
                            </div>
                        ) : (
                            <div className="bg-card rounded-[40px] border border-border/50 shadow-sm p-8">
                                <div className="flex flex-col gap-6">
                                    {displayedParticipants.map((registration: any, i: number) => {
                                        const player = registration.user;
                                        const skillVerification = player.skillVerifications?.[0];

                                        return (
                                            <div key={registration.id} className="flex items-center justify-between group cursor-pointer hover:bg-muted/50 p-4 rounded-2xl transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative">
                                                        <div className="size-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 overflow-hidden group-hover:scale-105 transition-transform flex items-center justify-center">
                                                            <span className="text-lg font-black text-primary">
                                                                {player.profile?.username?.charAt(0).toUpperCase() || "?"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-base leading-none mb-1.5">
                                                            {player.profile?.username || player.email}
                                                        </p>
                                                        {skillVerification && (
                                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                {skillVerification.skillTier} • {skillVerification.division}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="text-muted-foreground group-hover:text-primary transition-colors">
                                                    {league.platform === "PC" ? <Monitor className="size-5" /> : <Gamepad2 className="size-5" />}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {approvedRegistrations.length > 6 && (
                                    <button
                                        onClick={() => setShowAllParticipants(!showAllParticipants)}
                                        className="w-full mt-6 py-4 text-[11px] font-black text-primary uppercase tracking-[0.2em] hover:bg-primary/5 rounded-2xl transition-all active:scale-95"
                                    >
                                        {showAllParticipants ? "Show Less" : `View All ${approvedRegistrations.length} Participants`}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Upcoming Matches */}
                    {league.matches && league.matches.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-10">
                                <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Upcoming Matches</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {league.matches.slice(0, 6).map((match: any) => (
                                    <div key={match.id} className="bg-card rounded-[32px] border border-border/50 shadow-sm p-6 hover:border-primary/30 transition-all group cursor-pointer">
                                        <div className="flex justify-between items-center mb-6">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                                {new Date(match.scheduledAt).toLocaleDateString()}
                                            </p>
                                            <span className={cn(
                                                "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider",
                                                match.status === "SCHEDULED" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                            )}>
                                                {match.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col items-center gap-2 flex-1">
                                                <div className="size-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center font-black text-sm">
                                                    {match.player1?.profile?.username?.substring(0, 2).toUpperCase() || "P1"}
                                                </div>
                                                <p className="text-xs font-bold text-center truncate w-full">
                                                    {match.player1?.profile?.username || "Player 1"}
                                                </p>
                                            </div>
                                            <span className="text-xs font-black text-muted-foreground">VS</span>
                                            <div className="flex flex-col items-center gap-2 flex-1">
                                                <div className="size-12 rounded-xl bg-muted flex items-center justify-center font-black text-sm">
                                                    {match.player2?.profile?.username?.substring(0, 2).toUpperCase() || "P2"}
                                                </div>
                                                <p className="text-xs font-bold text-center truncate w-full">
                                                    {match.player2?.profile?.username || "Player 2"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </RouteGuard>
    );
};

export default LeagueDetails;
