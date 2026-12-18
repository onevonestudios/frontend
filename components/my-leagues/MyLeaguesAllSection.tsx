"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    Trophy,
    Loader2,
    LayoutGrid,
    List,
    Search,
    Radio,
    ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import styles from "./memberships.module.css";
import { Badge } from "@/components/ui/badge";
import {
    LEAGUE_STATUS_LABELS,
    formatMyLeagueTierSegment,
    getLeaguePath,
    type LeagueStatus,
    type MyLeagueWithUpcoming,
} from "@/types/league";

import { LeagueMembershipCard } from "./LeagueMembershipCard";
import { getDisplayableLiveMatches } from "./leagueLiveMatches";

const INITIAL_VISIBLE = 6;
const LOAD_MORE_STEP = 6;

const STATUS_ORDER: LeagueStatus[] = [
    "IN_PROGRESS",
    "REGISTRATION_OPEN",
    "REGISTRATION_CLOSED",
    "COMPLETED",
    "CANCELLED",
];

interface MyLeaguesAllSectionProps {
    leagues: MyLeagueWithUpcoming[];
    isLoading: boolean;
    userTimezone: string;
    onLeaveRequest: (registrationId: string, leagueName: string) => void;
    isWithdrawing: boolean;
}

export function MyLeaguesAllSection({
    leagues,
    isLoading,
    userTimezone,
    onLeaveRequest,
    isWithdrawing,
}: MyLeaguesAllSectionProps) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<"" | LeagueStatus>("");
    const [view, setView] = useState<"grid" | "list">("grid");
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

    const normalizedSearch = search.trim().toLowerCase();

    const filtered = useMemo(() => {
        return leagues.filter(({ league }) => {
            if (statusFilter && league.status !== statusFilter) return false;
            if (!normalizedSearch) return true;
            const tierHay = formatMyLeagueTierSegment(league) ?? "";
            const hay = `${league.name} ${league.division.name} ${league.gameVersion} ${tierHay} ${league.tierType ?? ""} ${league.season?.name ?? ""}`.toLowerCase();
            return hay.includes(normalizedSearch);
        });
    }, [leagues, statusFilter, normalizedSearch]);

    const displayed = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

    const summary = useMemo(() => {
        let inProgress = 0;
        let registrationOpen = 0;
        let liveActions = 0;
        for (const { league, liveMatches } of leagues) {
            if (league.status === "IN_PROGRESS") inProgress++;
            if (league.status === "REGISTRATION_OPEN") registrationOpen++;
            if (getDisplayableLiveMatches(liveMatches ?? []).length > 0) liveActions++;
        }
        return { total: leagues.length, inProgress, registrationOpen, liveActions };
    }, [leagues]);

    const attentionEntries = useMemo(
        () => leagues.filter((e) => getDisplayableLiveMatches(e.liveMatches ?? []).length > 0),
        [leagues],
    );

    const statusPills: Array<{ key: "" | LeagueStatus; label: string }> = [
        { key: "", label: "All" },
        ...STATUS_ORDER.filter((s) => leagues.some((l) => l.league.status === s)).map((s) => ({
            key: s,
            label: LEAGUE_STATUS_LABELS[s],
        })),
    ];

    if (isLoading) {
        return (
            <section className="space-y-8">
                <div className="h-12 w-48 rounded-2xl bg-muted/60 animate-pulse" />
                <div className="flex justify-center py-24 rounded-[2rem] border border-border/40 bg-card/30">
                    <Loader2 className="size-10 animate-spin text-primary" />
                </div>
            </section>
        );
    }

    if (leagues.length === 0) {
        return (
            <section className="flex flex-col items-center gap-4 rounded-3xl bg-[#eff8f6] px-6 py-12 text-center">
                <Trophy className="size-9 text-teal-700" />
                <h3 className="text-3xl font-bold">No leagues yet</h3>
                <p className="max-w-sm text-sm leading-relaxed text-slate-600">Join a division to see your fixtures and match rooms here.</p>
                <Button asChild className="mt-2 h-12 rounded-full px-6 font-bold text-slate-950">
                    <Link href="/leagues">Discover leagues ↗</Link>
                </Button>
            </section>
        );
    }

    return (
        <section className="space-y-8">
            <div>
                <div className={styles.heading}>
                    <h2>All leagues<span>.</span></h2>
                    <Link href="/leagues">Discover leagues ↗</Link>
                </div>
                <div className={styles.summary}>
                    <span><b>{summary.total}</b> enrolled</span>
                    <span><b>{summary.inProgress}</b> in season</span>
                    <span><b>{summary.registrationOpen}</b> open for registration</span>
                    <span><b>{summary.liveActions}</b> live / proof</span>
                </div>
                <div className={styles.tools}>
                    <div className="relative min-w-0 max-w-md flex-[1_1_250px]">
                        <Search className="absolute left-4 top-3.5 size-4 text-slate-500" />
                        <input type="search" aria-label="Search leagues" placeholder="League, division or game"
                            value={search} onChange={event => {
                                setSearch(event.target.value);
                                setVisibleCount(INITIAL_VISIBLE);
                            }} />
                    </div>
                    <div className={styles.layout}>
                        <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
                            <LayoutGrid size={16} /> Grid
                        </button>
                        <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
                            <List size={16} /> List
                        </button>
                    </div>
                </div>
                <div className={styles.filters}>
                    {statusPills.map(({ key, label }) => (
                        <button key={key || "all"} type="button" aria-pressed={statusFilter === key}
                            onClick={() => {
                                setStatusFilter(key);
                                setVisibleCount(INITIAL_VISIBLE);
                            }}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {attentionEntries.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                        <span className="relative flex size-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
                        </span>
                        <h3 className="text-sm font-black uppercase tracking-widest text-foreground">Needs your attention</h3>
                        <Badge variant="secondary" className="text-[10px] font-black">
                            {attentionEntries.length}
                        </Badge>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory [scrollbar-width:thin]">
                        {attentionEntries.map(({ league }) => {
                            const hub = getLeaguePath(league.id, {
                                seasonTier: league.season ? { season: { name: league.season.name } } : undefined,
                                division: league.division,
                                gameVersion: league.gameVersion,
                            });
                            return (
                                <Link
                                    key={league.id}
                                    href={hub}
                                    className="snap-start shrink-0 w-[min(100%,280px)] flex items-center gap-3 p-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-card/90 hover:border-emerald-500/50 hover:shadow-md transition-all group/atn"
                                >
                                    <div className="size-11 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                        <Radio className="size-5" />
                                    </div>
                                    <div className="min-w-0 flex-1 text-left">
                                        <p className="font-black text-sm truncate group-hover/atn:text-primary transition-colors">
                                            {league.name}
                                        </p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">
                                            Live match or proof
                                        </p>
                                    </div>
                                    <ChevronRight className="size-4 text-muted-foreground group-hover/atn:text-primary shrink-0" />
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}

            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 rounded-[2rem] border border-dashed border-border/60 bg-muted/10 text-center px-6">
                    <Search className="size-10 text-muted-foreground/40 mb-4" />
                    <p className="font-black text-lg font-heading">No leagues match</p>
                    <p className="text-sm text-muted-foreground mt-2 max-w-sm">
                        Try another status or clear your search to see all {leagues.length} league
                        {leagues.length === 1 ? "" : "s"}.
                    </p>
                    <Button variant="outline" className="mt-6 rounded-xl font-bold" onClick={() => { setSearch(""); setStatusFilter(""); setVisibleCount(INITIAL_VISIBLE); }}>
                        Reset filters
                    </Button>
                </div>
            ) : (
                <>
                    <div className="flex items-center justify-between px-1">
                        <p className="text-sm text-muted-foreground font-medium">
                            Showing <span className="font-black text-foreground">{displayed.length}</span> of{" "}
                            <span className="font-black text-foreground">{filtered.length}</span>
                        </p>
                    </div>
                    <div className={view === "grid" ? styles.grid : styles.list}>
                        {displayed.map((entry) => (
                            <LeagueMembershipCard
                                key={entry.league.id}
                                entry={entry}
                                userTimezone={userTimezone}
                                onLeaveRequest={onLeaveRequest}
                                isWithdrawing={isWithdrawing}
                                layout={view}
                            />
                        ))}
                    </div>
                    {visibleCount < filtered.length && (
                        <div className="flex justify-center pt-4">
                            <Button
                                variant="outline"
                                onClick={() => setVisibleCount((c) => c + LOAD_MORE_STEP)}
                                className="h-12 px-8 rounded-xl font-black uppercase tracking-wider text-xs border-border/60 hover:bg-primary/10 hover:border-primary/40"
                            >
                                Load more
                            </Button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
