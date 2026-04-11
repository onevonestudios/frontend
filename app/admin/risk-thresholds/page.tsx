"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw, SlidersHorizontal } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
    useGetRiskThresholdActiveQuery,
    useUpdateRiskThresholdMutation,
} from "@/lib/redux/features/anti-cheat/antiCheatApiSlice";
import { toast } from "sonner";

/** Must match backend `DEFAULT_THRESHOLD.factorWeights` in risk-threshold.service.ts */
const FACTOR_DEFAULTS: Record<string, number> = {
    DURATION_TOO_SHORT: 30,
    DURATION_TOO_LONG: 15,
    PROOF_QUALITY_INSUFFICIENT: 25,
    STREAM_INVALID: 40,
    OPPONENT_PATTERN: 20,
    SUBMISSION_DELAY: 15,
    HISTORICAL_FLAGS: 25,
    NEW_ACCOUNT: 10,
    DUPLICATE_MEDIA: 50,
    METADATA_MISMATCH: 35,
    STREAM_TITLE_MISMATCH: 40,
    SCORE_MONOTONICITY_VIOLATED: 80,
    STREAM_CONTENT_MISMATCH: 35,
    DUAL_STREAM_DIVERGENT: 75,
    OVERHEAD_ID_MISMATCH: 100,
    STREAM_VERIFICATION_MISSING: 30,
    SIDE_UNSET: 12,
};

const FACTOR_KEYS_ORDER = [
    "DURATION_TOO_SHORT",
    "DURATION_TOO_LONG",
    "PROOF_QUALITY_INSUFFICIENT",
    "STREAM_INVALID",
    "OPPONENT_PATTERN",
    "SUBMISSION_DELAY",
    "HISTORICAL_FLAGS",
    "NEW_ACCOUNT",
    "DUPLICATE_MEDIA",
    "METADATA_MISMATCH",
    "STREAM_TITLE_MISMATCH",
    "SCORE_MONOTONICITY_VIOLATED",
    "STREAM_CONTENT_MISMATCH",
    "DUAL_STREAM_DIVERGENT",
    "OVERHEAD_ID_MISMATCH",
    "STREAM_VERIFICATION_MISSING",
    "SIDE_UNSET",
] as const;

const FACTOR_LABELS: Record<(typeof FACTOR_KEYS_ORDER)[number], string> = {
    DURATION_TOO_SHORT: "Match too short (< 3 min)",
    DURATION_TOO_LONG: "Match unusually long (> 60 min)",
    PROOF_QUALITY_INSUFFICIENT: "Elite tier screenshot-only proof",
    STREAM_INVALID: "Invalid / failed stream validation",
    OPPONENT_PATTERN: "Same opponent repeatedly (24h)",
    SUBMISSION_DELAY: "Proof late after match end",
    HISTORICAL_FLAGS: "Player prior rejections / escalations",
    NEW_ACCOUNT: "Account age < 7 days",
    DUPLICATE_MEDIA: "Duplicate proof file hash",
    METADATA_MISMATCH: "Proof metadata mismatch",
    STREAM_TITLE_MISMATCH: "Stream title does not match expected match title",
    SCORE_MONOTONICITY_VIOLATED: "Score progression not monotonic (suspicious)",
    STREAM_CONTENT_MISMATCH: "Stream content does not align with match context",
    DUAL_STREAM_DIVERGENT: "Dual-player streams materially disagree",
    OVERHEAD_ID_MISMATCH: "Overhead / venue stream ID mismatch",
    STREAM_VERIFICATION_MISSING: "VOD OK but room verification code not seen on broadcast",
    SIDE_UNSET: "Neither player set home/away (weaker VOD score alignment)",
};

const MS_PER_HOUR = 60 * 60 * 1000;

export default function AdminRiskThresholdsPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const {
        data: config,
        isLoading: isConfigLoading,
        isFetching,
        refetch,
    } = useGetRiskThresholdActiveQuery();
    const [updateThreshold, { isLoading: isSaving }] = useUpdateRiskThresholdMutation();
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const [autoApproveMax, setAutoApproveMax] = useState("");
    const [softFlagMax, setSoftFlagMax] = useState("");
    const [hardFlagMax, setHardFlagMax] = useState("");
    const [autoConfirmHours, setAutoConfirmHours] = useState("");
    const [weights, setWeights] = useState<Record<string, string>>({});

    const isNewUser = !user?.profile?.displayName;

    useEffect(() => {
        if (!config) return;
        setAutoApproveMax(String(config.autoApproveMax));
        setSoftFlagMax(String(config.softFlagMax));
        setHardFlagMax(String(config.hardFlagMax));
        const hours = config.autoConfirmDelayMs / MS_PER_HOUR;
        setAutoConfirmHours(
            Number.isInteger(hours) ? String(hours) : hours.toFixed(2).replace(/\.?0+$/, ""),
        );
        const next: Record<string, string> = {};
        for (const key of FACTOR_KEYS_ORDER) {
            const v = config.factorWeights[key] ?? FACTOR_DEFAULTS[key];
            next[key] = v !== undefined && v !== null ? String(v) : "";
        }
        setWeights(next);
    }, [config]);

    const helperText = useMemo(
        () =>
            "Normalized risk score 0–100: at or below each band selects AUTO_APPROVE, SOFT_FLAG, HARD_FLAG, or BLOCK. Factor weights set how much each signal contributes to that score. Classic-path pending results auto-confirm after the delay below.",
        [],
    );

    const updateWeight = (key: string, value: string) => {
        setWeights((prev) => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        try {
            const a = Number(autoApproveMax);
            const s = Number(softFlagMax);
            const h = Number(hardFlagMax);
            const hoursNum = Number(autoConfirmHours);

            if (![a, s, h].every((n) => Number.isInteger(n) && n >= 0 && n <= 100)) {
                throw new Error("Score bands must be integers from 0 to 100");
            }
            if (a > s || s > h) {
                throw new Error("Bands must satisfy: auto approve ≤ soft flag ≤ hard flag");
            }
            if (!Number.isFinite(hoursNum) || hoursNum < 1 / 60 || hoursNum > 168) {
                throw new Error("Auto-confirm delay must be between 1 minute and 168 hours (7 days)");
            }
            const autoConfirmDelayMs = Math.round(hoursNum * MS_PER_HOUR);
            if (autoConfirmDelayMs < 60_000 || autoConfirmDelayMs > 604_800_000) {
                throw new Error("Auto-confirm delay out of allowed range");
            }

            const factorWeights: Record<string, number> = {};
            for (const key of FACTOR_KEYS_ORDER) {
                const raw = weights[key]?.trim() ?? "";
                const n = Number(raw);
                if (!Number.isFinite(n) || n < 0 || n > 500) {
                    throw new Error(`Invalid weight for ${FACTOR_LABELS[key] ?? key}`);
                }
                factorWeights[key] = n;
            }

            await updateThreshold({
                autoApproveMax: a,
                softFlagMax: s,
                hardFlagMax: h,
                autoConfirmDelayMs,
                factorWeights,
            }).unwrap();
            toast.success("Risk thresholds saved (new version activated)");
            refetch();
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : (err as { data?: { message?: string } })?.data?.message ??
                      "Failed to update risk thresholds";
            toast.error(message);
        }
    };

    const hasForm = config !== undefined || Object.keys(weights).length > 0;
    const versionLabel =
        config?.version != null && config.version > 0
            ? `Active version v${config.version}`
            : "Defaults (no row in database yet — save to create v1)";

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_MATCH_REVIEWS"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/risk-thresholds"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />

                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1200px] mx-auto w-full">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <SlidersHorizontal className="size-6" />
                                    </div>
                                    Risk Thresholds
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Tune match proof risk scoring and classic-path auto-confirm timing. Saving creates a new
                                    config version and activates it.
                                </p>
                                <p className="text-xs text-muted-foreground/80 mt-1 font-medium">{versionLabel}</p>
                            </div>

                            <Button onClick={() => refetch()} variant="outline" className="h-12 px-4 rounded-xl gap-2">
                                <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                                Refresh
                            </Button>
                        </div>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardHeader>
                                <CardTitle>Normalized score bands</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <p className="text-sm text-muted-foreground">{helperText}</p>

                                {isConfigLoading && !hasForm ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="rounded-2xl border border-border/50 bg-background/70 p-5 space-y-2">
                                                <Label>Auto-approve max score</Label>
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step={1}
                                                    value={autoApproveMax}
                                                    onChange={(e) => setAutoApproveMax(e.target.value)}
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Risk ≤ this value → automatic approval
                                                </p>
                                            </div>
                                            <div className="rounded-2xl border border-border/50 bg-background/70 p-5 space-y-2">
                                                <Label>Soft flag max score</Label>
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step={1}
                                                    value={softFlagMax}
                                                    onChange={(e) => setSoftFlagMax(e.target.value)}
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Above auto, ≤ this → soft flag / review path
                                                </p>
                                            </div>
                                            <div className="rounded-2xl border border-border/50 bg-background/70 p-5 space-y-2">
                                                <Label>Hard flag max score</Label>
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step={1}
                                                    value={hardFlagMax}
                                                    onChange={(e) => setHardFlagMax(e.target.value)}
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Above soft, ≤ this → hard flag; above → block
                                                </p>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-border/50 bg-background/70 p-5 space-y-2 max-w-md">
                                            <Label>Classic pending result auto-confirm (hours)</Label>
                                            <Input
                                                type="number"
                                                min={1 / 60}
                                                max={168}
                                                step={0.25}
                                                value={autoConfirmHours}
                                                onChange={(e) => setAutoConfirmHours(e.target.value)}
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Time after submission before a still-pending classic result is
                                                auto-confirmed (default 24h).
                                            </p>
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold mb-3">Factor weights (risk points)</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {FACTOR_KEYS_ORDER.map((key) => (
                                                    <div
                                                        key={key}
                                                        className="rounded-2xl border border-border/50 bg-background/70 p-4 space-y-2"
                                                    >
                                                        <Label className="text-xs font-black uppercase tracking-wide text-muted-foreground">
                                                            {FACTOR_LABELS[key]}
                                                        </Label>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            max={500}
                                                            step={1}
                                                            value={weights[key] ?? ""}
                                                            onChange={(e) => updateWeight(key, e.target.value)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="flex justify-end">
                                    <Button
                                        onClick={handleSave}
                                        disabled={isSaving || isConfigLoading || !hasForm}
                                        className="min-w-[180px]"
                                    >
                                        {isSaving ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                        Save thresholds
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
