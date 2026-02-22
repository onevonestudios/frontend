"use client";

import { useAuthSession } from "@/lib/hooks/useAuthSession";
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

/**
 * When any authenticated user has an access token, runs useAuthSession to:
 * - Show an inactivity "Stay logged in?" dialog after a period of no activity; user can stay or log out.
 * - Proactively refresh the access token before it expires.
 */
export function AuthSessionHandler() {
    const { showInactivityPrompt, onStayLoggedIn, onLogOut } = useAuthSession();

    return (
        <AlertDialog open={showInactivityPrompt}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Still there?</AlertDialogTitle>
                    <AlertDialogDescription>
                        You have been inactive for a while. Do you want to stay logged in? You will be logged out in 1 minute if you don&apos;t respond.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onLogOut}>
                        Log out
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={onStayLoggedIn}>
                        Stay active
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
