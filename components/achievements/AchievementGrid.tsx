"use client";

import { Flame, Shield, Target, TrendingUp } from "lucide-react";
import { Achievement } from "@/lib/redux/features/achievements/achievementsApiSlice";
import { Card, CardContent } from "@/components/ui/card";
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
            <Card className={cn("border-border/50 bg-card/60 backdrop-blur-xl", className)}>
                <CardContent className="p-8 text-center">
                    <p className="text-sm font-semibold text-muted-foreground">
                        No achievements unlocked yet.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
            {achievements.map((achievement) => {
                const Icon = getAchievementIcon(achievement.icon);

                return (
                    <Card
                        key={achievement.code}
                        className="border-border/50 bg-card/60 backdrop-blur-xl"
                    >
                        <CardContent className="p-5">
                            <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <Icon className="size-6" />
                            </div>
                            <h3 className="text-base font-black text-foreground">
                                {achievement.title}
                            </h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {achievement.description}
                            </p>
                            <p className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                            </p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
