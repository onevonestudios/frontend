"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Loader2, RefreshCw } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetRankThresholdsQuery,
    useUpdateRankThresholdsMutation,
    type RankThreshold,
} from "@/lib/redux/features/ranking/rankingApiSlice";
import { toast } from "sonner";

type ThresholdDraft = {
    tier: RankThreshold["tier"];
    minPoints: string;
    maxPoints: string;
};

const ORDERED_TIERS: RankThreshold["tier"][] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ELITE"];

export default function AdminRankThresholdsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const { data: thresholds = [], isLoading: isThresholdsLoading, isFetching, refetch } = useGetRankThresholdsQuery();
    const [updateThresholds, { isLoading: isSaving }] = useUpdateRankThresholdsMutation();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [drafts, setDrafts] = useState<ThresholdDraft[]>([]);

    const isNewUser = !user?.profile?.displayName;

    useEffect(() => {
        if (thresholds.length === 0) {
            return;
        }

        const sorted = [...thresholds].sort(
            (a, b) => ORDERED_TIERS.indexOf(a.tier) - ORDERED_TIERS.indexOf(b.tier),
        );

        setDrafts(
            sorted.map((threshold) => ({
                tier: threshold.tier,
                minPoints: String(threshold.minPoints),
                maxPoints: threshold.maxPoints == null ? "" : String(threshold.maxPoints),
            })),
        );
    }, [thresholds]);

    const hasDrafts = drafts.length > 0;

    const helperText = useMemo(() => {
        return "Thresholds must be contiguous, start at 0, and leave Elite open-ended.";
    }, []);

    const updateDraft = (tier: RankThreshold["tier"], field: "minPoints" | "maxPoints", value: string) => {
        setDrafts((prev) =>
            prev.map((draft) => (draft.tier === tier ? { ...draft, [field]: value } : draft)),
        );
    };

    const handleSave = async () => {
        try {
            const payload = drafts.map((draft) => {
                const minPoints = Number(draft.minPoints);
                const maxPoints = draft.maxPoints.trim() === "" ? null : Number(draft.maxPoints);

                if (!Number.isInteger(minPoints) || minPoints < 0) {
                    throw new Error(`Invalid minimum points for ${draft.tier}`);
                }

                if (maxPoints != null && (!Number.isInteger(maxPoints) || maxPoints < 0)) {
                    throw new Error(`Invalid maximum points for ${draft.tier}`);
                }

                return {
                    tier: draft.tier,
                    minPoints,
                    maxPoints,
                };
            });

            await updateThresholds({ thresholds: payload }).unwrap();
            toast.success("Rank thresholds updated");
            refetch();
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : (err as { data?: { message?: string } })?.data?.message ?? "Failed to update rank thresholds";
            toast.error(message);
        }
    };

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["SET_USER_SKILL_TIER"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/rank-thresholds"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1200px] mx-auto w-full">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Award className="size-6" />
                                    </div>
                                    Rank Thresholds
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Configure the points required for each tier. Users keep their current tier unless they qualify for promotion.
                                </p>
                            </div>

                            <Button onClick={() => refetch()} variant="outline" className="h-12 px-4 rounded-xl gap-2">
                                <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                                Refresh
                            </Button>
                        </div>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardHeader>
                                <CardTitle>Point Bands</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <p className="text-sm text-muted-foreground">{helperText}</p>

                                {isThresholdsLoading && !hasDrafts ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {drafts.map((draft) => (
                                            <div key={draft.tier} className="rounded-2xl border border-border/50 bg-background/70 p-5 space-y-4">
                                                <div>
                                                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                                                        {draft.tier}
                                                    </p>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label>Minimum Points</Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={draft.minPoints}
                                                        onChange={(e) => updateDraft(draft.tier, "minPoints", e.target.value)}
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label>Maximum Points</Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={draft.maxPoints}
                                                        onChange={(e) => updateDraft(draft.tier, "maxPoints", e.target.value)}
                                                        disabled={draft.tier === "ELITE"}
                                                        placeholder={draft.tier === "ELITE" ? "Open-ended" : ""}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <Button onClick={handleSave} disabled={isSaving || !hasDrafts} className="min-w-[180px]">
                                        {isSaving ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                        Save Thresholds
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}
