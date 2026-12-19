"use client";

import { useState, useRef } from "react";
import { activeVersion, verificationError } from "./verification";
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
import { MatchdayHeading } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";
import { toast } from "sonner";

export default function ProfileVerifyPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: activeGameVersions = [] } = useGetActiveGameVersionsQuery();
    const { data: verifications } = useGetMyVerificationsQuery(undefined, { refetchOnMountOrArgChange: 0 });
    const [submitVerification, { isLoading: isSubmitting }] = useSubmitVerificationMutation();

    const [selectedVersion, setGameVersion] = useState("");
    const gameVersion = activeVersion(activeGameVersions, selectedVersion);
    const [file, setFile] = useState<File | null>(null);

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
        } catch (err) {
            toast.error("Submission failed", { description: verificationError(err) });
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
            <div className="flex h-dvh overflow-hidden bg-white font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/profile"
                />

                <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className={s.page}>
                        <Link
                            href="/profile"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-semibold"
                        >
                            <ArrowLeft className="size-5" />
                            Back to Profile
                        </Link>

                        <MatchdayHeading label="Player ranking" title="Skill verification">
                            Upload a screenshot of your in-game skill rating for admin review. You can only make one request per account.
                        </MatchdayHeading>

                        {currentTier && (
                            <section className={s.ticket}>
                                <div className={s.body}>
                                    <span className={s.crest}><BarChart3 /></span>
                                    <div><p className={s.label}>Current tier</p><h2>{currentTier}</h2></div>
                                </div>
                                <div className={s.stub}>Total rank points: {currentRankPoints}</div>
                            </section>
                        )}

                        {submitSuccess && (
                            <div role="status" className="p-6 rounded-2xl bg-[#baf4e8] flex items-center gap-3">
                                <CheckCircle2 className="size-6 text-emerald-600 shrink-0" />
                                <div>
                                    <p className="font-bold">
                                        Submitted for review
                                    </p>
                                    <p className="text-sm">
                                        Your lifetime verification request is now pending admin review.
                                    </p>
                                </div>
                            </div>
                        )}

                        {hasLifetimeVerificationRequest && !submitSuccess && (
                            <div role="status" className="p-6 rounded-2xl bg-[#e3d8ff]">
                                <p className="font-bold">
                                    {pendingRequest ? "Your verification request is pending review" : "You have already used your verification request"}
                                </p>
                                <p className="text-sm mt-1">
                                    {pendingRequest
                                        ? "Wait for an admin to review your request."
                                        : "Your rank will now progress through competitive points and any future admin adjustments."}
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className={s.panel}>
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="game-version" className="mb-2 block text-sm font-semibold">
                                        Game version
                                    </label>
                                    <select
                                        id="game-version"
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
                                    <label htmlFor="screenshot" className="mb-2 block text-sm font-semibold">
                                        Screenshot
                                    </label>
                                    <input
                                        id="screenshot"
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-[#e3d8ff] file:text-[#101d30] file:font-bold file:cursor-pointer hover:file:bg-[#baf4e8]"
                                    />
                                    {file && (
                                        <p className="mt-2 break-all text-sm text-muted-foreground">
                                            Selected: {file.name}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={!file || !gameVersion || isSubmitting || hasLifetimeVerificationRequest}
                                    className={`${s.primary} w-full`}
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
