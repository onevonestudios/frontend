"use client";

import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarToggleProps {
    isCollapsed: boolean;
    onToggle: () => void;
    side?: "left" | "right";
    className?: string;
}

export function SidebarToggle({
    isCollapsed,
    onToggle,
    side = "left",
    className
}: SidebarToggleProps) {
    // A vertical grip handle design.
    // Instead of an arrow, we use a handle to suggest the edge can be moved/toggled.
    // It's less directional and cleaner.

    return (
        <button
            onClick={onToggle}
            className={cn(
                "absolute z-50 flex items-center justify-center transition-all duration-300",
                "bg-card border border-border/60 shadow-sm backdrop-blur-xl",
                "text-muted-foreground/70 hover:text-primary hover:border-primary/50 hover:bg-primary/5",
                // Vertical pill shape
                "h-12 w-5 rounded-full cursor-pointer",
                "hover:scale-105 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                className
            )}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
            <GripVertical className="h-4 w-4" />
        </button>
    );
}
