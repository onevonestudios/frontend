"use client";

import { useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
    useCompleteTriviaSeasonMutation,
    useCreateTriviaQuestionMutation,
    useCreateVasTriviaSeasonMutation,
    useGetTriviaAbuseQuery,
    useGetTriviaAdminQuestionsQuery,
    useGetTriviaSeasonsQuery,
    useResolveTriviaAbuseMutation,
    useScheduleTriviaRoundMutation,
    useSeedTriviaKnockoutMutation,
    type TriviaPack,
} from "@/lib/redux/features/trivia/triviaApiSlice";

export default function AdminTriviaPage() {
    const { data: seasons = [] } = useGetTriviaSeasonsQuery();
    const { data: questions = [] } = useGetTriviaAdminQuestionsQuery(undefined);
    const { data: flags = [] } = useGetTriviaAbuseQuery();
    const [createQ] = useCreateTriviaQuestionMutation();
    const [createSeason] = useCreateVasTriviaSeasonMutation();
    const [schedule] = useScheduleTriviaRoundMutation();
    const [complete] = useCompleteTriviaSeasonMutation();
    const [seed] = useSeedTriviaKnockoutMutation();
    const [resolveFlag] = useResolveTriviaAbuseMutation();

    const [pack, setPack] = useState<TriviaPack>("OPEN");
    const [stem, setStem] = useState("");
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correctIndex, setCorrectIndex] = useState(0);
    const [explanation, setExplanation] = useState("");
    const [seasonName, setSeasonName] = useState("Open Football Quiz");
    const [entry, setEntry] = useState("50");
    const [prize, setPrize] = useState("1000");
    const [scheduleSeason, setScheduleSeason] = useState("");
    const [scheduleDay, setScheduleDay] = useState("");
    const [scheduleIds, setScheduleIds] = useState("");
    const [collapsed, setCollapsed] = useState(false);

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["MANAGE_TRIVIA", "VIEW_TRIVIA"]}>
            <div className="min-h-screen bg-[#F8F9FC]">
                <DashboardSidebar isCollapsed={collapsed} setIsCollapsed={setCollapsed} isNewUser={false} activePath="/admin/trivia" />
                <div className="lg:pl-64">
                    <DashboardHeader />
                    <main className="p-4 sm:p-8 max-w-4xl space-y-10">
                        <h1 className="text-3xl font-bold">Trivia admin</h1>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="season-h">
                            <h2 id="season-h" className="text-xl font-semibold">Open a season</h2>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="sname">Name</Label>
                                    <Input id="sname" value={seasonName} onChange={(e) => setSeasonName(e.target.value)} className="h-12" />
                                </div>
                                <div>
                                    <Label htmlFor="spack">Pack</Label>
                                    <select
                                        id="spack"
                                        className="h-12 w-full rounded-md border px-3"
                                        value={pack}
                                        onChange={(e) => setPack(e.target.value as TriviaPack)}
                                    >
                                        <option value="OPEN">Open quiz</option>
                                        <option value="FC">FC player trivia</option>
                                    </select>
                                </div>
                                <div>
                                    <Label htmlFor="entry">Daily entry (coins / ₦)</Label>
                                    <Input id="entry" type="number" min={0} value={entry} onChange={(e) => setEntry(e.target.value)} className="h-12" />
                                </div>
                                <div>
                                    <Label htmlFor="prize">Grand prize / 1st-place floor (coins)</Label>
                                    <Input id="prize" type="number" min={0} value={prize} onChange={(e) => setPrize(e.target.value)} className="h-12" />
                                </div>
                            </div>
                            <Button
                                className="h-12 min-h-11"
                                onClick={async () => {
                                    try {
                                        const start = new Date();
                                        const end = new Date(start.getTime() + 14 * 86400000);
                                        await createSeason({
                                            name: seasonName,
                                            pack,
                                            dailyEntryCoins: Number(entry),
                                            grandPrizeCoins: Number(prize),
                                            startDate: start.toISOString(),
                                            endDate: end.toISOString(),
                                        }).unwrap();
                                        toast.success("Season opened");
                                    } catch (err) {
                                        toast.error((err as { data?: { message?: string } })?.data?.message || "Failed");
                                    }
                                }}
                            >
                                Create 14-day season
                            </Button>
                            <ul className="text-base space-y-2">
                                {seasons.map((s) => (
                                    <li key={s.id} className="flex flex-wrap gap-2 items-center justify-between border rounded-xl px-3 py-3">
                                        <span>
                                            {s.name} · {s.pack} · {s.status} · {s.dailyEntryCoins} coins/day
                                        </span>
                                        <span className="flex gap-2">
                                            {s.pack === "OPEN" && s.status === "OPEN" && (
                                                <Button
                                                    variant="outline"
                                                    className="h-11"
                                                    onClick={async () => {
                                                        await complete(s.id).unwrap();
                                                        toast.success("Prizes paid from escrow");
                                                    }}
                                                >
                                                    Pay top 3
                                                </Button>
                                            )}
                                            {s.pack === "FC" && s.status === "OPEN" && (
                                                <Button
                                                    variant="outline"
                                                    className="h-11"
                                                    onClick={async () => {
                                                        await seed({ id: s.id, fieldSize: 16 }).unwrap();
                                                        toast.success("Knockout seeded");
                                                    }}
                                                >
                                                    Seed knockout
                                                </Button>
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="q-h">
                            <h2 id="q-h" className="text-xl font-semibold">Question bank</h2>
                            <div>
                                <Label htmlFor="stem">Stem (plain English; expand jargon on the open pack)</Label>
                                <Input id="stem" value={stem} onChange={(e) => setStem(e.target.value)} className="h-12" />
                            </div>
                            {options.map((opt, i) => (
                                <div key={i}>
                                    <Label htmlFor={`opt-${i}`}>Option {["A", "B", "C", "D"][i]}</Label>
                                    <Input
                                        id={`opt-${i}`}
                                        value={opt}
                                        onChange={(e) => {
                                            const next = [...options];
                                            next[i] = e.target.value;
                                            setOptions(next);
                                        }}
                                        className="h-12"
                                    />
                                </div>
                            ))}
                            <div>
                                <Label htmlFor="correct">Correct option</Label>
                                <select id="correct" className="h-12 w-full rounded-md border px-3" value={correctIndex} onChange={(e) => setCorrectIndex(Number(e.target.value))}>
                                    <option value={0}>A</option>
                                    <option value={1}>B</option>
                                    <option value={2}>C</option>
                                    <option value={3}>D</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="expl">Explanation (app only)</Label>
                                <Input id="expl" value={explanation} onChange={(e) => setExplanation(e.target.value)} className="h-12" />
                            </div>
                            <Button
                                className="h-12 min-h-11"
                                onClick={async () => {
                                    try {
                                        await createQ({ pack, stem, options, correctIndex, explanation: explanation || undefined }).unwrap();
                                        toast.success("Question saved");
                                        setStem("");
                                        setOptions(["", "", "", ""]);
                                        setExplanation("");
                                    } catch (err) {
                                        toast.error((err as { data?: { message?: string } })?.data?.message || "Failed");
                                    }
                                }}
                            >
                                Add question to {pack}
                            </Button>
                            <p className="text-sm text-slate-600">{questions.length} questions in the bank.</p>
                        </section>

                        <section className="rounded-2xl border bg-white p-5 space-y-4" aria-labelledby="sch-h">
                            <h2 id="sch-h" className="text-xl font-semibold">Schedule a WAT day</h2>
                            <Label htmlFor="sid">Season</Label>
                            <select id="sid" className="h-12 w-full rounded-md border px-3" value={scheduleSeason} onChange={(e) => setScheduleSeason(e.target.value)}>
                                <option value="">Select season</option>
                                {seasons.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                            <Label htmlFor="day">Day (WAT)</Label>
                            <Input id="day" type="date" value={scheduleDay} onChange={(e) => setScheduleDay(e.target.value)} className="h-12" />
                            <Label htmlFor="ids">Question ids (comma-separated)</Label>
                            <Input id="ids" value={scheduleIds} onChange={(e) => setScheduleIds(e.target.value)} className="h-12" />
                            <Button
                                className="h-12 min-h-11"
                                onClick={async () => {
                                    try {
                                        await schedule({
                                            vasSeasonId: scheduleSeason,
                                            day: scheduleDay,
                                            questionIds: scheduleIds.split(",").map((s) => s.trim()).filter(Boolean),
                                        }).unwrap();
                                        toast.success("Round scheduled (freezes 1 hour before midnight WAT)");
                                    } catch (err) {
                                        toast.error((err as { data?: { message?: string } })?.data?.message || "Failed");
                                    }
                                }}
                            >
                                Schedule
                            </Button>
                        </section>

                        <section className="rounded-2xl border bg-white p-5 space-y-3" aria-labelledby="ab-h">
                            <h2 id="ab-h" className="text-xl font-semibold">Abuse flags</h2>
                            {flags.length === 0 && <p className="text-base text-slate-600">No open flags.</p>}
                            {flags.map((f) => (
                                <div key={f.id} className="flex flex-wrap justify-between gap-2 border rounded-xl px-3 py-3">
                                    <span>
                                        {f.kind} · {f.user?.firstName || f.userId} · {f.season?.name}
                                    </span>
                                    <Button variant="outline" className="h-11" onClick={() => resolveFlag(f.id)}>
                                        Mark reviewed
                                    </Button>
                                </div>
                            ))}
                        </section>
                    </main>
                </div>
            </div>
        </RouteGuard>
    );
}
