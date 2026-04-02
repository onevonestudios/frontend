"use client"

import * as React from "react"
import { format, isBefore, startOfDay } from "date-fns"
import type { Matcher } from "react-day-picker"
import { Calendar as CalendarIcon, ChevronDown, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
    date?: Date
    setDate: (date: Date | undefined) => void
    placeholder?: string
    disabled?: boolean
    className?: string
    showTime?: boolean
    /** Extra day rules for react-day-picker (e.g. league-specific windows). */
    calendarDisabled?: Matcher | Matcher[]
    /** Disable calendar days before today (local midnight). */
    disablePastCalendarDays?: boolean
    /** For <Label htmlFor="…"> pairing with the trigger button. */
    triggerId?: string
}

export function DatePicker({
    date,
    setDate,
    placeholder = "Pick a date",
    disabled,
    className,
    showTime = false,
    calendarDisabled,
    disablePastCalendarDays = false,
    triggerId,
}: DatePickerProps) {
    const [isOpen, setIsOpen] = React.useState(false)

    const disabledMatchers = React.useMemo<Matcher | Matcher[] | undefined>(() => {
        const past: Matcher | undefined = disablePastCalendarDays
            ? (day) => isBefore(startOfDay(day), startOfDay(new Date()))
            : undefined
        if (past && calendarDisabled) {
            return [past, calendarDisabled]
        }
        return past ?? calendarDisabled
    }, [calendarDisabled, disablePastCalendarDays])

    // Handle time changes
    const handleTimeChange = (type: 'hours' | 'minutes', value: string) => {
        if (!date) return;
        const newDate = new Date(date);
        if (type === 'hours') {
            newDate.setHours(parseInt(value, 10));
        } else {
            newDate.setMinutes(parseInt(value, 10));
        }
        setDate(newDate);
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen} modal={false}>
            <PopoverTrigger asChild>
                <Button
                    id={triggerId}
                    variant={"outline"}
                    className={cn(
                        "w-full justify-between text-left font-medium h-12 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/50 hover:border-primary/30 transition-all shadow-sm focus:ring-2 focus:ring-primary/20",
                        !date && "text-muted-foreground",
                        disabled && "opacity-50 cursor-not-allowed",
                        isOpen && "border-primary ring-2 ring-primary/20",
                        className
                    )}
                    disabled={disabled}
                >
                    <div className="flex items-center min-w-0 overflow-hidden">
                        <div className={cn("p-1.5 rounded-md mr-2 flex-shrink-0 flex items-center justify-center transition-colors", 
                            date ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-400"
                        )}>
                            <CalendarIcon className="size-4" />
                        </div>
                        <span className={cn("truncate", date ? "text-gray-900 font-semibold" : "text-gray-500 font-normal")}>
                            {date ? format(date, showTime ? "MMM d, yyyy h:mm a" : "PPP") : placeholder}
                        </span>
                    </div>
                    <ChevronDown className={cn("size-4 text-gray-400 transition-transform duration-200 flex-shrink-0 ml-2", isOpen && "rotate-180")} />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-auto p-2 bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/5 rounded-2xl z-[200]"
                align="start"
                sideOffset={8}
            >
                <div className="relative">
                    <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 blur-[20px] rounded-full pointer-events-none" />
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-500/10 blur-[20px] rounded-full pointer-events-none" />
                    
                    <Calendar
                        mode="single"
                        selected={date}
                        disabled={disabledMatchers}
                        onSelect={(d) => {
                            if (!d) {
                                setDate(undefined);
                                return;
                            }
                            
                            // Preserve existing time if we have a date already, otherwise default to 12:00
                            if (date) {
                                d.setHours(date.getHours());
                                d.setMinutes(date.getMinutes());
                            } else if (showTime) {
                                d.setHours(12);
                                d.setMinutes(0);
                            }
                            
                            setDate(d);
                            if (!showTime) {
                                setIsOpen(false);
                            }
                        }}
                        initialFocus
                        captionLayout="dropdown-buttons"
                        fromYear={1900}
                        toYear={new Date().getFullYear()}
                        className="relative z-10 bg-transparent"
                        classNames={{
                            caption_label: "hidden",
                        }}
                    />
                    
                    {showTime && (
                        <div className="border-t border-gray-100 p-3 mt-1 flex items-center justify-center gap-2 relative z-10 bg-white/50 rounded-b-xl">
                            <Clock className="size-4 text-gray-400 mr-1" />
                            <div className={cn("flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1 shadow-sm transition-all", date ? "focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary" : "opacity-50")}>
                                <input
                                    type="number"
                                    min={0}
                                    max={23}
                                    disabled={!date}
                                    className="w-10 text-center text-sm font-semibold text-gray-900 disabled:text-gray-400 bg-transparent outline-none p-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
                                    value={date ? date.getHours().toString().padStart(2, '0') : '12'}
                                    onChange={(e) => handleTimeChange('hours', e.target.value)}
                                    onBlur={(e) => {
                                        let val = parseInt(e.target.value, 10);
                                        if (isNaN(val)) val = 0;
                                        if (val < 0) val = 0;
                                        if (val > 23) val = 23;
                                        handleTimeChange('hours', val.toString());
                                    }}
                                />
                                <span className="text-gray-400 font-bold">:</span>
                                <input
                                    type="number"
                                    min={0}
                                    max={59}
                                    disabled={!date}
                                    className="w-10 text-center text-sm font-semibold text-gray-900 disabled:text-gray-400 bg-transparent outline-none p-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
                                    value={date ? date.getMinutes().toString().padStart(2, '0') : '00'}
                                    onChange={(e) => handleTimeChange('minutes', e.target.value)}
                                    onBlur={(e) => {
                                        let val = parseInt(e.target.value, 10);
                                        if (isNaN(val)) val = 0;
                                        if (val < 0) val = 0;
                                        if (val > 59) val = 59;
                                        handleTimeChange('minutes', val.toString());
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
