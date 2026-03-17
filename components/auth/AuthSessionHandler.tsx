"use client";

import { useState, useEffect } from "react";
import { useAuthSession } from "@/lib/hooks/useAuthSession";
import { Clock, LogOut, ShieldCheck } from "lucide-react";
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
            <AlertDialogContent className="bg-white/95 backdrop-blur-xl border-gray-200 shadow-2xl shadow-primary/10 sm:rounded-[2rem] p-0 overflow-hidden sm:max-w-md font-display outline-none">
                {/* Background Glows */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                
                <div className="p-8 sm:p-10 relative z-10 flex flex-col items-center text-center space-y-6">
                    {/* Icon */}
                    <div className="relative size-20">
                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                        <div className="relative size-full bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.2)]">
                            <Clock className="size-10 text-primary drop-shadow-md" />
                        </div>
                    </div>

                    <AlertDialogHeader className="space-y-3">
                        <AlertDialogTitle className="text-3xl font-black font-heading tracking-tight text-gray-900 text-center sm:text-center">
                            Still there?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-500 font-medium text-base text-center sm:text-center leading-relaxed">
                            You have been inactive for a while. You will be logged out in <span className="font-bold text-primary">{timeLeft}s</span> to protect your account.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="w-full flex-col sm:flex-col space-y-3 sm:space-y-3 sm:space-x-0 pt-2">
                        <AlertDialogAction 
                            onClick={onStayLoggedIn}
                            className="w-full h-14 rounded-xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-widest hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 group m-0"
                        >
                            <ShieldCheck className="size-4 mr-2" />
                            Stay Active
                        </AlertDialogAction>
                        <AlertDialogCancel 
                            onClick={onLogOut}
                            className="w-full h-14 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm uppercase tracking-widest hover:bg-gray-100 hover:text-gray-900 border-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all m-0 mt-0 sm:mt-0"
                        >
                            <LogOut className="size-4 mr-2" />
                            Log Out
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
