"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetMyVerificationsQuery,
    useSubmitVerificationMutation,
} from "@/lib/redux/features/skillVerification/skillVerificationApiSlice";
import { useGetActiveGameVersionsQuery } from "@/lib/redux/features/gameVersions/gameVersionsApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ProfileVerifyPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const { data: verifications, refetch: refetchVerifications } = useGetMyVerificationsQuery(undefined, { refetchOnMountOrArgChange: 0 });
    const [submitVerification, { isLoading: isSubmitting }] = useSubmitVerificationMutation();

    const [gameVersion, setGameVersion] = useState<string>("");
    const [file, setFile] = useState<File | null>(null);

    useEffect(() => {
        if (activeGameVersions.length > 0 && !gameVersion) {
            setGameVersion(activeGameVersions[0].code);
        } else if (activeGameVersions.length > 0 && gameVersion && !activeGameVersions.some((g) => g.code === gameVersion)) {
            setGameVersion(activeGameVersions[0].code);
        }
    }, [activeGameVersions]); // eslint-disable-line react-hooks/exhaustive-deps -- set initial and when list changes
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const isNewUser = !user?.profile?.displayName;
    const currentTier = user?.skillTier ?? null;
    const currentRankPoints = user?.rankPoints ?? 0;
    const hasLifetimeVerificationRequest = verifications?.some((v) => v.source === "USER_SUBMISSION") ?? false;
    const pendingRequest = verifications?.find((v) => v.source === "USER_SUBMISSION" && v.status === "PENDING");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            toast.error("Please select a screenshot");
            return;
        }
        try {
            await submitVerification({ gameVersion, file }).unwrap();
            setSubmitSuccess(true);
            setFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            toast.success("Submitted for review", {
                description: "An admin will review your one-time verification request and update your rank if needed.",
            });
        } catch (err: any) {
            const msg = err?.data?.message || err?.message || "Failed to submit";
            toast.error("Submission failed", { description: msg });
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) {
            setFile(f);
            setSubmitSuccess(false);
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

                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-8 md:p-12 lg:p-16 max-w-2xl mx-auto">
                        <Link
                            href="/profile"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 font-medium"
                        >
                            <ArrowLeft className="size-5" />
                            Back to Profile
                        </Link>

                        <div className="mb-8">
                            <h1 className="text-3xl font-black tracking-tight font-heading mb-2">
                                Request skill verification
                            </h1>
                            <p className="text-muted-foreground">
                                Upload a screenshot of your in-game skill rating. This is a one-time lifetime verification request that an admin can review.
                            </p>
                        </div>

                        {currentTier && (
                            <div className="mb-8 p-6 rounded-2xl border border-border/50 bg-card">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">
                                    Current tier
                                </p>
                                <p className="text-xl font-bold">{currentTier}</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Total rank points: <span className="font-semibold text-foreground">{currentRankPoints}</span>
                                </p>
                            </div>
                        )}

                        {submitSuccess && (
                            <div className="mb-8 p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-3">
                                <CheckCircle2 className="size-6 text-emerald-600 shrink-0" />
                                <div>
                                    <p className="font-bold text-emerald-800 dark:text-emerald-200">
                                        Submitted for review
                                    </p>
                                    <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80">
                                        Your lifetime verification request is now pending admin review.
                                    </p>
                                </div>
                            </div>
                        )}

                        {hasLifetimeVerificationRequest && !submitSuccess && (
                            <div className="mb-8 p-6 rounded-2xl border border-amber-500/30 bg-amber-500/10">
                                <p className="font-bold text-amber-800 dark:text-amber-200">
                                    {pendingRequest ? "Your verification request is pending review" : "You have already used your verification request"}
                                </p>
                                <p className="text-sm text-amber-700/80 dark:text-amber-300/80 mt-1">
                                    {pendingRequest
                                        ? "Wait for an admin to review your request."
                                        : "Your rank will now progress through competitive points and any future admin adjustments."}
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="bg-card border border-border/50 rounded-2xl p-8 shadow-sm">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                                        Game version
                                    </label>
                                    <select
                                        value={gameVersion}
                                        onChange={(e) => setGameVersion(e.target.value)}
                                        className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    >
                                        {activeGameVersions.map((gv) => (
                                            <option key={gv.id} value={gv.code}>
                                                {gv.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                                        Screenshot
                                    </label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-primary-foreground file:font-bold file:cursor-pointer hover:file:bg-primary/90"
                                    />
                                    {file && (
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            Selected: {file.name}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={!file || !gameVersion || isSubmitting || hasLifetimeVerificationRequest}
                                    className={cn(
                                        "w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed",
                                        file && !isSubmitting && !hasLifetimeVerificationRequest
                                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                            : "bg-muted text-muted-foreground cursor-not-allowed"
                                    )}
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <Upload className="size-4" />
                                    )}
                                    {isSubmitting ? "Submitting..." : "Submit for review"}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
