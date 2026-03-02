"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import {
    Fingerprint, CheckCircle2, Link2, Lock,
    Gamepad2, BarChart3, User,
    Save, Loader2, AlertCircle, Trash2, Plus, X, Monitor,
    Twitch, Github, Youtube, Mail, Globe, MessageSquare, PlayCircle,
    BookOpen,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { format } from "date-fns";
import { DatePicker } from "@/components/ui/date-picker";
import {
    useGetMeQuery,
    useUpdateProfileMutation,
    useLinkPlatformMutation,
    useUnlinkPlatformMutation,
    useUnlinkOAuthMutation,
    useRequestDeletionMutation,
    type Platform,
    type Gender,
    type GamingPlatformLink
} from "@/lib/redux/features/users/usersApiSlice";
import { useGetActiveGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getToken, ACCESS_TOKEN_KEY, clearTokensAndRedirect } from "@/lib/redux/api/apiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";


const recentForm = ["W", "W", "L", "W", "W"];

// Platform display configurations
const platformConfig: Record<Platform, { name: string; color: string; icon: typeof Gamepad2 }> = {
    PC: { name: "PC (EA App)", color: "bg-blue-600", icon: Monitor },
    PS5: { name: "PlayStation 5", color: "bg-blue-500", icon: Gamepad2 },
    XBOX: { name: "Xbox", color: "bg-green-600", icon: Gamepad2 },
};

// Social/Linked Accounts Config
const linkedAccountsConfig = [
    {
        id: 'twitch',
        name: 'Twitch',
        icon: Twitch,
        color: 'text-[#9146FF] bg-[#9146FF]/10',
        borderColor: 'hover:border-[#9146FF]',
        connected: false
    },
    {
        id: 'discord',
        name: 'Discord',
        icon: MessageSquare, // Using MessageSquare as generic Discord icon if Brand icon missed
        color: 'text-[#5865F2] bg-[#5865F2]/10',
        borderColor: 'hover:border-[#5865F2]',
        connected: false
    },
    {
        id: 'ea',
        name: 'EA Account',
        icon: Globe, // Using Globe for EA
        color: 'text-[#DD0031] bg-[#DD0031]/10',
        borderColor: 'hover:border-[#DD0031]',
        connected: false
    },
    {
        id: 'psn',
        name: 'PlayStation Network',
        icon: Gamepad2, // Using Gamepad for PSN
        color: 'text-[#00439C] bg-[#00439C]/10',
        borderColor: 'hover:border-[#00439C]',
        connected: false
    },
    {
        id: 'steam',
        name: 'Steam',
        icon: Monitor, // Using Monitor for Steam
        color: 'text-[#171A21] bg-[#171A21]/10 dark:text-white dark:bg-white/10',
        borderColor: 'hover:border-[#171A21] dark:hover:border-white',
        connected: false
    }
];

interface ProfileFormState {
    firstName: string;
    lastName: string;
    displayName: string;
    bio: string;
    preferredGameVersion: string;
    phone: string;
    dob: string;
    gender: Gender | "";
}

interface LinkPlatformFormState {
    platform: Platform | "";
    platformId: string;
    gameVersion: string;
}

const Profile = () => {


    // Fetch current user data
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: user, isLoading: isUserLoading, refetch: refetchUser } = useGetMeQuery();
    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: myStats } = useGetMyStatisticsQuery(undefined, { skip: !user });
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const [linkPlatform, { isLoading: isLinking }] = useLinkPlatformMutation();
    const [unlinkPlatform, { isLoading: isUnlinking }] = useUnlinkPlatformMutation();
    const [unlinkOAuth, { isLoading: isUnlinkingOAuth }] = useUnlinkOAuthMutation();
    const [requestDeletion, { isLoading: isRequestingDeletion }] = useRequestDeletionMutation();
    const dispatch = useDispatch();

    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    // Form state
    const [formState, setFormState] = useState<ProfileFormState>({
        firstName: "",
        lastName: "",
        displayName: "",
        bio: "",
        preferredGameVersion: "",
        phone: "",
        dob: "",
        gender: "",
    });

    // Link platform modal state
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [unlinkPlatformConfirm, setUnlinkPlatformConfirm] = useState<{ linkId: string } | null>(null);
    const [unlinkOAuthConfirm, setUnlinkOAuthConfirm] = useState<{ provider: string } | null>(null);
    const [oauthLinkError, setOauthLinkError] = useState<string | null>(null);
    const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false);
    const [linkFormState, setLinkFormState] = useState<LinkPlatformFormState>({
        platform: "",
        platformId: "",
        gameVersion: "",
    });

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const personalStats = useMemo(() => {
        if (!myStats?.length) return null;
        const total = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const wins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        return { matchesPlayed: total, winRate };
    }, [myStats]);

    // Handle OAuth callback query params (linked=success or error)
    useEffect(() => {
        const linked = searchParams.get("linked");
        const errorMsg = searchParams.get("error");
        const provider = searchParams.get("provider");
        if (linked === "success") {
            toast.success("Account linked", {
                description: provider ? `${provider.charAt(0).toUpperCase() + provider.slice(1)} has been linked successfully.` : "Your account has been linked successfully.",
            });
            refetchUser();
            router.replace("/profile");
            return;
        }
        if (errorMsg) {
            let decoded = errorMsg;
            try {
                decoded = decodeURIComponent(errorMsg);
            } catch {
                decoded = errorMsg;
            }
            toast.error("Linking failed", { description: decoded });
            setOauthLinkError(decoded);
            router.replace("/profile");
        }
    }, [searchParams, refetchUser, router]);

    // Initialize form with user data
    useEffect(() => {
        if (user) {
            setFormState({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                displayName: user.profile?.displayName || "",
                bio: user.profile?.bio || "",
                preferredGameVersion: user.profile?.preferredGameVersion || "",
                phone: user.phone || "",
                dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : "",
                gender: user.gender || "",
            });
        }
    }, [user]);

    // Handle form input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    // Handle link form changes
    const handleLinkInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setLinkFormState(prev => ({ ...prev, [name]: value }));
    };

    // Save profile changes
    const handleSaveProfile = async () => {
        try {
            const updateData: any = {};

            if (formState.firstName) updateData.firstName = formState.firstName;
            if (formState.lastName) updateData.lastName = formState.lastName;
            if (formState.displayName) updateData.displayName = formState.displayName;
            if (formState.bio) updateData.bio = formState.bio;
            updateData.preferredGameVersion = formState.preferredGameVersion || null;
            if (formState.phone) updateData.phone = formState.phone;
            if (formState.dob) updateData.dob = new Date(formState.dob).toISOString();
            if (formState.gender) updateData.gender = formState.gender;

            await updateProfile(updateData).unwrap();

            toast.success("Profile Updated", {
                description: "Your profile changes have been saved successfully.",
            });
        } catch (error: any) {
            toast.error("Update Failed", {
                description: error?.data?.message || "Failed to update profile. Please try again.",
            });
        }
    };

    // Link a new platform
    const handleLinkPlatform = async () => {
        if (!linkFormState.platform || !linkFormState.platformId || !linkFormState.gameVersion) {
            toast.error("Missing fields", {
                description: "Please fill in all platform details.",
            });
            return;
        }

        try {
            await linkPlatform({
                platform: linkFormState.platform as Platform,
                platformId: linkFormState.platformId,
                gameVersion: linkFormState.gameVersion,
            }).unwrap();

            setShowLinkModal(false);
            setLinkFormState({ platform: "", platformId: "", gameVersion: "" });

            toast.success("Platform Linked", {
                description: "Your gaming platform has been successfully linked.",
            });
        } catch (error: any) {
            toast.error("Link Failed", {
                description: error?.data?.message || "Failed to link platform. Please try again.",
            });
        }
    };

    // Unlink a platform (called after confirm dialog)
    const handleUnlinkPlatformConfirm = async () => {
        if (!unlinkPlatformConfirm) return;
        const linkId = unlinkPlatformConfirm.linkId;
        setUnlinkPlatformConfirm(null);
        try {
            await unlinkPlatform(linkId).unwrap();
            await refetchUser();
            toast.success("Platform Unlinked", {
                description: "The gaming platform has been removed from your profile.",
            });
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } };
            toast.error("Unlink Failed", {
                description: err?.data?.message || "Failed to unlink platform.",
            });
        }
    };

    // Handle OAuth connection
    const handleOAuthConnect = (provider: string) => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const backendUrl = `${baseUrl}/api/v1`;
        const redirectUrl = `${window.location.origin}/profile`;

        // Get the current user's token for account linking
        const token = getToken(ACCESS_TOKEN_KEY);

        // Redirect to backend OAuth endpoint with token for linking
        const params = new URLSearchParams({
            redirect: redirectUrl,
            ...(token && { linkToken: token }), // Pass token if user is logged in
        });

        window.location.href = `${backendUrl}/auth/${provider}?${params.toString()}`;
    };

    // Disconnect linked OAuth account (called after confirm dialog)
    const handleUnlinkOAuthConfirm = async () => {
        if (!unlinkOAuthConfirm) return;
        const provider = unlinkOAuthConfirm.provider;
        setUnlinkOAuthConfirm(null);
        try {
            await unlinkOAuth(provider.toUpperCase()).unwrap();
            await refetchUser();
            toast.success("Account Disconnected", {
                description: "The linked account has been removed.",
            });
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } };
            toast.error("Disconnect Failed", {
                description: err?.data?.message ?? "Failed to disconnect account.",
            });
        }
    };

    return (
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/profile"
                />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="flex flex-col max-w-[1200px] flex-1">
                            {/* User Profile Heading */}
                            <div className="flex flex-wrap justify-between gap-3 mb-8">
                                <div className="flex min-w-72 flex-col gap-1">
                                    <h1 className="text-4xl font-black leading-tight tracking-tight font-heading">Profile Settings</h1>
                                    <p className="text-muted-foreground text-base font-normal leading-normal">Manage your competitive identity, linked accounts, and global ranking presence.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={isUpdating}
                                        className="fixed bottom-8 right-8 z-50 bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-full font-bold transition-all shadow-2xl shadow-primary/40 uppercase tracking-wider flex items-center gap-3 disabled:opacity-50 hover:scale-105 active:scale-95 border-2 border-primary-foreground/10 backdrop-blur-sm"
                                    >
                                        {isUpdating ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : (
                                            <Save className="size-4" />
                                        )}
                                        Save Changes
                                    </button>
                                </div>
                            </div>

                            {/* Main Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                {/* Left Column: Identity */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <Fingerprint className="w-5 h-5 text-primary" />
                                            Identity
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">First Name</label>
                                                    <input
                                                        name="firstName"
                                                        value={formState.firstName}
                                                        onChange={handleInputChange}
                                                        className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                                        type="text"
                                                        placeholder="John"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Last Name</label>
                                                    <input
                                                        name="lastName"
                                                        value={formState.lastName}
                                                        onChange={handleInputChange}
                                                        className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                                        type="text"
                                                        placeholder="Doe"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Display Name / Gamertag</label>
                                                <input
                                                    name="displayName"
                                                    value={formState.displayName}
                                                    onChange={handleInputChange}
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                                    type="text"
                                                    placeholder="StrikerElite_99"
                                                />
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">This is how other players will see you</p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Bio</label>
                                                <textarea
                                                    name="bio"
                                                    value={formState.bio}
                                                    onChange={handleInputChange}
                                                    rows={3}
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium resize-none"
                                                    placeholder="Tell other players about yourself..."
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Preferred game version</label>
                                                <select
                                                    name="preferredGameVersion"
                                                    value={formState.preferredGameVersion}
                                                    onChange={handleInputChange}
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium appearance-none"
                                                >
                                                    <option value="">All</option>
                                                    {activeGameVersions.map((gv) => (
                                                        <option key={gv.id} value={gv.code}>{gv.name}</option>
                                                    ))}
                                                </select>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Leagues will be shown for your selected version</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Personal Info Card */}
                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <User className="w-5 h-5 text-primary" />
                                            Personal Info
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Phone Number</label>
                                                <input
                                                    name="phone"
                                                    value={formState.phone}
                                                    onChange={handleInputChange}
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                                    type="tel"
                                                    placeholder="+1 234 567 8900"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Date of Birth</label>
                                                <DatePicker
                                                    date={
                                                        formState.dob
                                                            ? (() => {
                                                                const [y, m, d] = formState.dob.split('-').map(Number);
                                                                return new Date(y, m - 1, d);
                                                            })()
                                                            : undefined
                                                    }
                                                    setDate={(date) => {
                                                        const formatted = date ? format(date, "yyyy-MM-dd") : "";
                                                        setFormState(prev => ({ ...prev, dob: formatted }));
                                                    }}
                                                    placeholder="Select date of birth"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Gender</label>
                                                <select
                                                    name="gender"
                                                    value={formState.gender}
                                                    onChange={handleInputChange}
                                                    className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium appearance-none"
                                                >
                                                    <option value="">Select gender</option>
                                                    <option value="MALE">Male</option>
                                                    <option value="FEMALE">Female</option>
                                                    <option value="OTHER">Other</option>
                                                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Center Column: Avatar Canvas */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-8 rounded-2xl flex flex-col items-center text-center gap-6 h-full justify-center shadow-sm">
                                        <div className="relative group">
                                            <div className="size-48 rounded-3xl border-4 border-primary/20 p-2 bg-muted/30 shadow-2xl overflow-hidden relative group-hover:border-primary/50 transition-all">
                                                {user?.profile?.avatarUrl ? (
                                                    <Image
                                                        src={user.profile.avatarUrl}
                                                        alt="Profile"
                                                        width={192}
                                                        height={192}
                                                        className="w-full h-full object-cover rounded-2xl"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                                        <User className="size-16 text-primary/40" />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer rounded-2xl backdrop-blur-[2px]">
                                                    <span className="text-white text-xs font-bold uppercase tracking-widest">Change Avatar</span>
                                                </div>
                                            </div>
                                            {user?.skillTier && (
                                                <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-xl text-[10px] font-black shadow-lg uppercase tracking-widest border-2 border-card">
                                                    {user.skillTier}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold mb-1 font-heading">{formState.displayName || "Your Gamertag"}</h2>
                                            <p className="text-xs opacity-60 max-w-xs mx-auto">SVG, PNG or JPG. Recommended size 512x512px.</p>
                                        </div>
                                        <div className="w-full bg-muted/30 p-4 rounded-2xl border border-border/50 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="size-2 rounded-full bg-primary animate-pulse"></div>
                                                <div className="text-left">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider">Account Status</p>
                                                    <p className="text-xs font-medium text-primary">
                                                        {user?.emailVerified ? "Verified & Active" : "Email Not Verified"}
                                                    </p>
                                                </div>
                                            </div>
                                            {user?.emailVerified && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Linked Gaming Platforms */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                                <Link2 className="w-5 h-5 text-primary" />
                                                Gaming Platforms
                                            </h3>
                                            <span className="text-xs text-muted-foreground">
                                                {user?.gamingPlatformLinks?.length || 0} linked
                                            </span>
                                        </div>

                                        <div className="space-y-4">
                                            {user?.gamingPlatformLinks && user.gamingPlatformLinks.length > 0 ? (
                                                user.gamingPlatformLinks.map((link: GamingPlatformLink) => {
                                                    const config = platformConfig[link.platform];
                                                    const gameLabel = activeGameVersions.find((g) => g.code === link.gameVersion)?.name ?? link.gameVersion;
                                                    const IconComponent = config.icon;

                                                    return (
                                                        <div key={link.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30 hover:bg-muted/50 transition-colors group">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`size-10 ${config.color} rounded-xl flex items-center justify-center text-white shadow-sm`}>
                                                                    <IconComponent className="w-5 h-5" />
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <p className="text-sm font-bold">{config.name}</p>
                                                                        {link.verified && (
                                                                            <CheckCircle2 className="size-3.5 text-primary" />
                                                                        )}
                                                                    </div>
                                                                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-tighter">
                                                                        {link.platformId} • {gameLabel}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => setUnlinkPlatformConfirm({ linkId: link.id })}
                                                                disabled={isUnlinking}
                                                                className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="text-center py-8 text-muted-foreground">
                                                    <Gamepad2 className="size-12 mx-auto mb-3 opacity-30" />
                                                    <p className="text-sm font-medium">No platforms linked yet</p>
                                                    <p className="text-xs opacity-60">Link your gaming accounts to compete</p>
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => setShowLinkModal(true)}
                                            className="w-full py-3 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus className="size-4" />
                                            Link New Platform
                                        </button>
                                    </div>

                                    <div className="bg-card border border-border/50 p-6 rounded-2xl flex flex-col gap-6 shadow-sm">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <Link2 className="w-5 h-5 text-primary" />
                                            Linked Accounts
                                        </h3>
                                        <div className="space-y-3">
                                            {linkedAccountsConfig.map((account) => {
                                                const Icon = account.icon;
                                                const isConnected = user?.oauthAccounts?.some(
                                                    (oauth) => oauth.provider.toLowerCase() === account.id
                                                );
                                                const connectedAccount = user?.oauthAccounts?.find(
                                                    (oauth) => oauth.provider.toLowerCase() === account.id
                                                );

                                                return (
                                                    <div
                                                        key={account.id}
                                                        className={cn(
                                                            "relative overflow-hidden rounded-xl border p-3 transition-all duration-200",
                                                            isConnected
                                                                ? "bg-card border-border/50"
                                                                : "bg-muted/10 border-transparent hover:bg-muted/20 hover:border-border/30"
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className={cn(
                                                                    "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                                                                    isConnected ? account.color : "bg-muted text-muted-foreground"
                                                                )}>
                                                                    <Icon className="size-5" />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-sm font-bold leading-none">{account.name}</p>
                                                                    {isConnected && connectedAccount ? (
                                                                        <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
                                                                            {connectedAccount.username || connectedAccount.displayName}
                                                                        </p>
                                                                    ) : (
                                                                        <p className="mt-1 text-xs text-muted-foreground">Not connected</p>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {isConnected ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setUnlinkOAuthConfirm({ provider: account.id })}
                                                                    disabled={isUnlinkingOAuth}
                                                                    className="group flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-background text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                                                    title="Disconnect"
                                                                >
                                                                    {isUnlinkingOAuth ? (
                                                                        <Loader2 className="size-4 animate-spin" />
                                                                    ) : (
                                                                        <div className="relative">
                                                                            <CheckCircle2 className="size-4 text-green-500 transition-all group-hover:scale-0 group-hover:opacity-0" />
                                                                            <Trash2 className="absolute inset-0 size-4 scale-0 opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100" />
                                                                        </div>
                                                                    )}
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleOAuthConnect(account.id)}
                                                                    className={cn(
                                                                        "flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-bold uppercase tracking-wider transition-all",
                                                                        "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                                                                    )}
                                                                >
                                                                    Connect
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {user?.requiresPasswordSetup && (
                                            <div className="mt-4 pt-4 border-t border-border/50">
                                                <p className="text-xs text-muted-foreground mb-3">
                                                    Set a password so you can sign in with email if you unlink your social account.
                                                </p>
                                                <Link
                                                    href="/auth/set-password?redirect=/profile"
                                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-sm font-bold transition-colors"
                                                >
                                                    <Lock className="size-4" />
                                                    Set password
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    {/* Skill Tier Card */}
                                    {user?.skillTier ? (
                                        <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-sm">
                                            <h3 className="text-lg font-bold flex items-center gap-2 font-heading mb-4">
                                                <BarChart3 className="w-5 h-5 text-primary" />
                                                Skill Rating
                                            </h3>
                                            <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/20">
                                                <div className="size-16 bg-primary rounded-2xl flex items-center justify-center">
                                                    <span className="text-2xl font-black text-primary-foreground">
                                                        {user.skillTier.charAt(0)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-black text-lg">{user.skillTier}</p>
                                                    <p className="text-xs text-muted-foreground">Verified skill tier</p>
                                                </div>
                                            </div>
                                            <Link
                                                href="/profile/verify"
                                                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                                            >
                                                Request re-verification
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-sm">
                                            <h3 className="text-lg font-bold flex items-center gap-2 font-heading mb-4">
                                                <BarChart3 className="w-5 h-5 text-primary" />
                                                Skill Rating
                                            </h3>
                                            <p className="text-muted-foreground text-sm mb-4">
                                                Get verified to join tiered leagues and show your skill level.
                                            </p>
                                            <Link
                                                href="/profile/verify"
                                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:bg-primary/90 transition-all"
                                            >
                                                Get verified
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Stats CTA */}
                            <div className="mt-12">
                                <Link
                                    href="/stats"
                                    className="block bg-card border border-border/50 rounded-2xl p-6 shadow-sm hover:bg-muted/20 hover:border-primary/30 transition-colors group"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                                <BarChart3 className="size-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold font-heading group-hover:text-primary transition-colors">My Stats & Head-to-head</h3>
                                                <p className="text-sm text-muted-foreground">View career summary, performance by league, and head-to-head records.</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-primary uppercase tracking-wider group-hover:underline">View stats →</span>
                                    </div>
                                </Link>
                            </div>

                            {/* Getting started / Replay tutorial */}
                            <div className="mt-6">
                                <Link
                                    href="/getting-started"
                                    className="block bg-card border border-border/50 rounded-2xl p-6 shadow-sm hover:bg-muted/20 hover:border-primary/30 transition-colors group"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                                <BookOpen className="size-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold font-heading group-hover:text-primary transition-colors">Getting started</h3>
                                                <p className="text-sm text-muted-foreground">Replay the onboarding tutorial: league entry and platform features.</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-primary uppercase tracking-wider group-hover:underline">View guide →</span>
                                    </div>
                                </Link>
                            </div>

                            {/* Delete my account */}
                            <div className="mt-8 pt-8 border-t border-border/50">
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteAccountDialog(true)}
                                    className="w-full block bg-card border border-destructive/20 rounded-2xl p-6 shadow-sm hover:bg-destructive/5 transition-colors group text-left"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-center group-hover:bg-destructive/20 transition-colors">
                                                <Trash2 className="size-6 text-destructive" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold font-heading text-destructive group-hover:text-destructive/90 transition-colors">Delete my account</h3>
                                                <p className="text-sm text-muted-foreground">Permanently delete your account and all associated data.</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-destructive uppercase tracking-wider group-hover:underline">Delete →</span>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </main>

                <DashboardRightSidebar
                    isCollapsed={isRightCollapsed}
                    setIsCollapsed={setIsRightCollapsed}
                    isNewUser={isNewUser}
                    recentForm={recentForm}
                    personalStats={personalStats}
                />

                {/* Link Platform Modal */}
                {showLinkModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold font-heading">Link Gaming Platform</h3>
                                <button
                                    onClick={() => setShowLinkModal(false)}
                                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                                >
                                    <X className="size-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Platform</label>
                                    <select
                                        name="platform"
                                        value={linkFormState.platform}
                                        onChange={handleLinkInputChange}
                                        className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                    >
                                        <option value="">Select platform</option>
                                        <option value="PC">PC (EA App)</option>
                                        <option value="PS5">PlayStation 5</option>
                                        <option value="XBOX">Xbox</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Game Version</label>
                                    <select
                                        name="gameVersion"
                                        value={linkFormState.gameVersion}
                                        onChange={handleLinkInputChange}
                                        className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                    >
                                        <option value="">Select game version</option>
                                        {activeGameVersions.map((gv) => (
                                            <option key={gv.id} value={gv.code}>{gv.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                        {linkFormState.platform === "PS5" ? "PSN ID" : linkFormState.platform === "XBOX" ? "Xbox Gamertag" : "EA ID"}
                                    </label>
                                    <input
                                        name="platformId"
                                        value={linkFormState.platformId}
                                        onChange={handleLinkInputChange}
                                        className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium"
                                        type="text"
                                        placeholder="Enter your gaming ID"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowLinkModal(false)}
                                    className="flex-1 py-3 rounded-xl border border-border font-bold hover:bg-muted transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleLinkPlatform}
                                    disabled={isLinking}
                                    className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isLinking ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <Link2 className="size-4" />
                                    )}
                                    Link Platform
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Unlink platform confirm */}
                <Dialog open={!!unlinkPlatformConfirm} onOpenChange={(open) => !open && setUnlinkPlatformConfirm(null)}>
                    <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-heading">Unlink platform?</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to unlink this gaming platform? You can link it again later from your profile.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0 pt-4">
                            <Button type="button" variant="outline" onClick={() => setUnlinkPlatformConfirm(null)} className="rounded-xl">
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isUnlinking}
                                onClick={handleUnlinkPlatformConfirm}
                                className="rounded-xl"
                            >
                                {isUnlinking ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Unlink
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* OAuth linking error popup (e.g. account already linked to another user) */}
                <Dialog open={!!oauthLinkError} onOpenChange={(open) => !open && setOauthLinkError(null)}>
                    <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-heading flex items-center gap-2">
                                <AlertCircle className="size-5 text-destructive shrink-0" />
                                Linking failed
                            </DialogTitle>
                            <DialogDescription asChild>
                                <p className="pt-1 text-muted-foreground">{oauthLinkError}</p>
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="pt-4">
                            <Button type="button" onClick={() => setOauthLinkError(null)} className="rounded-xl">
                                OK
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete account confirmation */}
                <Dialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
                    <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-heading">Delete your account?</DialogTitle>
                            <DialogDescription asChild>
                                <div className="pt-1 text-muted-foreground text-sm space-y-2">
                                    <p className="font-medium text-foreground">The following will be permanently removed:</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Profile information (display name, avatar, bio)</li>
                                        <li>Email and account credentials</li>
                                        <li>Linked accounts (Twitch, Discord, EA, PSN, Steam)</li>
                                        <li>Gaming platform links</li>
                                        <li>League registrations and participation</li>
                                        <li>Skill verifications</li>
                                        <li>Wallet balance and transaction history</li>
                                    </ul>
                                    <p className="pt-2">
                                        Your account will be permanently deleted after 7 days. You can sign in within 7 days to cancel the deletion.
                                    </p>
                                </div>
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0 pt-4">
                            <Button type="button" variant="outline" onClick={() => setShowDeleteAccountDialog(false)} className="rounded-xl">
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isRequestingDeletion}
                                onClick={async () => {
                                    try {
                                        await requestDeletion().unwrap();
                                        dispatch(apiSlice.util.invalidateTags(["User"]));
                                        toast.success("Account deletion requested", {
                                            description: "You can sign in within 7 days to cancel the deletion.",
                                        });
                                        setShowDeleteAccountDialog(false);
                                        clearTokensAndRedirect();
                                    } catch {
                                        toast.error("Failed to request account deletion");
                                    }
                                }}
                                className="rounded-xl"
                            >
                                {isRequestingDeletion ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Delete my account
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Disconnect linked account confirm */}
                <Dialog open={!!unlinkOAuthConfirm} onOpenChange={(open) => !open && setUnlinkOAuthConfirm(null)}>
                    <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-heading">
                                Disconnect {unlinkOAuthConfirm ? linkedAccountsConfig.find((a) => a.id === unlinkOAuthConfirm.provider)?.name ?? unlinkOAuthConfirm.provider : ""}?
                            </DialogTitle>
                            <DialogDescription>
                                This account will be removed from your profile. You can connect it again later.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0 pt-4">
                            <Button type="button" variant="outline" onClick={() => setUnlinkOAuthConfirm(null)} className="rounded-xl">
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isUnlinkingOAuth}
                                onClick={handleUnlinkOAuthConfirm}
                                className="rounded-xl"
                            >
                                {isUnlinkingOAuth ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                Disconnect
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </RouteGuard>
    );
};

export default Profile;
