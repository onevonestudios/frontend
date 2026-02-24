"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Fingerprint, CheckCircle2, User, Save, Loader2, ShieldCheck } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { format } from "date-fns";
import { DatePicker } from "@/components/ui/date-picker";
import {
    useGetMeQuery,
    useUpdateProfileMutation,
    type Gender,
    type UpdateProfileRequest,
} from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { toast } from "sonner";

interface AdminProfileFormState {
    firstName: string;
    lastName: string;
    displayName: string;
    phone: string;
    dob: string;
    gender: Gender | "";
}

export default function AdminProfilePage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const [formState, setFormState] = useState<AdminProfileFormState>({
        firstName: "",
        lastName: "",
        displayName: "",
        phone: "",
        dob: "",
        gender: "",
    });

    useEffect(() => {
        if (!isUserLoading && user && !isAdmin) {
            router.replace("/profile");
        }
    }, [isUserLoading, user, isAdmin, router]);

    useEffect(() => {
        if (user) {
            setFormState({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                displayName: user.profile?.displayName || "",
                phone: user.phone || "",
                dob: user.dob ? new Date(user.dob).toISOString().split("T")[0] : "",
                gender: user.gender || "",
            });
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState((prev) => ({ ...prev, [name]: value }));
    };

    const handleSaveProfile = async () => {
        try {
            const updateData: UpdateProfileRequest = {};
            if (formState.firstName) updateData.firstName = formState.firstName;
            if (formState.lastName) updateData.lastName = formState.lastName;
            if (formState.displayName) updateData.displayName = formState.displayName;
            if (formState.phone) updateData.phone = formState.phone;
            if (formState.dob) updateData.dob = new Date(formState.dob).toISOString();
            if (formState.gender) updateData.gender = formState.gender;

            await updateProfile(updateData).unwrap();

            toast.success("Profile Updated", {
                description: "Your admin profile has been saved successfully.",
            });
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } };
            toast.error("Update Failed", {
                description: err?.data?.message || "Failed to update profile. Please try again.",
            });
        }
    };

    if (!user || !isAdmin) {
        return null;
    }

    return (
        <RouteGuard requireAuth requireAdmin>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={false}
                    activePath="/admin/profile"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={false}
                    />
                    <div className="p-8 md:p-12 lg:p-16 flex flex-1 justify-center">
                        <div className="flex flex-col max-w-[1200px] flex-1">
                            {/* Admin Profile Heading */}
                            <div className="mb-8">
                                <div className="flex flex-col gap-1">
                                    <h1 className="text-4xl font-black leading-tight tracking-tight font-heading flex items-center gap-3">
                                        <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                                            <ShieldCheck className="size-7" />
                                        </span>
                                        Admin Profile
                                    </h1>
                                    <p className="text-muted-foreground text-base font-normal leading-normal">Your admin account details.</p>
                                </div>
                            </div>

                            {/* Admin Profile Layout */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Column: Profile Summary */}
                                <div className="space-y-6">
                                    <div className="bg-card border border-border/50 p-8 rounded-2xl flex flex-col items-center text-center gap-6 shadow-sm sticky top-8">
                                        <div className="relative">
                                            <div className="size-32 rounded-2xl border-4 border-primary/20 p-2 bg-muted/30 overflow-hidden">
                                                {user?.profile?.avatarUrl ? (
                                                    <Image src={user.profile.avatarUrl} alt="Profile" width={128} height={128} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-amber-500/20 to-primary/20 flex items-center justify-center">
                                                        <User className="size-12 text-primary/40" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-amber-950 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border-2 border-card shadow-md">
                                                {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                                            </div>
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold font-heading">{formState.displayName || user?.email || "Admin"}</h2>
                                            <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
                                        </div>
                                        <div className="w-full bg-muted/30 p-4 rounded-2xl border border-border/50 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="size-2 rounded-full bg-primary animate-pulse" />
                                                <div className="text-left">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider">Account</p>
                                                    <p className="text-xs font-medium text-primary">{user?.emailVerified ? "Verified" : "Not verified"}</p>
                                                </div>
                                            </div>
                                            {user?.emailVerified && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Edit Profile Form */}
                                <div className="lg:col-span-2 space-y-6">
                                    <div className="bg-card border border-border/50 p-6 md:p-8 rounded-2xl shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold flex items-center gap-2 font-heading">
                                                <Fingerprint className="w-5 h-5 text-primary" />
                                                Profile Details
                                            </h3>
                                        </div>
                                        
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">First Name</label>
                                                    <input name="firstName" value={formState.firstName} onChange={handleInputChange} className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium" type="text" placeholder="First name" />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Last Name</label>
                                                    <input name="lastName" value={formState.lastName} onChange={handleInputChange} className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium" type="text" placeholder="Last name" />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Display Name</label>
                                                <input name="displayName" value={formState.displayName} onChange={handleInputChange} className="w-full rounded-xl border border-border/50 bg-muted/50 p-3.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium" type="text" placeholder="Display name" />
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Shown in audit log and across the platform</p>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Email</label>
                                                <input value={user?.email ?? ""} readOnly className="w-full rounded-xl border border-border/50 bg-muted/30 p-3.5 text-sm text-muted-foreground cursor-not-allowed" />
                                            </div>

                                            <div className="border-t border-border/50 my-6" />

                                            <h3 className="text-lg font-bold flex items-center gap-2 font-heading mb-4">
                                                <User className="w-5 h-5 text-primary" />
                                                Personal Information
                                            </h3>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                                                    const [y, m, d] = formState.dob.split("-").map(Number);
                                                                    return new Date(y, m - 1, d);
                                                                })()
                                                                : undefined
                                                        }
                                                        setDate={(date) => {
                                                            const formatted = date ? format(date, "yyyy-MM-dd") : "";
                                                            setFormState((prev) => ({ ...prev, dob: formatted }));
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

                                            <div className="flex justify-end pt-4">
                                                <button
                                                    onClick={handleSaveProfile}
                                                    disabled={isUpdating}
                                                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 uppercase tracking-wider flex items-center gap-2 disabled:opacity-50 hover:scale-105 active:scale-95"
                                                >
                                                    {isUpdating ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                                    Save Changes
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
