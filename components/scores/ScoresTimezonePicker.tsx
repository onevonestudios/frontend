"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ScoresTheme } from "@/components/scores/theme";
import { getSupportedTimezones } from "@/lib/utils/date-time";
import { cn } from "@/lib/utils";

interface ScoresTimezonePickerProps {
    value: string;
    onChange: (timezone: string) => void;
    theme?: ScoresTheme;
}

function formatTimezoneLabel(timezone: string) {
    return timezone.replace(/_/g, " ");
}

export function ScoresTimezonePicker({
    value,
    onChange,
    theme = "dark",
}: ScoresTimezonePickerProps) {
    const [open, setOpen] = useState(false);
    const timezoneOptions = useMemo(() => getSupportedTimezones(), []);
    const isLight = theme === "light";

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-none">
            <p className={cn(
                "text-[10px] font-black uppercase tracking-[0.3em]",
                isLight ? "text-slate-500" : "text-white/45",
            )}>
                Timezone
            </p>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn(
                            "h-10 w-full min-w-0 sm:min-w-[250px] justify-between rounded-xl px-3 text-sm",
                            isLight
                                ? "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 hover:text-slate-900"
                                : "border-white/10 bg-black/30 text-white hover:bg-white/10 hover:text-white",
                        )}
                    >
                        <span className="truncate">{formatTimezoneLabel(value)}</span>
                        <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent
                    className={cn(
                        "w-[320px] p-0",
                        isLight ? "border-slate-200 bg-white text-slate-900" : "border-white/10 bg-slate-950 text-white",
                    )}
                    align="end"
                >
                    <Command>
                        <CommandInput placeholder="Search timezone..." />
                        <CommandList>
                            <CommandEmpty>No timezone found.</CommandEmpty>
                            <CommandGroup>
                                {timezoneOptions.map((timezone) => (
                                    <CommandItem
                                        key={timezone}
                                        value={formatTimezoneLabel(timezone)}
                                        onSelect={() => {
                                            onChange(timezone);
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 size-4",
                                                value === timezone ? "opacity-100" : "opacity-0",
                                            )}
                                        />
                                        {formatTimezoneLabel(timezone)}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    );
}
