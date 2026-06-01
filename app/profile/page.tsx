"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import {
    Fingerprint, CheckCircle2, Link2, Lock,
    Gamepad2, BarChart3, User,
    Save, Loader2, AlertCircle, Trash2, Plus, X, Monitor,
    Twitch, Github, Youtube, Mail, Globe, MessageSquare, PlayCircle,
    BookOpen, Check, ChevronsUpDown, ExternalLink,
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
import { useGetMyVerificationsQuery } from "@/lib/redux/features/skillVerification/skillVerificationApiSlice";
import { useGetMyMatchHistoryQuery, useGetMyCombinedStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { getAccessToken, clearTokensAndRedirect } from "@/lib/redux/api/apiSlice";
import { cn } from "@/lib/utils";
import { getBrowserTimezone, getSupportedTimezones } from "@/lib/utils/date-time";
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
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { AvatarEditorDialog } from "@/components/profile/AvatarEditorDialog";
import { twitchDashboardStreamSettingsUrl } from "@/lib/twitch";
import { showTwitchVodSetupToast } from "@/components/twitch/showTwitchVodSetupToast";
import { StreamSetupCheckCard } from "@/components/profile/StreamSetupCheckCard";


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
        id: 'youtube',
        name: 'YouTube',
        icon: Youtube,
        color: 'text-[#FF0000] bg-[#FF0000]/10',
        borderColor: 'hover:border-[#FF0000]',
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
    timezone: string;
    phone: string;
    dob: string;
    gender: Gender | "";
}

interface LinkPlatformFormState {
    platform: Platform | "";
    platformId: string;
    gameVersion: string;
}

const ProfileContent = () => {


    // Fetch current user data
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: user, isLoading: isUserLoading, refetch: refetchUser } = useGetMeQuery();
    const { data: myVerifications = [] } = useGetMyVerificationsQuery(undefined, { skip: !user });
    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const { data: myMatchHistory } = useGetMyMatchHistoryQuery({ limit: 5 }, { skip: !user });
    const { data: combinedStats } = useGetMyCombinedStatisticsQuery(undefined, { skip: !user });
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const [linkPlatform, { isLoading: isLinking }] = useLinkPlatformMutation();
    const [unlinkPlatform, { isLoading: isUnlinking }] = useUnlinkPlatformMutation();
    const [unlinkOAuth, { isLoading: isUnlinkingOAuth }] = useUnlinkOAuthMutation();
    const [requestDeletion, { isLoading: isRequestingDeletion }] = useRequestDeletionMutation();
    const dispatch = useDispatch();

    const isNewUser = !user?.profile?.displayName;

    const hasUsedSkillVerificationRequest = useMemo(
        () => myVerifications.some((v) => v.source === "USER_SUBMISSION"),
        [myVerifications],
    );
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [isRightCollapsed, setIsRightCollapsed] = useState(true);

    // Form state — timezone must start empty to avoid SSR/client mismatch;
    // the useEffect below populates it from the user profile or browser.
    const [formState, setFormState] = useState<ProfileFormState>({
        firstName: "",
        lastName: "",
        displayName: "",
        bio: "",
        preferredGameVersion: "",
        timezone: "",
        phone: "",
        dob: "",
        gender: "",
    });

    useEffect(() => {
        if (!user) {
            setFormState((prev) => prev.timezone ? prev : { ...prev, timezone: getBrowserTimezone() });
        }
    }, [user]);

    // Link platform modal state
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [unlinkPlatformConfirm, setUnlinkPlatformConfirm] = useState<{ linkId: string } | null>(null);
    const [unlinkOAuthConfirm, setUnlinkOAuthConfirm] = useState<{ provider: string } | null>(null);
    const [oauthLinkError, setOauthLinkError] = useState<string | null>(null);
    const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false);
    const [showAvatarEditor, setShowAvatarEditor] = useState(false);
    const [linkFormState, setLinkFormState] = useState<LinkPlatformFormState>({
        platform: "",
        platformId: "",
        gameVersion: "",
    });
    const [timezoneOpen, setTimezoneOpen] = useState(false);
    const [activeHash, setActiveHash] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setActiveHash(window.location.hash);
            const onHashChange = () => setActiveHash(window.location.hash);
            window.addEventListener("hashchange", onHashChange);
            return () => window.removeEventListener("hashchange", onHashChange);
        }
    }, []);

    const recentForm = useMemo(() => {
        if (!myMatchHistory || !Array.isArray(myMatchHistory) || myMatchHistory.length === 0) return [];
        return myMatchHistory.slice(0, 5).map((h) => (h.result === "win" ? "W" : h.result === "loss" ? "L" : "D"));
    }, [myMatchHistory]);
    const timezoneOptions = useMemo(() => getSupportedTimezones(), []);
    const personalStats = useMemo(() => {
        if (!combinedStats) return null;
        return { matchesPlayed: combinedStats.matchesPlayed, winRate: combinedStats.winRate };
    }, [combinedStats]);

    // Handle OAuth callback query params (linked=success or error)
    useEffect(() => {
        const linked = searchParams.get("linked");
        const errorMsg = searchParams.get("error");
        const provider = searchParams.get("provider");
        if (linked === "success") {
            const providerLabel =
                provider === "youtube"
                    ? "YouTube"
                    : provider
                      ? provider.charAt(0).toUpperCase() + provider.slice(1)
                      : "";
            toast.success("Account linked", {
                description: providerLabel
                    ? `${providerLabel} has been linked successfully.`
                    : "Your account has been linked successfully.",
            });
            const twitchLogin = searchParams.get("twitchLogin");
            if (provider === "twitch" && twitchLogin) {
                showTwitchVodSetupToast(twitchLogin);
            }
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
                timezone: user.profile?.timezone || getBrowserTimezone(),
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
            if (formState.timezone) updateData.timezone = formState.timezone;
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

    // Handle OAuth connection (account linking via POST — no JWT in URL)
    const handleOAuthConnect = async (provider: string) => {
        const redirectUrl = `${window.location.origin}/profile`;
        const token = getAccessToken();
        if (!token) {
            toast.error("Sign in required", {
                description: "Please sign in again to link an account.",
            });
            return;
        }
        try {
            const res = await fetch("/api/v1/auth/oauth/link-session", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    provider,
                    redirect: redirectUrl,
                }),
            });
            const json = (await res.json()) as {
                status?: boolean;
                message?: string;
                data?: { authorizationUrl: string };
            };
            if (!res.ok || !json.status || !json.data?.authorizationUrl) {
                throw new Error(json.message || "Could not start OAuth linking");
            }
            window.location.href = json.data.authorizationUrl;
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : "Could not start account linking";
            toast.error("Link failed", { description: msg });
        }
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

                    <div className="p-6 md:p-10 lg:p-12 flex flex-1 justify-center">
                        <div className="flex flex-col max-w-[1000px] flex-1 w-full mx-auto relative z-10">
                            {/* Page Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-black font-heading tracking-tight">Account Settings</h1>
                                    <p className="text-muted-foreground mt-2 font-medium">Manage your identity, gaming profiles, and linked accounts.</p>
                                </div>
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={isUpdating}
                                    className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 h-14 px-10 rounded-full bg-primary text-primary-foreground font-black hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 text-sm uppercase tracking-wider border-2 border-primary-foreground/10"
                                >
                                    {isUpdating ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
                                    Save Changes
                                </button>
                            </div>

                            <div className="space-y-12 pb-24">
                                {/* Profile Picture & Public Info */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-foreground">Public Profile</h2>
                                        <p className="text-sm text-muted-foreground font-medium">This information will be displayed publicly to other players.</p>
                                        {user?.id ? (
                                            <Button asChild variant="outline" className="mt-3 rounded-xl font-bold">
                                                <Link href={`/players/${user.id}`}>
                                                    View Public Profile
                                                </Link>
                                            </Button>
                                        ) : null}
                                    </div>
                                    <div className="lg:w-2/3 space-y-6">
                                        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start shadow-sm">
                                            {/* Avatar */}
                                            <div className="flex flex-col items-center gap-4 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAvatarEditor(true)}
                                                    className="relative group/avatar cursor-pointer rounded-full border-0 bg-transparent p-0 text-left"
                                                >
                                                    <div className="size-32 rounded-full border-4 border-background bg-muted/50 shadow-xl overflow-hidden relative ring-2 ring-border/50 group-hover/avatar:ring-primary/50 transition-all">
                                                        <ProfileAvatar
                                                            avatarUrl={user?.profile?.avatarUrl}
                                                            label={user?.profile?.displayName || user?.email || "Player"}
                                                            className="size-full rounded-full"
                                                            fallbackClassName="size-full bg-gradient-to-br from-primary/10 to-primary/5 text-3xl text-primary/70"
                                                        />
                                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex flex-col items-center justify-center transition-all backdrop-blur-sm gap-1 pointer-events-none">
                                                            <User className="size-5 text-white" />
                                                            <span className="text-white text-[10px] font-bold uppercase tracking-widest">Update</span>
                                                        </div>
                                                    </div>
                                                    {user?.skillTier && (
                                                        <div className="absolute bottom-0 right-0 bg-primary text-primary-foreground px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-4 border-background shadow-sm">
                                                            Tier {user.skillTier}
                                                        </div>
                                                    )}
                                                </button>
                                                {!isNewUser && (
                                                    <p className="text-xs font-bold text-muted-foreground tabular-nums">
                                                        {(user?.rankPoints ?? 0).toLocaleString()} rank pts
                                                    </p>
                                                )}
                                            </div>

                                            {/* Inputs */}
                                            <div className="flex-1 w-full space-y-5">
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">EA / PSN ID</label>
                                                    <input
                                                        name="displayName"
                                                        value={formState.displayName}
                                                        onChange={handleInputChange}
                                                        className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all"
                                                        placeholder="Your Gamertag"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Bio</label>
                                                    <textarea
                                                        name="bio"
                                                        value={formState.bio}
                                                        onChange={handleInputChange}
                                                        rows={4}
                                                        className="w-full rounded-xl border-2 border-border/50 bg-background p-4 text-sm font-medium focus:border-primary focus:ring-0 transition-all resize-none"
                                                        placeholder="Tell others about yourself..."
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <hr className="border-border/30" />

                                {/* Personal Details */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-foreground">Personal Details</h2>
                                        <p className="text-sm text-muted-foreground font-medium">Manage your private information and preferences.</p>
                                    </div>
                                    <div className="lg:w-2/3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">First Name</label>
                                                <input
                                                    name="firstName"
                                                    value={formState.firstName}
                                                    onChange={handleInputChange}
                                                    className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all"
                                                    placeholder="John"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Last Name</label>
                                                <input
                                                    name="lastName"
                                                    value={formState.lastName}
                                                    onChange={handleInputChange}
                                                    className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all"
                                                    placeholder="Doe"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                                                <input
                                                    name="phone"
                                                    value={formState.phone}
                                                    onChange={handleInputChange}
                                                    className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all"
                                                    placeholder="+1 234 567 8900"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Date of Birth</label>
                                                <DatePicker
                                                    date={formState.dob ? (() => { const [y, m, d] = formState.dob.split('-').map(Number); return new Date(y, m - 1, d); })() : undefined}
                                                    setDate={(date) => { const formatted = date ? format(date, "yyyy-MM-dd") : ""; setFormState(prev => ({ ...prev, dob: formatted })); }}
                                                    placeholder="Select date"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Gender</label>
                                                <select
                                                    name="gender"
                                                    value={formState.gender}
                                                    onChange={handleInputChange}
                                                    className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Select gender</option>
                                                    <option value="MALE">Male</option>
                                                    <option value="FEMALE">Female</option>
                                                    <option value="OTHER">Other</option>
                                                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                                                </select>
                                            </div>
                                            <div id="game-version" className="flex flex-col gap-2 scroll-mt-24 relative">
                                                {activeHash === "#game-version" && (
                                                    <div className="absolute -top-12 left-10 z-10 animate-bounce pointer-events-none flex flex-col items-center">
                                                        <div className="bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg mb-2 shadow-lg shadow-primary/20 whitespace-nowrap">
                                                            Select version
                                                        </div>
                                                        <div className="w-0.5 h-6 bg-gradient-to-b from-primary to-transparent" />
                                                    </div>
                                                )}
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Preferred Game</label>
                                                <select
                                                    name="preferredGameVersion"
                                                    value={formState.preferredGameVersion}
                                                    onChange={handleInputChange}
                                                    className={cn(
                                                        "w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all appearance-none cursor-pointer",
                                                        activeHash === "#game-version" && "ring-4 ring-primary/30 border-primary",
                                                    )}
                                                >
                                                    <option value="">All Versions</option>
                                                    {activeGameVersions.map((gv) => (
                                                        <option key={gv.id} value={gv.code}>{gv.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Timezone</label>
                                                <Popover open={timezoneOpen} onOpenChange={setTimezoneOpen}>
                                                    <PopoverTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            aria-expanded={timezoneOpen}
                                                            className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold hover:bg-background hover:border-primary focus:border-primary focus:ring-0 transition-all justify-between"
                                                        >
                                                            {formState.timezone
                                                                ? timezoneOptions.find((tz) => tz === formState.timezone)?.replace(/_/g, ' ')
                                                                : "Select timezone..."}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-[300px] p-0" align="start">
                                                        <Command>
                                                            <CommandInput placeholder="Search timezone..." />
                                                            <CommandList>
                                                                <CommandEmpty>No timezone found.</CommandEmpty>
                                                                <CommandGroup>
                                                                    {timezoneOptions.map((timezone) => (
                                                                        <CommandItem
                                                                            key={timezone}
                                                                            value={timezone.replace(/_/g, ' ')}
                                                                            onSelect={() => {
                                                                                setFormState(prev => ({ ...prev, timezone }));
                                                                                setTimezoneOpen(false);
                                                                            }}
                                                                        >
                                                                            <Check
                                                                                className={cn(
                                                                                    "mr-2 h-4 w-4",
                                                                                    formState.timezone === timezone ? "opacity-100" : "opacity-0"
                                                                                )}
                                                                            />
                                                                            {timezone.replace(/_/g, ' ')}
                                                                        </CommandItem>
                                                                    ))}
                                                                </CommandGroup>
                                                            </CommandList>
                                                        </Command>
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <hr className="border-border/30" />

                                {/* Gaming Platforms */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-foreground">Gaming Platforms</h2>
                                        <p className="text-sm text-muted-foreground font-medium">Link your platform accounts to participate in tournaments and leagues.</p>
                                    </div>
                                    <div className="lg:w-2/3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm">
                                        <div className="space-y-4">
                                            {user?.gamingPlatformLinks && user.gamingPlatformLinks.length > 0 ? (
                                                user.gamingPlatformLinks.map((link: GamingPlatformLink) => {
                                                    const config = platformConfig[link.platform];
                                                    const gameLabel = activeGameVersions.find((g) => g.code === link.gameVersion)?.name ?? link.gameVersion;
                                                    const IconComponent = config.icon;
                                                    return (
                                                        <div key={link.id} className="flex items-center justify-between p-4 rounded-xl border-2 border-border/50 bg-background/50 hover:border-primary/30 transition-colors group">
                                                            <div className="flex items-center gap-4">
                                                                <div className={cn("size-12 rounded-lg flex items-center justify-center text-white shadow-sm", config.color)}>
                                                                    <IconComponent className="size-6" />
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <p className="font-bold text-base">{config.name}</p>
                                                                        {link.verified && <CheckCircle2 className="size-4 text-emerald-500" />}
                                                                    </div>
                                                                    <p className="text-xs font-medium text-muted-foreground mt-0.5">
                                                                        {link.platformId} <span className="mx-1 opacity-50">•</span> {gameLabel}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => setUnlinkPlatformConfirm({ linkId: link.id })}
                                                                className="size-10 flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="text-center py-10 rounded-xl border-2 border-dashed border-border/50 bg-muted/5">
                                                    <Gamepad2 className="size-10 mx-auto mb-3 text-muted-foreground/30" />
                                                    <p className="text-sm font-bold text-foreground">No platforms linked</p>
                                                    <p className="text-xs text-muted-foreground mt-1">Connect your gaming accounts to start competing.</p>
                                                </div>
                                            )}
                                            <button
                                                onClick={() => setShowLinkModal(true)}
                                                className="w-full mt-2 h-14 rounded-xl border-2 border-dashed border-primary/30 hover:border-primary bg-primary/5 hover:bg-primary/10 text-primary font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                                            >
                                                <Plus className="size-5" />
                                                Link New Platform
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <hr className="border-border/30" />

                                {/* Linked Accounts (OAuth) */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-foreground">Linked Connections</h2>
                                        <p className="text-sm text-muted-foreground font-medium">Connect social and external accounts for faster login and identity verification.</p>
                                    </div>
                                    <div className="lg:w-2/3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm">
                                        <div className="space-y-3">
                                            {linkedAccountsConfig.map((account) => {
                                                const Icon = account.icon;
                                                const isConnected = user?.oauthAccounts?.some(oauth => oauth.provider.toLowerCase() === account.id);
                                                const connectedAccount = user?.oauthAccounts?.find(oauth => oauth.provider.toLowerCase() === account.id);
                                                return (
                                                    <div key={account.id} className={cn("flex items-center justify-between p-4 rounded-xl border-2 transition-all", isConnected ? "border-border/50 bg-background/50 shadow-sm" : "border-transparent bg-muted/10 hover:bg-muted/20")}>
                                                        <div className="flex items-center gap-4">
                                                            <div className={cn("size-10 rounded-lg flex items-center justify-center shadow-sm", isConnected ? account.color : "bg-background border border-border/50 text-muted-foreground")}>
                                                                <Icon className="size-5" />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-sm">{account.name}</p>
                                                                <p className="text-xs font-medium text-muted-foreground mt-0.5">
                                                                    {isConnected && connectedAccount ? (connectedAccount.username || connectedAccount.displayName) : "Not connected"}
                                                                </p>
                                                                {isConnected &&
                                                                    connectedAccount?.username &&
                                                                    account.id === "twitch" && (
                                                                        <a
                                                                            href={twitchDashboardStreamSettingsUrl(
                                                                                connectedAccount.username,
                                                                            )}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="inline-flex items-center gap-1 mt-1.5 text-xs font-bold text-primary hover:underline"
                                                                        >
                                                                            <ExternalLink className="size-3 shrink-0" />
                                                                            Stream & VOD settings
                                                                        </a>
                                                                    )}
                                                            </div>
                                                        </div>
                                                        {isConnected ? (
                                                            <button
                                                                onClick={() => setUnlinkOAuthConfirm({ provider: account.id })}
                                                                disabled={isUnlinkingOAuth}
                                                                className="h-9 px-4 rounded-lg border border-border/50 hover:border-destructive hover:text-destructive hover:bg-destructive/10 text-xs font-bold transition-colors"
                                                            >
                                                                Disconnect
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleOAuthConnect(account.id)}
                                                                className="h-9 px-4 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground text-xs font-bold transition-colors"
                                                            >
                                                                Connect
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {user?.requiresPasswordSetup && (
                                            <div className="mt-6 p-5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-4">
                                                <AlertCircle className="size-5 text-amber-500 shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-bold text-amber-600 dark:text-amber-500 mb-1">Password Required</p>
                                                    <p className="text-xs text-muted-foreground mb-4">Set a password so you can sign in with email if you disconnect your social accounts.</p>
                                                    <Link href="/auth/set-password?redirect=/profile" className="inline-flex h-9 px-5 items-center justify-center rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors shadow-sm">
                                                        Set Password
                                                    </Link>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <hr className="border-border/30" />

                                {/* Pre-match streaming readiness check — players can run this
                                    outside of an actual match to verify Twitch + VOD setup
                                    before kickoff, addressing the recurring "stream not live"
                                    no-show feedback. */}
                                <StreamSetupCheckCard />

                                <hr className="border-border/30" />

                                {/* Security & Verification */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-foreground">Security & Verification</h2>
                                        <p className="text-sm text-muted-foreground font-medium">
                                            Manage your account status{hasUsedSkillVerificationRequest ? "" : " and one-time skill verification"}.
                                        </p>
                                    </div>
                                    <div className="lg:w-2/3 flex flex-col gap-6">
                                        {/* Email Verification */}
                                        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 flex items-center justify-between shadow-sm">
                                            <div className="flex flex-col gap-1">
                                                <p className="font-bold text-sm">Account Email</p>
                                                <p className="text-xs font-medium text-muted-foreground">{user?.email}</p>
                                            </div>
                                            <div className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2", user?.emailVerified ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20")}>
                                                {user?.emailVerified ? (
                                                    <><CheckCircle2 className="size-3.5" /> Verified</>
                                                ) : (
                                                    <><AlertCircle className="size-3.5" /> Unverified</>
                                                )}
                                            </div>
                                        </div>

                                        {/* One-time skill verification — hidden after user has submitted their lifetime request */}
                                        {!hasUsedSkillVerificationRequest && (
                                            <div id="skill-verification" className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm scroll-mt-24 relative">
                                                {activeHash === "#skill-verification" && (
                                                    <div className="absolute -top-14 left-6 z-10 animate-bounce pointer-events-none flex flex-col items-center">
                                                        <div className="bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg mb-2 shadow-lg shadow-primary/20 whitespace-nowrap">
                                                            Action required
                                                        </div>
                                                        <div className="w-0.5 h-6 bg-gradient-to-b from-primary to-transparent" />
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2 mb-4">
                                                    <BarChart3 className="size-5 text-primary" />
                                                    <p className="font-bold text-base">Skill verification</p>
                                                </div>
                                                <p className="text-sm font-medium text-muted-foreground mb-5">
                                                    Submit a one-time screenshot for admin review. Your competitive rank and points still grow from league play; see your rank in the sidebar.
                                                </p>
                                                <Link
                                                    href="/profile/verify"
                                                    className={cn(
                                                        "inline-flex h-12 px-6 items-center justify-center rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold transition-all shadow-sm",
                                                        activeHash === "#skill-verification" && "ring-4 ring-primary/30 scale-[1.02]",
                                                    )}
                                                >
                                                    Get Verified
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <hr className="border-border/30" />

                                {/* Danger Zone */}
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-2">
                                        <h2 className="text-lg font-bold font-heading text-destructive">Danger Zone</h2>
                                        <p className="text-sm text-muted-foreground font-medium">Irreversible and destructive actions.</p>
                                    </div>
                                    <div className="lg:w-2/3 bg-destructive/5 border border-destructive/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
                                        <div>
                                            <h3 className="font-bold text-destructive text-base mb-1">Delete Account</h3>
                                            <p className="text-xs font-medium text-muted-foreground">Permanently remove your account and all associated data from OnevOne Studios.</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowDeleteAccountDialog(true)}
                                            className="h-12 px-6 rounded-xl bg-destructive hover:bg-destructive/90 text-white text-sm font-bold transition-colors shrink-0 shadow-sm"
                                        >
                                            Delete Account
                                        </button>
                                    </div>
                                </div>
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
                                        className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all appearance-none cursor-pointer"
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
                                        className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all appearance-none cursor-pointer"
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
                                        className="w-full h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all"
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

                <AvatarEditorDialog open={showAvatarEditor} onOpenChange={setShowAvatarEditor} />

                {/* Delete account confirmation */}
                <Dialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
                    <DialogContent className="max-w-md bg-card border-border/50 shadow-xl rounded-2xl p-6">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-heading">Delete your account?</DialogTitle>
                            <DialogDescription asChild>
                                <div className="pt-1 text-muted-foreground text-sm space-y-2">
                                    <p className="font-medium text-foreground">The following will be permanently removed:</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Profile information (EA / PSN ID, avatar, bio)</li>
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

export default function Profile() {
    return (
        <Suspense fallback={null}>
            <ProfileContent />
        </Suspense>
    );
}
