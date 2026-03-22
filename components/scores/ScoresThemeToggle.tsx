"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ScoresTheme } from "@/components/scores/theme";

interface ScoresThemeToggleProps {
    value: ScoresTheme;
    onChange: (theme: ScoresTheme) => void;
}

export function ScoresThemeToggle({
    value,
    onChange,
}: ScoresThemeToggleProps) {
    const isLight = value === "light";

    return (
        <div className="flex flex-col gap-2">
            <p className={cn(
                "text-[10px] font-black uppercase tracking-[0.3em]",
                isLight ? "text-slate-500" : "text-white/45",
            )}>
                Theme
            </p>

            <div className={cn(
                "flex items-center gap-1 rounded-xl border p-1",
                isLight ? "border-slate-200 bg-white" : "border-white/10 bg-black/30",
            )}>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onChange("light")}
                    className={cn(
                        "h-8 gap-2 rounded-lg px-3",
                        isLight
                            ? "bg-slate-100 text-slate-900 hover:bg-slate-200"
                            : "text-white/60 hover:bg-white/10 hover:text-white",
                    )}
                >
                    <Sun className="size-4" />
                    Light
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onChange("dark")}
                    className={cn(
                        "h-8 gap-2 rounded-lg px-3",
                        !isLight
                            ? "bg-white/10 text-white hover:bg-white/15"
                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
                    )}
                >
                    <Moon className="size-4" />
                    Dark
                </Button>
            </div>
        </div>
    );
}
