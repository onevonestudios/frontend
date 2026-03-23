"use client";

import { Flame, Shield, Target, TrendingUp } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type BadgeItem = {
    code: string;
    title: string;
    icon: string;
};

interface AchievementBadgeIconsProps {
    badges: BadgeItem[];
    className?: string;
    iconClassName?: string;
}

function getAchievementIcon(icon: string) {
    switch (icon) {
        case "flame":
            return Flame;
        case "target":
            return Target;
        case "shield":
            return Shield;
        case "trending-up":
            return TrendingUp;
        default:
            return Flame;
    }
}

export function AchievementBadgeIcons({
    badges,
    className,
    iconClassName,
}: AchievementBadgeIconsProps) {
    if (!badges.length) {
        return null;
    }

    return (
        <div className={cn("flex items-center gap-1.5", className)}>
            {badges.map((badge) => {
                const Icon = getAchievementIcon(badge.icon);

                return (
                    <Tooltip key={badge.code}>
                        <TooltipTrigger asChild>
                            <span className="inline-flex size-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-500 ring-1 ring-amber-500/25">
                                <Icon className={cn("size-3.5", iconClassName)} />
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="text-xs font-semibold">{badge.title}</p>
                        </TooltipContent>
                    </Tooltip>
                );
            })}
        </div>
    );
}
