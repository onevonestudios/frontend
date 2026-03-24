"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScoresTheme } from "@/components/scores/theme";
import { cn } from "@/lib/utils";

interface ScoresDateSwitcherProps {
    selectedDate: string;
    availableDates: string[];
    onDateChange: (date: string) => void;
    theme?: ScoresTheme;
}

function getDayLabel(value: string) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
}

function getNumberLabel(value: string) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return new Intl.DateTimeFormat(undefined, { day: "numeric" }).format(date);
}

function getMonthLabel(value: string) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return new Intl.DateTimeFormat(undefined, { month: "short" }).format(date);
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
    
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Auto-scroll selected date into view
    useEffect(() => {
        if (!scrollContainerRef.current) return;
        const container = scrollContainerRef.current;
        const selectedEl = container.querySelector('[data-selected="true"]') as HTMLElement;
        if (selectedEl) {
            const containerCenter = container.clientWidth / 2;
            const itemCenter = selectedEl.offsetLeft + selectedEl.clientWidth / 2;
            container.scrollTo({
                left: itemCenter - containerCenter,
                behavior: 'smooth'
            });
        }
    }, [selectedDate, availableDates]);

    const isToday = (dateStr: string) => dateStr === new Date().toISOString().slice(0, 10);

    return (
        <div className={cn(
            "flex items-center gap-2 rounded-[2rem] border p-2 shadow-sm w-full overflow-hidden",
            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.02]",
        )}>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!canGoPrev}
                onClick={() => canGoPrev && onDateChange(availableDates[selectedIndex - 1])}
                className={cn(
                    "shrink-0 h-16 w-10 sm:w-12 rounded-xl transition-all",
                    isLight ? "text-slate-500 hover:bg-slate-100" : "text-white/50 hover:bg-white/10"
                )}
            >
                <ChevronLeft className="size-6" />
            </Button>

            <div 
                ref={scrollContainerRef}
                className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth px-1 mask-edges"
                style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, black 10px, black calc(100% - 10px), transparent)', maskImage: 'linear-gradient(to right, transparent, black 10px, black calc(100% - 10px), transparent)' }}
            >
                {availableDates.map((dateStr) => {
                    const isSelected = dateStr === selectedDate;
                    const today = isToday(dateStr);
                    
                    return (
                        <button
                            key={dateStr}
                            data-selected={isSelected}
                            onClick={() => onDateChange(dateStr)}
                            className={cn(
                                "flex flex-col items-center justify-center min-w-[64px] h-16 rounded-2xl transition-all duration-200 select-none shrink-0 relative",
                                isSelected
                                    ? "bg-primary text-primary-foreground shadow-md scale-100 font-black"
                                    : cn(
                                        "scale-95 hover:scale-100",
                                        isLight 
                                            ? "text-slate-600 hover:bg-slate-100" 
                                            : "text-white/70 hover:bg-white/5"
                                    )
                            )}
                        >
                            <span className={cn(
                                "text-[10px] uppercase tracking-widest",
                                isSelected ? "text-primary-foreground/80 font-bold" : (isLight ? "text-slate-400 font-medium" : "text-white/40 font-medium")
                            )}>
                                {today ? "Today" : getDayLabel(dateStr)}
                            </span>
                            <span className={cn(
                                "text-lg leading-none mt-1",
                                isSelected ? "font-black" : "font-bold"
                            )}>
                                {getNumberLabel(dateStr)}
                            </span>
                            <span className={cn(
                                "text-[9px] uppercase tracking-wider mt-0.5",
                                isSelected ? "text-primary-foreground/70" : "opacity-0"
                            )}>
                                {getMonthLabel(dateStr)}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="shrink-0 flex items-center gap-1 sm:gap-2">
                <div className="relative">
                    <select
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        title="Pick from calendar"
                    >
                        {availableDates.map(d => (
                            <option key={`opt-${d}`} value={d}>{d}</option>
                        ))}
                    </select>
                    <div className={cn(
                        "flex items-center justify-center h-16 w-10 sm:w-12 rounded-xl border pointer-events-none transition-colors",
                        isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-white/5 text-white/50"
                    )}>
                        <CalendarIcon className="size-5" />
                    </div>
                </div>

                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={!canGoNext}
                    onClick={() => canGoNext && onDateChange(availableDates[selectedIndex + 1])}
                    className={cn(
                        "h-16 w-10 sm:w-12 rounded-xl transition-all",
                        isLight ? "text-slate-500 hover:bg-slate-100" : "text-white/50 hover:bg-white/10"
                    )}
                >
                    <ChevronRight className="size-6" />
                </Button>
            </div>
        </div>
    );
}
