"use client";

import { Flame, Shield, Target, TrendingUp } from "lucide-react";
import { Achievement } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { cn } from "@/lib/utils";

interface AchievementGridProps {
    achievements: Achievement[];
    className?: string;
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

export function AchievementGrid({
    achievements,
    className,
}: AchievementGridProps) {
    if (!achievements.length) {
        return (
            <div className={cn("rounded-2xl border border-border/50 bg-muted/30 p-8 text-center", className)}>
                <p className="text-sm font-medium text-muted-foreground">
                    No achievements unlocked yet.
                </p>
            </div>
        );
    }

    return (
        <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
            {achievements.map((achievement) => {
                const Icon = getAchievementIcon(achievement.icon);

                return (
                    <div
                        key={achievement.code}
                        className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
                    >
                        <div className="absolute -right-6 -top-6 size-24 rounded-full bg-primary/5 opacity-0 transition-opacity group-hover:opacity-100 blur-2xl" />
                        
                        <div className="relative z-10">
                            <div className="mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-inner">
                                <Icon className="size-6 drop-shadow-sm" />
                            </div>
                            <h3 className="text-base font-black text-foreground tracking-tight">
                                {achievement.title}
                            </h3>
                            <p className="mt-1.5 text-xs font-medium text-muted-foreground leading-relaxed">
                                {achievement.description}
                            </p>
                            <div className="mt-4 flex items-center gap-2">
                                <div className="h-px flex-1 bg-border/50" />
                                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/70">
                                    {new Date(achievement.unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
