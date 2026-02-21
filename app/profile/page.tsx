"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Fingerprint, CheckCircle2, Link2,
    Gamepad2, BarChart3, User,
    Save, Loader2, AlertCircle, Trash2, Plus, X, Monitor,
    Twitch, Github, Youtube, Mail, Globe, MessageSquare, PlayCircle
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { format } from "date-fns";
import { DatePicker } from "@/components/ui/date-picker";
import {
    useGetMeQuery,
    useUpdateProfileMutation,
    useLinkPlatformMutation,
    useUnlinkPlatformMutation,
    type Platform,
    type GameVersion,
    type Gender,
    type GamingPlatformLink
} from "@/lib/redux/features/users/usersApiSlice";
import { useGetMyStatisticsQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardRightSidebar } from "@/components/dashboard/DashboardRightSidebar";
import { toast } from "sonner";

const liveStreams = [
    {
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=225&fit=crop",
        title: "Grand Finals: SniperElite vs DarkKnight",
        channel: "oneVone Elite League",
        viewers: "1.2k",
    },
    {
        image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=400&h=225&fit=crop",
        title: "FC 25 Meta Tactics Tutorial - Live",
        channel: "Coach_Zizou",
        viewers: "850",
    },
    {
        image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=225&fit=crop",
        title: "Global Qualifier: Group Stage A",
        channel: "oneVone Play Official",
        viewers: "3.4k",
    },
];

const recentForm = ["W", "W", "L", "W", "W"];

// Platform display configurations
const platformConfig: Record<Platform, { name: string; color: string; icon: typeof Gamepad2 }> = {
    PC: { name: "PC (EA App)", color: "bg-blue-600", icon: Monitor },
    PS5: { name: "PlayStation 5", color: "bg-blue-500", icon: Gamepad2 },
    XBOX: { name: "Xbox", color: "bg-green-600", icon: Gamepad2 },
};

const gameVersionConfig: Record<GameVersion, { name: string; short: string }> = {
    FC25: { name: "EA FC 25", short: "FC25" },
    FC26: { name: "EA FC 26", short: "FC26" },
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
    preferredGameVersion: GameVersion | "";
    phone: string;
    dob: string;
    gender: Gender | "";
}

interface LinkPlatformFormState {
    platform: Platform | "";
    platformId: string;
    gameVersion: GameVersion | "";
}

const Profile = () => {


    // Fetch current user data
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: myStats = [] } = useGetMyStatisticsQuery(undefined, { pollingInterval: 30_000 });
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const [linkPlatform, { isLoading: isLinking }] = useLinkPlatformMutation();
    const [unlinkPlatform, { isLoading: isUnlinking }] = useUnlinkPlatformMutation();

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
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
    const [linkFormState, setLinkFormState] = useState<LinkPlatformFormState>({
        platform: "",
        platformId: "",
        gameVersion: "",
    });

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
                gameVersion: linkFormState.gameVersion as GameVersion,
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

    // Unlink a platform
    const handleUnlinkPlatform = async (linkId: string) => {
        if (!confirm("Are you sure you want to unlink this platform?")) return;

        try {
            await unlinkPlatform(linkId).unwrap();

            toast.success("Platform Unlinked", {
                description: "The gaming platform has been removed from your profile.",
            });
        } catch (error: any) {
            toast.error("Unlink Failed", {
                description: error?.data?.message || "Failed to unlink platform.",
            });
        }
    };

    // Handle OAuth connection
    const handleOAuthConnect = (provider: string) => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const backendUrl = `${baseUrl}/api/v1`;
        const redirectUrl = `${window.location.origin}/profile`;

        // Get the current user's token for account linking
        const token = localStorage.getItem('token');

        // Redirect to backend OAuth endpoint with token for linking
        const params = new URLSearchParams({
            redirect: redirectUrl,
            ...(token && { linkToken: token }), // Pass token if user is logged in
        });

        window.location.href = `${backendUrl}/auth/${provider}?${params.toString()}`;
    };

    const careerStats = useMemo(() => {
        const totalMatches = myStats.reduce((acc, s) => acc + s.matchesPlayed, 0);
        const totalWins = myStats.reduce((acc, s) => acc + s.wins, 0);
        const totalGoals = myStats.reduce((acc, s) => acc + s.goalsFor, 0);
        const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 1000) / 10 : 0;
        const goalsPerGame = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(1) : "0";
        const leaguesOrSeasons = new Set(myStats.map((s) => s.leagueId)).size;
        return [
            { label: "Lifetime Wins", value: totalWins.toLocaleString(), sub: totalMatches > 0 ? `${totalMatches} matches` : "No matches yet", subColor: "text-muted-foreground" },
            { label: "Total Goals", value: totalGoals.toLocaleString(), sub: totalMatches > 0 ? `${goalsPerGame} Goals / Game` : "—", subColor: "text-muted-foreground" },
            { label: "Leagues", value: String(leaguesOrSeasons), sub: "Leagues played", subColor: "text-primary" },
            { label: "Win Rate", value: String(winRate), suffix: "%", progress: Math.round(winRate) },
        ];
    }, [myStats]);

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
                            {/* Page Heading */}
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
                                                    <option value="">All (FC25 & FC26)</option>
                                                    <option value="FC25">{gameVersionConfig.FC25.name}</option>
                                                    <option value="FC26">{gameVersionConfig.FC26.name}</option>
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
                                                    const gameConfig = gameVersionConfig[link.gameVersion];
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
                                                                        {link.platformId} • {gameConfig.short}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => handleUnlinkPlatform(link.id)}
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

                                    {/* Linked Social Accounts Section */}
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
                                                    <div key={account.id} className={`flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-transparent ${account.borderColor} hover:bg-muted/40 transition-all cursor-pointer group`}>
                                                        <div className="flex items-center gap-3">
                                                            <div className={`size-8 rounded-lg flex items-center justify-center ${account.color}`}>
                                                                <Icon className="size-4" />
                                                            </div>
                                                            <div>
                                                                <span className="text-sm font-bold">{account.name}</span>
                                                                {isConnected && connectedAccount && (
                                                                    <p className="text-[10px] text-muted-foreground">
                                                                        {connectedAccount.username || connectedAccount.displayName}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {isConnected ? (
                                                            <div className="flex items-center gap-2">
                                                                <CheckCircle2 className="size-4 text-green-500" />
                                                                <span className="px-3 py-1.5 text-[10px] uppercase font-black tracking-wider rounded-lg bg-green-500/10 text-green-500">
                                                                    Connected
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleOAuthConnect(account.id)}
                                                                className="px-3 py-1.5 text-[10px] uppercase font-black tracking-wider rounded-lg bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                                                            >
                                                                Connect
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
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

                            {/* Career Summary Section */}
                            <div className="mt-12">
                                <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-sm">
                                    <div className="bg-primary/5 px-8 py-5 border-b border-border/50 flex justify-between items-center">
                                        <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                            <BarChart3 className="w-5 h-5 text-primary" />
                                            Career Summary
                                        </h3>
                                        <div className="flex gap-4">
                                            <div className="flex items-center gap-1.5 bg-primary/20 px-3 py-1 rounded-full border border-primary/20">
                                                <span className="size-1.5 rounded-full bg-primary"></span>
                                                <span className="text-[10px] font-black uppercase tracking-wider">
                                                    {user?.skillTier || "Unranked"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border/50">
                                        {careerStats.map((stat, i) => (
                                            <div key={i} className="p-10 text-center hover:bg-muted/10 transition-colors">
                                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">{stat.label}</p>
                                                <div className="flex items-baseline justify-center gap-1 mb-2">
                                                    <p className={`text-5xl font-black font-heading ${i === 0 ? 'text-primary' : ''}`}>{stat.value}</p>
                                                    {stat.suffix && <p className="text-2xl font-bold opacity-30">{stat.suffix}</p>}
                                                </div>
                                                {stat.sub && (
                                                    <p className={cn(
                                                        "text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg inline-block",
                                                        stat.subColor.includes("green") ? "bg-green-500/10" : i === 2 ? "bg-primary/10" : "bg-muted"
                                                    )}>
                                                        {stat.sub}
                                                    </p>
                                                )}
                                                {stat.progress && (
                                                    <div className="w-full h-2 bg-muted rounded-full mt-6 overflow-hidden">
                                                        <div className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" style={{ width: `${stat.progress}%` }}></div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {!isAdmin && (
                    <DashboardRightSidebar
                        isCollapsed={isRightCollapsed}
                        setIsCollapsed={setIsRightCollapsed}
                        isNewUser={isNewUser}
                        liveStreams={liveStreams}
                        recentForm={recentForm}
                    />
                )}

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
                                        <option value="FC25">EA FC 25</option>
                                        <option value="FC26">EA FC 26</option>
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
            </div>
        </RouteGuard>
    );
};

export default Profile;
