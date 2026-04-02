"use client";

import { useMemo, useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
    Trophy,
    Loader2,
    LayoutGrid,
    List,
    Search,
    Sparkles,
    Radio,
    ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    LEAGUE_STATUS_LABELS,
    formatMyLeagueTierSegment,
    getLeaguePath,
    type LeagueStatus,
    type MyLeagueWithUpcoming,
} from "@/types/league";
import { cn } from "@/lib/utils";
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

    useEffect(() => {
        setVisibleCount(INITIAL_VISIBLE);
    }, [statusFilter, normalizedSearch]);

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
            <section className="relative overflow-hidden flex flex-col items-center justify-center py-28 text-center rounded-[2.5rem] border border-border/50 bg-gradient-to-br from-card via-card/80 to-primary/5">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
                <div className="relative z-10 size-24 rounded-3xl bg-primary/15 flex items-center justify-center mb-8 ring-1 ring-primary/25 shadow-lg shadow-primary/10">
                    <Trophy className="size-12 text-primary" />
                </div>
                <h3 className="text-3xl font-black font-heading mb-3 relative z-10">No leagues yet</h3>
                <p className="text-muted-foreground font-medium mb-10 max-w-md relative z-10 text-lg leading-relaxed">
                    Browse open registrations and join a division that fits your skill—your fixtures and match rooms will
                    show up here.
                </p>
                <Link href="/leagues" className="relative z-10">
                    <Button className="h-14 px-10 rounded-2xl font-black uppercase tracking-wider text-sm bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
                        Discover leagues
                    </Button>
                </Link>
            </section>
        );
    }

    return (
        <section className="space-y-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-border/50 bg-gradient-to-br from-card/95 via-card/80 to-primary/5 p-6 md:p-8 shadow-sm">
                <div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                <div className="absolute -left-16 bottom-0 size-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

                <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 text-primary">
                            <Sparkles className="size-5" />
                            <span className="text-xs font-black uppercase tracking-[0.2em]">Your memberships</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black font-heading tracking-tight text-foreground">
                            All leagues
                        </h2>
                        <p className="text-muted-foreground text-sm md:text-base max-w-xl leading-relaxed">
                            Search, filter by status, and switch layout. Leagues with live or proof actions surface at the
                            top so you never miss a room.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                        <SummaryChip label="Enrolled" value={summary.total} accent="bg-primary/15 text-primary border-primary/20" />
                        <SummaryChip label="In season" value={summary.inProgress} accent="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25" />
                        <SummaryChip
                            label="Open reg"
                            value={summary.registrationOpen}
                            accent="bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/25"
                        />
                        <SummaryChip
                            label="Live / proof"
                            value={summary.liveActions}
                            accent="bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/25"
                            icon={<Radio className="size-3.5" />}
                        />
                    </div>
                </div>

                <div className="relative mt-8 flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by league, division, or game…"
                                className="h-12 pl-10 rounded-xl border-border/60 bg-background/80 font-medium"
                                aria-label="Search leagues"
                            />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden sm:inline mr-1">
                                Layout
                            </span>
                            <div className="flex rounded-xl border border-border/60 bg-muted/30 p-1">
                                <button
                                    type="button"
                                    onClick={() => setView("grid")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all",
                                        view === "grid"
                                            ? "bg-card text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    <LayoutGrid className="size-4" />
                                    Grid
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setView("list")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all",
                                        view === "list"
                                            ? "bg-card text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    <List className="size-4" />
                                    List
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin [scrollbar-width:thin]">
                        {statusPills.map(({ key, label }) => (
                            <button
                                key={key || "all"}
                                type="button"
                                onClick={() => setStatusFilter(key)}
                                className={cn(
                                    "shrink-0 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide border transition-all",
                                    statusFilter === key
                                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                                        : "bg-background/60 border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                                )}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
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
                    <Button variant="outline" className="mt-6 rounded-xl font-bold" onClick={() => { setSearch(""); setStatusFilter(""); }}>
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
                    <div
                        className={cn(
                            view === "grid"
                                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
                                : "flex flex-col gap-4",
                        )}
                    >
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

function SummaryChip({
    label,
    value,
    accent,
    icon,
}: {
    label: string;
    value: number;
    accent: string;
    icon?: ReactNode;
}) {
    return (
        <div
            className={cn(
                "flex items-center gap-2 rounded-2xl border px-3 py-2 min-w-[5.5rem]",
                accent,
            )}
        >
            {icon}
            <div className="leading-tight">
                <p className="text-[10px] font-black uppercase tracking-wider opacity-80">{label}</p>
                <p className="text-lg font-black font-heading tabular-nums">{value}</p>
            </div>
        </div>
    );
}
