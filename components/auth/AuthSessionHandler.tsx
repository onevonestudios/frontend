"use client";

import { useState, useEffect } from "react";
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
    const [timeLeft, setTimeLeft] = useState(60);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (showInactivityPrompt) {
            setTimeLeft(60);
            interval = setInterval(() => {
                setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [showInactivityPrompt]);

    return (
        <AlertDialog open={showInactivityPrompt}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Still there?</AlertDialogTitle>
                    <AlertDialogDescription>
                        You have been inactive for a while. Do you want to stay logged in? You will be logged out in {timeLeft} seconds if you don&apos;t respond.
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
