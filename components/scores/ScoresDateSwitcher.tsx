"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScoresTheme } from "@/components/scores/theme";
import { cn } from "@/lib/utils";

interface ScoresDateSwitcherProps {
    selectedDate: string;
    availableDates: string[];
    onDateChange: (date: string) => void;
    theme?: ScoresTheme;
}

function formatDateLabel(value: string) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
    }).format(date);
}

export function ScoresDateSwitcher({
    selectedDate,
    availableDates,
    onDateChange,
    theme = "dark",
}: ScoresDateSwitcherProps) {
    const selectedIndex = availableDates.indexOf(selectedDate);
    const canGoPrev = selectedIndex > 0;
    const canGoNext = selectedIndex >= 0 && selectedIndex < availableDates.length - 1;
    const isLight = theme === "light";

    return (
        <div className={cn(
            "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.03]",
        )}>
            <div>
                <p className={cn(
                    "text-xs font-black uppercase tracking-widest",
                    isLight ? "text-slate-500" : "text-white/45",
                )}>Date</p>
                <p className={cn(
                    "mt-1 text-sm",
                    isLight ? "text-slate-600" : "text-white/75",
                )}>
                    Browse fixtures and results one day at a time.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canGoPrev}
                    onClick={() => canGoPrev && onDateChange(availableDates[selectedIndex - 1])}
                    className={cn(
                        "bg-transparent",
                        isLight
                            ? "border-slate-200 text-slate-900 hover:bg-slate-50"
                            : "border-white/10 text-white hover:bg-white/10",
                    )}
                >
                    <ChevronLeft className="mr-1 size-4" />
                    Prev
                </Button>

                <select
                    value={selectedDate}
                    onChange={(event) => onDateChange(event.target.value)}
                    className={cn(
                        "h-9 rounded-xl border px-3 text-sm outline-none",
                        isLight
                            ? "border-slate-200 bg-white text-slate-900"
                            : "border-white/10 bg-black/30 text-white",
                    )}
                >
                    {availableDates.map((date) => (
                        <option key={date} value={date}>
                            {formatDateLabel(date)}
                        </option>
                    ))}
                </select>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canGoNext}
                    onClick={() => canGoNext && onDateChange(availableDates[selectedIndex + 1])}
                    className={cn(
                        "bg-transparent",
                        isLight
                            ? "border-slate-200 text-slate-900 hover:bg-slate-50"
                            : "border-white/10 text-white hover:bg-white/10",
                    )}
                >
                    Next
                    <ChevronRight className="ml-1 size-4" />
                </Button>
            </div>
        </div>
    );
}
