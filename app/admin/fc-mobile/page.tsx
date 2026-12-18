"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { configToForm, formToConfigPatch, parsePrizeTable, prizeTableTotal, type FcMobileConfigForm } from "@/lib/admin/fcMobileConfigForm";
import {
    type FcMobilePeriodKind,
    useCloseFcMobilePeriodMutation,
    useGetFcMobileConfigQuery,
    useGetFcMobileDayPassesQuery,
    useGetFcMobileMatchesQuery,
    useGetFcMobilePeriodQuery,
    useGetFcMobilePeriodsQuery,
    useUpdateFcMobileConfigMutation,
} from "@/lib/redux/features/fcMobile/fcMobileAdminApiSlice";

function apiErrorMessage(err: unknown): string {
    return (err as { data?: { message?: string } })?.data?.message || "Something went wrong";
}

function formatDateTime(iso: string | null): string {
    return iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos" }) : "—";
}

const CONFIG_FIELDS: Array<{ key: keyof FcMobileConfigForm; label: string; hint?: string; prizeTable?: boolean }> = [
    { key: "dayPassCoins", label: "Day pass price (coins)" },
    { key: "closeGraceHours", label: "Close grace hours", hint: "Hours after a day or month ends before prizes pay automatically." },
    { key: "dailyPrizeCoins", label: "Daily prizes (coins per place)", hint: "Comma-separated, 1st place first. One amount per winner, up to 50.", prizeTable: true },
    { key: "monthlyPrizeCoins", label: "Monthly grand prize (coins per place)", hint: "Comma-separated, 1st place first.", prizeTable: true },
    { key: "monthlyMinPassDays", label: "Pass days to qualify for the monthly prize", hint: "Capped at the number of days in the month." },
];

const PERIOD_TABS: Array<{ kind: FcMobilePeriodKind; label: string }> = [
    { kind: "DAY", label: "Daily" },
    { kind: "MONTH", label: "Monthly" },
];

function prizeTableSummary(raw: string): string | null {
    try {
        const coins = parsePrizeTable(raw, "Prizes");
        return `${coins.length} ${coins.length === 1 ? "place" : "places"} · ${prizeTableTotal(coins).toLocaleString("en-NG")} coins in total`;
    } catch {
        return null;
    }
}

function periodTitle(kind: FcMobilePeriodKind, periodStart: string): string {
    const date = new Date(`${periodStart}T00:00:00Z`);
    return kind === "MONTH"
        ? date.toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
        : date.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export default function AdminFcMobilePage() {
    const [collapsed, setCollapsed] = useState(false);
    const { data: config } = useGetFcMobileConfigQuery();
    const [updateConfig, { isLoading: savingConfig }] = useUpdateFcMobileConfigMutation();
    const [kind, setKind] = useState<FcMobilePeriodKind>("DAY");
    const { data: periods = [] } = useGetFcMobilePeriodsQuery(kind);
    const [closePeriod, { isLoading: closingPeriod }] = useCloseFcMobilePeriodMutation();

    const [draft, setDraft] = useState<FcMobileConfigForm | null>(null);
    const form = draft ?? (config ? configToForm(config) : null);
    const [pickedPeriodId, setPickedPeriodId] = useState("");
    const selectedPeriodId = periods.some((p) => p.id === pickedPeriodId) ? pickedPeriodId : periods[0]?.id || "";
    const [passDay, setPassDay] = useState("");

    const { data: period } = useGetFcMobilePeriodQuery(selectedPeriodId, { skip: !selectedPeriodId });
    const { data: matches = [] } = useGetFcMobileMatchesQuery(
        period ? { kind: period.kind, date: period.periodStart } : undefined,
        { skip: !period },
    );
    const { data: dayPasses } = useGetFcMobileDayPassesQuery(passDay || undefined);

    const [pageOpenedAt] = useState(() => Date.now());
    const periodEnded = period ? new Date(period.endsAt).getTime() <= pageOpenedAt : false;

    async function saveConfig() {
        if (!form) return;
        try {
            const patch = formToConfigPatch(form);
            const saved = await updateConfig(patch).unwrap();
            setDraft(configToForm(saved));
            toast.success("FC Mobile settings saved");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : apiErrorMessage(err));
        }
    }

    async function confirmClosePeriod() {
        if (!period) return;
        const ok = window.confirm(
            `Close ${periodTitle(period.kind, period.periodStart)} and pay ${period.prizePoolCoins} coins in prizes now? This cannot be undone.`,
        );
        if (!ok) return;
        try {
            const result = await closePeriod(period.id).unwrap();
            toast.success(
                result.alreadyClosed
                    ? "Already closed"
                    : `Closed: ${result.payouts.length} prize(s) paid, ${result.prizePoolCoins} coins in total`,
            );
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    }

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["MANAGE_FC_MOBILE", "VIEW_FC_MOBILE"]}>
            <div className="min-h-screen bg-[#F8F9FC]">
                <DashboardSidebar isCollapsed={collapsed} setIsCollapsed={setCollapsed} isNewUser={false} activePath="/admin/fc-mobile" />
                <div className="lg:pl-64">
                    <DashboardHeader />
                    <main className="p-4 sm:p-8 max-w-5xl space-y-10">
                        <h1 className="text-3xl font-bold">FC Mobile admin</h1>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="cfg-h">
                            <h2 id="cfg-h" className="text-xl font-semibold">Prices and prizes</h2>
                            {!form ? (
                                <p className="text-base text-slate-600">Loading settings…</p>
                            ) : (
                                <>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {CONFIG_FIELDS.map(({ key, label, hint, prizeTable }) => (
                                            <div key={key} className={prizeTable ? "sm:col-span-2" : undefined}>
                                                <Label htmlFor={`cfg-${key}`}>{label}</Label>
                                                <Input
                                                    id={`cfg-${key}`}
                                                    value={form[key]}
                                                    onChange={(e) => setDraft({ ...form, [key]: e.target.value })}
                                                    className="h-12"
                                                />
                                                {hint && <p className="mt-1 text-sm text-slate-600">{hint}</p>}
                                                {prizeTable && prizeTableSummary(form[key]) && (
                                                    <p className="mt-1 text-sm font-medium text-slate-800">{prizeTableSummary(form[key])}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-sm text-slate-600">
                                        New prices apply to the next purchase. Prize settings apply to every day and month that has not closed yet. The house funds prizes when a period closes.
                                    </p>
                                    <Button className="h-12 min-h-11" onClick={saveConfig} disabled={savingConfig}>
                                        {savingConfig ? "Saving…" : "Save settings"}
                                    </Button>
                                </>
                            )}
                        </section>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="periods-h">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 id="periods-h" className="text-xl font-semibold">Prize periods</h2>
                                <div role="tablist" aria-label="Prize period" className="inline-flex rounded-xl border p-1">
                                    {PERIOD_TABS.map((tab) => (
                                        <button
                                            key={tab.kind}
                                            type="button"
                                            role="tab"
                                            aria-selected={kind === tab.kind}
                                            onClick={() => setKind(tab.kind)}
                                            className={`h-10 rounded-lg px-4 text-sm font-semibold ${kind === tab.kind ? "bg-slate-900 text-white" : "text-slate-600"}`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {periods.length === 0 ? (
                                <p className="text-base text-slate-600">
                                    No {kind === "MONTH" ? "months" : "days"} yet. A period appears when its first match result is confirmed.
                                </p>
                            ) : (
                                <>
                                    <Label htmlFor="period-select">{kind === "MONTH" ? "Month" : "Day"} (WAT)</Label>
                                    <select
                                        id="period-select"
                                        className="h-12 w-full rounded-md border px-3"
                                        value={selectedPeriodId}
                                        onChange={(e) => setPickedPeriodId(e.target.value)}
                                    >
                                        {periods.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {periodTitle(p.kind, p.periodStart)} · {p.status}
                                                {p.status === "CLOSED" ? ` · ${p.prizePoolCoins} coins paid` : ""}
                                            </option>
                                        ))}
                                    </select>
                                </>
                            )}

                            {period && period.kind === kind && (
                                <div className="space-y-4">
                                    <dl className="grid gap-3 sm:grid-cols-3 text-base">
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">Status</dt>
                                            <dd className="font-semibold">{period.status}</dd>
                                        </div>
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">{period.status === "CLOSED" ? "Paid out" : "Prizes if closed now"}</dt>
                                            <dd className="font-semibold">{period.prizePoolCoins} coins</dd>
                                        </div>
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">Qualified players</dt>
                                            <dd className="font-semibold">
                                                {period.qualifiedCount}
                                                {period.passDaysRequired !== null && (
                                                    <span className="text-sm font-normal text-slate-600"> · {period.passDaysRequired}+ pass days</span>
                                                )}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">Ends</dt>
                                            <dd className="font-semibold">{formatDateTime(period.endsAt)}</dd>
                                        </div>
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">{period.status === "CLOSED" ? "Closed at" : "Pays automatically"}</dt>
                                            <dd className="font-semibold">{formatDateTime(period.status === "CLOSED" ? period.closedAt : period.closeDueAt)}</dd>
                                        </div>
                                        <div className="rounded-xl border px-3 py-3">
                                            <dt className="text-sm text-slate-600">Open disputes</dt>
                                            <dd className="font-semibold">{period.pendingDisputes}</dd>
                                        </div>
                                    </dl>

                                    <div>
                                        <h3 className="text-lg font-semibold">{period.status === "CLOSED" ? "Prizes paid" : "Winners if closed now"}</h3>
                                        {period.payouts.length === 0 ? (
                                            <p className="text-base text-slate-600">No qualified players with points.</p>
                                        ) : (
                                            <ul className="space-y-2 mt-2">
                                                {period.payouts.map((p) => (
                                                    <li key={p.userId} className="flex justify-between border rounded-xl px-3 py-3">
                                                        <span>
                                                            #{p.place} · {p.displayName || p.email || p.userId}
                                                        </span>
                                                        <span className="font-semibold">{p.coins} coins</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {period.status === "OPEN" && (
                                        <div className="space-y-2">
                                            {period.pendingDisputes > 0 && (
                                                <p className="text-base text-amber-700">
                                                    {period.pendingDisputes} dispute(s) still open. Resolve them before closing so the standings are final.
                                                </p>
                                            )}
                                            <Button
                                                variant="outline"
                                                className="h-11"
                                                onClick={confirmClosePeriod}
                                                disabled={!periodEnded || closingPeriod}
                                            >
                                                {closingPeriod ? "Closing…" : "Close and pay prizes"}
                                            </Button>
                                            {!periodEnded && (
                                                <p className="text-sm text-slate-600">You can close a {period.kind === "MONTH" ? "month" : "day"} once it has ended.</p>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <h3 className="text-lg font-semibold">Matches ({matches.length})</h3>
                                        {matches.length === 0 ? (
                                            <p className="text-base text-slate-600">No matches yet.</p>
                                        ) : (
                                            <ul className="space-y-2 mt-2">
                                                {matches.map((m) => (
                                                    <li key={m.matchId} className="flex flex-wrap justify-between gap-2 border rounded-xl px-3 py-3">
                                                        <span>
                                                            {m.player1.displayName || m.player1.id} vs {m.player2.displayName || m.player2.id}
                                                        </span>
                                                        <span className="text-slate-600">
                                                            {m.awarded
                                                                ? m.awarded.noContest
                                                                    ? "No contest"
                                                                    : `${m.awarded.p1} – ${m.awarded.p2}`
                                                                : m.matchStatus}
                                                            {m.roomCode ? ` · room ${m.roomCode}` : ""} · {formatDateTime(m.pairedAt)}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="passes-h">
                            <h2 id="passes-h" className="text-xl font-semibold">Day pass sales</h2>
                            <Label htmlFor="pass-day">Day (WAT, defaults to today)</Label>
                            <Input id="pass-day" type="date" value={passDay} onChange={(e) => setPassDay(e.target.value)} className="h-12" />
                            {dayPasses && (
                                <>
                                    <p className="text-base">
                                        {dayPasses.day}: <strong>{dayPasses.count}</strong> passes · <strong>{dayPasses.totalCoins}</strong> coins
                                    </p>
                                    <ul className="space-y-2">
                                        {dayPasses.passes.map((p) => (
                                            <li key={p.userId} className="flex flex-wrap justify-between gap-2 border rounded-xl px-3 py-3">
                                                <span>{p.displayName || p.email}</span>
                                                <span className="text-slate-600">
                                                    {p.coins} coins · {formatDateTime(p.boughtAt)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </section>
                    </main>
                </div>
            </div>
        </RouteGuard>
    );
}
