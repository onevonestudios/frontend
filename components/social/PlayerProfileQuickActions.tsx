 "use client";

 import Link from "next/link";
 import { ExternalLink } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { FollowActionButton } from "@/components/social/FollowActionButton";
 import { cn } from "@/lib/utils";

 interface PlayerProfileQuickActionsProps {
     playerId?: string | null;
     playerName?: string | null;
     isFollowing?: boolean;
     showFollow?: boolean;
     className?: string;
 }

 export function PlayerProfileQuickActions({
     playerId,
     playerName,
     isFollowing = false,
     showFollow = true,
     className,
 }: PlayerProfileQuickActionsProps) {
     if (!playerId) {
         return null;
     }

     const label = playerName?.trim() || "player";

     return (
        <div className={cn("flex items-center gap-1", className)}>
            <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
                <Link
                    href={`/players/${playerId}`}
                    aria-label={`View ${label} profile`}
                    title={`View ${label} profile`}
                >
                    <ExternalLink className="size-3.5" />
                </Link>
            </Button>

            {showFollow ? (
                <FollowActionButton
                    entityType="player"
                    entityId={playerId}
                    isFollowing={isFollowing}
                    showLabel={false}
                    variant="ghost"
                    size="icon"
                    ariaLabel={`${isFollowing ? "Unfollow" : "Follow"} ${label}`}
                    className={cn(
                        "h-7 w-7 rounded-lg transition-colors",
                        isFollowing 
                            ? "text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10" 
                            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                    )}
                />
            ) : null}
        </div>
     );
 }
