"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, UserCheck, UserPlus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/hooks/useAuth";
import {
    useFollowLeagueMutation,
    useFollowPlayerMutation,
    useUnfollowLeagueMutation,
    useUnfollowPlayerMutation,
} from "@/lib/redux/features/follows/followsApiSlice";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface FollowActionButtonProps {
    entityType: "player" | "league";
    entityId: string;
    isFollowing: boolean;
    className?: string;
    showLabel?: boolean;
    variant?: ButtonProps["variant"];
    size?: ButtonProps["size"];
    ariaLabel?: string;
}

export function FollowActionButton({
    entityType,
    entityId,
    isFollowing,
    className,
    showLabel = true,
    variant,
    size,
    ariaLabel,
}: FollowActionButtonProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();
    const [promptOpen, setPromptOpen] = useState(false);
    const [followPlayer, followPlayerState] = useFollowPlayerMutation();
    const [unfollowPlayer, unfollowPlayerState] = useUnfollowPlayerMutation();
    const [followLeague, followLeagueState] = useFollowLeagueMutation();
    const [unfollowLeague, unfollowLeagueState] = useUnfollowLeagueMutation();

    const isLoading = useMemo(
        () =>
            followPlayerState.isLoading ||
            unfollowPlayerState.isLoading ||
            followLeagueState.isLoading ||
            unfollowLeagueState.isLoading,
        [
            followPlayerState.isLoading,
            unfollowPlayerState.isLoading,
            followLeagueState.isLoading,
            unfollowLeagueState.isLoading,
        ],
    );

    const handleToggleFollow = async () => {
        if (!isAuthenticated()) {
            setPromptOpen(true);
            return;
        }

        try {
            if (entityType === "player") {
                if (isFollowing) {
                    await unfollowPlayer(entityId).unwrap();
                } else {
                    await followPlayer(entityId).unwrap();
                }
            } else if (isFollowing) {
                await unfollowLeague(entityId).unwrap();
            } else {
                await followLeague(entityId).unwrap();
            }

            toast.success(
                isFollowing ? "Removed from following" : "Added to following",
            );
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } };
            toast.error(err?.data?.message || "Unable to update follow status.");
        }
    };

    const redirectPath = pathname || "/";

    return (
        <>
            <Button
                type="button"
                onClick={handleToggleFollow}
                disabled={isLoading}
                variant={variant}
                size={size}
                aria-label={
                    ariaLabel ||
                    `${isFollowing ? "Unfollow" : "Follow"} ${entityType}`
                }
                title={`${isFollowing ? "Unfollow" : "Follow"} ${entityType}`}
                className={cn(
                    "rounded-xl font-black uppercase tracking-wide",
                    !variant &&
                        (isFollowing
                            ? "bg-white text-black hover:bg-white/90"
                            : "bg-primary text-primary-foreground hover:bg-primary/90"),
                    className,
                )}
            >
                {isLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                ) : (
                    <>
                        {isFollowing ? (
                            <UserCheck className="size-4" />
                        ) : (
                            <UserPlus className="size-4" />
                        )}
                    </>
                )}
                {showLabel ? (isFollowing ? "Following" : "Follow") : null}
            </Button>

            <AlertDialog open={promptOpen} onOpenChange={setPromptOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Join to follow</AlertDialogTitle>
                        <AlertDialogDescription>
                            Create an account or sign in to follow players and leagues.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Not now</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() =>
                                router.push(`/signup?redirect=${encodeURIComponent(redirectPath)}`)
                            }
                        >
                            Sign up
                        </AlertDialogAction>
                        <AlertDialogAction
                            className="bg-primary text-primary-foreground"
                            onClick={() =>
                                router.push(`/signin?redirect=${encodeURIComponent(redirectPath)}`)
                            }
                        >
                            Sign in
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
