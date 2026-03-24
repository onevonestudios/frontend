"use client";

import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import type { ScoresTheme } from "@/components/scores/theme";
import { cn } from "@/lib/utils";
import { useGetPublicHeadToHeadFullQuery } from "@/lib/redux/features/statistics/statisticsApiSlice";
import type { PublicH2HPlayerSummary, PublicH2HMutualMeeting, PublicH2HRecentVersusOther } from "@/lib/redux/features/statistics/statisticsApiSlice";

interface HeadToHeadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    player1Id?: string;
    player2Id?: string;
    player1Name?: string;
    player2Name?: string;
    theme?: ScoresTheme;
}

function FormPill({ letter, isLight }: { letter: "W" | "D" | "L" | string, isLight: boolean }) {
    return (
        <span
            className={cn(
                "flex size-8 items-center justify-center rounded-[0.4rem] text-[11px] font-black border",
                letter === "W" &&
                    (isLight ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"),
                letter === "L" &&
                    (isLight ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-rose-500/10 border-rose-500/20 text-rose-400"),
                letter === "D" &&
                    (isLight ? "bg-slate-50 border-slate-200 text-slate-500" : "bg-white/5 border-white/10 text-white/50"),
            )}
        >
            {letter}
        </span>
    );
}

function FormComparisonRow({ form1, form2, isLight }: { form1: string[], form2: string[], isLight: boolean }) {
    const labelColor = isLight ? "text-slate-400" : "text-white/40";
    
    return (
        <div className="flex flex-col mb-10">
            <div className="text-center mb-4">
                <span className={cn("text-[10px] font-black uppercase tracking-[0.2em]", labelColor)}>
                    Recent Form
                </span>
            </div>
            <div className="flex justify-center items-center gap-4 sm:gap-8">
                <div className="flex justify-end gap-1.5 sm:gap-2 w-[140px] sm:w-[200px]">
                    {form1.length ? form1.map((l, i) => <FormPill key={`f1-${i}`} letter={l} isLight={isLight} />) : <span className={labelColor}>—</span>}
                </div>
                <div className={cn("w-px h-10", isLight ? "bg-slate-200" : "bg-white/10")} />
                <div className="flex justify-start gap-1.5 sm:gap-2 w-[140px] sm:w-[200px]">
                    {form2.length ? form2.map((l, i) => <FormPill key={`f2-${i}`} letter={l} isLight={isLight} />) : <span className={labelColor}>—</span>}
                </div>
            </div>
        </div>
    );
}

function StatComparisonRow({
    label, val1, val2, suffix = "", isLight, highlightHighest = true, reverseHighlight = false
}: {
    label: string; val1: number; val2: number; suffix?: string; isLight: boolean; highlightHighest?: boolean; reverseHighlight?: boolean;
}) {
    let p1 = 0, p2 = 0;
    const max = Math.max(val1, val2);
    if (max > 0) {
        p1 = (val1 / max) * 100;
        p2 = (val2 / max) * 100;
    }
    
    // Minimum visual width if greater than 0
    if (val1 > 0) p1 = Math.max(4, p1);
    if (val2 > 0) p2 = Math.max(4, p2);

    let p1Wins = val1 > val2;
    let p2Wins = val2 > val1;
    if (reverseHighlight) {
        p1Wins = val1 < val2 && val1 >= 0;
        p2Wins = val2 < val1 && val2 >= 0;
    }

    const highlightColor = "bg-emerald-500";
    const defaultColor = isLight ? "bg-slate-300" : "bg-white/20";
    
    const p1Color = highlightHighest && p1Wins ? highlightColor : defaultColor;
    const p2Color = highlightHighest && p2Wins ? highlightColor : defaultColor;
    
    const trackColor = isLight ? "bg-slate-100" : "bg-white/[0.03]";
    const textColor = isLight ? "text-slate-900" : "text-white";
    const labelColor = isLight ? "text-slate-400" : "text-white/40";

    return (
        <div className="flex flex-col mb-6 group">
            <div className="flex justify-between items-end mb-2 px-1">
                <span className={cn("text-xl sm:text-2xl font-black tabular-nums transition-colors", textColor, p1Wins && highlightHighest && "text-emerald-500")}>
                    {val1}{suffix}
                </span>
                <span className={cn("text-[10px] font-black uppercase tracking-widest text-center transition-colors group-hover:text-primary", labelColor)}>
                    {label}
                </span>
                <span className={cn("text-xl sm:text-2xl font-black tabular-nums transition-colors", textColor, p2Wins && highlightHighest && "text-emerald-500")}>
                    {val2}{suffix}
                </span>
            </div>
            <div className="flex items-center gap-1.5 h-3">
                <div className={cn("flex-1 h-full rounded-l-full overflow-hidden flex justify-end", trackColor)}>
                    <div className={cn("h-full rounded-l-full transition-all duration-1000 ease-out", p1Color)} style={{ width: `${p1}%` }} />
                </div>
                <div className={cn("flex-1 h-full rounded-r-full overflow-hidden flex justify-start", trackColor)}>
                    <div className={cn("h-full rounded-r-full transition-all duration-1000 ease-out", p2Color)} style={{ width: `${p2}%` }} />
                </div>
            </div>
        </div>
    );
}

function MutualRow({
    m,
    p1Name,
    p2Name,
    isLight,
}: {
    m: PublicH2HMutualMeeting;
    p1Name: string;
    p2Name: string;
    isLight: boolean;
}) {
    const label = m.leagueName ?? m.championsLeagueName ?? "Match";
    const p1Won = m.player1Goals > m.player2Goals;
    const p2Won = m.player2Goals > m.player1Goals;

    return (
        <div
            className={cn(
                "relative flex flex-col gap-2 p-4 border rounded-[1rem] overflow-hidden group transition-all hover:scale-[1.01]",
                isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-[#121824]",
            )}
        >
            {/* Background gradient highlight for winner */}
            <div className={cn(
                "absolute inset-0 opacity-[0.03] pointer-events-none transition-opacity group-hover:opacity-10",
                p1Won ? "bg-gradient-to-r from-emerald-500 to-transparent" : p2Won ? "bg-gradient-to-l from-emerald-500 to-transparent" : ""
            )} />

            <div className="flex items-center justify-between z-10">
                <span className={cn("text-sm sm:text-base font-bold flex-1 text-right break-words", isLight ? "text-slate-800" : "text-white/90", p1Won && "text-emerald-600 dark:text-emerald-400")}>
                    {p1Name}
                </span>
                
                <div className={cn(
                    "shrink-0 rounded-xl border px-5 py-2 font-black text-xl tabular-nums mx-4 sm:mx-8 shadow-sm flex items-center gap-3",
                    isLight ? "border-slate-200 bg-slate-50 text-slate-900" : "border-white/10 bg-black/40 text-white"
                )}>
                    <span className={cn(p1Won && "text-emerald-500")}>{m.player1Goals}</span>
                    <span className={cn("text-sm opacity-30")}>-</span>
                    <span className={cn(p2Won && "text-emerald-500")}>{m.player2Goals}</span>
                </div>

                <span className={cn("text-sm sm:text-base font-bold flex-1 text-left break-words", isLight ? "text-slate-800" : "text-white/90", p2Won && "text-emerald-600 dark:text-emerald-400")}>
                    {p2Name}
                </span>
            </div>
            
            <div className={cn("text-[11px] font-medium text-center uppercase tracking-wider mt-1 z-10", isLight ? "text-slate-400" : "text-white/40")}>
                {new Date(m.date).toLocaleDateString()} <span className="mx-1.5 opacity-50">•</span> {label}
            </div>
        </div>
    );
}

function MutualSummaryBar({
    meetings,
    p1Name,
    p2Name,
    isLight
}: {
    meetings: PublicH2HMutualMeeting[];
    p1Name: string;
    p2Name: string;
    isLight: boolean;
}) {
    if (meetings.length === 0) return null;

    let p1Wins = 0;
    let draws = 0;
    let p2Wins = 0;

    meetings.forEach(m => {
        if (m.player1Goals > m.player2Goals) p1Wins++;
        else if (m.player2Goals > m.player1Goals) p2Wins++;
        else draws++;
    });

    const total = meetings.length;
    const p1Pct = (p1Wins / total) * 100;
    const drawPct = (draws / total) * 100;
    const p2Pct = (p2Wins / total) * 100;

    return (
        <div className="mb-8 mt-2">
            <div className="flex justify-between items-end mb-3 px-1">
                <div className="text-left">
                    <span className={cn("text-2xl font-black block leading-none", p1Wins > p2Wins ? "text-emerald-500" : isLight ? "text-slate-900" : "text-white")}>{p1Wins}</span>
                    <span className={cn("text-[10px] font-bold uppercase tracking-widest mt-1 block", isLight ? "text-slate-400" : "text-white/40")}>Wins</span>
                </div>
                <div className="text-center">
                    <span className={cn("text-lg font-black block leading-none", isLight ? "text-slate-700" : "text-white/70")}>{draws}</span>
                    <span className={cn("text-[10px] font-bold uppercase tracking-widest mt-1 block", isLight ? "text-slate-400" : "text-white/40")}>Draws</span>
                </div>
                <div className="text-right">
                    <span className={cn("text-2xl font-black block leading-none", p2Wins > p1Wins ? "text-emerald-500" : isLight ? "text-slate-900" : "text-white")}>{p2Wins}</span>
                    <span className={cn("text-[10px] font-bold uppercase tracking-widest mt-1 block", isLight ? "text-slate-400" : "text-white/40")}>Wins</span>
                </div>
            </div>
            <div className={cn("flex h-3 rounded-full overflow-hidden w-full", isLight ? "bg-slate-100" : "bg-white/[0.03]")}>
                <div className="bg-primary h-full transition-all" style={{ width: `${p1Pct}%` }} />
                <div className={cn("h-full transition-all", isLight ? "bg-slate-300" : "bg-white/20")} style={{ width: `${drawPct}%` }} />
                <div className="bg-primary h-full transition-all" style={{ width: `${p2Pct}%` }} />
            </div>
        </div>
    );
}

function RecentList({
    rows,
    selfLabel,
    isLight,
}: {
    rows: PublicH2HRecentVersusOther[];
    selfLabel: string;
    isLight: boolean;
}) {
    return (
        <div className={cn("rounded-[1.25rem] border flex flex-col h-full", isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#0b0f19]")}>
            <div className={cn("px-5 py-4 border-b", isLight ? "border-slate-200 bg-slate-50/50" : "border-white/10 bg-white/[0.02]")}>
                <p className={cn("text-sm font-black break-words", isLight ? "text-slate-900" : "text-white")}>
                    {selfLabel}
                </p>
                <p className={cn("text-[10px] uppercase tracking-widest mt-0.5", isLight ? "text-slate-500" : "text-white/40")}>
                    Last 15 matches
                </p>
            </div>
            <div className={cn("divide-y overflow-y-auto max-h-[400px] flex-1", isLight ? "divide-slate-100" : "divide-white/5")}>
                {rows.length === 0 ? (
                    <div className={cn("px-4 py-12 text-center text-sm", isLight ? "text-slate-500" : "text-white/50")}>
                        No recent matches.
                    </div>
                ) : (
                    rows.map((r) => {
                        const comp = r.leagueName ?? r.championsLeagueName ?? "—";
                        const [uStr, oStr] = r.score.split('-');
                        const u = parseInt(uStr);
                        const o = parseInt(oStr);
                        let resLetter = "D";
                        if (u > o) resLetter = "W";
                        if (u < o) resLetter = "L";

                        return (
                            <div key={r.id} className={cn("px-5 py-3.5 transition-colors", isLight ? "hover:bg-slate-50" : "hover:bg-white/[0.02]")}>
                                <div className="flex items-center gap-3">
                                    <div className="shrink-0">
                                        <FormPill letter={resLetter} isLight={isLight} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={cn("text-sm font-bold truncate", isLight ? "text-slate-900" : "text-white")}>
                                            vs {r.opponentDisplayName}
                                        </p>
                                        <p className={cn("text-[10px] uppercase tracking-wider mt-0.5 truncate", isLight ? "text-slate-500" : "text-white/40")}>
                                            {new Date(r.date).toLocaleDateString()} <span className="mx-1">•</span> {comp}
                                        </p>
                                    </div>
                                    <div className={cn(
                                        "shrink-0 px-2.5 py-1 rounded-md text-xs font-black tabular-nums border",
                                        isLight ? "bg-white border-slate-200 text-slate-800" : "bg-black/50 border-white/10 text-white/90"
                                    )}>
                                        {r.score}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

function SectionTitle({ children, isLight }: { children: React.ReactNode, isLight: boolean }) {
    return (
        <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-border/50" />
            <h3 className={cn("text-xs font-black uppercase tracking-[0.2em]", isLight ? "text-slate-900" : "text-white")}>
                {children}
            </h3>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-border/50" />
        </div>
    );
}

export function HeadToHeadDialog({
    open,
    onOpenChange,
    player1Id,
    player2Id,
    player1Name,
    player2Name,
    theme = "dark",
}: HeadToHeadDialogProps) {
    const isLight = theme === "light";
    const { data, isLoading, isError } = useGetPublicHeadToHeadFullQuery(
        {
            player1Id: player1Id ?? "",
            player2Id: player2Id ?? "",
        },
        {
            skip: !open || !player1Id || !player2Id,
        },
    );

    const name1 = data?.player1.displayName ?? player1Name ?? "Player 1";
    const name2 = data?.player2.displayName ?? player2Name ?? "Player 2";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    "w-[98vw] max-w-full sm:max-w-[1200px] md:max-w-[1400px] h-[94vh] p-0 gap-0 overflow-hidden border-0 shadow-2xl bg-transparent",
                )}
            >
                <DialogTitle className="sr-only">
                    Head to head: {name1} versus {name2}
                </DialogTitle>
                <div className={cn("w-full h-full rounded-2xl overflow-hidden flex flex-col", isLight ? "bg-white" : "bg-[#06080c]")}>
                    
                    {/* Hero Header */}
                    <div className={cn("relative shrink-0 overflow-hidden pt-12 pb-10 px-6 sm:px-10", isLight ? "bg-slate-50 border-b border-slate-200" : "bg-[#0b0f19] border-b border-white/5")}>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[80px] pointer-events-none" />
                        
                        <div className="relative z-10">
                            <p className={cn("text-[10px] font-black text-center uppercase tracking-[0.3em] mb-6", isLight ? "text-slate-400" : "text-white/40")}>
                                Tale of the Tape
                            </p>
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex-1 text-right min-w-0">
                                    <p className={cn("text-xl sm:text-3xl lg:text-5xl font-black tracking-tight leading-tight break-words", isLight ? "text-slate-900" : "text-white")}>
                                        {name1}
                                    </p>
                                </div>
                                <div className="shrink-0 flex flex-col items-center justify-center px-2 sm:px-6">
                                    <div className={cn("flex items-center justify-center size-10 sm:size-14 rounded-2xl rotate-3 border shadow-xl", isLight ? "bg-white border-slate-200" : "bg-black border-white/10")}>
                                        <span className={cn("text-sm sm:text-lg font-black italic tracking-tighter text-primary")}>VS</span>
                                    </div>
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <p className={cn("text-xl sm:text-3xl lg:text-5xl font-black tracking-tight leading-tight break-words", isLight ? "text-slate-900" : "text-white")}>
                                        {name2}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-6 sm:p-10 space-y-16">
                            {isLoading ? (
                                <div className="py-20 flex flex-col items-center justify-center">
                                    <div className="size-10 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4" />
                                    <p className={cn("text-sm font-bold uppercase tracking-widest", isLight ? "text-slate-500" : "text-white/50")}>
                                        Compiling statistics...
                                    </p>
                                </div>
                            ) : isError || !data ? (
                                <div className={cn("py-20 text-center text-sm", isLight ? "text-slate-500" : "text-white/60")}>
                                    Could not load head-to-head data.
                                </div>
                            ) : (
                                <>
                                    {/* Section 1: Stat Comparison */}
                                    <section className="max-w-2xl mx-auto">
                                        <FormComparisonRow form1={data.player1.summary.formGuide} form2={data.player2.summary.formGuide} isLight={isLight} />
                                        
                                        <StatComparisonRow label="Win Rate" val1={data.player1.summary.winRate} val2={data.player2.summary.winRate} suffix="%" isLight={isLight} />
                                        <StatComparisonRow label="Total Wins" val1={data.player1.summary.wins} val2={data.player2.summary.wins} isLight={isLight} />
                                        <StatComparisonRow label="Matches Played" val1={data.player1.summary.matchesPlayed} val2={data.player2.summary.matchesPlayed} isLight={isLight} />
                                        <StatComparisonRow label="Total Goals" val1={data.player1.summary.totalGoals} val2={data.player2.summary.totalGoals} isLight={isLight} />
                                        <StatComparisonRow label="Biggest Win Margin" val1={data.player1.summary.highestWinMargin} val2={data.player2.summary.highestWinMargin} isLight={isLight} />
                                        <StatComparisonRow label="Total Losses" val1={data.player1.summary.losses} val2={data.player2.summary.losses} isLight={isLight} reverseHighlight />
                                    </section>

                                    {/* Section 2: Mutual Meetings */}
                                    <section>
                                        <SectionTitle isLight={isLight}>Mutual Meetings</SectionTitle>
                                        
                                        {data.mutualMeetings.length === 0 ? (
                                            <div
                                                className={cn(
                                                    "rounded-2xl border border-dashed py-12 text-center text-sm font-medium",
                                                    isLight ? "border-slate-300 bg-slate-50 text-slate-500" : "border-white/10 bg-white/[0.01] text-white/50",
                                                )}
                                            >
                                                No matches between these players yet.
                                            </div>
                                        ) : (
                                            <div className="max-w-3xl mx-auto">
                                                <MutualSummaryBar meetings={data.mutualMeetings} p1Name={data.player1.displayName} p2Name={data.player2.displayName} isLight={isLight} />
                                                <div className="space-y-3 mt-8">
                                                    {data.mutualMeetings.map((m) => (
                                                        <MutualRow key={m.id} m={m} p1Name={data.player1.displayName} p2Name={data.player2.displayName} isLight={isLight} />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </section>

                                    {/* Section 3: Recent Matches vs Others */}
                                    <section>
                                        <SectionTitle isLight={isLight}>Form Guide (vs Others)</SectionTitle>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                                            <RecentList rows={data.player1.recentVersusOthers} selfLabel={data.player1.displayName} isLight={isLight} />
                                            <RecentList rows={data.player2.recentVersusOthers} selfLabel={data.player2.displayName} isLight={isLight} />
                                        </div>
                                    </section>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

