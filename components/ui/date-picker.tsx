"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react"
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
}

export function DatePicker({ date, setDate, placeholder = "Pick a date", disabled, className }: DatePickerProps) {
    const [isOpen, setIsOpen] = React.useState(false)

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                        "w-full justify-between text-left font-medium h-12 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/50 hover:border-primary/30 transition-all shadow-sm focus:ring-2 focus:ring-primary/20",
                        !date && "text-muted-foreground",
                        disabled && "opacity-50 cursor-not-allowed",
                        isOpen && "border-primary ring-2 ring-primary/20",
                        className
                    )}
                    disabled={disabled}
                >
                    <div className="flex items-center">
                        <div className={cn("p-1.5 rounded-md mr-3 flex items-center justify-center transition-colors", 
                            date ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-400"
                        )}>
                            <CalendarIcon className="size-4" />
                        </div>
                        <span className={cn(date ? "text-gray-900 font-semibold" : "text-gray-500 font-normal")}>
                            {date ? format(date, "PPP") : placeholder}
                        </span>
                    </div>
                    <ChevronDown className={cn("size-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} />
                </Button>
            </PopoverTrigger>
            <PopoverContent 
                className="w-auto p-2 bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl shadow-primary/5 rounded-2xl z-[100]" 
                align="start"
                sideOffset={8}
            >
                <div className="relative">
                    <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 blur-[20px] rounded-full pointer-events-none" />
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-500/10 blur-[20px] rounded-full pointer-events-none" />
                    
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => {
                            setDate(d)
                            setIsOpen(false)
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
                </div>
            </PopoverContent>
        </Popover>
    )
}
